// Video library: every expert explainer in the academy, grouped by course and part, with "watched" ticks.
import { useMemo, useState } from "react";
import { Clapperboard, CheckCircle2, Search, ArrowRight } from "lucide-react";
import { REAL_VIDEOS } from "../data/realVideos.js";
import { PARTS, PY_PARTS } from "../data/catalog.js";
import { INTRO } from "../data/intro.js";
import { One } from "../components/visual/RealVideos.jsx";
import { useStore, setKit, getState } from "../lib/store.js";

function groups() {
  const out = [];
  const intro = INTRO.filter((c) => REAL_VIDEOS[`intro:${c.id}`]);
  if (intro.length) out.push({ id: "intro", title: "Introduction: AI and the work", items: intro.map((c) => ({ key: `intro:${c.id}`, title: c.title, href: `#/intro/${c.id}` })) });
  for (const p of PARTS) {
    const items = p.skills.filter((s) => REAL_VIDEOS[s.id]).map((s) => ({ key: s.id, title: s.title, href: `#/skill/${s.id}` }));
    if (items.length) out.push({ id: p.id, title: `Part ${p.number}: ${p.title}`, items });
  }
  const py = PY_PARTS.flatMap((p) => p.skills).filter((s) => REAL_VIDEOS[s.id]).map((s) => ({ key: s.id, title: s.title, href: `#/skill/${s.id}` }));
  if (py.length) out.push({ id: "python", title: "Python Programming", items: py });
  return out;
}

export default function Videos() {
  const st = useStore();
  const watched = st.kit?.videosWatched || {};
  const [q, setQ] = useState("");
  const [only, setOnly] = useState("all");
  const all = useMemo(groups, []);
  const unique = useMemo(() => new Set(Object.values(REAL_VIDEOS).flat().map((v) => v.id)), []);
  const seen = [...unique].filter((id) => watched[id]).length;
  const mark = (v) => setKit("videosWatched", { ...(getState().kit?.videosWatched || {}), [v.id]: Date.now() });
  const unmark = (id) => { const w = { ...(getState().kit?.videosWatched || {}) }; delete w[id]; setKit("videosWatched", w); };
  const term = q.trim().toLowerCase();
  const shown = all.filter((g) => only === "all" || g.id === only).map((g) => ({
    ...g,
    items: g.items.map((it) => ({ ...it, vids: REAL_VIDEOS[it.key].filter((v) => !term || `${v.title} ${v.channel} ${it.title}`.toLowerCase().includes(term)) })).filter((it) => it.vids.length),
  })).filter((g) => g.items.length);

  return (
    <div className="page vl">
      <div className="row" style={{ gap: 10, alignItems: "center" }}><Clapperboard size={26} color="#DC2626" /><h1 style={{ margin: 0 }}>Video library</h1></div>
      <p className="muted">{unique.size} short explainers from expert channels (IBM, 3Blue1Brown, Code.org, CrashCourse, TED, Anthropic and more), matched to your lessons. Tap a video to play it here. Videos you play are ticked.</p>
      <div className="vl-progress card"><b>{seen} of {unique.size} watched</b><div className="bar"><i style={{ width: `${(seen / unique.size) * 100}%` }} /></div></div>
      <div className="vl-tools">
        <label className="vl-search"><Search size={16} /><input type="search" placeholder="Search videos (e.g. agents, RLHF, SQL)" value={q} onChange={(e) => setQ(e.target.value)} aria-label="Search videos" /></label>
        <select value={only} onChange={(e) => setOnly(e.target.value)} aria-label="Show part">
          <option value="all">All parts</option>
          {all.map((g) => <option key={g.id} value={g.id}>{g.title}</option>)}
        </select>
      </div>
      {!shown.length && <p className="muted">No videos match “{q}”.</p>}
      {shown.map((g) => (
        <section key={g.id} className="vl-group">
          <h2>{g.title}</h2>
          {g.items.map((it) => (
            <div key={it.key} className="vl-lesson">
              <div className="row" style={{ gap: 8, alignItems: "baseline" }}><h3 className="grow">{it.title}</h3><a className="small" href={it.href}>Open lesson <ArrowRight size={12} /></a></div>
              <div className="rv-grid n2">
                {it.vids.map((v) => (
                  <div key={v.id} className="vl-item">
                    <One v={v} onPlay={mark} />
                    {watched[v.id] ? <button className="vl-tick on" onClick={() => unmark(v.id)}><CheckCircle2 size={15} /> Watched</button> : <button className="vl-tick" onClick={() => mark(v)}>Mark as watched</button>}
                  </div>
                ))}
              </div>
            </div>
          ))}
        </section>
      ))}
    </div>
  );
}
