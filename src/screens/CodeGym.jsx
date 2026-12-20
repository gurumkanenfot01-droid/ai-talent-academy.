// Coding practice and practice-by-skill, shown on the Practice page.
// Every Python / SQL exercise from the courses (with automatic tests that run in the browser), grouped
// by topic, plus every AI skill's practice tasks, so nothing is hidden inside lessons.
import { useEffect, useMemo } from "react";
import { Code2, Database, ArrowRight, ArrowLeft, CheckCircle2, Play, Terminal, ListChecks } from "lucide-react";
import Task from "../components/Tasks.jsx";
import { PY_PARTS, SKILLS, PARTS } from "../data/catalog.js";
import { useStore, saveTask, skillResult } from "../lib/store.js";
import { warmUp } from "../lib/python.js";

const isCode = (t) => t.type === "code" || t.type === "sql";
// Groups: each Python course part with exercises, then the AI-coding / data / SQL lessons.
export const CODE_GROUPS = (() => {
  const g = PY_PARTS.map((p) => ({ id: p.id, title: p.title, kind: "python", tasks: p.skills.flatMap((s) => s.tasks.filter(isCode).map((t) => ({ ...t, from: s }))) })).filter((x) => x.tasks.length);
  const ai = SKILLS.filter((s) => s.tasks.some(isCode));
  if (ai.length) g.push({ id: "ai-coding", title: "AI coding, data and SQL", kind: "ai", tasks: ai.flatMap((s) => s.tasks.filter(isCode).map((t) => ({ ...t, from: s }))) });
  return g;
})();
const done = (st, t) => (st.tasks?.[t.id]?.score ?? 0) >= 0.7;

export function CodePractice() {
  const st = useStore();
  const all = CODE_GROUPS.flatMap((g) => g.tasks);
  const solved = all.filter((t) => done(st, t)).length;
  const next = CODE_GROUPS.find((g) => g.tasks.some((t) => !done(st, t))) || CODE_GROUPS[0];
  return (
    <div className="stack">
      <p className="muted small" style={{ margin: 0 }}>{all.length} coding exercises from the Python course and the AI-coding lessons. Write code in the editor, press <b>Check my code</b>, and automatic tests tell you what passed. {solved} solved so far.</p>
      <a className="card pr-next" href={`#/practice/code/${next.id}`} style={{ marginTop: 0 }}>
        <span className="pr-next-ico"><Terminal size={20} /></span>
        <span className="grow"><span className="small faint">Continue coding</span><b>{next.title}</b><span className="small muted">{next.tasks.filter((t) => done(st, t)).length}/{next.tasks.length} solved</span></span>
        <ArrowRight size={18} />
      </a>
      <div className="cg-grid">
        {CODE_GROUPS.map((g) => { const d = g.tasks.filter((t) => done(st, t)).length; return (
          <a key={g.id} href={`#/practice/code/${g.id}`} className="card cg-card">
            <span className="cg-ico">{g.kind === "ai" ? <Database size={18} /> : <Code2 size={18} />}</span>
            <span className="grow"><b>{g.title}</b><span className="small faint">{d}/{g.tasks.length} solved</span><span className="dash-bar"><i style={{ width: `${(d / g.tasks.length) * 100}%` }} /></span></span>
            {d === g.tasks.length ? <CheckCircle2 size={18} className="lp-ok" /> : <ArrowRight size={16} className="faint" />}
          </a>
        ); })}
      </div>
    </div>
  );
}

export function CodeSet({ id }) {
  const st = useStore();
  const g = CODE_GROUPS.find((x) => x.id === id);
  useEffect(() => { warmUp(); }, []);
  if (!g) return <div className="page card">Exercise set not found. <a href="#/practice">Practice</a></div>;
  const i = CODE_GROUPS.indexOf(g), nextG = CODE_GROUPS[i + 1];
  const d = g.tasks.filter((t) => done(st, t)).length;
  return (
    <div className="page narrow">
      <a href="#/practice" className="btn sm ghost" style={{ paddingLeft: 0 }}><ArrowLeft size={16} /> Practice</a>
      <div className="eyebrow" style={{ marginTop: 10 }}>Coding practice · {g.kind === "ai" ? "AI coding & data" : "Python"}</div>
      <h1 style={{ marginTop: 6 }}>{g.title}</h1>
      <p className="muted">{g.tasks.length} exercises · {d} solved. Each runs real Python in your browser and checks it with tests. Stuck? Open the hint, or read the lesson it comes from.</p>
      <div className="bar" style={{ marginBottom: 18 }}><i style={{ width: `${(d / g.tasks.length) * 100}%` }} /></div>
      {g.tasks.map((t, k) => (
        <div key={t.id} className="cg-task">
          <div className="small faint cg-from">From the lesson <a href={`#/skill/${t.from.id}`}>{t.from.title}</a></div>
          <Task task={t} index={k} saved={st.tasks?.[t.id]} onResult={(score) => saveTask(t.id, score)} />
        </div>
      ))}
      <nav className="row" style={{ justifyContent: "space-between", marginTop: 20, gap: 10 }}>
        <a className="btn" href="#/practice"><ArrowLeft size={16} /> All coding sets</a>
        {nextG && <a className="btn primary" href={`#/practice/code/${nextG.id}`}>Next: {nextG.title} <ArrowRight size={16} /></a>}
      </nav>
    </div>
  );
}

// Every AI skill's own practice tasks, by part, one tap away.
export function SkillPractice() {
  const st = useStore();
  const parts = useMemo(() => PARTS.map((p) => ({ p, skills: p.skills.map((s) => ({ s, r: skillResult(s, st) })) })), [st]);
  return (
    <div className="stack">
      <p className="muted small" style={{ margin: 0 }}>Each of the {SKILLS.length} skills has its own practice tasks (choose, label, rank, rate, write, code) plus extra practice. Tap a skill to open its practice straight away.</p>
      {parts.map(({ p, skills }) => (
        <section key={p.id} className="card sp-part">
          <div className="row"><ListChecks size={18} color="var(--practice)" /><b className="grow">Part {p.number}: {p.title}</b><span className="small faint">{skills.filter((x) => x.r.passed).length}/{skills.length} passed</span></div>
          <div className="sp-list">
            {skills.map(({ s, r }) => (
              <a key={s.id} className="sp-item" href={`#/skill/${s.id}`} onClick={() => { try { sessionStorage.setItem(`ata-lz-${s.id}`, "practice"); } catch { /* ignore */ } }}>
                {r.passed ? <CheckCircle2 size={16} className="lp-ok" /> : <Play size={14} className="faint" />}
                <span className="grow">{s.title}</span>
                <span className="small faint">{s.tasks.length} tasks{r.attempted ? ` · ${Math.round(r.score * 100)}%` : ""}</span>
              </a>
            ))}
          </div>
        </section>
      ))}
    </div>
  );
}
