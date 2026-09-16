import type React from 'react';
import { ExpandableCard } from '../ui/ExpandableCard';

interface InfoCardProps {
  title: string;
  code: string;
  children: React.ReactNode;
}

export const InfoCard: React.FC<InfoCardProps> = ({ title, code, children }) => (
  <ExpandableCard className="group relative flex h-full min-w-0 flex-col border border-retro-border bg-white p-5 shadow-[4px_4px_0px_#E6E2D6] transition-colors hover:border-retro-accent sm:p-6">
      <div className="absolute top-0 left-0 w-1 h-1 bg-retro-dim/30 group-hover:bg-retro-accent transition-colors" />
      <div className="absolute top-0 right-0 w-1 h-1 bg-retro-dim/30 group-hover:bg-retro-accent transition-colors" />
      <div className="absolute bottom-0 left-0 w-1 h-1 bg-retro-dim/30 group-hover:bg-retro-accent transition-colors" />
      <div className="absolute bottom-0 right-0 w-1 h-1 bg-retro-dim/30 group-hover:bg-retro-accent transition-colors" />

      <div className="mb-4 flex items-start justify-between gap-3 border-b border-dashed border-retro-border pb-3">
          <h3 className="font-bold uppercase tracking-wider text-retro-dark">{title}</h3>
          <span className="shrink-0 font-mono text-xs text-retro-dark/70">REF_{code}</span>
      </div>
      <div className="flex flex-1 flex-col text-sm leading-relaxed text-retro-dark">
          {children}
      </div>
  </ExpandableCard>
);
