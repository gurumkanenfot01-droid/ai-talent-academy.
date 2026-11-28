// Stand-in "AI-generated images" for text-to-image tasks, drawn as SVG from a spec.
// Each spec can carry deliberate mistakes (misspelt text, wrong colour, missing or
// repeated elements) so learners practise spotting them.
const FONTS = {
  serif: { family: "Georgia, 'Times New Roman', serif", weight: 700 },
  script: { family: "'Brush Script MT', 'Segoe Script', cursive", weight: 700, style: "italic" },
  block: { family: "Impact, 'Arial Black', 'Sora', sans-serif", weight: 900 },
  graffiti: { family: "Impact, 'Arial Black', sans-serif", weight: 900 },
  round: { family: "'Trebuchet MS', 'Inter', sans-serif", weight: 800 },
};

function rng(seed) {
  let h = 0;
  for (const c of seed) h = (h * 31 + c.charCodeAt(0)) >>> 0;
  return () => ((h = (h * 1103515245 + 12345) >>> 0) / 4294967296);
}

function Title({ s, x, y, w, size, id }) {
  const f = FONTS[s.font] || FONTS.block;
  const fit = Math.min(w, s.title.length * size * (s.font === "script" ? 0.5 : 0.62));
  const lines = s.titleLines || [s.title];
  const props = { x, textAnchor: "middle", fontFamily: f.family, fontWeight: f.weight, fontStyle: f.style, fill: s.titleColor, fontSize: size };
  const glow = s.texture === "neon" ? { filter: `url(#glow-${id})` } : {};
  const stroke = s.font === "graffiti" ? { stroke: "#111", strokeWidth: 2.2, paintOrder: "stroke", transform: `rotate(-3 ${x} ${y})` } : {};
  return (
    <g {...glow}>
      {lines.map((t, i) => (
        <text key={i} {...props} {...stroke} y={y + i * size * 0.95} textLength={lines.length > 1 ? Math.min(w, t.length * size * 0.62) : fit} lengthAdjust="spacingAndGlyphs">{t}</text>
      ))}
    </g>
  );
}

function Icons({ s, x, y, size }) {
  const n = s.iconCount || 1;
  const gap = size * 1.05;
  return Array.from({ length: n }, (_, i) => (
    <text key={i} x={x + (i - (n - 1) / 2) * gap} y={y} fontSize={size} textAnchor="middle" dominantBaseline="middle">{s.icon}</text>
  ));
}

export default function DesignArt({ spec: s, label }) {
  const id = (label || "x").replace(/\W/g, "");
  const r = rng(JSON.stringify(s));
  const spots = s.texture === "grunge" ? Array.from({ length: 70 }, () => ({ x: r() * 300, y: r() * 360, r: r() * 2.6 + 0.4, o: r() * 0.35 })) : [];
  let body;
  if (s.shape === "jar") {
    body = (<>
      <rect x="70" y="40" width="160" height="30" rx="6" fill={s.lid || "#3b2a1a"} />
      <rect x="55" y="66" width="190" height="270" rx="34" fill={s.base} />
      <rect x="55" y="130" width="190" height="150" fill={s.label} />
      <Title s={s} x={150} y={170} w={170} size={s.titleSize || 30} id={id} />
      {s.icon && <Icons s={s} x={150} y={215} size={34} />}
      {s.subtitle && <text x="150" y="262" textAnchor="middle" fontFamily="Georgia, serif" fontSize="14" fill={s.subColor || s.titleColor}>{s.subtitle}</text>}
      {s.side && <text x="236" y="205" textAnchor="middle" fontSize="10" fill={s.subColor || s.titleColor} transform="rotate(90 236 205)">{s.side}</text>}
    </>);
  } else if (s.shape === "sign") {
    body = (<>
      <rect x="0" y="0" width="300" height="360" fill={s.bg} />
      {[0, 1, 2, 3, 4, 5].map((i) => <line key={i} x1="0" x2="300" y1={60 * i + 20} y2={60 * i + 20} stroke="#0002" />)}
      <line x1="90" y1="0" x2="90" y2="70" stroke="#555" strokeWidth="3" /><line x1="210" y1="0" x2="210" y2="70" stroke="#555" strokeWidth="3" />
      <rect x="25" y="70" width="250" height="190" rx="16" fill={s.label} stroke={s.base} strokeWidth="8" />
      <Title s={s} x={150} y={130} w={220} size={s.titleSize || 34} id={id} />
      {s.icon && <Icons s={s} x={150} y={180} size={40} />}
      {s.subtitle && <text x="150" y="238" textAnchor="middle" fontFamily="'Trebuchet MS', sans-serif" fontWeight="700" fontSize="16" fill={s.subColor || s.titleColor}>{s.subtitle}</text>}
    </>);
  } else if (s.shape === "tshirt") {
    body = (<>
      <rect x="0" y="0" width="300" height="360" fill={s.bg} />
      <path d="M95 40 L60 55 L15 110 L55 140 L75 120 L75 330 L225 330 L225 120 L245 140 L285 110 L240 55 L205 40 Q150 75 95 40 Z" fill={s.base} stroke="#0003" strokeWidth="2" />
      <Title s={s} x={150} y={140} w={130} size={s.titleSize || 24} id={id} />
      {s.icon && <Icons s={s} x={150} y={240} size={30} />}
      {s.subtitle && <text x="150" y="295" textAnchor="middle" fontSize="12" fill={s.subColor || s.titleColor}>{s.subtitle}</text>}
    </>);
  } else {
    // poster
    body = (<>
      <rect x="0" y="0" width="300" height="360" fill={s.label} />
      <Title s={s} x={150} y={80} w={260} size={s.titleSize || 46} id={id} />
      {s.icon && <Icons s={s} x={150} y={195} size={84} />}
      {s.subtitle && <text x="150" y="300" textAnchor="middle" fontFamily="'Trebuchet MS', sans-serif" fontWeight="700" fontSize="20" fill={s.subColor || s.titleColor}>{s.subtitle}</text>}
      {s.extra && <text x="150" y="330" textAnchor="middle" fontFamily="'Trebuchet MS', sans-serif" fontSize="15" fill={s.subColor || s.titleColor}>{s.extra}</text>}
      {s.side && <text x="285" y="180" textAnchor="middle" fontSize="11" fill={s.subColor || s.titleColor} transform="rotate(90 285 180)">{s.side}</text>}
    </>);
  }
  return (
    <svg className="design-art" viewBox="0 0 300 360" role="img" aria-label={label}>
      <defs><filter id={`glow-${id}`} x="-20%" y="-50%" width="140%" height="200%"><feGaussianBlur stdDeviation="3.5" result="b" /><feMerge><feMergeNode in="b" /><feMergeNode in="SourceGraphic" /></feMerge></filter></defs>
      <rect x="0" y="0" width="300" height="360" fill={s.bg || "#eee"} />
      {body}
      {spots.map((p, i) => <circle key={i} cx={p.x} cy={p.y} r={p.r} fill="#000" opacity={p.o} />)}
    </svg>
  );
}
