import { Wifi } from 'lucide-react';
import type { Language } from '../../types';
import { contactContent } from '../../content/contact';

export const StatusWidget = ({ language }: { language: Language }) => (
  <div className="flex self-start sm:self-auto items-center gap-4 bg-retro-surface/50 border border-retro-border px-4 py-2">
    <div className="flex flex-col items-end">
      <span className="text-[10px] font-mono text-retro-dark uppercase">{contactContent[language].signal}</span>
      <div className="flex gap-0.5 mt-1" aria-hidden="true">
        {[1, 2, 3, 4].map(i => <div key={i} className={'w-1 h-2 ' + (i < 4 ? 'bg-retro-accent' : 'bg-retro-dim/30')} />)}
      </div>
    </div>
    <div className="w-px h-6 bg-retro-border/50" aria-hidden="true" />
    <div className="flex items-center gap-2 text-retro-dark">
      <Wifi size={14} aria-hidden="true" />
      <span className="font-mono text-xs font-bold whitespace-nowrap">594.2 MHz</span>
    </div>
  </div>
);
