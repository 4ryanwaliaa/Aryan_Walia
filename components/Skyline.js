/* A city silhouette in currentColor. It is seeded, so the server and browser draw the same one. */
function build(seed) {
  let n = seed;
  const random = () => {
    n = (n * 16807) % 2147483647;
    return n / 2147483647;
  };
  let x = 0;
  let d = 'M0 200';
  const windows = [];
  while (x < 2400) {
    const w = 22 + Math.round(random() * 52);
    const top = 196 - Math.round(26 + random() ** 1.7 * 118);
    d += `V${top}`;
    if (random() > 0.62) {
      const mast = x + Math.round(w * (0.25 + random() * 0.5));
      d += `H${mast}V${top - 14 - Math.round(random() * 26)}h2V${top}`;
    } else if (random() > 0.6) {
      d += `h${Math.round(w * 0.2)}v-7h${Math.round(w * 0.35)}v7`;
    }
    d += `H${x + w}`;
    for (let wy = top + 9; wy < 188; wy += 11) {
      for (let wx = x + 6; wx < x + w - 6; wx += 9) if (random() > 0.86) windows.push(`M${wx} ${wy}h3v4h-3z`);
    }
    x += w;
  }
  return { city: `${d}V200z`, windows: windows.join('') };
}
const cities = [build(48271), build(9973)];

export default function Skyline({ variant = 0, lights = 'var(--accent)', className = '' }) {
  const { city, windows } = cities[variant];
  return (
    <svg className={`skyline ${className}`} viewBox="0 0 2400 200" preserveAspectRatio="xMidYMax slice" aria-hidden="true">
      <path d={city} fill="currentColor" />
      <path d={windows} fill={lights} />
    </svg>
  );
}
