import { Battery, Cpu, Wifi } from 'lucide-react';
import type { SectionId } from '../../types';

export const LayoutBackground = () => (
  <div aria-hidden="true">
    <div className="pointer-events-none fixed inset-0 -z-10 opacity-[0.022]" style={{
      backgroundImage: 'linear-gradient(#2A2A2A 1px, transparent 1px), linear-gradient(90deg, #2A2A2A 1px, transparent 1px)',
      backgroundSize: '40px 40px',
    }} />
    <div className="pointer-events-none fixed inset-3 z-40 hidden border-retro-border/40 sm:block">
      <i className="absolute left-0 top-0 h-3 w-3 border-l border-t" />
      <i className="absolute right-0 top-0 h-3 w-3 border-r border-t" />
      <i className="absolute bottom-0 left-0 h-3 w-3 border-b border-l" />
      <i className="absolute bottom-0 right-0 h-3 w-3 border-b border-r" />
    </div>
    <div className="relative h-1.5 w-full overflow-hidden bg-retro-border/30 lg:mb-12">
      <div className="absolute left-0 top-0 h-full w-1/3 skew-x-12 bg-retro-accent/25" />
      <div className="absolute right-20 top-0 h-full w-24 bg-retro-dark/10" />
    </div>
  </div>
);

export const SystemStatus = () => (
  <div className="mt-5 flex items-center justify-between font-mono text-[10px] text-retro-dim">
    <span>PERSONAL_ARCHIVE // 01</span>
    <div className="flex gap-2 opacity-60"><Cpu size={12} /><Battery size={12} /><Wifi size={12} /></div>
  </div>
);

export const SectionHeader = ({ activeSection }: { activeSection: SectionId }) => (
  <div className="mb-6 flex items-center justify-between gap-4 border-b border-dashed border-retro-border pb-3 lg:mb-9">
    <div className="flex items-center gap-2 font-mono text-[11px] tracking-[0.1em] text-retro-dim sm:text-xs">
      <span aria-hidden="true" className="h-1.5 w-1.5 bg-retro-accent" />
      SECTION // {activeSection.toUpperCase()}
    </div>
    <div aria-hidden="true" className="h-1 w-12 shrink-0 bg-retro-border/30">
      <div className="h-full w-1/3 bg-retro-primary/50" />
    </div>
  </div>
);