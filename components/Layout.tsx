import type { ReactNode } from 'react';
import type { SectionId, Language } from '../types';
import { NavBar } from './NavBar';
import { IdentityBlock } from './layout/IdentityBlock';
import { LayoutBackground, SectionHeader, SystemStatus } from './layout/LayoutDecorations';
import { TapePlayer } from './layout/TapePlayer';

interface LayoutProps {
  children: ReactNode;
  activeSection: SectionId;
  onNavigate: (id: SectionId) => void;
  language: Language;
  onLanguageChange: (lang: Language) => void;
}

export const Layout = ({ children, activeSection, onNavigate, language, onLanguageChange }: LayoutProps) => (
  <div className="relative min-h-screen">
    <LayoutBackground />
    <div className="site-layout relative">
      <aside className="site-sidebar">
        <IdentityBlock language={language} onLanguageChange={onLanguageChange} />
        <nav className="site-nav" aria-label={language === 'zh' ? '主导航' : 'Main navigation'}>
          <NavBar activeSection={activeSection} onNavigate={onNavigate} language={language} />
        </nav>
        <div className="mt-8 hidden border-t border-retro-border/50 pt-6 lg:block" aria-hidden="true">
          <TapePlayer />
          <SystemStatus />
        </div>
      </aside>
      <main id="main-content" className="site-main">
        <SectionHeader activeSection={activeSection} />
        {children}
      </main>
    </div>
  </div>
);
