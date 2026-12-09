// Static stand-in for the Waves hero: the same horizontal lines, drawn once in SVG.
// Shown under reduced motion, without WebGL2, and while the Waves chunk loads.
const LINES = 26;

export function WavesFallback() {
  const paths = Array.from({ length: LINES }, (_, i) => {
    const y = 8 + i * 12;
    const a = 3 + (i % 5);
    return `M-20 ${y} C 180 ${y - a}, 320 ${y + a}, 520 ${y} S 860 ${y - a}, 1040 ${y} S 1240 ${y + a}, 1320 ${y}`;
  });
  return (
    <svg
      className="absolute inset-0 h-full w-full text-wave-line"
      viewBox="0 0 1300 320"
      preserveAspectRatio="none"
      aria-hidden="true"
    >
      {paths.map((d) => (
        <path key={d} d={d} fill="none" stroke="currentColor" strokeWidth="1" vectorEffect="non-scaling-stroke" />
      ))}
    </svg>
  );
}
