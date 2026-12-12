import React, { useState } from 'react';
import type { Project, Language } from '../../types';
import { Github, Folder, ArrowUpRight, Terminal, Cpu, Target, PlayCircle } from 'lucide-react';
import { projectList } from '../../data/projects';
import { projectsContent } from '../../content/projects';
import { Dialog } from '../ui/Dialog';
import { ExpandableCard } from '../ui/ExpandableCard';
import { useTape } from '../tape/TapeContext';

interface ProjectsProps {
  language: Language;
}

export const Projects: React.FC<ProjectsProps> = ({ language }) => {
  const [selectedId, setSelectedId] = useState<number | null>(null);
  const { collect } = useTape();
  const t = projectsContent[language];
  const selectedProject = selectedId === null ? null : projectList[selectedId];

  return (
    <div className="space-y-8 md:space-y-10 relative">
      <header className="section-heading">
        <h2 className="section-title">{t.title}</h2>
        <span className="section-kicker">{t.subtitle}</span>
      </header>

      <div className="card-grid project-deck">
        {projectList.map((project, idx) => (
          <ExpandableCard key={project.title.en} className="project-file">
            <div className="flex h-full flex-col">
              <div className="flex justify-between items-start gap-3 mb-5">
                <div aria-hidden="true" className="p-3 bg-retro-bg border border-retro-border text-retro-ink">
                  <Folder size={22} strokeWidth={1.65} />
                </div>
                <ProjectStatus project={project} language={language} />
              </div>

              <h3 className="mb-3 text-xl font-bold leading-snug tracking-tight text-retro-dark [overflow-wrap:anywhere] xl:text-2xl">
                {project.title[language]}
              </h3>
              <p className="mb-6 flex-1 leading-relaxed text-retro-dim">
                {project.description[language]}
              </p>

              <div className="space-y-5 border-t border-dashed border-retro-border pt-5">
                <div className="flex flex-wrap gap-2">
                  {project.tech.map(tech => (
                    <span key={tech} className="text-xs font-mono text-retro-dim bg-retro-bg px-2 py-1 border border-retro-border/60 [overflow-wrap:anywhere]">
                      {tech}
                    </span>
                  ))}
                </div>
                <div className="flex flex-wrap items-center gap-x-3 gap-y-2">
                  <button
                    type="button"
                    data-card-trigger
                    aria-haspopup="dialog"
                    aria-label={`${t.viewDetails}: ${project.title[language]}`}
                    className="action-primary"
                    onClick={() => {
                      setSelectedId(idx);
                      collect('projects');
                    }}
                  >
                    {t.viewDetails}<ArrowUpRight aria-hidden="true" size={16} />
                  </button>
                  <ProjectLinks project={project} language={language} compact />
                </div>
              </div>
            </div>
          </ExpandableCard>
        ))}
      </div>

      <Dialog open={selectedProject !== null} onClose={() => setSelectedId(null)} title={selectedProject?.title[language] ?? t.title} size="lg" language={language}>
        {selectedProject && <ProjectDetails project={selectedProject} language={language} />}
      </Dialog>
    </div>
  );
};

interface ProjectDetailsProps {
  project: Project;
  language: Language;
}

const ProjectStatus: React.FC<ProjectDetailsProps> = ({ project, language }) => (
  <span className="status-label" data-status={project.status}>
    {projectsContent[language].statusLabels[project.status]}
  </span>
);

const ProjectLinks: React.FC<ProjectDetailsProps & { compact?: boolean }> = ({ project, language, compact }) => {
  const t = projectsContent[language];
  return (
    <>
      {project.repoUrl && (
        <a href={project.repoUrl} target="_blank" rel="noopener noreferrer" className={compact ? 'detail-link' : 'action-primary'}>
          <Github aria-hidden="true" size={16} />{t.viewRepo}
        </a>
      )}
      {project.demoUrl && (
        <a href={project.demoUrl} target="_blank" rel="noopener noreferrer" className={compact ? 'detail-link' : 'action-secondary'}>
          <ArrowUpRight aria-hidden="true" size={16} />{t.liveDemo}
        </a>
      )}
    </>
  );
};

