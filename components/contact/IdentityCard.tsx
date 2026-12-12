import { Radio } from 'lucide-react';
import { contactContent } from '../../content/contact';
import type { Language } from '../../types';

export const IdentityCard = ({ language }: { language: Language }) => {
  const t = contactContent[language];

  return (
    <div className="archive-card identity-card">
      <div className="flex justify-between items-start gap-3 border-b border-dashed border-retro-border pb-4 mb-5">
        <div className="flex items-center gap-3 min-w-0">
          <div className="w-10 h-10 shrink-0 bg-retro-dark text-white flex items-center justify-center font-bold text-xl font-mono" aria-hidden="true">XC</div>
          <div className="min-w-0">
            <div className="text-[10px] font-mono text-retro-dark uppercase">Identity_Ref</div>
            <div className="text-lg font-bold text-retro-dark break-words">{t.name}</div>
          </div>
        </div>
        <Radio size={16} className="text-retro-accent shrink-0 mt-1" aria-hidden="true" />
      </div>

      <dl className="space-y-4 text-sm leading-relaxed text-retro-dark">
        {[[t.role, t.roleValue], [t.unit, t.unitValue], [t.wechatId, 'L1025036046']].map(([label, value]) => (
          <div key={label} className="grid grid-cols-[auto_minmax(0,1fr)] items-start gap-3">
            <dt className="font-mono text-retro-dim">{label}</dt>
            <dd className="font-semibold text-right [overflow-wrap:anywhere]">
              {value.split('_').map((word, index) => (
                <span key={index}>{index > 0 && <>_<wbr /></>}{word}</span>
              ))}
            </dd>
          </div>
        ))}
      </dl>

      <div className="identity-stripes" aria-hidden="true" />
    </div>
  );
};
