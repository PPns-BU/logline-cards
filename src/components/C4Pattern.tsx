const R = '#C93632', Y = '#F2C33C', B = '#2466A5', W = '#FFFFFF', G = '#A3A5A8';
// x, width, top lean, bend height, bottom lean, top color, bottom color
const BARS: [number, number, number, number, number, string, string][] = [
  [6, 6, 5, 14, 0, Y, B], [20, 4, 5, 20, 0, R, B], [32, 6, 4, 26, 0, G, W],
  [46, 4, 4, 31, 0, R, B], [58, 7, 4, 36, 0, Y, B], [73, 4, 3, 42, 3, R, B],
  [85, 6, 3, 47, 4, R, B], [99, 4, 2, 51, 6, Y, B], [112, 6, 6, 12, 0, B, R],
  [126, 4, 6, 18, 0, G, W], [138, 7, 5, 24, 0, B, Y], [153, 4, 5, 30, 0, B, R],
  [165, 6, 4, 36, 0, B, R], [179, 4, 4, 42, 2, W, G], [191, 6, 3, 47, 3, B, Y],
  [205, 5, 3, 52, 4, B, R], [220, 6, 0, 30, 0, R, B],
];

export function C4Pattern({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 232 64" className={className} aria-hidden="true" focusable="false">
      {BARS.map(([x, w, a, s, b, top, bottom]) => (
        <g key={x}>
          <path d={`M${x + a} 0h${w}L${x + w} ${s}h-${w}z`} fill={top} />
          <path d={`M${x} ${s}h${w}L${x + w + b} 64h-${w}z`} fill={bottom} />
        </g>
      ))}
    </svg>
  );
}
