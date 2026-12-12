import { useState } from 'react';
import { ArrowUpRight, Eye, EyeOff } from 'lucide-react';
import type { Language } from '../../types';
import { researchContent } from '../../content/research';
import { WatermarkStrip } from '../tape/WatermarkStrip';

export function WatermarkExample({ language, url }: { language: Language; url: string }) {
  const [visible, setVisible] = useState(true);
  const t = researchContent[language];
  const Icon = visible ? EyeOff : Eye;

  return (
    <figure className="border-y border-dashed border-retro-border py-4">
      <div className="mb-3 flex flex-wrap items-center justify-between gap-x-4">
        <a className="detail-link" target="_blank" rel="noopener noreferrer" href={url}>
          {t.example}<ArrowUpRight size={16} aria-hidden="true" />
        </a>
        <button type="button" className="action-secondary" onClick={() => setVisible(value => !value)}>
          <Icon size={16} aria-hidden="true" />{visible ? t.hide : t.show}
        </button>
      </div>
      <WatermarkStrip hidden={!visible} />
      <div aria-hidden="true" className="mt-2 flex justify-between font-mono text-xs text-retro-dim">
        {[0, 100, 200, 300, 400, 500].map(label => <span key={label}>{label}</span>)}
      </div>
      <figcaption className="mt-3 text-sm leading-relaxed text-retro-dim">{t.spans}</figcaption>
    </figure>
  );
}
