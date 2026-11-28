// A colourful picture for any lesson section: a big topic picture with three helper
// pictures around it on a gradient background. Built from emoji, so it's in colour,
// sharp on every screen and works offline.
import { PipFigure } from "../Pip.jsx";

function seeded(str) {
  let h = 0;
  for (const c of str) h = (h * 31 + c.charCodeAt(0)) >>> 0;
  return () => ((h = (h * 1103515245 + 12345) >>> 0) / 4294967296);
}

export default function ConceptArt({ theme, title, height = 170, pip = true, compact = false }) {
  const r = seeded(theme.id + (title || ""));
  const [c1, c2] = theme.colors;
  const id = `g${theme.id}${Math.floor(r() * 1e6)}`;
  const blobs = Array.from({ length: 6 }, () => ({ x: r() * 500, y: r() * 180, s: 20 + r() * 60, o: 0.12 + r() * 0.15 }));
  const spots = [[300, 46], [390, 96], [300, 140]];
  return (
    <figure className={`concept-art${compact ? " compact" : ""}`} style={{ "--h": `${height}px` }}>
      <svg viewBox="0 0 500 180" role="img" aria-label={`Picture: ${theme.label}${title ? ` (${title})` : ""}`} preserveAspectRatio="xMidYMid slice">
        <defs>
          <linearGradient id={id} x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor={c1} /><stop offset="1" stopColor={c2} /></linearGradient>
        </defs>
        <rect width="500" height="180" fill={`url(#${id})`} />
        {blobs.map((b, i) => <circle key={i} cx={b.x} cy={b.y} r={b.s} fill="#fff" opacity={b.o} />)}
        {spots.map(([x, y], i) => <line key={i} x1="150" y1="90" x2={x} y2={y} stroke="#fff" strokeWidth="3" strokeDasharray="6 7" opacity=".8" />)}
        <circle cx="150" cy="90" r="62" fill="#fff" opacity=".95" />
        <text x="150" y="92" fontSize="70" textAnchor="middle" dominantBaseline="middle">{theme.hero}</text>
        {theme.around.map((e, i) => (
          <g key={i}>
            <circle cx={spots[i][0]} cy={spots[i][1]} r="27" fill="#fff" opacity=".92" />
            <text x={spots[i][0]} y={spots[i][1] + 1} fontSize="30" textAnchor="middle" dominantBaseline="middle">{e}</text>
          </g>
        ))}
        {pip && <g transform="translate(455 118) scale(.62)"><PipFigure mood="point" flip /></g>}
      </svg>
      {!compact && <figcaption><span className="ca-tag">{theme.label}</span>{title && <span>{title}</span>}</figcaption>}
    </figure>
  );
}
