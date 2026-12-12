import type { ReactNode } from 'react';
import { ArrowUpRight } from 'lucide-react';
import type { SectionId, Language } from '../types';
import { NavBar } from './NavBar';
import { IdentityBlock } from './layout/IdentityBlock';
import { LayoutBackground, SectionHeader } from './layout/LayoutDecorations';
import { TapeBarcode } from './tape/TapeBarcode';
import { TapeProvider } from './tape/TapeContext';

interface LayoutProps {
  children: ReactNode;
  activeSection: SectionId;
  onNavigate: (id: SectionId) => void;
  language: Language;
  onLanguageChange: (lang: Language) => void;
}

export const Layout = ({ children, activeSection, onNavigate, language, onLanguageChange }: LayoutProps) => (
  <TapeProvider section={activeSection}>
    <LayoutBackground />
    <div className="site-layout" lang={language === 'zh' ? 'zh-CN' : 'en'}>
      <aside className="site-sidebar">
        <IdentityBlock language={language} onLanguageChange={onLanguageChange} />
        <nav className="site-nav" aria-label={language === 'zh' ? '主导航' : 'Main navigation'}>
          <NavBar activeSection={activeSection} onNavigate={onNavigate} language={language} />
        </nav>
        <div className="sidebar-mark">
          <TapeBarcode language={language} enabled={activeSection === 'overview'} />
        </div>
      </aside>
      <main id="main-content" className="site-main">
        <SectionHeader activeSection={activeSection} />
        {children}
        <footer className="archive-footer">
          <span>XL &nbsp;/&nbsp; BNU</span>
          <a target="_blank" rel="noopener noreferrer" href="https://github.com/drafttim">
            GitHub <ArrowUpRight size={15} aria-hidden="true" />
          </a>
        </footer>
      </main>
    </div>
  </TapeProvider>
);
