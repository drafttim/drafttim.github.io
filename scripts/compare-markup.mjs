// Compare against another commit with: node scripts/compare-markup.mjs <git-ref>
// Validate the current harness with: node scripts/compare-markup.mjs --self-check
// This checks rendered markup, assets and initial styles; browser tests cover interaction/timing.
import { execFileSync } from 'node:child_process';
import { readFileSync, statSync } from 'node:fs';
import { createRequire } from 'node:module';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { build, transformSync } from 'esbuild';

const root = fileURLToPath(new URL('../', import.meta.url));
const require = createRequire(import.meta.url);
const React = require('react');
const { renderToStaticMarkup } = require('react-dom/server');
const git = (...args) => execFileSync('git', args, { cwd: root, maxBuffer: 128 * 1024 * 1024 });
const selfCheck = process.argv[2] === '--self-check';
const baseline = selfCheck ? null : git('rev-parse', '--verify', '--end-of-options', `${process.argv[2] ?? 'HEAD'}^{commit}`).toString().trim();
const tracked = new Set(baseline ? git('ls-tree', '-r', '-z', '--name-only', baseline).toString().split('\0') : []);
const sources = new Map();
const sections = ['overview', 'research', 'projects', 'contact'];
const files = {
  App: 'App.tsx',
  Layout: 'components/Layout.tsx',
  Overview: 'components/sections/Overview.tsx',
  Research: 'components/sections/Research.tsx',
  Projects: 'components/sections/Projects.tsx',
  Contact: 'components/sections/Contact.tsx',
};
const entry = Object.entries(files).map(([name, file]) =>
  `export { ${name === 'App' ? 'default as App' : name} } from './${file}';`
).join('\n');

async function loadComponents(original) {
  const stateNames = new Map();
  const result = await build({
    stdin: { contents: entry, resolveDir: root, sourcefile: 'parity-entry.js' },
    bundle: true,
    write: false,
    outfile: path.join(root, 'node_modules/.cache/markup-parity.cjs'),
    assetNames: 'assets/[name]-[hash]',
    publicPath: '/',
    platform: 'node',
    format: 'cjs',
    packages: 'external',
    jsx: 'automatic',
    plugins: [{ name: 'parity-source', setup(builder) {
      builder.onResolve({ filter: /^\./ }, args => {
        const relative = path.posix.normalize(path.posix.join(
          args.namespace === 'parity' ? path.posix.dirname(args.importer) : '.',
          args.path.replace(/\?inline$/, ''),
        ));
        const candidates = [relative, ...['.tsx', '.ts', '.jsx', '.js'].map(ext => relative + ext)];
        const file = candidates.find(candidate => original
          ? tracked.has(candidate)
          : statSync(path.join(root, candidate), { throwIfNoEntry: false })?.isFile());
        if (!file) throw new Error(`Cannot resolve ${args.path} from ${args.importer}`);
        return { path: file, namespace: 'parity' };
      });
      builder.onLoad({ filter: /.*/, namespace: 'parity' }, args => {
        const file = args.path;
        const ext = path.posix.extname(file).slice(1);
        if (original && !sources.has(file)) sources.set(file, git('show', `${baseline}:${file}`));
        const bytes = original ? sources.get(file) : readFileSync(path.join(root, file));
        if (ext === 'css') return { contents: bytes, loader: 'text' };
        if (!['ts', 'tsx', 'js', 'jsx'].includes(ext)) return { contents: bytes, loader: 'file' };
        // Named application states survive hook reordering. React and Framer
        // hooks are otherwise unchanged, and every requested override is checked.
        const names = new Set();
        let contents = bytes.toString().replace(/(\b(?:const|let)\s+\[\s*(\w+)[^\]]*\]\s*=\s*)(?:React\.)?useState(?:<[^<>]*>)?\(/g,
          (_, declaration, name) => {
            names.add(name);
            return `${declaration}globalThis.__markupParityState(${JSON.stringify(file)}, ${JSON.stringify(name)}, `;
          });
        stateNames.set(file, names);
        // showModal() runs in an effect. Project its controlled state into SSR
        // while rendering the real dialog markup, classes and children intact.
        if (file === 'components/ui/Dialog.tsx') contents = contents.replace(/(<dialog\s+)(?!open=)/, '$1open={open} ');
        return { contents, loader: ext, resolveDir: root };
      });
    }}],
  });
  const module = { exports: {} };
  const code = result.outputFiles.find(file => file.path.endsWith('.cjs')).text;
  // SSR cannot mount a real portal. A deterministic wrapper preserves all of
  // its rendered markup in the strict string comparison instead of dropping it.
  const parityRequire = name => name === 'react-dom'
    ? { ...require(name), createPortal: children => React.createElement('markup-parity-portal', null, children) }
    : require(name);
  new Function('require', 'module', 'exports', code)(parityRequire, module, module.exports);
  return { components: module.exports, stateNames };
}

const before = await loadComponents(!selfCheck);
const after = await loadComponents(false);
const cssCache = new Map();
function normalizeCSS(html) {
  return html.replace(/<style>([\s\S]*?)<\/style>/g, (_, css) => {
    if (!cssCache.has(css)) cssCache.set(css, transformSync(css, {
      loader: 'css', minifyWhitespace: true, legalComments: 'none',
    }).code.trim());
    return `<style>${cssCache.get(css)}</style>`;
  });
}

