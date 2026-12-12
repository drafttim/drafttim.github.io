import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { MotionConfig, motion, useReducedMotion } from 'framer-motion';
import { AnalogOverlay } from './components/app/AnalogOverlay';
import { Layout } from './components/Layout';
import { Overview } from './components/sections/Overview';
import { Research } from './components/sections/Research';
import { Projects } from './components/sections/Projects';
import { Contact } from './components/sections/Contact';
import { navigationItems } from './data/navigation';
import type { SectionId, Language } from './types';

const LANGUAGE_KEY = 'portfolio.language';

function readSection(): SectionId {
  const hash = window.location.hash.slice(1);
  return navigationItems.find(item => item.id === hash)?.id ?? 'overview';
}

function readLanguage(): Language {
  try { return localStorage.getItem(LANGUAGE_KEY) === 'en' ? 'en' : 'zh'; }
  catch { return 'zh'; }
}

function focusContent() {
  const heading = document.querySelector<HTMLElement>('main h2');
  if (!heading) return;
  heading.setAttribute('tabindex', '-1');
  heading.focus({ preventScroll: true });
  if (heading.getBoundingClientRect().bottom + window.scrollY <= window.innerHeight) {
    window.scrollTo({ top: 0, behavior: 'auto' });
  } else {
    heading.scrollIntoView({ block: 'start', behavior: 'auto' });
  }
}

export default function App() {
  const [activeSection, setActiveSection] = useState<SectionId>(readSection);
  const [language, setLanguage] = useState<Language>(readLanguage);
  const [navigationRequest, setNavigationRequest] = useState(0);
  const pendingFocus = useRef(readSection() !== 'overview');
  const reduceMotion = useReducedMotion();

  useEffect(() => {
    const syncHash = () => {
      const section = readSection();
      if (window.location.hash !== '#' + section) {
        window.history.replaceState(null, '', '#' + section);
      }
      setActiveSection(section);
    };
    const handleHashChange = () => {
      pendingFocus.current = true;
      syncHash();
      setNavigationRequest(value => value + 1);
    };
    syncHash();
    window.addEventListener('hashchange', handleHashChange);
    return () => window.removeEventListener('hashchange', handleHashChange);
  }, []);

  useEffect(() => {
    document.documentElement.lang = language === 'zh' ? 'zh-CN' : 'en';
    document.title = navigationItems.find(item => item.id === activeSection)!.label[language] + ' // Xiaochi Liu';
    try { localStorage.setItem(LANGUAGE_KEY, language); } catch { /* The choice remains usable for this visit. */ }
  }, [language, activeSection]);

  useLayoutEffect(() => {
    if (!pendingFocus.current) return;
    const frame = requestAnimationFrame(() => {
      focusContent();
      pendingFocus.current = false;
    });
    return () => cancelAnimationFrame(frame);
  }, [activeSection, navigationRequest]);

  const navigate = (section: SectionId) => {
    pendingFocus.current = true;
    if (window.location.hash !== '#' + section) {
      window.location.hash = section;
    } else {
      setNavigationRequest(value => value + 1);
    }
  };

  return (
    <MotionConfig reducedMotion="user">
      <>
        <a className="skip-link" href="#main-content" onClick={event => { event.preventDefault(); focusContent(); }}>
          {language === 'zh' ? '跳到正文' : 'Skip to content'}
        </a>
        <AnalogOverlay />
        <Layout activeSection={activeSection} onNavigate={navigate} language={language} onLanguageChange={setLanguage}>
          <motion.div
            key={activeSection}
            initial={reduceMotion || navigationRequest === 0 ? false : { opacity: 0, y: 6 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: reduceMotion ? 0 : 0.2, ease: 'easeOut' }}
          >
            {activeSection === 'overview' && <Overview onNavigate={navigate} language={language} />}
            {activeSection === 'research' && <Research language={language} />}
            {activeSection === 'projects' && <Projects language={language} />}
            {activeSection === 'contact' && <Contact language={language} />}
          </motion.div>
        </Layout>
      </>
    </MotionConfig>
  );
}
