// Step 1 as ONE ordered learning path: 5 levels, each with its items, progress and a Continue button.
import { CheckCircle2, Circle, ArrowRight, Play } from "lucide-react";
import { PARTS, PY_MODULES } from "../../data/catalog.js";
import { partResult, skillResult, overall } from "../../lib/store.js";
import { INTRO, introProgress } from "../../data/intro.js";

const part = (id) => PARTS.find((p) => p.id === id);
const corePct = (st, a, b) => { let k = 0; for (let n = a; n <= b; n++) if ((st.path?.[`core-${n}`]?.best ?? 0) >= 1) k++; return k / (b - a + 1); };
const firstCore = (st, a, b) => { for (let n = a; n <= b; n++) if ((st.path?.[`core-${n}`]?.best ?? 0) < 1) return n; return a; };
const partItem = (st, id) => {
  const p = part(id); if (!p) return null;
  const r = partResult(p, st);
  const next = p.skills.find((s) => !skillResult(s, st).passed) || p.skills[0];
  return { title: `Part ${p.number}: ${p.title}`, meta: `${p.skills.length} lessons + final check`, pct: r.passed / r.total, href: `#/skill/${next.id}`, all: `#/modules#${id}` };
};
const coreItem = (st, a, b, title) => ({ title: `Core skills ${a}–${b}: ${title}`, meta: `${b - a + 1} short skills, each with a quick check`, pct: corePct(st, a, b), href: `#/core/${firstCore(st, a, b)}`, all: "#/core" });

export function levels(st) {
  const ip = introProgress(st);
  const py = overall(st, PY_MODULES);
  return [
    { n: 1, title: "Foundations", text: "What AI is, how the work runs, and the basic skills every platform checks first.", items: [
      { title: "Introduction: AI and AI-training work", meta: `${INTRO.length} short chapters + glossary`, pct: ip.pct, href: "#/intro", all: "#/intro" },
      coreItem(st, 1, 10, "reading, instructions, detail, quality"),
    ] },
    { n: 2, title: "Core AI-training skills", text: "The work platforms pay for most: labelling data, judging AI answers and ranking them.", items: [
      partItem(st, "annotation"), partItem(st, "evaluation"), coreItem(st, 11, 20, "evaluation, prompts, rubrics, fact-checking"),
    ] },
    { n: 3, title: "Writing and your field", text: "Write ideal answers and judge answers in your own field: the higher-paid projects.", items: [
      partItem(st, "writing"), partItem(st, "expertise"), coreItem(st, 21, 30, "spreadsheets, statistics, tools, languages"),
    ] },
    { n: 4, title: "Working on platforms", text: "Guidelines, quality scores, remote work habits and building your platform profile.", items: [
      partItem(st, "professional"),
    ] },
    { n: 5, title: "Technical track (optional)", text: "For coding, data and AI-development roles. Skip it if you're not aiming at technical work.", optional: true, items: [
      { title: "Python: Beginner to Advanced", meta: `${PY_MODULES.length} lessons`, pct: py.passed / py.total, href: "#/python", all: "#/python" },
      partItem(st, "coding"), partItem(st, "data"), partItem(st, "ai-dev"),
    ] },
  ].map((l) => { const items = l.items.filter(Boolean); const pct = items.reduce((a, i) => a + i.pct, 0) / items.length; return { ...l, items, pct, next: items.find((i) => i.pct < 1) || items[0] }; });
}

export default function LearnPath({ st }) {
  const L = levels(st);
  const cur = L.find((l) => !l.optional && l.pct < 1) || L[0];
  return (
    <ol className="lp">
      {L.map((l) => (
        <li key={l.n} className={`card lp-level${l === cur ? " now" : ""}${l.pct >= 1 ? " done" : ""}`}>
          <div className="lp-head">
            <span className="lp-n" aria-hidden="true">{l.pct >= 1 ? <CheckCircle2 size={20} /> : l.n}</span>
            <div className="grow">
              <div className="lp-eyebrow">Level {l.n}{l.optional ? " · optional" : ""}{l === cur ? " · you are here" : ""}</div>
              <h3>{l.title}</h3>
              <p className="small muted">{l.text}</p>
            </div>
            <a className={`btn sm${l === cur ? " primary" : ""}`} href={l.next.href}><Play size={14} /> {l.pct > 0 && l.pct < 1 ? "Continue" : l.pct >= 1 ? "Review" : "Start"}</a>
          </div>
          <span className="lp-bar" aria-hidden="true"><i style={{ width: `${Math.round(l.pct * 100)}%` }} /></span>
          <ul className="lp-items">
            {l.items.map((it) => (
              <li key={it.title}><a href={it.pct > 0 && it.pct < 1 ? it.href : it.all}>
                {it.pct >= 1 ? <CheckCircle2 size={17} className="lp-ok" /> : <Circle size={17} className="faint" />}
                <span className="grow"><b>{it.title}</b><span className="small faint">{it.meta}{it.pct > 0 && it.pct < 1 ? ` · ${Math.round(it.pct * 100)}%` : ""}</span></span>
                <ArrowRight size={15} className="faint" />
              </a></li>
            ))}
          </ul>
        </li>
      ))}
    </ol>
  );
}
