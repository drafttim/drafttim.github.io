import { useState } from 'react';
import { Copy } from 'lucide-react';
import type { Language, Paper } from '../../types';
import { researchContent } from '../../content/research';

export function Citation({ paper, language }: { paper: Paper; language: Language }) {
  const [result, setResult] = useState<'copied' | 'failed' | null>(null);
  const t = researchContent[language];
  const publication = paper.publication;
  if (!publication) return null;
  const citation = `@article{Li${paper.year}${publication.article},
  author  = {${paper.authors.join(' and ')}},
  title   = {${paper.title}},
  journal = {${publication.journal}},
  year    = {${paper.year}},
  volume  = {${publication.volume}},
  number  = {${publication.issue}},
  pages   = {${publication.article}},
  doi     = {${publication.doi}}
}`;

  async function copy() {
    try {
      await navigator.clipboard.writeText(citation);
      setResult('copied');
    } catch {
      setResult('failed');
    }
  }

  return (
    <div className="space-y-4">
      <h3 className="font-bold text-xl">{t.cite} · BibTeX</h3>
      <pre lang="en" className="select-all whitespace-pre-wrap break-words border border-retro-border bg-retro-bg p-4 font-mono text-sm leading-relaxed">{citation}</pre>
      <div className="flex flex-wrap items-center gap-3">
        <button type="button" className="action-primary" onClick={copy}>
          <Copy size={16} aria-hidden="true" />{t.copyCitation}
        </button>
        <span role="status" className="text-sm text-retro-ink">
          {result === 'failed' && t.copyManually}
          {result === 'copied' && t.copied}
        </span>
      </div>
    </div>
  );
}
