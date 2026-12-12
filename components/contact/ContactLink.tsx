import type { ReactNode } from 'react';
import { Check, Copy, ExternalLink } from 'lucide-react';

interface ContactLinkProps {
  icon: ReactNode;
  label: string;
  value: string;
  href?: string;
  action?: () => void;
  status: string;
  isCopied?: boolean;
  ariaLabel?: string;
}

export const ContactLink = ({ icon, label, value, href, action, status, isCopied, ariaLabel }: ContactLinkProps) => {
  const content = (
    <span className="contact-link flex min-w-0 flex-wrap items-center gap-3 p-5 bg-retro-paper border border-retro-border group-hover:border-retro-accent group-focus-visible:border-retro-accent transition-colors relative">
      <span className={'w-10 h-10 shrink-0 flex items-center justify-center border ' + (isCopied ? 'bg-retro-surface border-retro-ink text-retro-ink' : 'bg-retro-bg border-retro-border text-retro-dark')}>
        {isCopied ? <Check size={18} aria-hidden="true" /> : icon}
      </span>
      <span className="flex-1 min-w-0">
        <span className="block text-xs font-mono text-retro-dim uppercase tracking-wider mb-1">{label}</span>
        <span className="contact-value block font-semibold leading-relaxed text-retro-dark [overflow-wrap:anywhere]">{value}</span>
      </span>
      <span className="w-full flex justify-end items-center gap-2">
        <span className={'font-mono text-xs border px-2 py-1 ' + (isCopied ? 'border-retro-ink text-retro-ink' : 'border-retro-border text-retro-dark')}>{status}</span>
        {!isCopied && (href ? <ExternalLink size={14} aria-hidden="true" /> : <Copy size={14} aria-hidden="true" />)}
      </span>
    </span>
  );

  return href ? (
    <a href={href} target="_blank" rel="noopener noreferrer" aria-label={ariaLabel} className="block w-full min-w-0 text-left group">{content}</a>
  ) : (
    <button type="button" onClick={action} aria-label={ariaLabel} className="block w-full min-w-0 text-left group">{content}</button>
  );
};
