import { Globe, MapPin } from 'lucide-react';
import { overviewContent } from '../../content/overview';
import type { Language } from '../../types';
import { ProfilePhoto } from './ProfilePhoto';

interface IdentityBlockProps {
  language: Language;
  onLanguageChange: (lang: Language) => void;
}

export const IdentityBlock = ({ language, onLanguageChange }: IdentityBlockProps) => {
  const t = overviewContent[language];
  const zh = language === 'zh';
  return (
    <div className="identity-block">
      <ProfilePhoto />
      <div className="identity-text">
        <h1>
          <span lang={zh ? 'zh-CN' : 'en'}>{zh ? '刘骁驰' : 'Xiaochi Liu'}</span>{' '}
          <span lang={zh ? 'en' : 'zh-CN'}>{zh ? 'Xiaochi Liu' : '刘骁驰'}</span>
        </h1>
        <p>{t.institution}</p>
        <p>{t.studentStatus}</p>
        <p className="identity-location" lang="en"><MapPin size={13} aria-hidden="true" />Shenzhen China</p>
      </div>
      <button
        type="button"
        onClick={() => onLanguageChange(zh ? 'en' : 'zh')}
        aria-label={zh ? 'Switch to English' : '切换到中文'}
        className="language-toggle"
      >
        <Globe size={14} aria-hidden="true" />{zh ? 'EN' : 'CN'}
      </button>
    </div>
  );
};
