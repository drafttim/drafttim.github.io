import type { ReactNode } from 'react';
import { ExpandableCard } from '../ui/ExpandableCard';

interface InfoCardProps {
  title: string;
  code: string;
  children: ReactNode;
}

export const InfoCard = ({ title, code, children }: InfoCardProps) => (
  <ExpandableCard className="archive-card">
    <header className="card-heading">
      <h3>{title}</h3>
      <span className="ref-code">REF_{code}</span>
    </header>
    <div className="mt-4 flex flex-1 flex-col text-sm leading-relaxed">
      {children}
    </div>
  </ExpandableCard>
);