const ProjectDetails: React.FC<ProjectDetailsProps> = ({ project, language }) => {
  const t = projectsContent[language];

  return (
    <div className="space-y-7">
      <div className="border-b border-dashed border-retro-border pb-6 space-y-4">
        <ProjectStatus project={project} language={language} />
        <img src={project.artwork} alt="" width={416} height={143} className="project-art" />
        <h3 className="text-2xl sm:text-3xl font-bold text-retro-dark leading-snug tracking-tight [overflow-wrap:anywhere]">
          {project.title[language]}
        </h3>
        <div className="flex gap-2 flex-wrap">
          {project.tech.map(tech => (
            <span key={tech} className="text-xs font-mono text-retro-primary border border-retro-primary/20 px-2 py-1 [overflow-wrap:anywhere]">{tech}</span>
          ))}
        </div>
      </div>

      {project.details?.videoUrl && (
        <div className="relative bg-retro-dark border border-retro-border p-1">
          <div className="bg-retro-dark text-white text-xs font-mono px-2 py-2 tracking-widest flex items-center gap-2">
            <PlayCircle aria-hidden="true" size={14} />{t.demoTape}
          </div>
          <div className="aspect-video w-full bg-black overflow-hidden relative">
            <video controls playsInline preload="none" aria-label={`${project.title[language]} — ${t.liveDemo}`} className="w-full h-full object-contain" src={project.details.videoUrl} />
          </div>
        </div>
      )}

      <div className="grid md:grid-cols-2 gap-7 md:gap-8">
        <div className="space-y-3">
          <h4 className="font-mono text-xs text-retro-dark/75 uppercase tracking-widest flex items-center gap-2">
            <Target aria-hidden="true" size={14} />{t.problem}
          </h4>
          <p className="text-retro-dark/90 leading-relaxed border-l-2 border-retro-border pl-4">
            {project.details?.problem[language] || project.description[language]}
          </p>
        </div>
        {project.details?.solution && (
          <div className="space-y-3">
            <h4 className="font-mono text-xs text-retro-dark/75 uppercase tracking-widest flex items-center gap-2">
              <Cpu aria-hidden="true" size={14} />{t.solution}
            </h4>
            <p className="text-retro-dark/90 leading-relaxed border-l-2 border-retro-accent pl-4">
              {project.details.solution[language]}
            </p>
          </div>
        )}
      </div>

      {project.details?.features && (
        <div className="bg-retro-surface/30 p-5 border border-retro-border relative overflow-hidden">
          <div aria-hidden="true" className="absolute top-0 right-0 p-4 opacity-5 pointer-events-none"><Terminal size={100} /></div>
          <h4 className="font-mono text-xs text-retro-dark uppercase tracking-widest mb-4 flex items-center gap-2 relative z-10">
            <Terminal aria-hidden="true" size={14} />{t.capabilities}
          </h4>
          <ul className="grid grid-cols-1 md:grid-cols-2 gap-y-3 gap-x-6 relative z-10">
            {project.details.features[language].map(feature => (
              <li key={feature} className="flex items-start gap-3 text-sm leading-relaxed text-retro-dark/90">
                <span aria-hidden="true" className="mt-2 w-1.5 h-1.5 bg-retro-accent shrink-0" />
                <span className="min-w-0 [overflow-wrap:anywhere]">{feature}</span>
              </li>
            ))}
          </ul>
        </div>
      )}

      {(project.repoUrl || project.demoUrl) && (
        <div className="pt-5 border-t border-retro-border flex flex-wrap gap-3">
          <ProjectLinks project={project} language={language} />
        </div>
      )}
    </div>
  );
};
