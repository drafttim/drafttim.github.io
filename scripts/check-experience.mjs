import assert from 'node:assert/strict';
import { createServer } from 'node:http';
import { mkdir, readFile, stat, writeFile } from 'node:fs/promises';
import { createRequire } from 'node:module';
import path from 'node:path';

const require = createRequire(import.meta.url);
const { chromium } = require('playwright');
const buildDir = path.resolve(process.argv[2] || 'dist');
const outputDir = path.resolve('node_modules/.cache/experience-review');
const sections = ['overview', 'research', 'projects', 'contact'];
const widths = [320, 390, 768, 1024, 1440];
const languages = ['zh', 'en'];
const testFilter = process.env.EXPERIENCE_TEST_FILTER ? new RegExp(process.env.EXPERIENCE_TEST_FILTER, 'i') : null;
const email = 'xiaochiliu@mail.bnu.edu.cn';
const report = { startedAt: new Date().toISOString(), buildDir, browser: process.env.BROWSER_CHANNEL || 'chromium', tests: [], screenshots: [], runtimeErrors: [], externalResourceFailures: [] };
let currentTest = 'setup';
const mime = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.jpg': 'image/jpeg', '.jpeg': 'image/jpeg', '.png': 'image/png', '.webp': 'image/webp', '.svg': 'image/svg+xml', '.mp4': 'video/mp4', '.woff': 'font/woff', '.woff2': 'font/woff2' };
await mkdir(outputDir, { recursive: true });
await stat(path.join(buildDir, 'index.html'));
const server = createServer(async (request, response) => {
  const pathname = decodeURIComponent(new URL(request.url, 'http://localhost').pathname);
  if (pathname === '/favicon.ico') { response.writeHead(204).end(); return; }
  const file = path.resolve(buildDir, '.' + (pathname === '/' ? '/index.html' : pathname));
  if (file !== buildDir && !file.startsWith(buildDir + path.sep)) { response.writeHead(403).end(); return; }
  try {
    const body = await readFile(file);
    response.writeHead(200, { 'Content-Type': mime[path.extname(file)] || 'application/octet-stream' }).end(body);
  } catch { response.writeHead(404).end(); }
});
await new Promise(resolve => server.listen(0, '127.0.0.1', resolve));
const origin = `http://127.0.0.1:${server.address().port}`;
let browser;

async function test(name, fn) {
  if (testFilter && !testFilter.test(name)) return;
  currentTest = name;
  const start = Date.now();
  try {
    const details = await fn();
    report.tests.push({ name, passed: true, milliseconds: Date.now() - start, ...(details ? { details } : {}) });
    console.log(`PASS ${name}`);
  } catch (error) {
    report.tests.push({ name, passed: false, milliseconds: Date.now() - start, error: error.stack || String(error) });
    console.error(`FAIL ${name}: ${error.message}`);
  }
}

async function withPage(options, fn) {
  const { language, init, ...contextOptions } = options;
  const context = await browser.newContext({ viewport: { width: 1440, height: 1000 }, reducedMotion: 'reduce', ...contextOptions });
  try {
    if (language) await context.addInitScript(value => localStorage.setItem('portfolio.language', value), language);
    if (init) await context.addInitScript(init);
    const page = await context.newPage();
    page.setDefaultTimeout(8000);
    page.on('pageerror', error => report.runtimeErrors.push({ test: currentTest, message: error.message }));
    page.on('console', message => {
      if (message.type() === 'error' && !message.text().startsWith('Failed to load resource:')) report.runtimeErrors.push({ test: currentTest, message: message.text() });
    });
    page.on('response', response => {
      if (response.url().startsWith(origin) && response.status() >= 400) report.runtimeErrors.push({ test: currentTest, message: `${response.status()} ${response.url()}` });
    });
    page.on('requestfailed', request => {
      if (request.failure()?.errorText === 'net::ERR_ABORTED') return;
      const entry = { test: currentTest, url: request.url(), message: request.failure()?.errorText };
      (request.url().startsWith(origin) ? report.runtimeErrors : report.externalResourceFailures).push(entry);
    });
    return await fn(page, context);
  } finally { await context.close(); }
}

async function visit(page, section = 'overview') {
  await page.goto(`${origin}/#${section}`, { waitUntil: 'load' });
  await page.locator('main h2').first().waitFor({ state: 'visible' });
  await page.waitForFunction(() => !document.querySelector('[aria-label="启动画面"], [aria-label="Startup screen"]'));
  await page.evaluate(async () => {
    await Promise.race([document.fonts.ready, new Promise(resolve => setTimeout(resolve, 2000))]);
    await Promise.all([...document.images].map(image => image.decode().catch(() => {})));
  });
}

