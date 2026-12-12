import { useRef } from 'react';
import type { Language } from '../../types';
import { useTape } from './TapeContext';
import { isMarked, tokenCount } from './WatermarkStrip';

const bars = [1, 3, 2, 1, 1, 4, 1, 2, 3, 1, 1, 1, 3, 2, 1, 1, 4, 1, 2, 3, 1, 1, 1, 3, 2, 1, 1, 4, 1, 2, 3, 1];

export function TapeBarcode({ language, enabled = true }: { language: Language; enabled?: boolean }) {
  const { position, cue, scan, preview } = useTape();
  const dragging = useRef(false);
  const zh = language === 'zh';
  const scanning = cue?.type === 'scan';
  const ink = isMarked(position);
  const name = zh ? '条码，拖动或按方向键查看论文附录 E 的水印示意' : 'Barcode. Drag or use arrow keys to explore Appendix E';
  const value = zh
    ? `第 ${position} 个词元，共 ${tokenCount} 个，${ink ? '预设水印' : '无预设水印'}`
    : `Token ${position} of ${tokenCount}, ${ink ? 'watermarked' : 'plain'} span`;

  return (
    <span className="tape-barcode" data-ink={scanning && ink} data-rewind={cue?.type === 'rewind'}>
      <span className="bar-lines" aria-hidden="true">
        {bars.map((width, index) => <i key={index} style={{ flexGrow: width }} />)}
        {scanning && <span className="bar-tick" style={{ left: `${(position - 1) * 100 / (tokenCount - 1)}%` }} />}
      </span>
      <span className="bar-legend" aria-hidden="true">
        {scanning ? (
          <>
            <b>{String(position).padStart(3, '0')}</b>/{tokenCount}
            <strong>{ink ? (zh ? '水印' : 'MARK') : (zh ? '普通' : 'PLAIN')}</strong>
          </>
        ) : cue?.type === 'rewind' ? `◀◀ ${cue.date}` : <span>PERSONAL_ARCHIVE // 01</span>}
      </span>
      {enabled && (
        <input
          type="range"
          min={1}
          max={tokenCount}
          value={position}
          aria-label={name}
          aria-valuetext={value}
          onPointerDown={event => {
            dragging.current = true;
            event.currentTarget.setPointerCapture(event.pointerId);
            scan(event.currentTarget.valueAsNumber, true);
          }}
          onLostPointerCapture={event => {
            if (!dragging.current) return;
            dragging.current = false;
            scan(event.currentTarget.valueAsNumber);
          }}
          onChange={event => scan(event.currentTarget.valueAsNumber, dragging.current)}
          onFocus={event => { if (event.currentTarget.matches(':focus-visible')) scan(position); }}
          onBlur={() => { if (scanning && !dragging.current) preview(null); }}
          onKeyDown={event => {
            if (event.key === 'Escape') preview(null);
            if (event.key === 'Enter' || event.key === ' ') {
              event.preventDefault();
              scan(position);
            }
          }}
        />
      )}
    </span>
  );
}
