import { useEffect, useRef, useState } from 'react';
import { Github, AtSign, Activity, QrCode } from 'lucide-react';
import type { Language } from '../../types';
import { contactContent } from '../../content/contact';
import { ContactLink } from '../contact/ContactLink';
import { IdentityCard } from '../contact/IdentityCard';
import { StatusWidget } from '../contact/StatusWidget';
import { Dialog } from '../ui/Dialog';
import wechat from '../src/assets/wechat.png';

interface ContactProps {
  language: Language;
}

const email = 'xiaochiliu@mail.bnu.edu.cn';
type CopyState = 'idle' | 'pending' | 'copied' | 'failed';

export const Contact = ({ language }: ContactProps) => {
  const [copyState, setCopyState] = useState<CopyState>('idle');
  const [showQR, setShowQR] = useState(false);
  const feedbackTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const copyRequest = useRef(0);
  const t = contactContent[language];

  useEffect(() => () => {
    copyRequest.current += 1;
    if (feedbackTimer.current !== null) clearTimeout(feedbackTimer.current);
  }, []);

  const handleCopy = async () => {
    const request = ++copyRequest.current;
    if (feedbackTimer.current !== null) clearTimeout(feedbackTimer.current);
    setCopyState('pending');
    try {
      if (!navigator.clipboard?.writeText) throw new Error('Clipboard unavailable');
      await navigator.clipboard.writeText(email);
      if (request !== copyRequest.current) return;
      setCopyState('copied');
      feedbackTimer.current = setTimeout(() => {
        if (request === copyRequest.current) setCopyState('idle');
      }, 3000);
    } catch {
      if (request === copyRequest.current) setCopyState('failed');
    }
  };

  const copyStatus = copyState === 'copied' ? t.copied : copyState === 'pending' ? t.copying : t.copyEmail;

  return (
    <div className="space-y-8 max-w-4xl relative min-h-[50vh]">
      <header className="flex flex-col sm:flex-row sm:justify-between sm:items-end gap-4 border-b-2 border-retro-dark pb-4">
        <div className="min-w-0">
          <h2 className="text-3xl font-bold uppercase tracking-tight break-words">{t.title}</h2>
          <p className="font-mono text-xs text-retro-dark mt-2">{t.subtitle}</p>
        </div>
        <StatusWidget language={language} />
      </header>

      <div className="grid grid-cols-1 xl:grid-cols-2 gap-8 pt-2">
        <div className="min-w-0 space-y-4">
          <IdentityCard language={language} />
          <button type="button" onClick={() => setShowQR(true)} className="action-secondary w-full justify-center" aria-haspopup="dialog">
            <QrCode size={17} aria-hidden="true" />
            {t.openQR}
          </button>
        </div>

        <div className="min-w-0 space-y-4">
          <div className="flex items-center gap-2 font-mono text-xs text-retro-dark uppercase tracking-widest mb-4">
            <Activity size={14} className="text-retro-accent" aria-hidden="true" />
            {t.freq}
          </div>
          <ContactLink
            icon={<AtSign size={18} aria-hidden="true" />}
            label={t.mailbox}
            value={email}
            action={handleCopy}
            status={copyStatus}
            isCopied={copyState === 'copied'}
            ariaLabel={t.copyEmail + ': ' + email}
          />
          <div className="min-h-6 text-sm leading-relaxed text-retro-dark" role="status" aria-live="polite" aria-atomic="true">
            {copyState === 'copied' && t.copySuccess}
            {copyState === 'failed' && t.copyFailure}
          </div>
          {copyState === 'failed' && (
            <label className="block text-xs font-mono text-retro-dark">
              {t.manualEmail}
              <input type="text" readOnly value={email} onFocus={event => event.currentTarget.select()} className="mt-2 w-full min-w-0 min-h-11 border border-retro-border bg-white px-3 text-sm text-retro-dark select-all" />
            </label>
          )}
          <ContactLink icon={<Github size={18} aria-hidden="true" />} label={t.repository} value="github.com/drafttim" href="https://github.com/drafttim" status={t.public} />
        </div>
      </div>

      <Dialog open={showQR} onClose={() => setShowQR(false)} title={t.digitalKey} size="sm" language={language}>
        <div className="flex flex-col items-center">
          <h3 className="text-xl font-bold uppercase tracking-widest text-retro-dark text-center">{t.digitalKey}</h3>
          <p className="text-sm leading-relaxed text-retro-dark text-center mt-3 mb-5">{t.scanInstruction}</p>
          <div className="bg-white p-2 border-2 border-dashed border-retro-border mb-6 max-w-full">
            <img src={wechat} alt={t.qrAlt} width={192} height={192} className="w-48 h-auto max-w-full" />
          </div>
          <div className="w-full space-y-3 font-mono text-xs text-retro-dark">
            <div className="flex flex-wrap justify-between gap-2 border-b border-dashed border-retro-border pb-2">
              <span>{t.type}</span><span className="font-bold text-retro-dark">WECHAT</span>
            </div>
            <div className="flex flex-wrap justify-between gap-2">
              <span>{t.wechatId}</span><span className="font-bold text-retro-dark">L1025036046</span>
            </div>
          </div>
        </div>
      </Dialog>
    </div>
  );
};