async function assertSection(page, section) {
  await page.waitForFunction(id => location.hash === '#' + id && document.querySelector('nav a[aria-current="page"]')?.getAttribute('href') === '#' + id, section);
  await page.locator('main h2').first().waitFor({ state: 'visible' });
}

async function navigate(page, section) {
  await page.locator(`nav a[href="#${section}"]`).click();
  await assertSection(page, section);
  await page.waitForFunction(() => document.activeElement === document.querySelector('main h2'));
  const visible = await page.locator('main h2').first().evaluate(element => {
    const box = element.getBoundingClientRect();
    const nav = document.querySelector('nav').getBoundingClientRect();
    return box.bottom > 0 && box.top < innerHeight && (innerWidth >= 1024 || box.top >= nav.bottom - 1);
  });
  assert.ok(visible, `${section} heading should be visible below the sticky navigation`);
}

async function assertNoOverflow(page) {
  const result = await page.evaluate(() => {
    const viewport = document.documentElement.clientWidth;
    const bad = [...document.querySelectorAll('main h2, main h3, main p, main button, main a, main input, nav a')]
      .filter(element => element.getClientRects().length > 0)
      .map(element => ({ tag: element.tagName, text: element.textContent?.slice(0, 70), box: element.getBoundingClientRect() }))
      .filter(({ box }) => box.left < -1 || box.right > viewport + 1)
      .map(({ tag, text, box }) => ({ tag, text, left: box.left, right: box.right }));
    return { viewport, pageWidth: document.documentElement.scrollWidth, bad };
  });
  assert.ok(result.pageWidth <= result.viewport + 1, `Document overflows: ${JSON.stringify(result)}`);
  assert.deepEqual(result.bad, [], 'Text and action boundaries must fit the viewport');
}

async function screenshot(page, name, fullPage = true) {
  await page.evaluate(() => scrollTo(0, 0));
  await page.screenshot({ path: path.join(outputDir, `${name}.png`), fullPage, animations: 'disabled' });
  report.screenshots.push(`${name}.png`);
}

async function assertDialogOpen(page) {
  const dialog = page.getByRole('dialog');
  await dialog.waitFor({ state: 'visible' });
  assert.equal(await page.evaluate(() => document.body.style.overflow), 'hidden', 'Dialog must lock background scrolling');
  assert.ok(await dialog.evaluate(element => element.contains(document.activeElement)), 'Focus must enter dialog');
  return dialog;
}

async function assertFocusRestored(page, opener) {
  await page.getByRole('dialog').waitFor({ state: 'hidden' });
  assert.ok(await opener.evaluate(element => element === document.activeElement), 'Closing must restore the opener focus');
  assert.notEqual(await page.evaluate(() => document.body.style.overflow), 'hidden', 'Closing must restore background scrolling');
}

async function exerciseDialogs(page, language, shortScreen = false) {
  let count = 0;
  let scrollable = 0;
  for (const section of sections) {
    await visit(page, section);
    const openers = page.locator('main button[aria-haspopup="dialog"]');
    const total = await openers.count();
    assert.ok(total > 0, `${section} must expose details / QR buttons`);
    for (let index = 0; index < total; index++) {
      const opener = openers.nth(index);
      await opener.scrollIntoViewIfNeeded();
      await opener.focus();
      await page.keyboard.press('Enter');
      const dialog = await assertDialogOpen(page);
      if (shortScreen) {
        const info = await dialog.evaluate(element => {
          const scroller = [...element.querySelectorAll('*')].find(node => /(auto|scroll)/.test(getComputedStyle(node).overflowY) && node.scrollHeight > node.clientHeight + 1);
          if (!scroller) return { scrollable: false };
          scroller.scrollTop = scroller.scrollHeight;
          return { scrollable: true, moved: scroller.scrollTop > 0 };
        });
        if (info.scrollable) { scrollable++; assert.ok(info.moved, 'Short-screen dialog must scroll internally'); }
        const close = dialog.getByRole('button', { name: language === 'zh' ? '关闭弹窗' : 'Close dialog' });
        assert.ok(await close.evaluate(element => { const rect = element.getBoundingClientRect(); return rect.top >= 0 && rect.bottom <= innerHeight; }), 'Close button must remain in the short viewport');
        assert.ok(await dialog.evaluate(element => element.getBoundingClientRect().width <= innerWidth - 16), 'Dialog must fit narrow screens');
      } else {
        const steps = await dialog.locator('a[href],button,video[controls],input').count() + 2;
        for (const key of ['Tab', 'Shift+Tab']) {
          for (let step = 0; step < steps; step++) {
            await page.keyboard.press(key);
            assert.ok(await dialog.evaluate(element => element.contains(document.activeElement)), `${key} must keep focus inside ${section} dialog`);
          }
        }
      }
      await page.keyboard.press('Escape');
      await assertFocusRestored(page, opener);
      if (!shortScreen) {
        await page.keyboard.press('Space');
        await assertDialogOpen(page);
        const close = page.getByRole('dialog').getByRole('button', { name: language === 'zh' ? '关闭弹窗' : 'Close dialog' });
        await close.focus();
        await page.keyboard.press('Enter');
        await assertFocusRestored(page, opener);
        await page.keyboard.press('Enter');
        await assertDialogOpen(page);
        await page.mouse.click(2, 2);
        await assertFocusRestored(page, opener);
      }
      count++;
    }
  }
  if (shortScreen) assert.ok(scrollable > 0, 'At least one detail must exercise internal scrolling');
  return { dialogs: count, scrollable };
}

