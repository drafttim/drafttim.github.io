import type { MouseEvent, ReactNode } from 'react';

interface ExpandableCardProps {
  className?: string;
  children: ReactNode;
}

const interactiveElements = 'a, button, input, select, textarea, label, summary, audio, video, [role="button"], [role="link"], [tabindex], [contenteditable]:not([contenteditable="false"])';

/** Extend the native details button to the card while preserving links and text selection. */
export function ExpandableCard({ className = '', children }: ExpandableCardProps) {
  const openDetails = (event: MouseEvent<HTMLElement>) => {
    if (event.defaultPrevented || event.button !== 0 || !(event.target instanceof Element)) return;
    if (event.target.closest(interactiveElements)) return;

    const selection = window.getSelection();
    if (selection && !selection.isCollapsed && selection.containsNode(event.currentTarget, true)) return;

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
