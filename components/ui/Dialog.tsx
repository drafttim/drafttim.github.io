import { useLayoutEffect, useId, useRef, type ReactNode } from 'react';
import { createPortal } from 'react-dom';
import { AnimatePresence, motion, useIsPresent, useReducedMotion } from 'framer-motion';
import { X } from 'lucide-react';
import type { Language } from '../../types';
import './dialog.css';

interface DialogProps {
  open: boolean;
  onClose: () => void;
  title: string;
  size?: 'sm' | 'md' | 'lg';
  children: ReactNode;
  language?: Language;
}

let scrollLocks = 0;
let previousOverflow = '';
let previousPadding = '';

function lockPageScroll() {
  if (scrollLocks++ === 0) {
    previousOverflow = document.body.style.overflow;
    previousPadding = document.body.style.paddingRight;
    const hasStableGutter = getComputedStyle(document.documentElement).scrollbarGutter.includes('stable');
    const scrollbarWidth = hasStableGutter ? 0 : window.innerWidth - document.documentElement.clientWidth;
    document.body.style.overflow = 'hidden';
    if (scrollbarWidth > 0) {
      const padding = Number.parseFloat(getComputedStyle(document.body).paddingRight) || 0;
      document.body.style.paddingRight = `${padding + scrollbarWidth}px`;
    }
  }
  return () => {
    if (--scrollLocks === 0) {
      document.body.style.overflow = previousOverflow;
      document.body.style.paddingRight = previousPadding;
    }
  };
}

/** Keep the last contents and native top-layer dialog mounted until the exit finishes. */
export function Dialog({ open, ...props }: DialogProps) {
  return createPortal(
    <AnimatePresence>
      {open && <DialogSurface {...props} />}
    </AnimatePresence>,
    document.body,
  );
}

function DialogSurface({ onClose, title, size = 'md', children, language }: Omit<DialogProps, 'open'>) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const closeRef = useRef<HTMLButtonElement>(null);
  const titleId = useId();
  const isPresent = useIsPresent();
  const reduceMotion = useReducedMotion();
  const isChinese = language ? language === 'zh' : document.documentElement.lang.startsWith('zh');
  const requestClose = () => { if (isPresent) onClose(); };

  const focusLastControl = () => {
    const controls = [...(dialogRef.current?.querySelectorAll<HTMLElement>('a[href], button:not([disabled]), input:not([disabled]):not([type="hidden"]), select:not([disabled]), textarea:not([disabled]), summary, video[controls], [tabindex]:not([tabindex="-1"]):not([data-dialog-focus-guard])') ?? [])]
      .filter(element => element.tabIndex >= 0 && !element.closest('[inert]') && element.getClientRects().length > 0 && getComputedStyle(element).visibility !== 'hidden');
    (controls.at(-1) ?? closeRef.current)?.focus({ preventScroll: true });
  };

  useLayoutEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;
    const opener = document.activeElement instanceof HTMLElement ? document.activeElement : null;
    const unlockPageScroll = lockPageScroll();
    dialog.showModal();
    closeRef.current?.focus({ preventScroll: true });
    return () => {
      if (dialog.open) dialog.close();
      unlockPageScroll();
      if (opener?.isConnected) opener.focus({ preventScroll: true });
    };
  }, []);

  return (
    <motion.dialog
      ref={dialogRef}
      aria-labelledby={titleId}
      aria-modal="true"
      className={`retro-dialog retro-dialog--${size}`}
      data-state={isPresent ? 'open' : 'closing'}
      initial={reduceMotion ? false : { opacity: 0, scale: 0.95, y: 20 }}
      animate={{ opacity: 1, scale: 1, y: 0 }}
      exit={{ opacity: 0, scale: reduceMotion ? 1 : 0.95, y: reduceMotion ? 0 : 20 }}
      transition={{ duration: reduceMotion ? 0 : 0.3, ease: 'easeOut' }}
      onCancel={event => { event.preventDefault(); requestClose(); }}
      onClick={event => {
        if (event.target !== event.currentTarget) return;
        const bounds = event.currentTarget.getBoundingClientRect();
        if (event.clientX < bounds.left || event.clientX > bounds.right || event.clientY < bounds.top || event.clientY > bounds.bottom) requestClose();
      }}
    >
      {/* Guards wrap focus without interrupting native video controls' internal Tab order. */}
      <span tabIndex={0} data-dialog-focus-guard className="sr-only" onFocus={focusLastControl} />
      <h2 id={titleId} className="sr-only">{title}</h2>
      <div className="retro-dialog__tape" aria-hidden="true" />
      <button ref={closeRef} autoFocus type="button" onClick={requestClose} aria-label={isChinese ? '关闭弹窗' : 'Close dialog'} className="retro-dialog__close">
        <X size={21} aria-hidden="true" />
      </button>
      <div className="retro-dialog__body">{children}</div>
      <span tabIndex={0} data-dialog-focus-guard className="sr-only" onFocus={() => closeRef.current?.focus({ preventScroll: true })} />
    </motion.dialog>
  );
}
