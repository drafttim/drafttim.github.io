import { ArrowUpRight, Check } from 'lucide-react';
import { overviewContent } from '../../content/overview';
import { projectList } from '../../data/projects';
import { papers } from '../../data/research';
import type { Language, SectionId } from '../../types';
import { trackNumbers, useTape, type Track } from '../tape/TapeContext';
import { isCardClick } from '../ui/ExpandableCard';
import { isMarked, WatermarkStrip } from '../tape/WatermarkStrip';

interface FeaturedProps {
  language: Language;
  onNavigate: (id: SectionId) => void;
}

export function FeaturedCards({ language, onNavigate }: FeaturedProps) {
  const t = overviewContent[language];
  const { stamps, cue, position, preview } = useTape();
  const paper = papers[0];
  const issue = paper.publication;
  const scanning = cue?.type === 'scan';

  function card(track: Track, title: string, action: string, content: React.ReactNode) {
    const paperScan = track === 'research' && scanning;
    const selected = cue?.type === 'track' && cue.track === track;
    const start = () => preview({ type: 'track', track });
    return (
      <article
        className="archive-card featured-card"
        data-track={track}
        data-active={selected || (paperScan && isMarked(position))}
        onClick={event => {
          if (event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
          if (isCardClick(event)) onNavigate(track);
        }}
        onPointerEnter={event => { if (event.pointerType === 'mouse') start(); }}
        onPointerLeave={event => {
          if (selected && !event.currentTarget.querySelector(':focus-visible')) preview(null);
        }}
        onFocus={event => { if (event.target.matches(':focus-visible')) start(); }}
        onBlur={() => { if (selected) preview(null); }}
      >
        <header className="card-heading">
          <h3>{title}</h3>
          {paperScan && <WatermarkStrip position={position} />}
          <span className="ref-code">
            {stamps[track] && <Check size={12} strokeWidth={3} aria-hidden="true" />}
            REF_{trackNumbers[track]}
          </span>
        </header>
        <div className="featured-content">{content}</div>
        <a
          className="card-link"
          href={'#' + track}
          onClick={event => {
            if (event.button !== 0 || event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
            event.preventDefault();
            onNavigate(track);
          }}
        >
          {action}<ArrowUpRight size={17} aria-hidden="true" />
        </a>
      </article>
    );
  }

  return (
    <div className="card-grid featured-grid">
      {card('research', t.featuredPaper, t.viewPaper, (
        <>
          <h4 lang="en">{paper.title}</h4>
          <p className="journal">
            {issue?.journal ?? paper.conference} &nbsp;/&nbsp; {paper.year}
            {issue && <> &nbsp;·&nbsp; {issue.volume} ({issue.issue}) &nbsp;{issue.article}</>}
          </p>
        </>
      ))}
      {card('projects', t.featuredProjects, t.browseProjects, (
        <ul className="project-index">
          {projectList.map(project => (
            <li key={project.shortName}>
              <b lang="en">{project.shortName}</b>
              <span>{project.topic[language]}</span>
            </li>
          ))}
        </ul>
      ))}
    </div>
  );
}
