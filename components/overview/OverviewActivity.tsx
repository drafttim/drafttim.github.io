import type React from 'react';
import { Cpu, Terminal } from 'lucide-react';
import { overviewContent } from '../../content/overview';
import { activityLogs, toolkit } from '../../data/overview';
import type { Language } from '../../types';

export const OverviewActivity: React.FC<{ language: Language }> = ({ language }) => {
  const t = overviewContent[language];

  return (
    <div className="grid grid-cols-1 gap-8 xl:grid-cols-[0.8fr_1.2fr] xl:gap-8">
      <section className="min-w-0 space-y-5" aria-labelledby="toolkit-heading">
        <div className="flex items-center gap-3 border-b border-dashed border-retro-border pb-3">
          <Cpu size={16} className="text-retro-dim" aria-hidden="true" />
          <h3 id="toolkit-heading" className="font-mono text-xs uppercase tracking-widest text-retro-dark">{t.systemModules}</h3>
        </div>
        <ul className="grid grid-cols-2 gap-3 sm:grid-cols-3 xl:grid-cols-2">
          {toolkit.map(tech => (
            <li key={tech} className="group flex items-center justify-between gap-2 border border-retro-border bg-retro-surface/50 p-3 transition-colors hover:border-retro-accent">
              <span className="font-mono text-xs uppercase text-retro-dark">{tech}</span>
              <span aria-hidden="true" className="h-1.5 w-1.5 shrink-0 rounded-full bg-retro-dim transition-colors group-hover:bg-retro-accent" />
            </li>
          ))}
        </ul>
      </section>

      <section className="min-w-0 space-y-5" aria-labelledby="kernel-log-heading">
        <div className="flex items-center gap-3 border-b border-dashed border-retro-border pb-3">
          <Terminal size={16} className="text-retro-dim" aria-hidden="true" />
          <h3 id="kernel-log-heading" className="font-mono text-xs uppercase tracking-widest text-retro-dark">{t.kernelLog}</h3>
        </div>
        <ul className="divide-y divide-dashed divide-retro-border/60 font-mono text-xs leading-relaxed">
          {activityLogs.map(log => (
            <li key={`${log.date}-${log.status}`} className="grid grid-cols-[auto_minmax(0,1fr)_auto] items-start gap-x-2.5 py-3 first:pt-0 sm:gap-x-4">
              <time dateTime={log.date} className="pt-0.5 text-retro-dark/70">{log.date}</time>
              <span className="min-w-0 break-words pt-0.5 text-retro-dark">{log.event[language]}</span>
              <span className="border border-green-800/20 bg-green-50 px-1.5 py-0.5 text-xs text-green-800">{t.logStatus[log.status] ?? log.status}</span>
            </li>
          ))}
        </ul>
      </section>
    </div>
  );
};