try {
  browser = await chromium.launch({ headless: true, ...(process.env.BROWSER_CHANNEL ? { channel: process.env.BROWSER_CHANNEL } : {}) });

  for (const language of languages) {
    for (const width of widths) {
      await test(`Layout + screenshots: ${language} / ${width}px / four sections`, () => withPage({ language, viewport: { width, height: width <= 390 ? 844 : 1000 } }, async page => {
        for (const section of sections) {
          await visit(page, section);
          await assertSection(page, section);
          assert.equal(await page.locator('html').getAttribute('lang'), language === 'zh' ? 'zh-CN' : 'en');
          await assertNoOverflow(page);
          if (language === 'en' && section === 'overview') {
            const wordStaysWhole = await page.locator('main h2').first().evaluate(element => {
              const walker = document.createTreeWalker(element, NodeFilter.SHOW_TEXT);
              for (let node = walker.nextNode(); node; node = walker.nextNode()) {
                const offset = node.textContent.indexOf('Optimization');
                if (offset < 0) continue;
                const range = document.createRange();
                range.setStart(node, offset);
                range.setEnd(node, offset + 'Optimization'.length);
                return range.getClientRects().length === 1;
              }
              return false;
            });
            assert.ok(wordStaysWhole, 'The English hero should wrap between words, never inside Optimization');
          }
          const tinyControls = await page.locator('main button, main a, nav a').evaluateAll(elements => elements.filter(element => element.getClientRects().length && element.getBoundingClientRect().height < 43).map(element => element.textContent));
          assert.deepEqual(tinyControls, [], 'Main touch targets should be at least 44px tall');
          if (width === 390 && section === 'overview') {
            await page.evaluate(() => scrollTo(0, 0));
            const ctasFit = await page.locator('.hero-actions button').evaluateAll(buttons => buttons.length === 2 && buttons.every(button => button.getBoundingClientRect().bottom <= innerHeight));
            assert.ok(ctasFit, '390px opening viewport should include hero introduction and main actions');
            await screenshot(page, `${language}-${width}-${section}-first-screen`, false);
          }
          await screenshot(page, `${language}-${width}-${section}`);
          if (width < 1024) {
            await page.evaluate(() => scrollTo(0, document.documentElement.scrollHeight));
            const top = await page.locator('nav').evaluate(element => element.getBoundingClientRect().top);
            assert.ok(top >= -1, 'Mobile navigation must remain visible while scrolling');
          }
        }
      }));
    }
  }

  await test('Hash direct links, fallback, reload, history and visible headings', () => withPage({}, async page => {
    for (const section of sections) { await visit(page, section); await assertSection(page, section); await page.reload(); await assertSection(page, section); }
    await visit(page, 'unknown-section');
    await assertSection(page, 'overview');
    await navigate(page, 'research');
    await navigate(page, 'projects');
    await page.goBack();
    await assertSection(page, 'research');
    await page.goForward();
    await assertSection(page, 'projects');
    await page.setViewportSize({ width: 390, height: 844 });
    await navigate(page, 'contact');
    await navigate(page, 'overview');
  }));

  await test('Chinese default, language memory and document language', () => withPage({}, async page => {
    await visit(page);
    assert.equal(await page.locator('html').getAttribute('lang'), 'zh-CN');
    await page.getByRole('button', { name: 'Switch to English', exact: true }).click();
    await page.waitForFunction(() => document.documentElement.lang === 'en' && localStorage.getItem('portfolio.language') === 'en');
    await page.reload();
    await page.waitForFunction(() => document.documentElement.lang === 'en');
    await navigate(page, 'research');
    await page.getByRole('button', { name: '切换到中文', exact: true }).click();
    await page.waitForFunction(() => document.documentElement.lang === 'zh-CN' && localStorage.getItem('portfolio.language') === 'zh');
    await page.reload();
    await page.waitForFunction(() => document.documentElement.lang === 'zh-CN');
    await assertSection(page, 'research');
  }));

  await test('Storage denied still supports language switching and navigation', () => withPage({ init: () => {
    Storage.prototype.getItem = () => { throw new DOMException('Storage denied', 'SecurityError'); };
    Storage.prototype.setItem = () => { throw new DOMException('Storage denied', 'SecurityError'); };
  } }, async page => {
    await visit(page);
    await page.getByRole('button', { name: 'Switch to English', exact: true }).click();
    await page.waitForFunction(() => document.documentElement.lang === 'en');
    await navigate(page, 'contact');
    await page.getByRole('button', { name: '切换到中文', exact: true }).click();
    await page.waitForFunction(() => document.documentElement.lang === 'zh-CN');
    await navigate(page, 'overview');
  }));

  for (const language of languages) {
    await test(`All dialogs: keyboard, focus cycle/return, Escape, close, backdrop (${language})`, () => withPage({ language }, page => exerciseDialogs(page, language)));
    await test(`All dialogs: narrow short screen scrolling (${language})`, () => withPage({ language, viewport: { width: 320, height: 320 } }, page => exerciseDialogs(page, language, true)));
  }

  for (const language of languages) {
    for (const touch of [false, true]) {
      await test(`Cards: title, content, blank space and native actions (${language}, ${touch ? 'touch' : 'mouse'})`, () => withPage({ language, hasTouch: touch, viewport: touch ? { width: 390, height: 844 } : { width: 1440, height: 1000 } }, async (page, context) => {
        let opened = 0;
        for (const section of ['overview', 'research', 'projects']) {
          await visit(page, section);
          const cards = page.locator('main article.expandable-card');
          assert.ok(await cards.count() > 0, `${section} must expose whole-card activation`);
          for (const card of await cards.all()) {
            const trigger = card.locator('button[data-card-trigger]');
            const title = (await card.locator('h3').textContent()).trim();
            const content = card.locator('p, li, .flex-1 > div').first();
            const targets = [card.locator('h3'), content, card];
            for (const target of targets) {
              const options = target === card ? { position: { x: 3, y: 3 } } : {};
              if (touch) await target.tap(options); else await target.click(options);
              const dialog = await assertDialogOpen(page);
              assert.equal(await dialog.locator('h2').innerText(), title, 'The clicked card must open its own details');
              await dialog.locator('.retro-dialog__close').click();
              await assertFocusRestored(page, trigger);
              opened++;
            }
            for (const link of await card.locator('a[href]').all()) {
              const href = await link.getAttribute('href');
              await context.route(href, route => route.fulfill({ contentType: 'text/html', body: '<title>Link destination</title>' }));
              const popupPromise = page.waitForEvent('popup');
              if (touch) await link.tap(); else await link.click();
              const popup = await popupPromise;
              await popup.waitForLoadState();
              assert.equal(popup.url(), href, 'Card links must keep their original destination');
              assert.equal(await page.getByRole('dialog').count(), 0, 'A card link must not also open details');
              await popup.close();
            }
          }
        }
        return { opened };
      }));
    }
  }

  await test('Cards: dragging text selects it without opening details', () => withPage({}, async page => {
    for (const section of ['overview', 'research', 'projects']) {
      await visit(page, section);
      const heading = page.locator('main article.expandable-card h3').first();
      await heading.scrollIntoViewIfNeeded();
      const box = await heading.boundingBox();
      await page.mouse.move(box.x + 2, box.y + 10);
      await page.mouse.down();
      await page.mouse.move(box.x + Math.min(100, box.width - 2), box.y + 10, { steps: 10 });
      await page.mouse.up();
      assert.ok(await page.evaluate(() => getSelection().toString().length > 0), 'Card text must remain selectable');
      assert.equal(await page.getByRole('dialog').count(), 0, 'Text selection must not trigger the card');
    }
  }));

  for (const reducedMotion of ['no-preference', 'reduce']) {
    await test(`Cards: opening and closing animation, retained contents and scroll lock (${reducedMotion})`, () => withPage({ reducedMotion }, async page => {
      for (const section of sections) {
        await visit(page, section);
        const opener = page.locator('main button[aria-haspopup="dialog"]').first();
        await opener.focus();
        const opening = await opener.evaluate(async element => {
          element.click();
          const frames = [];
          for (let index = 0; index < 40; index++) {
            await new Promise(requestAnimationFrame);
            const dialog = document.querySelector('dialog[open]');
            if (!dialog) continue;
            const style = getComputedStyle(dialog);
            const matrix = new DOMMatrixReadOnly(style.transform);
            frames.push({ opacity: Number(style.opacity), scale: matrix.a, y: matrix.f });
          }
          return frames;
        });
        assert.ok(opening.length > 0, 'Dialog must appear');
        const dialog = await assertDialogOpen(page);
        if (reducedMotion === 'no-preference') {
          assert.ok(opening.some(frame => frame.opacity > 0 && frame.opacity < 1 && frame.scale < 1 && frame.y > 0), 'Opening must visibly fade, scale up and rise');
        } else {
          assert.ok(opening.every(frame => frame.opacity === 1 && frame.scale === 1 && frame.y === 0), 'Reduced motion must open immediately without transforms');
          assert.equal(await dialog.evaluate(element => getComputedStyle(element, '::backdrop').animationName), 'none');
        }
        assert.deepEqual(opening.at(-1), { opacity: 1, scale: 1, y: 0 });
        const title = (await dialog.locator('h3').first().textContent()).trim();
        if (reducedMotion === 'no-preference') await screenshot(page, `card-${section}-dialog`, false);
        const closing = await dialog.locator('.retro-dialog__close').evaluate(async element => {
          element.click();
          const frames = [];
          for (let index = 0; index < 40; index++) {
            await new Promise(requestAnimationFrame);
            const dialog = document.querySelector('dialog[open]');
            if (!dialog) break;
            const style = getComputedStyle(dialog);
            const matrix = new DOMMatrixReadOnly(style.transform);
            frames.push({ opacity: Number(style.opacity), scale: matrix.a, y: matrix.f, title: dialog.querySelector('h3')?.textContent, locked: document.body.style.overflow === 'hidden' });
          }
          return frames;
        });
        if (reducedMotion === 'no-preference') {
          assert.ok(closing.some(frame => frame.opacity > 0 && frame.opacity < 1 && frame.scale < 1 && frame.y > 0), 'Closing must visibly fade, shrink and lower');
          assert.ok(closing.every(frame => frame.title?.trim() === title && frame.locked), 'Contents and scroll lock must remain until the exit finishes');
        }
        await assertFocusRestored(page, opener);
      }
    }));
  }

  await test('Clipboard success waits for completion; repeated requests and feedback timers', () => withPage({ language: 'en', init: () => {
    window.__clipboardRequests = [];
    Object.defineProperty(navigator, 'clipboard', { configurable: true, value: { writeText: value => new Promise((resolve, reject) => window.__clipboardRequests.push({ value, resolve, reject })) } });
  } }, async page => {
    await page.clock.install();
    await visit(page, 'contact');
    const button = page.getByRole('button', { name: 'Copy email: ' + email, exact: true });
    const status = page.getByRole('status');
    await button.click();
    assert.equal(await status.innerText(), '', 'Pending clipboard request cannot announce success');
    assert.deepEqual(await page.evaluate(() => window.__clipboardRequests.map(request => request.value)), [email]);
    await page.evaluate(() => window.__clipboardRequests[0].resolve());
    await page.waitForFunction(() => document.querySelector('[role="status"]').textContent === 'Email address copied.');
    await page.clock.fastForward(2500);
    await button.click();
    await page.evaluate(() => window.__clipboardRequests[1].resolve());
    await page.waitForFunction(() => document.querySelector('[role="status"]').textContent === 'Email address copied.');
    await page.clock.fastForward(1000);
    assert.equal(await status.innerText(), 'Email address copied.', 'Previous feedback timer must not erase a newer success');
    await button.click();
    await button.click();
    await page.evaluate(() => window.__clipboardRequests[3].resolve());
    await page.waitForFunction(() => document.querySelector('[role="status"]').textContent === 'Email address copied.');
    await page.evaluate(() => window.__clipboardRequests[2].reject(new DOMException('Old request denied', 'NotAllowedError')));
    assert.equal(await status.innerText(), 'Email address copied.', 'An older rejected request must not replace the latest success');
    await page.clock.fastForward(3001);
    assert.equal(await status.innerText(), '', 'Feedback should eventually reset');
  }));

  for (const language of languages) {
    for (const mode of ['denied', 'unavailable']) {
      await test(`Clipboard ${mode}: manual-copy fallback (${language})`, () => withPage({ language }, async page => {
        await page.addInitScript(value => Object.defineProperty(navigator, 'clipboard', { configurable: true, value: value === 'unavailable' ? undefined : { writeText: async () => { throw new DOMException('Denied', 'NotAllowedError'); } } }), mode);
        await visit(page, 'contact');
        await page.getByRole('button', { name: (language === 'zh' ? '复制邮箱: ' : 'Copy email: ') + email, exact: true }).click();
        const input = page.getByRole('textbox');
        await input.waitFor({ state: 'visible' });
        assert.equal(await input.inputValue(), email);
        assert.ok((await page.getByRole('status').innerText()).includes(language === 'zh' ? '手动复制' : 'manually'));
        await input.focus();
        assert.deepEqual(await input.evaluate(element => [element.selectionStart, element.selectionEnd]), [0, email.length]);
        await assertNoOverflow(page);
      }));
    }
  }

  await test('Direct entry and reload show the overview within 800ms', () => withPage({ reducedMotion: 'no-preference' }, async page => {
    await page.clock.install({ time: new Date('2026-09-15T00:00:00Z') });
    await page.clock.pauseAt(new Date('2026-09-15T00:00:01Z'));
    for (const reload of [false, true]) {
      if (reload) await page.reload();
      else await page.goto(origin, { waitUntil: 'load' });
      await page.clock.runFor(800);
      assert.equal(await page.getByRole('region', { name: '启动画面' }).count(), 0);
      await assertSection(page, 'overview');
      assert.ok(await page.locator('.hero-actions').evaluate(element => {
        for (let node = element; node; node = node.parentElement) {
          if (Number(getComputedStyle(node).opacity) < 1 || node.inert) return false;
        }
        return true;
      }), 'Main actions should be ready without a boot overlay');
    }
  }));

  await test('The first keyboard action skips navigation and focuses the main heading', () => withPage({ reducedMotion: 'no-preference' }, async page => {
    await visit(page);
    await page.keyboard.press('Tab');
    assert.ok(await page.getByRole('link', { name: '跳到正文' }).evaluate(link => link === document.activeElement));
    await page.keyboard.press('Enter');
    await page.waitForFunction(() => document.activeElement === document.querySelector('main h2'));
    await assertSection(page, 'overview');
  }));

  await test('Portrait: hover plays the original one-shot effects and leaving allows a replay', () => withPage({ reducedMotion: 'no-preference' }, async page => {
    await visit(page);
    const portrait = page.locator('.profile-photo');
    const layers = portrait.locator('.profile-frame span');
    const opacities = () => layers.evaluateAll(nodes => nodes.map(node => Number(getComputedStyle(node).opacity)));
    const idle = await opacities();
    assert.deepEqual(idle, [0, 0, 0, 0]);
    for (let attempt = 0; attempt < 2; attempt++) {
      await portrait.hover();
      await layers.evaluateAll(nodes => nodes.forEach(node => {
        const [animation] = node.getAnimations();
        animation.pause();
        animation.currentTime = 50;
      }));
      assert.ok((await opacities()).every(value => value > 0));
      await layers.evaluateAll(nodes => nodes.forEach(node => node.getAnimations()[0].finish()));
      assert.deepEqual(await opacities(), idle);
      await page.mouse.move(0, 0);
    }
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await portrait.hover();
    assert.equal(await portrait.evaluate(node => node.getAnimations({ subtree: true }).length), 0);
    assert.deepEqual(await opacities(), idle);
  }));

  await test('Tape: the blinking caret becomes a thinner loop and returns on the next flip', () => withPage({ reducedMotion: 'no-preference' }, async page => {
    await visit(page);
    const player = page.locator('.tape-player');
    const caret = page.locator('.title-cursor path');
    const visibleStroke = () => caret.evaluate(async path => {
      await Promise.all(path.getAnimations().filter(a => a instanceof CSSTransition).map(a => a.finished));
      const style = getComputedStyle(path);
      const start = -parseFloat(style.strokeDashoffset);
      const end = start + parseFloat(style.strokeDasharray);
      const from = path.getPointAtLength(start);
      const to = path.getPointAtLength(end);
      return {
        width: parseFloat(style.strokeWidth),
        height: from.y - to.y,
        closed: Math.hypot(from.x - to.x, from.y - to.y) < 1,
        aboveCaret: from.y < 0 && to.y < 0,
      };
    });
    const bar = await visibleStroke();
    assert.ok(bar.height > bar.width && !bar.closed);
    const sampleBlink = () => caret.evaluate(element => {
      const blink = element.getAnimations().find(a => a.animationName === 'caret-blink');
      blink.pause();
      const { delay, duration } = blink.effect.getTiming();
      return [0, .25, .49, .51, .75, .99, 1.01, 1.75].map(phase => {
        blink.currentTime = delay + phase * duration;
        return Number(getComputedStyle(element).opacity);
      });
    });
    // Flip while the cursor is off. The entire morph must be visible.
    const expectedBlink = [1, 1, 1, 0, 0, 0, 1, 0];
    assert.deepEqual(await sampleBlink(), expectedBlink);
    const copy = await page.locator('.hero-summary p').allTextContents();
    await player.click();
    assert.equal(await caret.evaluate(el => getComputedStyle(el).opacity), '1');
    const loop = await visibleStroke();
    assert.ok(loop.closed && loop.aboveCaret && loop.width < bar.width);
    assert.ok(await caret.evaluate(el => !el.getAnimations().length && getComputedStyle(el).opacity === '1'));
    assert.deepEqual(await page.locator('.hero-summary p').allTextContents(), copy);
    await player.click();
    await page.waitForFunction(() => document.querySelector('.caret').getAnimations()
      .some(a => a.animationName === 'caret-blink' && a.playState === 'running'));
    assert.deepEqual(await visibleStroke(), bar);
    assert.deepEqual(await sampleBlink(), expectedBlink);
  }));

  await test('Tape: flip, focus, featured tracks and stickers', () => withPage({}, async page => {
    await visit(page);
    const player = page.locator('.tape-player');
    const heading = await page.locator('.hero-summary').innerText();
    const papers = page.locator('.featured-card[data-track="research"]');
    const projects = page.locator('.featured-card[data-track="projects"]');
    await papers.hover();
    assert.equal(await player.getAttribute('data-cue'), 'research');
    await projects.hover();
    assert.equal(await player.getAttribute('data-cue'), 'projects');
    assert.equal(await player.getAttribute('data-side'), 'a');
    await player.click();
    assert.equal(await player.getAttribute('data-side'), 'b');
    assert.equal(await page.locator('.hero-summary').innerText(), heading);
    assert.equal(await page.locator('.caret').evaluate(node => getComputedStyle(node).opacity), '1');
    await page.keyboard.press('Enter');
    assert.equal(await player.getAttribute('data-side'), 'a');
    for (const [target, section, number] of [[papers, 'research', '01'], [projects, 'projects', '02']]) {
      await target.click();
      await assertSection(page, section);
      await page.locator('[data-card-trigger]').first().click();
      await assertDialogOpen(page);
      await page.keyboard.press('Escape');
      await page.getByRole('dialog').waitFor({ state: 'hidden' });
      await navigate(page, 'overview');
      assert.equal(await player.getAttribute('data-cue'), section);
      assert.ok((await player.getAttribute('aria-label')).includes(number));
    }
    await player.click();
    assert.equal(await player.locator('.reverse image[width="56"][transform]').count(), 2);
    await page.reload();
    assert.equal(await player.getAttribute('data-side'), 'a');
    assert.equal(await player.locator('.reverse image[width="56"][transform]').count(), 0);
  }));

  await test('Tape: keyboard and pointer scan link the barcode, window and paper card', () => withPage({}, async page => {
    await visit(page);
    const input = page.getByRole('slider');
    await input.focus();
    await page.keyboard.press('Home');
    const player = page.locator('.tape-player');
    assert.equal(await input.inputValue(), '1');
    assert.equal(await player.locator('.hidden-mark').count(), 0);
    const box = await input.boundingBox();
    for (const [fraction, marked] of [[.30, true], [.50, false], [.70, true], [.90, false]]) {
      await page.mouse.click(box.x + box.width * fraction, box.y + box.height / 2);
      const token = Number(await input.inputValue());
      assert.ok(Math.abs(token - 500 * fraction) < 6, 'Pointer and displayed token must agree');
      assert.equal(await player.locator('.hidden-mark').count(), marked ? 2 : 0);
      assert.equal(await page.locator('.featured-card .watermark-strip [data-current="true"]').getAttribute('data-marked'), String(marked));
    }
    await page.keyboard.press('End');
    assert.equal(await input.inputValue(), '500');
    await page.keyboard.press('Escape');
    assert.equal(await player.getAttribute('data-cue'), null);
    const date = page.locator('.activity-log button').first();
    await date.hover();
    assert.equal(await player.getAttribute('data-cue'), 'rewind');
    assert.ok((await player.textContent()).includes(await date.locator('time').innerText()));
  }));

  await test('Tape: touch layout and bilingual labels', () => withPage({ language: 'en', hasTouch: true, viewport: { width: 390, height: 844 } }, async page => {
    await visit(page);
    const input = page.getByRole('slider');
    const box = await input.boundingBox();
    await page.touchscreen.tap(box.x + box.width * .3, box.y + box.height / 2);
    assert.match(await input.getAttribute('aria-valuetext'), /watermarked span/);
    await page.locator('.tape-player').tap();
    assert.equal(await page.locator('.tape-player').getAttribute('data-side'), 'b');
    await page.getByRole('button', { name: '切换到中文' }).tap();
    assert.match(await input.getAttribute('aria-label'), /条码/);
    assert.equal(await page.locator('.tape-player').getAttribute('data-side'), 'b');
    await page.locator('.featured-card').last().tap();
    await assertSection(page, 'projects');
    assert.equal(await page.getByRole('slider').count(), 0);
  }));

  await test('Paper: mark visibility, BibTeX, and copy fallback', () => withPage({ init: () => {
    Object.defineProperty(navigator, 'clipboard', { configurable: true, value: undefined });
  } }, async page => {
    await visit(page, 'research');
    await page.locator('[data-card-trigger]').first().click();
    const dialog = await assertDialogOpen(page);
    const marks = dialog.locator('.watermark-strip [data-marked="true"]');
    assert.equal(await marks.count(), 2);
    await dialog.getByRole('button', { name: '隐藏标记' }).click();
    assert.equal(await marks.count(), 0);
    await dialog.getByRole('button', { name: '显示标记' }).click();
    assert.equal(await marks.count(), 2);
    await page.keyboard.press('Escape');
    await dialog.waitFor({ state: 'hidden' });
    await page.getByRole('button', { name: 'BibTeX' }).click();
    await assertDialogOpen(page);
    assert.ok((await dialog.locator('pre').textContent()).includes('10.1002/sta4.70118'));
    await dialog.getByRole('button', { name: '复制 BibTeX' }).click();
    await dialog.getByText(/手动复制/).waitFor();
  }));

  await test('Reduced motion skips startup and disables repeating decoration', () => withPage({}, async page => {
    await visit(page);
    assert.equal(await page.getByRole('region', { name: '启动画面', exact: true }).count(), 0);
    const loops = await page.evaluate(() => document.getAnimations().filter(animation => animation.playState === 'running' && animation.effect?.getTiming().iterations === Infinity).length);
    assert.equal(loops, 0, 'Reduced motion must not leave any repeating animations running');
    await navigate(page, 'projects');
    assert.ok(await page.locator('main h2').first().evaluate(element => {
      for (let node = element; node; node = node.parentElement) if (Number(getComputedStyle(node).opacity) < 1) return false;
      return true;
    }), 'Reduced-motion content must be immediately visible');
  }));

  await test('No application runtime errors or failed local assets', async () => assert.deepEqual(report.runtimeErrors, []));
} catch (error) {
  report.tests.push({ name: currentTest, passed: false, error: error.stack || String(error) });
  console.error(error.message);
} finally {
  await browser?.close();
  await new Promise(resolve => server.close(resolve));
  report.finishedAt = new Date().toISOString();
  report.passed = report.tests.every(result => result.passed);
  report.externalResourceFailures = [...new Map(report.externalResourceFailures.map(item => [item.url + item.message, item])).values()];
  await writeFile(path.join(outputDir, 'report.json'), JSON.stringify(report, null, 2) + '\n');
  console.log(`${report.tests.filter(result => result.passed).length}/${report.tests.length} checks passed. Review: ${outputDir}`);
  if (report.externalResourceFailures.length) console.warn(`${report.externalResourceFailures.length} external resources were unavailable; details are recorded in report.json.`);
  if (!report.passed) process.exitCode = 1;
}
