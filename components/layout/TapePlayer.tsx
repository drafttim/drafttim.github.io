import { Activity } from 'lucide-react';

const Reel = () => (
  <div className="tape-reel relative h-10 w-10 shrink-0 rounded-full border-[3px] border-retro-muted/40">
    <div className="absolute inset-0 rounded-full border border-dashed border-retro-muted/60" />
    <div className="absolute left-0 top-1/2 h-px w-full bg-retro-muted/40" />
    <div className="absolute left-1/2 top-0 h-full w-px bg-retro-muted/40" />
  </div>
);

export const TapePlayer = () => (
  <div className="paper-texture relative border border-retro-border bg-retro-surface/30 p-3">
    <div className="mb-3 flex items-center justify-between font-mono text-[10px] tracking-wider text-retro-dim">
      <span>TAPE_DRIVE_B</span>
      <span className="soft-cursor h-1.5 w-1.5 rounded-full bg-retro-accent" />
    </div>
    <div className="flex items-center justify-center gap-3 bg-retro-dark/5 px-1 py-3">
      <Reel />
      <div className="relative h-px flex-1 bg-retro-dark/20"><div className="absolute -top-px left-1/3 h-0.5 w-1/3 bg-retro-accent/50" /></div>
      <Reel />
    </div>
    <div className="mt-3 flex justify-between font-mono text-[10px] text-retro-dim">
      <span className="flex items-center gap-1"><Activity size={10} /> SIDE A</span><span>PLAY ▷</span>
    </div>
  </div>
);