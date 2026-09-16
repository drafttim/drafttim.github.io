import type { SectionId, Language } from '../types';
import { navigationItems } from '../data/navigation';
import { FolderOpen, BookOpen, Grid, Mail } from 'lucide-react';

interface NavBarProps {
  activeSection: SectionId;
  onNavigate: (id: SectionId) => void;
  language: Language;
}

const icons = { overview: Grid, research: BookOpen, projects: FolderOpen, contact: Mail };

export const NavBar = ({ activeSection, onNavigate, language }: NavBarProps) => (
  <ul className="grid grid-cols-4 gap-1 lg:grid-cols-1 lg:gap-3">
    {navigationItems.map((item, index) => {
      const active = activeSection === item.id;
      const Icon = icons[item.id];
      const label = language === 'zh' ? item.label.zh.split(' ')[0] : item.label.en;
      return (
        <li key={item.id} className="min-w-0">
          <a
            href={'#' + item.id}
            aria-current={active ? 'page' : undefined}
            onClick={event => {
              if (event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
              event.preventDefault();
              onNavigate(item.id);
            }}
            className={'group relative flex min-h-12 flex-col items-center justify-center gap-0.5 px-1 py-2 transition-colors lg:min-h-16 lg:flex-row lg:justify-start lg:gap-3 lg:px-3 ' +
              (active ? 'bg-retro-surface/80 text-retro-dark shadow-machine-sm' : 'text-retro-dim hover:bg-retro-surface/40 hover:text-retro-dark')}
          >
            <span aria-hidden="true" className={'hidden h-8 w-8 shrink-0 items-center justify-center border lg:flex ' + (active ? 'border-retro-dark bg-retro-dark text-white' : 'border-retro-border')}>
              <Icon size={15} />
            </span>
            <span className="min-w-0 text-center lg:text-left">
              <span className={'block font-mono text-[11px] leading-4 tracking-wider lg:text-xs ' + (active ? 'text-retro-ink' : 'text-retro-dim')}>
                0{index + 1}<span className="hidden lg:inline"> //</span>
              </span>
              <span className="block text-[13px] font-semibold leading-5 sm:text-sm lg:text-base">
                {label}<span className="hidden text-sm lg:inline">{language === 'zh' ? ' ' + item.label.en : ''}</span>
              </span>
            </span>
            {active && <span aria-hidden="true" className="absolute bottom-0 left-1/2 h-0.5 w-5 -translate-x-1/2 bg-retro-accent lg:bottom-auto lg:left-0 lg:top-1/2 lg:h-1.5 lg:w-1.5 lg:-translate-y-1/2" />}
          </a>
        </li>
      );
    })}
  </ul>
);
