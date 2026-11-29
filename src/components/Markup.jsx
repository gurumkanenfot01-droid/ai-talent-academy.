// Renders the light lesson markup used by the Bootcamp notes.
import { Lightbulb, AlertTriangle, Sparkles, PencilLine, Info, Plus, HelpCircle } from "lucide-react";

const CALL = {
  simple: ["In simple English", Lightbulb, "simple"], careful: ["Be careful", AlertTriangle, "careful"], example: ["Example", Sparkles, "example"],
  try: ["Try this", PencilLine, "try"], note: ["Note", Info, "note"], more: ["More to know", Plus, "more"], myth: ["Myth vs truth", HelpCircle, "myth"],
};

export function parseMarkup(src) {
  const blocks = [];
  for (const raw of src.split("\n")) {
    const l = raw.trim();
    if (!l) continue;
    const last = blocks[blocks.length - 1];
    let m;
    if ((m = l.match(/^##\s+(.*)$/))) blocks.push({ t: "h", text: m[1] });
    else if ((m = l.match(/^>\s*pic:\s*(\S+)\s*\|\s*(.*)$/))) blocks.push({ t: "pic", src: m[1], text: m[2] });
    else if ((m = l.match(/^>\s*(\w+):\s*(.*)$/)) && CALL[m[1]]) blocks.push({ t: "call", kind: m[1], text: m[2] });
    else if ((m = l.match(/^-\s+(.*)$/))) { if (last?.t === "ul") last.items.push(m[1]); else blocks.push({ t: "ul", items: [m[1]] }); }
    else if ((m = l.match(/^\d+\.\s+(.*)$/))) { if (last?.t === "ol") last.items.push(m[1]); else blocks.push({ t: "ol", items: [m[1]] }); }
    else if (l.startsWith("|")) {
      const cells = l.replace(/\\\|/g, "\u0000").replace(/^\||\|$/g, "").split("|").map((c) => c.trim().replace(/\u0000/g, "|"));
      if (last?.t === "table") last.rows.push(cells); else blocks.push({ t: "table", head: cells, rows: [] });
    } else blocks.push({ t: "p", text: l });
  }
  return blocks;
}

export const headings = (src) => parseMarkup(src).filter((b) => b.t === "h").map((b) => b.text);
export const slug = (s) => s.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "").slice(0, 60);

export default function Markup({ src }) {
  return (
    <div className="mk">
      {parseMarkup(src).map((b, k) => {
        if (b.t === "h") return <h2 key={k} id={`mk-${slug(b.text)}`} className="mk-h">{b.text}</h2>;
        if (b.t === "p") return <p key={k}>{b.text}</p>;
        if (b.t === "pic") return <figure key={k} className="mk-pic"><a href={`bootcamp/${b.src}`} target="_blank" rel="noreferrer" title="Open full size"><img src={`bootcamp/${b.src}`} alt={b.text} loading="lazy" decoding="async" /></a><figcaption>{b.text}</figcaption></figure>;
        if (b.t === "ul") return <ul key={k}>{b.items.map((x, i) => <li key={i}>{x}</li>)}</ul>;
        if (b.t === "ol") return <ol key={k}>{b.items.map((x, i) => <li key={i}>{x}</li>)}</ol>;
        if (b.t === "table") return <div key={k} className="mk-table-wrap"><table className="mk-table"><thead><tr>{b.head.map((c, i) => <th key={i}>{c}</th>)}</tr></thead><tbody>{b.rows.map((r, i) => <tr key={i}>{r.map((c, j) => <td key={j} data-label={b.head[j]}>{c}</td>)}</tr>)}</tbody></table></div>;
        const [label, I, cls] = CALL[b.kind];
        return <div key={k} className={`mk-call ${cls}`}><I size={17} /><div><b>{label}</b><div>{b.text}</div></div></div>;
      })}
    </div>
  );
}
