import type { MouseEvent, ReactNode } from 'react';

interface ExpandableCardProps {
  className?: string;
  children: ReactNode;
}

const interactiveElements = 'a, button, input, select, textarea, label, summary, audio, video, [role="button"], [role="link"], [tabindex], [contenteditable]:not([contenteditable="false"])';

/** Keep native controls and text selection available across the whole card. */
export function isCardClick(event: MouseEvent<HTMLElement>) {
  if (event.defaultPrevented || event.button !== 0 || !(event.target instanceof Element)) return false;
  if (event.target.closest(interactiveElements)) return false;

  const selection = window.getSelection();
  return !selection || selection.isCollapsed || !selection.containsNode(event.currentTarget, true);
}

export function ExpandableCard({ className = '', children }: ExpandableCardProps) {
  const openDetails = (event: MouseEvent<HTMLElement>) => {
    if (!isCardClick(event)) return;
    const trigger = event.currentTarget.querySelector<HTMLButtonElement>('button[data-card-trigger]:not([disabled])');
    // Keep one native keyboard target and return focus there after the dialog closes.
    trigger?.focus({ preventScroll: true });
    trigger?.click();
  };

  return (
    <article className={`expandable-card ${className}`} onClick={openDetails}>
      {children}
    </article>
  );
}
