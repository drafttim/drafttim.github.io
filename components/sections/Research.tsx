import { Fragment, useState } from 'react';
import { Download, ExternalLink, ArrowUpRight, Quote } from 'lucide-react';
import type { Paper, Language } from '../../types';
import { papers } from '../../data/research';
import { researchContent } from '../../content/research';
import { Citation } from '../research/Citation';
import { WatermarkExample } from '../research/WatermarkExample';
import { useTape } from '../tape/TapeContext';
import { Dialog } from '../ui/Dialog';
import { ExpandableCard } from '../ui/ExpandableCard';

interface PaperProps {
  paper: Paper;
  language: Language;
}

export function Research({ language }: { language: Language }) {
  const [selectedId, setSelectedId] = useState<number | null>(null);
  const [citation, setCitation] = useState<Paper | null>(null);
  const { collect } = useTape();
  const t = researchContent[language];
  const selectedPaper = selectedId === null ? null : papers[selectedId];

  return (
    <div className="relative space-y-8 md:space-y-10">
      <header className="section-heading">
        <h2 className="section-title">{t.title}</h2>
        <span className="section-kicker">{t.subtitle}</span>
      </header>
      <div className="paper-timeline">
        {papers.map((paper, idx) => (
          <ExpandableCard key={paper.title} className="paper-file">
            <span aria-hidden="true" className="archive-tape">{t.archive}</span>
            <div className="mb-5 flex flex-wrap items-center gap-x-3 gap-y-2 font-mono">
              <span className="text-3xl font-bold text-retro-ink">{paper.year}</span>
              <span className="status-label">{paper.conference}</span>
              <span className="border-l border-retro-border pl-3 text-sm text-retro-dim">
                {t.status} &nbsp;{t.statusLabels[paper.status]}
              </span>
            </div>
            <PaperHeading paper={paper} language={language} />
            <p className="mt-5 leading-relaxed text-retro-dim">
              {paper.summary?.[language] ?? paper.abstract}
            </p>
            <div className="mt-5 flex flex-wrap gap-x-5 gap-y-2 font-mono text-sm text-retro-dim">
              {paper.tags.map(tag => <span key={tag}><span className="mr-1 text-retro-ink">#</span>{tag}</span>)}
            </div>
            <div className="mt-6 flex flex-wrap gap-x-3 gap-y-2 border-t border-dashed border-retro-border pt-5">
              <button
                type="button"
                data-card-trigger
                aria-haspopup="dialog"
                aria-label={`${t.viewDetails}: ${paper.title}`}
                className="action-primary"
                onClick={() => {
                  setSelectedId(idx);
                  collect('research');
                }}
              >
                {t.viewDetails}<ArrowUpRight aria-hidden="true" size={16} />
              </button>
              <PaperLinks paper={paper} language={language} />
              {paper.publication && (
                <button type="button" aria-haspopup="dialog" className="detail-link" onClick={() => setCitation(paper)}>
                  <Quote size={15} aria-hidden="true" />BibTeX
                </button>
              )}
            </div>
          </ExpandableCard>
        ))}
      </div>

      <Dialog open={selectedPaper !== null} onClose={() => setSelectedId(null)} title={selectedPaper?.title ?? t.title} size="lg" language={language}>
        {selectedPaper && <PaperDetails paper={selectedPaper} language={language} />}
      </Dialog>
      <Dialog open={citation !== null} onClose={() => setCitation(null)} title={t.cite} size="md" language={language}>
        {citation && <Citation paper={citation} language={language} />}
      </Dialog>
    </div>
  );
}

function PaperHeading({ paper, language }: PaperProps) {
  const t = researchContent[language];
  const equal = paper.publication?.equalContributors;
  return (
    <>
      <h3 className="paper-title" lang="en">{paper.title}</h3>
      <p className="mt-3 flex flex-wrap items-baseline gap-x-3 gap-y-1 text-sm leading-relaxed text-retro-dim">
        <span className="font-mono">{t.authors}</span>
        <span lang="en">
          {paper.authors.map((author, index) => (
            <Fragment key={author}>
              {index > 0 && ', '}
              {author === 'Xiaochi Liu' ? <strong className="text-retro-dark">{author}</strong> : author}
              {equal?.includes(author) && <sup>†</sup>}
            </Fragment>
          ))}
        </span>
        {Boolean(equal?.length) && <span className="text-xs">† {t.equalContribution}</span>}
      </p>
    </>
  );
}

function PaperLinks({ paper, language }: PaperProps) {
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
      {paper.publication && (
        <a href={`https://doi.org/${paper.publication.doi}`} target="_blank" rel="noopener noreferrer" className="detail-link">
          DOI <ArrowUpRight aria-hidden="true" size={16} />
        </a>
      )}
    </>
  );
}

function PaperDetails({ paper, language }: PaperProps) {
  const t = researchContent[language];
  const issue = paper.publication;
  return (
    <div className="space-y-6">
      <div>
        <div className="mb-4 flex flex-wrap items-center gap-x-3 gap-y-2 font-mono text-sm text-retro-dim">
          <span className="font-bold text-retro-ink">REF_{paper.year}</span>
          <span>{issue ? `${issue.journal} · ${issue.volume} (${issue.issue}) · ${issue.article}` : paper.conference}</span>
          <span>{t.status} &nbsp;{t.statusLabels[paper.status]}</span>
        </div>
        <PaperHeading paper={paper} language={language} />
      </div>
      {issue?.exampleUrl && <WatermarkExample language={language} url={issue.exampleUrl} />}
      <div className="space-y-3 leading-relaxed">
        <h4 className="font-bold">{t.abstract}</h4>
        <p lang="en">{paper.abstract}</p>
      </div>
      <div className="flex flex-wrap items-center gap-3">
        <h4 className="text-sm font-bold">{t.keywords}</h4>
        {paper.tags.map(tag => <span key={tag} className="font-mono text-sm text-retro-dim">#{tag}</span>)}
      </div>
      <div className="flex flex-wrap gap-3 border-t border-dashed border-retro-border pt-5">
        <PaperLinks paper={paper} language={language} />
      </div>
    </div>
  );
}
