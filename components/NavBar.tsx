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
  <ul>
    {navigationItems.map(item => {
      const Icon = icons[item.id];
      return (
        <li key={item.id}>
          <a
            href={'#' + item.id}
            aria-current={activeSection === item.id ? 'page' : undefined}
            onClick={event => {
              if (event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
              event.preventDefault();
              onNavigate(item.id);
            }}
          >
            <Icon size={16} strokeWidth={1.55} aria-hidden="true" />
            {language === 'zh' ? (
              <span>{item.label.zh.split(' ')[0]} <small lang="en">{item.label.en}</small></span>
            ) : <span>{item.label.en}</span>}
          </a>
        </li>
      );
    })}
  </ul>
);
