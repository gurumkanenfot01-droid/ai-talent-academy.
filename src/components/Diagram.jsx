// Lesson diagrams drawn from small data specs (src/data/deep/diagrams.js). Types:
//   pipeline {nodes[[label, sub]], loop?}   decision {question, branches[[answer, outcome, tone]]}
//   highlight {text, spans[[text, LABEL, colour]]}   boxes {variant, boxes[[x, y, w, h, label, ok]]}
//   scale {points[], marker, caption}   split {left{label, items[], tone}, right{...}}   stack {layers[[label, sub]]}
//   matrix {x[2], y[2], cells[[tl, tr], [bl, br]]}
import { ArrowRight, ArrowDown, RotateCcw } from "lucide-react";

const COLORS = { teal: "#14B8A6", blue: "#3B82F6", violet: "#8B5CF6", pink: "#EC4899", orange: "#F97316", green: "#22C55E", red: "#EF4444", amber: "#F59E0B" };

function Pipeline({ d }) {
  return (
    <div className="dg-pipe">
      {d.nodes.map(([l, s], i) => (
        <div key={i} className="dg-pipe-step">
          <div className="dg-node" style={{ "--c": Object.values(COLORS)[i % 8] }}><b>{l}</b>{s && <span>{s}</span>}</div>
          {i < d.nodes.length - 1 && <span className="dg-arrow" aria-hidden="true"><ArrowRight size={18} className="h" /><ArrowDown size={18} className="v" /></span>}
        </div>
      ))}
      {d.loop && <div className="dg-loop"><RotateCcw size={14} /> {d.loop}</div>}
    </div>
  );
}

function Decision({ d }) {
  return (
    <div className="dg-dec">
      <div className="dg-q">{d.question}</div>
      <div className="dg-branches">
        {d.branches.map(([a, o, tone], i) => (
          <div key={i} className={`dg-branch tone-${tone || "blue"}`}><span className="dg-ans">{a}</span><ArrowDown size={16} aria-hidden="true" /><div className="dg-out">{o}</div></div>
        ))}
      </div>
    </div>
  );
}

function Highlight({ d }) {
  // split the text into plain parts and highlighted spans (first occurrence of each span, in order)
  const parts = [];
  let rest = d.text;
  for (const [t, label, c] of d.spans) {
    const i = rest.indexOf(t);
    if (i < 0) continue;
    if (i > 0) parts.push([rest.slice(0, i)]);
    parts.push([t, label, c]);
    rest = rest.slice(i + t.length);
  }
  if (rest) parts.push([rest]);
  return (
    <p className="dg-hl">
      {parts.map(([t, label, c], i) => label
        ? <mark key={i} style={{ "--c": COLORS[c] || c }}>{t}<span className="dg-hl-tag">{label}</span></mark>
        : <span key={i}>{t}</span>)}
    </p>
  );
}

// A simple drawn street scene with bounding boxes (good = tight, bad = loose or cut off)
function Boxes({ d }) {
  return (
    <svg className="dg-boxes" viewBox="0 0 400 200" role="img" aria-label={d.alt || "Image with bounding boxes"}>
      <rect x="0" y="0" width="400" height="200" fill="#DBEAFE" />
      <rect x="0" y="140" width="400" height="60" fill="#94A3B8" />
      <rect x="0" y="166" width="400" height="4" fill="#F8FAFC" strokeDasharray="20 14" />
      <circle cx="340" cy="38" r="18" fill="#FDE68A" />
      {/* car */}
      <rect x="40" y="110" width="110" height="34" rx="8" fill="#EF4444" /><rect x="62" y="92" width="64" height="24" rx="6" fill="#F87171" />
      <circle cx="68" cy="146" r="10" fill="#1E293B" /><circle cx="124" cy="146" r="10" fill="#1E293B" />
      {/* person */}
      <circle cx="230" cy="88" r="9" fill="#92400E" /><rect x="223" y="98" width="14" height="28" rx="4" fill="#2563EB" /><rect x="223" y="124" width="5" height="22" fill="#1E293B" /><rect x="232" y="124" width="5" height="22" fill="#1E293B" />
      {/* bicycle */}
      <circle cx="285" cy="140" r="13" fill="none" stroke="#1E293B" strokeWidth="3" /><circle cx="325" cy="140" r="13" fill="none" stroke="#1E293B" strokeWidth="3" /><path d="M285 140 L300 118 L325 140 M300 118 L318 118" stroke="#16A34A" strokeWidth="3" fill="none" />
      {d.boxes.map(([x, y, w, h, label, ok], i) => (
        <g key={i}>
          <rect x={x} y={y} width={w} height={h} fill="none" stroke={ok ? "#16A34A" : "#DC2626"} strokeWidth="2.5" strokeDasharray={ok ? "0" : "6 4"} />
          <rect x={x} y={y - 15} width={label.length * 6.4 + 10} height="15" fill={ok ? "#16A34A" : "#DC2626"} />
          <text x={x + 5} y={y - 4} fontSize="10" fill="#fff" fontWeight="700">{label}</text>
        </g>
      ))}
    </svg>
  );
}

function Scale({ d }) {
  return (
    <div className="dg-scale">
      <div className="dg-scale-row">{d.points.map((p, i) => <span key={i} className={`dg-pt${i === d.marker ? " on" : ""}`}>{p}</span>)}</div>
      {d.caption && <p className="dg-cap">{d.caption}</p>}
    </div>
  );
}

function Split({ d }) {
  const side = (s, def) => (
    <div className={`dg-side tone-${s.tone || def}`}><b>{s.label}</b><ul>{s.items.map((x, i) => <li key={i}>{x}</li>)}</ul></div>
  );
  return <div className="dg-split">{side(d.left, "red")}{side(d.right, "green")}</div>;
}

function Stack({ d }) {
  return (
    <ol className="dg-stack">
      {d.layers.map(([l, s], i) => <li key={i} style={{ "--w": `${100 - i * (40 / Math.max(1, d.layers.length - 1))}%`, "--c": Object.values(COLORS)[(i + 3) % 8] }}><b>{l}</b>{s && <span>{s}</span>}</li>)}
    </ol>
  );
}

function Matrix({ d }) {
  return (
    <div className="dg-matrix">
      <span className="dg-mx-y" aria-hidden="true">{d.yLabel}</span>
      <div className="dg-mx-grid">
        {d.cells.flat().map((c, i) => <div key={i} className={`dg-cell c${i}`}><b>{c[0]}</b><span>{c[1]}</span></div>)}
      </div>
      <span className="dg-mx-x" aria-hidden="true">{d.xLabel}</span>
    </div>
  );
}

const KINDS = { pipeline: Pipeline, decision: Decision, highlight: Highlight, boxes: Boxes, scale: Scale, split: Split, stack: Stack, matrix: Matrix };

export default function Diagram({ d }) {
  const K = KINDS[d.type];
  if (!K) return null;
  return (
    <figure className="dg">
      <figcaption className="dg-title">{d.title}</figcaption>
      <K d={d} />
      {d.note && <p className="dg-note">{d.note}</p>}
    </figure>
  );
}
