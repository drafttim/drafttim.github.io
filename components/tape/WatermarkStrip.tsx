// The first 500 tokens in the Appendix E example. These are the preset spans,
// not model predictions or an interactive detector.
const blocks = [false, true, false, true, false];
const blockSize = 100;
export const tokenCount = blocks.length * blockSize;
export const isMarked = (position: number) => blocks[Math.floor((position - 1) / blockSize)];

export function WatermarkStrip({ position, hidden = false }: { position?: number; hidden?: boolean }) {
  return (
    <span className="watermark-strip" aria-hidden="true">
      {blocks.map((marked, index) => (
        <i
          key={index}
          data-marked={marked && !hidden}
          data-current={position !== undefined && index === Math.floor((position - 1) / blockSize)}
        />
      ))}
    </span>
  );
}
