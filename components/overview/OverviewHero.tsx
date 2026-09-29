import type React from 'react';
import { ArrowRight, Mail } from 'lucide-react';
import { overviewContent } from '../../content/overview';
import type { Language, SectionId } from '../../types';

interface OverviewHeroProps {
  language: Language;
  onNavigate: (id: SectionId) => void;
}

export const OverviewHero: React.FC<OverviewHeroProps> = ({ language, onNavigate }) => {
  const t = overviewContent[language];

  return (
    <section className="relative space-y-5 sm:space-y-6" aria-labelledby="overview-title">
      <div aria-hidden="true" className="pointer-events-none absolute right-0 top-10 h-10 w-32 -rotate-3 border-y border-retro-border/30 bg-retro-surface/50 sm:w-48" />

      <div className="relative z-10 space-y-4">
        <div className="inline-flex items-center gap-2.5">
          <span aria-hidden="true" className="h-2 w-2 rounded-full bg-retro-accent" />
          <span className="font-mono text-xs font-bold uppercase tracking-widest text-retro-ink">{t.available}</span>
        </div>

        <h2 id="overview-title" tabIndex={-1} className={`font-bold uppercase leading-[1.06] tracking-tight text-retro-dark ${language === 'en' ? 'text-[30px] min-[360px]:text-[36px] min-[390px]:text-[40px] sm:text-[60px] xl:text-[72px]' : 'text-[44px] sm:text-[64px] xl:text-[72px]'}`}>
          <span className="block">{t.optimizing}</span>
          <span className="ml-4 block text-retro-dim sm:ml-8">
            {t.complexity}.<span aria-hidden="true" className="soft-cursor ml-2 inline-block h-[0.65em] w-[0.17em] bg-retro-accent align-baseline" />
          </span>
        </h2>
      </div>

      <div className="relative max-w-2xl space-y-3 border-l-2 border-retro-border pl-4 text-base leading-relaxed text-retro-dark sm:pl-5 sm:text-lg">
        <p>{t.introduction}</p>
        <p>{t.researchSummary}</p>
      </div>

      <div className="flex flex-wrap gap-3 pt-1 sm:gap-4">
        <button type="button" onClick={() => onNavigate('research')} className="action-primary">
          {t.readPapers}<ArrowRight size={16} aria-hidden="true" />
        </button>
        <button type="button" onClick={() => onNavigate('contact')} className="action-secondary">
          {t.contactMe}<Mail size={16} aria-hidden="true" />
        </button>
      </div>
    </section>
  );
};
