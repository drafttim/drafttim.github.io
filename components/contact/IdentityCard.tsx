import { Radio } from 'lucide-react';
import { contactContent } from '../../content/contact';
import type { Language } from '../../types';

export const IdentityCard = ({ language }: { language: Language }) => {
  const t = contactContent[language];

  return (
    <div className="relative w-full min-w-0 bg-white border border-retro-border p-5 sm:p-6 shadow-machine overflow-hidden">
      <div className="flex justify-between items-start gap-3 border-b-2 border-retro-dark pb-4 mb-5">
        <div className="flex items-center gap-3 min-w-0">
          <div className="w-10 h-10 shrink-0 bg-retro-dark text-white flex items-center justify-center font-bold text-xl font-mono" aria-hidden="true">XC</div>
          <div className="min-w-0">
            <div className="text-[10px] font-mono text-retro-dark uppercase">Identity_Ref</div>
            <div className="font-bold text-retro-dark uppercase break-words">{t.name}</div>
          </div>
        </div>
        <Radio size={16} className="text-retro-accent shrink-0 mt-1" aria-hidden="true" />
      </div>

      <dl className="space-y-4 font-mono text-xs leading-relaxed text-retro-dark">
        {[[t.role, t.roleValue], [t.unit, t.unitValue], [t.wechatId, 'L1025036046']].map(([label, value]) => (
          <div key={label} className="grid grid-cols-[4rem_minmax(0,1fr)] items-start gap-3">
            <dt className="text-retro-dark">{label}</dt>
            <dd className="font-bold text-right [overflow-wrap:anywhere]">{value}</dd>
          </div>
        ))}
      </dl>

      <div className="mt-6 h-7 opacity-20" aria-hidden="true" style={{ background: 'repeating-linear-gradient(90deg, #2a2a2a 0, #2a2a2a 2px, transparent 2px, transparent 5px, #2a2a2a 5px, #2a2a2a 6px, transparent 6px, transparent 10px)' }} />
    </div>
  );
};
