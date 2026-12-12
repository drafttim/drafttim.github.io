import type { OverviewContent } from '../../content/overview';

export const createOverviewCards = (t: OverviewContent) => {
  return [
    {
      id: 'academic',
      title: t.academic,
      code: '03',
      content: (
        <>
           <div className="text-lg font-bold mb-1">{t.studentStatus}</div>
           <div className="mb-4 text-retro-dark/75">{t.institution}</div>
           <div className="text-xs font-mono bg-retro-surface p-2 inline-block border border-retro-border">
              {t.studyStatus}
           </div>
        </>
      ),
      details: (
        <div className="mt-6 pt-6 border-t border-dashed border-retro-border space-y-4">
          <p className="text-sm text-retro-dark/80 leading-relaxed">
              {t.researchSummary}
          </p>
          <div className="grid grid-cols-1 gap-4 border border-retro-border bg-retro-surface/30 p-4 sm:grid-cols-2">
              <div>
                  <span className="mb-1 block font-mono text-xs uppercase text-retro-dark/70">{t.degreeTypeLabel}</span>
                  <span className="font-bold text-retro-dark">{t.degreeType}</span>
              </div>
              <div>
                  <span className="mb-1 block font-mono text-xs uppercase text-retro-dark/70">{t.majorLabel}</span>
                  <span className="font-bold text-retro-dark">{t.major}</span>
              </div>
          </div>
        </div>
      )
    },
    {
      id: 'research',
      title: t.researchAreas,
      code: '04',
      content: (
         <ul className="space-y-2">
            <li className="font-bold text-base">{t.focus}</li>
            <li className="flex items-baseline gap-2">
                <span aria-hidden="true" className="h-1 w-1 shrink-0 bg-retro-accent"></span>
                {t.approximationAlgorithms}
            </li>
            <li className="flex items-baseline gap-2">
                <span aria-hidden="true" className="h-1 w-1 shrink-0 bg-retro-accent"></span>
                {t.graphTheory}
            </li>
            <li className="flex items-baseline gap-2">
                <span aria-hidden="true" className="h-1 w-1 shrink-0 bg-retro-accent"></span>
                {t.distributedConsensus}
            </li>
         </ul>
      ),
      details: (
        <div className="mt-6 pt-6 border-t border-dashed border-retro-border space-y-4">
          <p className="text-sm text-retro-dark/80 leading-relaxed">
              {t.researchInterest}
          </p>
          <div className="space-y-2">
              <h4 className="text-xs font-bold uppercase tracking-widest text-retro-dark">{t.activeProjects}</h4>
              <ul className="list-disc list-inside text-sm text-retro-dark/70 space-y-1">
                  <li>{t.project1}</li>
              </ul>
          </div>
        </div>
      )
    }
  ];
};