function render(components, name, props, overrides) {
  const consumed = new Set();
  globalThis.__markupParityState = (file, state, initial) => {
    const values = overrides[file];
    const hasOverride = values && Object.hasOwn(values, state);
    if (hasOverride) consumed.add(`${file}:${state}`);
    const value = hasOverride
      ? values[state]
      : typeof initial === 'function' ? initial() : initial;
    return [value, () => {}];
  };
  // Install browser reads only during rendering, after React/Framer imports.
  // Effects and handlers stay unexecuted; interaction belongs to browser tests.
  const language = props.language ?? overrides[files.App]?.language ?? 'zh';
  const storage = { getItem: () => null, setItem() {}, removeItem() {} };
  const globals = {
    window: { location: { hash: '#overview' }, matchMedia: () => ({ matches: false, addListener() {}, removeListener() {}, addEventListener() {}, removeEventListener() {} }) },
    document: { documentElement: { lang: language === 'zh' ? 'zh-CN' : 'en' }, body: { nodeType: 1 } },
    localStorage: storage,
    sessionStorage: storage,
  };
  const descriptors = new Map(Object.keys(globals).map(key => [key, Object.getOwnPropertyDescriptor(globalThis, key)]));
  for (const [key, value] of Object.entries(globals)) Object.defineProperty(globalThis, key, { configurable: true, writable: true, value });
  try {
    const html = renderToStaticMarkup(React.createElement(components.components[name], props));
    for (const [file, values] of Object.entries(overrides)) {
      for (const state of Object.keys(values)) {
        if (!consumed.has(`${file}:${state}`)) throw new Error(`Unused state override: ${file}:${state}`);
      }
    }
    return normalizeCSS(html);
  } finally {
    delete globalThis.__markupParityState;
    for (const [key, descriptor] of descriptors) {
      if (descriptor) Object.defineProperty(globalThis, key, descriptor);
      else delete globalThis[key];
    }
  }
}

let checks = 0;
function compare(label, name, props = {}, overrides = {}) {
  const resolveOverrides = components => typeof overrides === 'function' ? overrides(components) : overrides;
  const expected = render(before, name, props, resolveOverrides(before));
  const actual = render(after, name, props, resolveOverrides(after));
  if (actual !== expected) {
    let offset = 0;
    while (offset < expected.length && expected[offset] === actual[offset]) offset++;
    const excerpt = html => JSON.stringify(html.slice(Math.max(0, offset - 80), offset + 180));
    throw new Error(`${label}: markup differs at character ${offset}\nBaseline: ${excerpt(expected)}\nCurrent:  ${excerpt(actual)}`);
  }
  checks++;
}

const sectionStates = {
  Overview: [{ selectedId: null }, { selectedId: 'academic' }, { selectedId: 'research' }],
  Research: [{ selectedId: null }, { selectedId: 0 }],
  Projects: [{ selectedId: null }, { selectedId: 0 }, { selectedId: 1 }],
};
const appState = (loaded, activeSection, language, bootSequence = false) => ({
  activeSection, language,
  ...(loaded.stateNames.get(files.App)?.has('bootSequence') ? { bootSequence } : {}),
});
compare('App/default', 'App');
for (const language of ['en', 'zh']) {
  compare(`App/entry/${language}`, 'App', {}, loaded => ({ [files.App]: appState(loaded, 'overview', language, true) }));
  for (const activeSection of sections) {
    compare(`Layout/${activeSection}/${language}`, 'Layout', {
      activeSection, language, onNavigate() {}, onLanguageChange() {},
      children: React.createElement('p', null, 'Preserved main content'),
    });
  }
  for (const [name, states] of Object.entries(sectionStates)) {
    compare(`${name}/${language}/default`, name, { language, onNavigate() {} });
    for (const state of states) {
      const label = `${name}/${language}/${JSON.stringify(state)}`;
      const overrides = { [files[name]]: state };
      compare(label, name, { language, onNavigate() {} }, overrides);
      compare(`App/${label}`, 'App', {}, loaded => ({
        ...overrides, [files.App]: appState(loaded, name.toLowerCase(), language),
      }));
    }
  }
  compare(`Contact/${language}/default`, 'Contact', { language });
  const modernContact = [before, after].every(loaded => loaded.stateNames.get(files.Contact)?.has('copyState'));
  for (const copyState of (modernContact ? ['idle', 'pending', 'copied', 'failed'] : ['idle', 'copied'])) {
    for (const showQR of [false, true]) {
      const contactOverrides = loaded => ({
        [files.Contact]: loaded.stateNames.get(files.Contact)?.has('copyState')
          ? { copyState, showQR }
          : { copied: copyState === 'copied' ? 'email' : null, showQR },
      });
      const label = `Contact/${language}/${copyState}/qr-${showQR}`;
      compare(label, 'Contact', { language }, contactOverrides);
      compare(`App/${label}`, 'App', {}, loaded => ({
        ...contactOverrides(loaded), [files.App]: appState(loaded, 'contact', language),
      }));
    }
  }
}
console.log(`Markup parity passed: ${checks} scenarios against ${selfCheck ? 'current working tree (self-check)' : baseline.slice(0, 12)} (both languages, entry, all sections, modals and copy feedback).`);
