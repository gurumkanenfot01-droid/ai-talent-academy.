// Safe, small renderer for AI answers: paragraphs, bullet/numbered lists, **bold**, `code` and #/ links.
import Rich from "../Rich.jsx";

function Inline({ text }) {
  const parts = text.split(/(#\/[\w/-]+|https?:\/\/[^\s)]+)/g);
  return parts.map((p, i) => (/^(#\/|https?:\/\/)/.test(p)
    ? <a key={i} href={p} target={p.startsWith("#") ? undefined : "_blank"} rel="noreferrer">{p.startsWith("#") ? p.replace(/^#\//, "Open: ") : p}</a>
    : <Rich key={i} text={p} />));
}

export default function Markdownish({ text }) {
  const blocks = [];
  let list = null;
  for (const raw of text.split("\n")) {
    const line = raw.trimEnd();
    const m = line.match(/^\s*(?:[-*•]|(\d+)[.)])\s+(.*)$/);
    if (m) {
      const ordered = !!m[1];
      if (!list || list.ordered !== ordered) { list = { ordered, items: [] }; blocks.push(list); }
      list.items.push(m[2]);
      continue;
    }
    list = null;
    if (!line.trim()) continue;
    const h = line.match(/^#{1,4}\s+(.*)$/);
    blocks.push(h ? { h: h[1] } : { p: line });
  }
  return blocks.map((b, i) => b.items
    ? (b.ordered ? <ol key={i}>{b.items.map((t, k) => <li key={k}><Inline text={t} /></li>)}</ol>
      : <ul key={i}>{b.items.map((t, k) => <li key={k}><Inline text={t} /></li>)}</ul>)
    : b.h ? <p key={i}><strong>{b.h}</strong></p> : <p key={i}><Inline text={b.p} /></p>);
}
