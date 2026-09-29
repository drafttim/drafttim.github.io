import React, { useState } from 'react';
import type { Paper, Language } from '../../types';
import { Download, ExternalLink, Hash, ArrowUpRight } from 'lucide-react';
import { papers } from '../../data/research';
import { researchContent } from '../../content/research';
import { Dialog } from '../ui/Dialog';
import { ExpandableCard } from '../ui/ExpandableCard';

interface ResearchProps {
  language: Language;
}

export const Research: React.FC<ResearchProps> = ({ language }) => {
  const [selectedId, setSelectedId] = useState<number | null>(null);
  const t = researchContent[language];
  const selectedPaper = selectedId === null ? null : papers[selectedId];

  return (
    <div className="space-y-8 md:space-y-10 relative">
      <header className="section-heading">
        <h2 className="section-title">{t.title}</h2>
        <span className="section-kicker">{t.subtitle}</span>
      </header>

      <div className="space-y-8">
        {papers.map((paper, idx) => (
          <ExpandableCard key={paper.title} className="relative md:pl-6 group">
            <div aria-hidden="true" className="absolute left-0 top-0 bottom-0 w-px bg-retro-border hidden md:block" />
            <div aria-hidden="true" className="absolute -left-1 top-7 w-2 h-2 bg-retro-accent rounded-full hidden md:block" />

            <div className="bg-white border border-retro-border p-5 sm:p-7 lg:p-8 relative transition-colors hover:border-retro-dark">
              <div aria-hidden="true" className="absolute -top-2 right-6 w-24 h-5 bg-[#F0EFEB] border border-retro-border/40 rotate-1 flex items-center justify-center">
                <span className="text-[8px] font-mono text-retro-dim uppercase tracking-widest">{t.archive}</span>
              </div>

              <div className="flex flex-wrap items-center gap-x-3 gap-y-2 mb-5 font-mono">
                <span className="text-3xl font-bold text-retro-accent">{paper.year}</span>
                <span className="bg-retro-primary/10 text-retro-primary px-2.5 py-1 text-xs font-bold border border-retro-primary/20 uppercase tracking-wide">
                  {paper.conference}
                </span>
                <span className="text-xs text-retro-dark border-l border-retro-border pl-3">
                  {t.status}: {t.statusLabels[paper.status]}
                </span>
              </div>

              <h3 className="text-xl sm:text-2xl font-bold text-retro-dark leading-snug [overflow-wrap:anywhere]">
                {paper.title}
              </h3>
              <p className="text-sm text-retro-dark/80 leading-relaxed mt-3 [overflow-wrap:anywhere]">
                <span className="font-mono text-xs mr-2">{t.authors}:</span>
                {paper.authors.join(', ')}
              </p>
              <p className="text-retro-dark/90 leading-relaxed mt-5 line-clamp-4">
                {paper.abstract}
              </p>

              <div className="flex flex-wrap gap-x-4 gap-y-2 mt-5">
                {paper.tags.map(tag => (
                  <span key={tag} className="flex items-center text-xs font-mono text-retro-dark/70">
                    <Hash aria-hidden="true" size={12} className="mr-1 shrink-0" />{tag}
                  </span>
                ))}
              </div>

              <div className="mt-6 pt-5 border-t border-dashed border-retro-border flex flex-wrap gap-3">
                <button
                  type="button"
                  data-card-trigger
                  aria-haspopup="dialog"
                  aria-label={`${t.viewDetails}: ${paper.title}`}
                  className="action-primary"
                  onClick={() => setSelectedId(idx)}
                >
                  {t.viewDetails}<ArrowUpRight aria-hidden="true" size={16} />
                </button>
                <PaperLinks paper={paper} language={language} />
              </div>
            </div>
          </ExpandableCard>
        ))}
      </div>

      <Dialog open={selectedPaper !== null} onClose={() => setSelectedId(null)} title={selectedPaper?.title ?? t.title} size="lg" language={language}>
        {selectedPaper && <PaperDetails paper={selectedPaper} language={language} />}
      </Dialog>
    </div>
  );
};

interface PaperDetailsProps {
  paper: Paper;
  language: Language;
}

const PaperLinks: React.FC<PaperDetailsProps> = ({ paper, language }) => {
  const t = researchContent[language];

  return (
    <>
      {paper.pdfUrl && (
        <a href={paper.pdfUrl} target="_blank" rel="noopener noreferrer" className="action-secondary">
          <Download aria-hidden="true" size={16} />{t.download}
        </a>
      )}
      {paper.sourceUrl && (
        <a href={paper.sourceUrl} target="_blank" rel="noopener noreferrer" className="detail-link">
          <ExternalLink aria-hidden="true" size={16} />{t.viewArxiv}
        </a>
      )}
    </>
  );
};

const PaperDetails: React.FC<PaperDetailsProps> = ({ paper, language }) => {
  const t = researchContent[language];

  return (
    <div className="space-y-7 relative z-10">
      <div className="border-b border-dashed border-retro-border pb-6 space-y-4">
        <div className="flex flex-wrap items-center gap-x-3 gap-y-2 font-mono text-xs text-retro-dark/75">
          <span className="text-retro-ink font-bold">REF_{paper.year}</span>
          <span aria-hidden="true">//</span>
          <span className="uppercase tracking-wider">{paper.conference}</span>
          <span>{t.status}: {t.statusLabels[paper.status]}</span>
        </div>
        <h3 className="text-2xl sm:text-3xl font-bold text-retro-dark leading-snug [overflow-wrap:anywhere]">
          {paper.title}
        </h3>
        <p className="text-sm text-retro-dark/80 leading-relaxed [overflow-wrap:anywhere]">
          <span className="font-mono text-xs mr-2">{t.authors}:</span>{paper.authors.join(', ')}
        </p>
      </div>

      <div className="space-y-3 text-retro-dark/90 leading-relaxed">
        <h4 className="text-xs font-bold uppercase tracking-widest text-retro-dark">{t.abstract}</h4>
        <p>{paper.abstract}</p>
      </div>

      <div className="bg-retro-surface/30 p-4 border border-retro-border">
        <h4 className="text-xs font-bold uppercase tracking-widest mb-3 text-retro-dark/70">{t.keywords}</h4>
        <div className="flex flex-wrap gap-2">
          {paper.tags.map(tag => (
            <span key={tag} className="text-xs font-mono text-retro-dark bg-white px-2 py-1 border border-retro-border/50">#{tag}</span>
          ))}
        </div>
      </div>

      <div className="pt-5 border-t border-retro-border flex flex-wrap gap-3">
        <PaperLinks paper={paper} language={language} />
      </div>
    </div>
  );
};
