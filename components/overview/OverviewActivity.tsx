import { Cpu, Rewind } from 'lucide-react';
import { overviewContent } from '../../content/overview';
import { activityLogs, toolkit } from '../../data/overview';
import type { Language } from '../../types';
import { useTape } from '../tape/TapeContext';

export function OverviewActivity({ language }: { language: Language }) {
  const t = overviewContent[language];
  const { cue, preview } = useTape();
  const rewinding = cue?.type === 'rewind';

  return (
    <div className="activity">
      <section aria-labelledby="toolkit-heading">
        <h3 id="toolkit-heading"><Cpu size={16} aria-hidden="true" />{t.systemModules}</h3>
        <ul className="toolkit">
          {toolkit.map(tech => <li key={tech}>{tech}</li>)}
        </ul>
      </section>
      <section aria-labelledby="kernel-log-heading">
        <h3 id="kernel-log-heading">
          <Rewind size={16} aria-hidden="true" />{t.milestones}
          <span>{rewinding ? `◀◀ ${cue.date}` : t.kernelLog}</span>
        </h3>
        <ul className="activity-log">
          {activityLogs.map(log => {
            const selected = rewinding && cue.date === log.date;
            const rewind = () => preview({ type: 'rewind', date: log.date });
            const release = () => { if (selected && !cue.held) preview(null); };
            return (
              <li key={log.date}>
                <button
                  type="button"
                  data-selected={selected}
                  aria-label={`${language === 'zh' ? '倒带至' : 'Rewind to'} ${log.date} · ${log.event[language]} · ${t.logStatus[log.status] ?? log.status}`}
                  onPointerEnter={event => { if (event.pointerType === 'mouse') rewind(); }}
                  onPointerLeave={release}
                  onFocus={event => { if (event.target.matches(':focus-visible')) rewind(); }}
                  onBlur={release}
                  onClick={() => preview({ type: 'rewind', date: log.date, held: true }, 3800)}
                >
                  <time dateTime={log.date}>{log.date}</time>
                  <span>{log.event[language]}</span>
                  <span className="whitespace-nowrap border border-green-800/20 bg-green-50 px-1.5 py-0.5 font-mono text-xs text-green-800">
                    {t.logStatus[log.status] ?? log.status}
                  </span>
                </button>
              </li>
            );
          })}
        </ul>
      </section>
    </div>
  );
}
