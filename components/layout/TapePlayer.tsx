import { useId } from 'react';
import { useReducedMotion } from 'framer-motion';
import type { Language } from '../../types';
import { overviewContent } from '../../content/overview';
import { useTape, trackNumbers } from '../tape/TapeContext';
import { isMarked, tokenCount } from '../tape/WatermarkStrip';
import front from '../tape/art/front.svg?inline';
import back from '../tape/art/back.svg?inline';
import hub from '../tape/art/hub.svg?inline';
import paperStamp from '../tape/art/paper-stamp.svg?inline';
import projectStamp from '../tape/art/project-stamp.svg?inline';

const tracks = {
  research: { name: 'WATERMARKS', label: 'STAT / 2025 / e70118' },
  projects: { name: 'PROJECTS', label: 'SOFT-CAUCHY / CARDIOSENTINEL' },
};

function TapeLabels({ reverse }: { reverse: boolean }) {
  const { cue, position } = useTape();
  let name = 'WATERMARKS';
  let number = '60';
  let unit = 'TYPE I';
  let caption = reverse ? 'ENDLESS PROGRESS' : 'STATISTICS / LLM SECURITY';

  if (cue?.type === 'scan') {
    number = String(position).padStart(3, '0');
    unit = 'TOKEN';
    caption = reverse ? `APPENDIX E / TOKEN ${number}` : `APPENDIX E / ${tokenCount} TOKENS`;
  } else if (cue?.type === 'track') {
    name = tracks[cue.track].name;
    number = trackNumbers[cue.track];
    unit = 'TRACK';
    caption = reverse ? `REF_${number} / ${name}` : tracks[cue.track].label;
  } else if (cue?.type === 'rewind') {
    name = 'KERNEL LOG';
    number = cue.date.slice(0, 4);
    unit = 'YEAR';
    caption = `REWIND / ${cue.date}`;
  }

  return (
    <g fill="#2e241c" fontFamily="Consolas, monospace" fontWeight="700" textAnchor="end">
      {!reverse && (
        <>
          <text x="95" y="68" textAnchor="start" fontFamily="Arial, sans-serif" fontSize="24.5" fontWeight="900" letterSpacing="-.7">{name}</text>
          <g fill={cue ? '#a33d17' : undefined}>
            <text x="451" y="55" fontFamily="Arial, sans-serif" fontSize={number.length === 4 ? 21 : number.length === 3 ? 26 : 33} fontWeight="900" letterSpacing="-1.4">{number}</text>
            <text x="449" y="72" fontSize="10.5" letterSpacing=".3">{unit}</text>
          </g>
        </>
      )}
      <text x="448" y="201" fontSize="12.5" letterSpacing=".7">{caption}</text>
    </g>
  );
}

const infinity = 'M247 138C239 128 234 124 227 124C211 124 211 152 227 152C240 152 251 124 267 124C283 124 283 152 267 152C260 152 255 148 247 138Z';

function Reels({ reverse }: { reverse: boolean }) {
  const { cue, position } = useTape();
  const reduce = useReducedMotion();
  const windowId = useId();
  // Winding conserves tape area. The reels exchange roles on the reverse.
  const total = 105 ** 2 + 87 ** 2;
  const core = 65 ** 2;
  const right = reduce ? 87 : Math.sqrt(core + (total - 2 * core) * (position - 1) / (tokenCount - 1));
  const left = Math.sqrt(total - right ** 2);
  const reels = [
    { x: 126, radius: left, angle: (105 - left) * 11 },
    { x: 368, radius: right, angle: (right - 87) * 11 + 16 },
  ];

  return (
    <g transform={reverse ? 'translate(494 0) scale(-1 1)' : undefined}>
      <clipPath id={windowId}><rect x="191" y="112" width="112" height="52" rx="3" /></clipPath>
      <g clipPath={`url(#${windowId})`}>
        {reels.map(({ x, radius }) => (
          <g key={x} transform={`translate(${x} 138)`}>
            <circle r={radius} fill="#483227" stroke="#262420" strokeWidth="2.5" />
            {[6, 10, 14, 18, 22, 26, 30, 34, 38, 42, 46, 50].map(gap => (
              <circle key={gap} r={radius - gap} stroke="#694836" strokeWidth=".9" fill="none" />
            ))}
          </g>
        ))}
        <path d="M213 165l30 -54h15l-30 54Z M234 165l30 -54h5l-30 54Z" fill="#fff" opacity=".17" />
        {cue?.type === 'scan' && isMarked(position) && (
          <g className="hidden-mark">
            <rect x="191" y="112" width="112" height="52" fill="#491c0d" opacity=".77" />
            <path d={infinity} stroke="#ffc38a" strokeWidth="7" fill="none" opacity=".33" />
            <path d={infinity} stroke="#ffebbd" strokeWidth="3.8" fill="none" />
          </g>
        )}
        <path d="M192 162h110" stroke="#fdfcfb" strokeOpacity=".46" strokeWidth="2" />
        <path d="M192 114h110" stroke="#100f0e" strokeOpacity=".48" strokeWidth="4" />
      </g>
      {reels.map(({ x, angle }) => (
        <g key={x} transform={`translate(${x} 138) rotate(${angle})`}>
          <image className="hub" href={hub} x="-28" y="-28" width="56" height="56" />
        </g>
      ))}
    </g>
  );
}

function Face({ reverse = false }: { reverse?: boolean }) {
  const { stamps } = useTape();
  return (
    <span className={reverse ? 'tape-face reverse' : 'tape-face'}>
      <svg viewBox="0 0 494 324">
        <image href={reverse ? back : front} width="494" height="324" />
        <g transform="translate(0 1)">
          <TapeLabels reverse={reverse} />
          <Reels reverse={reverse} />
          {reverse && stamps.research && (
            <image href={paperStamp} transform="translate(39 265) rotate(-11)" x="-28" y="-28" width="56" height="56" />
          )}
          {reverse && stamps.projects && (
            <image href={projectStamp} transform="translate(454 265) rotate(10)" x="-28" y="-28" width="56" height="56" />
          )}
        </g>
      </svg>
    </span>
  );
}

export function TapePlayer({ language }: { language: Language }) {
  const { back: reversed, cue, stamps, flip } = useTape();
  const zh = language === 'zh';
  const found = [stamps.research && '01', stamps.projects && '02'].filter(Boolean).join(', ');
  const label = reversed
    ? overviewContent[language].available + (zh ? '，返回磁带正面' : '. Return to side A')
    : zh ? '查看磁带背面' : 'Turn the cassette over';
  return (
    <button
      className="tape-player"
      type="button"
      aria-label={label + (found ? (zh ? '，已收集贴纸 ' : '. Stickers ') + found : '')}
      data-side={reversed ? 'b' : 'a'}
      data-cue={cue?.type === 'track' ? cue.track : cue?.type}
      onClick={flip}
    >
      <span className="tape-scene" aria-hidden="true">
        <span className="cross tl" /><span className="cross tr" />
        <span className="cross bl" /><span className="cross br" />
        <span className="registration" /><span className="tape-shadow" />
        <span className="sleeve">
          <span className="spin">
            <Face />
            <Face reverse />
            <span className="edge" /><span className="edge right-edge" />
          </span>
        </span>
      </span>
    </button>
  );
}
