import { Disc, Globe } from 'lucide-react';
import { overviewContent } from '../../content/overview';
import type { Language } from '../../types';
import { ProfilePhoto } from './ProfilePhoto';

interface IdentityBlockProps {
  language: Language;
  onLanguageChange: (lang: Language) => void;
}

export const IdentityBlock = ({ language, onLanguageChange }: IdentityBlockProps) => {
  const t = overviewContent[language];
  return (
    <div className="identity-block relative">
      <div aria-hidden="true" className="pointer-events-none absolute -left-2 -top-3 z-10 h-5 w-16 -rotate-6 border-x border-retro-border/40 bg-[#E8E5D8]/90 lg:-left-4 lg:-top-4 lg:h-6 lg:w-20" />
      <div className="relative grid grid-cols-[64px_minmax(0,1fr)] gap-x-4 gap-y-3 border-l-[3px] border-retro-accent py-2 pl-4 sm:grid-cols-[72px_minmax(0,1fr)] lg:block lg:pl-5">
        <ProfilePhoto />
        <div className="min-w-0 self-center pr-11 lg:pr-0">
          <div className="mb-2 hidden items-center gap-2 font-mono text-[11px] tracking-wider text-retro-ink lg:flex">
            <Disc size={13} aria-hidden="true" /><span>Shenzhen China</span>
          </div>
          <h1 className="text-[23px] font-bold uppercase leading-[1.1] tracking-tight sm:text-3xl lg:mt-4 lg:text-[34px]">
            Xiaochi Liu<span className="mt-1 block text-xl tracking-normal sm:text-2xl lg:text-[30px]">刘骁驰</span>
          </h1>
        </div>
        <button
          type="button"
          onClick={() => onLanguageChange(language === 'en' ? 'zh' : 'en')}
          aria-label={language === 'zh' ? 'Switch to English' : '切换到中文'}
          className="absolute right-0 top-0 flex h-11 min-w-11 items-center justify-center gap-1 border border-retro-border bg-retro-bg font-mono text-xs font-bold transition-colors hover:bg-retro-dark hover:text-white lg:top-32"
        >
          <Globe size={12} aria-hidden="true" />{language === 'en' ? 'CN' : 'EN'}
        </button>
        <div className="col-span-2 mt-1 text-xs leading-[1.7] text-retro-dim sm:text-sm lg:mt-4">
          <p>{t.institution}</p>
          <p>{t.studentStatus}</p>
          <p className="mt-1 font-mono text-xs text-retro-dark">{language === 'zh' ? '算法与大模型' : 'Algorithms & LLMs'}</p>
        </div>
      </div>
    </div>
  );
};
