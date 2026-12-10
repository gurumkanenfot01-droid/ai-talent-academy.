// Where to apply: platforms that hire for the roles this CV fits, with the step-by-step
// guide where the Pathway has one, and one tap to put each application in the tracker
// (#/setup/tracker, kit.tracker). Statuses update there and show here.
import { useMemo } from "react";
import { Building2, ExternalLink, Plus, Route, ListChecks } from "lucide-react";
import { PLATFORMS, TRACKS } from "../../pathway/platforms.js";
import { STEPS } from "../../pathway/steps.js";
import { useStore, setKit, getState } from "../../lib/store.js";

// which platform tracks hire for each role track
const ROLE_TO = { generalist: ["trainer"], evaluator: ["trainer"], prompt: ["trainer"], quality: ["trainer", "multimodal"], annotator: ["multimodal", "crowd"], writer: ["language", "trainer"], expert: ["expert"], coder: ["coding"], aidev: ["coding"] };
const SITE = { "Mercor": "https://work.mercor.com", "Micro1": "https://micro1.ai", "Handshake AI": "https://joinhandshake.com", "Outlier AI": "https://outlier.ai", "Workada": "https://workada.com" };
const STATUS = ["Applied", "Interview done", "Assessment", "Under review", "Offer", "Active", "Not selected"];
const short = (n) => n.replace(/ AI$/, "") === "Micro1" ? "micro1" : n === "Outlier AI" ? "Outlier" : n;

export function matchPlatforms(roles) {
  const order = []; roles.forEach((r) => (ROLE_TO[r.id] || ["trainer"]).forEach((t) => { if (!order.includes(t)) order.push(t); }));
  const roleFor = (track) => roles.find((r) => (ROLE_TO[r.id] || []).includes(track)) || roles[0];
  // best platforms of each matched track, taken in turn so every role gets some
  const groups = order.map((t) => PLATFORMS.filter((p) => !p.closed && p.track === t)
    .map((p) => ({ ...p, rank: (p.step ? 0 : 3) + (p.verify ? 4 : 0) + p.n / 100, role: roleFor(t) })).sort((a, b) => a.rank - b.rank));
  const out = [];
  for (let i = 0; out.length < 8 && groups.some((g) => g[i]); i++) groups.forEach((g) => { if (g[i] && out.length < 8) out.push(g[i]); });
  return out;
}

export default function PlatformMatch({ roles }) {
  const st = useStore();
  const rows = st.kit?.tracker || [];
  const list = useMemo(() => matchPlatforms(roles), [roles]);
  const rowOf = (p) => rows.find((r) => [p.name, short(p.name)].some((n) => n.toLowerCase() === String(r.platform).toLowerCase()));
  const add = (p) => { const cur = getState().kit?.tracker || []; setKit("tracker", [{ id: Date.now(), at: Date.now(), platform: short(p.name), role: p.role?.name || "AI trainer", status: "Applied", next: "Check email for onboarding or a test" }, ...cur]); };
  const setStatus = (r, status) => setKit("tracker", (getState().kit?.tracker || []).map((x) => (x.id === r.id ? { ...x, status, edited: Date.now() } : x)));
  const applied = list.filter(rowOf).length;
  return (
    <section className="card pm" id="where-to-apply">
      <div className="row" style={{ gap: 10, alignItems: "center" }}><Building2 size={20} color="var(--brand)" /><div className="grow"><div className="eyebrow">Where to apply</div><b>Platforms that hire for your roles</b></div><span className="chip">{applied}/{list.length} applied</span></div>
      <p className="small muted" style={{ margin: 0 }}>Matched to the roles your CV fits: {roles.map((r) => r.name).join(", ")}. Apply only in your own name, from your own country. When you've applied, tap <b>I've applied</b> — it goes into your application tracker and ticks the Apply task.</p>
      <ul className="pm-list">{list.map((p) => {
        const r = rowOf(p); const step = p.step && STEPS.find((s) => s.id === p.step);
        return (
          <li key={p.id} className={r ? "on" : ""}>
            <div className="grow"><b>{p.name}</b> <span className="chip sm">{TRACKS[p.track]?.name}</span>
              <div className="small muted">{p.desc || "We couldn't verify details for this one — check its official site and reviews before signing up."}{p.note ? ` ${p.note}` : ""}</div>
              <div className="small faint">For you as: {p.role?.name}</div></div>
            <div className="pm-acts">
              {step ? <a className="btn sm" href={`#/pathway/${step.id}`}><Route size={14} /> Step-by-step guide</a> : null}
              <a className="btn sm ghost" target="_blank" rel="noopener noreferrer" href={SITE[p.name] || `https://www.google.com/search?q=${encodeURIComponent(`${p.name} AI training official site apply`)}`}><ExternalLink size={14} /> {SITE[p.name] ? "Official site" : "Find official site"}</a>
              {r ? <select className="input pm-st" aria-label={`Status for ${p.name}`} value={r.status} onChange={(e) => setStatus(r, e.target.value)}>{STATUS.map((s) => <option key={s}>{s}</option>)}</select>
                : <button className="btn sm primary" onClick={() => add(p)}><Plus size={14} /> I've applied</button>}
            </div>
          </li>
        );
      })}</ul>
      <a className="small" href="#/setup/tracker"><ListChecks size={14} style={{ verticalAlign: -2 }} /> Open my full application tracker ({rows.length})</a>
    </section>
  );
}
