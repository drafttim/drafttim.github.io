import { ArrowRight, Mail } from 'lucide-react';
import { overviewContent } from '../../content/overview';
import type { Language, SectionId } from '../../types';
import { TapePlayer } from '../layout/TapePlayer';
import { TapeBarcode } from '../tape/TapeBarcode';
import { useTape } from '../tape/TapeContext';

interface OverviewHeroProps {
  language: Language;
  onNavigate: (id: SectionId) => void;
}

export function OverviewHero({ language, onNavigate }: OverviewHeroProps) {
  const t = overviewContent[language];
  const { back } = useTape();

  return (
    <section className="hero" aria-labelledby="overview-title" data-back={back}>
      <div className="hero-field">
        {t.field}
        <TapeBarcode language={language} />
      </div>
      <h2 id="overview-title" tabIndex={-1}>
        <span>{t.optimizing}{language === 'en' && <small> and</small>}</span>{' '}
        <span>
          {t.complexity}
          <svg className="title-cursor" viewBox="0 0 12 68" aria-hidden="true">
            <path
              className="caret"
              d="M6 81 V-21 C6 -47 -20 -53 -47 -80
                 C-62 -95 -72 -103 -85 -98 C-105 -90 -96 -55 -74 -60
                 C-52 -64 -36 -104 -15 -104 C11 -104 16 -69 -5 -63
                 C-19 -59 -32 -65 -47 -80"
            />
          </svg>
        </span>
      </h2>
      <TapePlayer language={language} />
      <div className="hero-summary">
        <p>{t.introduction}</p>
        <p>{t.researchSummary}</p>
      </div>
      <div className="hero-actions">
        <button type="button" onClick={() => onNavigate('research')} className="action-primary">
          {t.readPapers}<ArrowRight size={17} aria-hidden="true" />
        </button>
        <button type="button" onClick={() => onNavigate('contact')} className="action-secondary">
          {t.contactMe}<Mail size={16} aria-hidden="true" />
        </button>
      </div>
    </section>
  );
}
