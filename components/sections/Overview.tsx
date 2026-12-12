import React, { useState } from 'react';
import { ArrowUpRight } from 'lucide-react';

import type { SectionId, Language } from '../../types';
import { overviewContent } from '../../content/overview';
import { InfoCard } from '../overview/InfoCard';
import { FeaturedCards } from '../overview/FeaturedCards';
import { OverviewHero } from '../overview/OverviewHero';
import { OverviewActivity } from '../overview/OverviewActivity';
import { createOverviewCards } from '../overview/overviewCards';
import { Dialog } from '../ui/Dialog';

interface OverviewProps {
  onNavigate: (id: SectionId) => void;
  language: Language;
}

export const Overview: React.FC<OverviewProps> = ({ onNavigate, language }) => {
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const t = overviewContent[language];
  const cardData = createOverviewCards(t);
  const selectedCard = cardData.find(card => card.id === selectedId);

  return (
    <div className="overview">
      <OverviewHero language={language} onNavigate={onNavigate} />
      <FeaturedCards language={language} onNavigate={onNavigate} />

      <div className="card-grid">
        {cardData.map(card => (
          <InfoCard key={card.id} title={card.title} code={card.code}>
            <div className="flex-1">{card.content}</div>
            <button
              type="button"
              data-card-trigger
              onClick={() => setSelectedId(card.id)}
              aria-label={`${t.viewDetails}: ${card.title}`}
              aria-haspopup="dialog"
              className="card-link mt-6 w-full"
            >
              <span>{t.viewDetails}</span>
              <ArrowUpRight size={16} aria-hidden="true" />
            </button>
          </InfoCard>
        ))}
      </div>

      <Dialog
        open={Boolean(selectedCard)}
        onClose={() => setSelectedId(null)}
        title={selectedCard?.title ?? t.viewDetails}
        size="md"
        language={language}
      >
        {selectedCard && (
          <>
            <div className="mb-6 flex flex-wrap items-baseline justify-between gap-3 border-b border-dashed border-retro-border pb-4 pr-8">
              <h3 className="text-xl font-bold uppercase tracking-wide text-retro-dark">{selectedCard.title}</h3>
              <span className="font-mono text-xs font-bold text-retro-ink">REF_{selectedCard.code}</span>
            </div>
            <div className="leading-relaxed text-retro-dark">
              {selectedCard.content}
              {selectedCard.details}
            </div>
          </>
        )}
      </Dialog>

      <OverviewActivity language={language} />
    </div>
  );
};

export default Overview;
