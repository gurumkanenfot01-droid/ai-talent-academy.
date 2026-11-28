// Assessments: timed screening tests, course final checks, core-skill checks and Pathway readiness, in one place.
import { useState } from "react";
import { Star, Scale, Tags, PenLine, Code2, GraduationCap, BarChart3, ShieldCheck, Trophy, Clock, ListChecks, Play, CheckCircle2, ArrowRight, Route, Award, Flag, Lock } from "lucide-react";
import { TESTS, makeTest, PASS } from "../assess/tests.js";
import { COURSES } from "../data/catalog.js";
import { CORE } from "../core/index.js";
import { useStore, savePath } from "../lib/store.js";
import { pathwayProgress } from "../pathway/progress.js";
import LessonPlayer from "../components/lesson/LessonPlayer.jsx";
import PartIcon from "../components/PartIcon.jsx";
import Generalist from "./Generalist.jsx";
import { useAuth } from "../lib/auth.js";

const ICONS = { Star, Scale, Tags, PenLine, Code2, GraduationCap, BarChart3, ShieldCheck, Trophy };
const pct = (x) => Math.round((x || 0) * 100);

function TestCard({ t, st, start, n, locked }) {
  const I = ICONS[t.icon] || Star;
  const r = st.path?.[`assess:${t.id}`];
  const passed = (r?.best ?? 0) >= PASS;
  return (
    <div className={`card as-card${passed ? " passed" : ""}${locked ? " is-locked" : ""}`}>
      <div className="row" style={{ alignItems: "flex-start" }}>
        <span className="as-num">{t.optional ? "+" : n}</span>
        <span className="as-ico"><I size={22} /></span>
        <div className="grow">
          <span className="as-level">{t.level}</span>
          <h3>{t.title}</h3>
        </div>
        {r && <span className={`as-score${passed ? " ok" : ""}`}>{pct(r.best)}%</span>}
      </div>
      <p className="small muted" style={{ margin: "8px 0 0" }}>{t.blurb}</p>
      <div className="as-meta small"><span><ListChecks size={14} /> {t.count} questions</span><span><Clock size={14} /> {t.minutes} min</span><span>Pass {pct(PASS)}%</span></div>
      <div className="row" style={{ marginTop: 12 }}>
        {locked ? <span className="small faint"><Lock size={13} style={{ verticalAlign: -2 }} /> Pass the test before this one first</span>
          : <button className={`btn ${passed ? "" : "primary"} sm`} onClick={() => start(t)}><Play size={14} /> {r ? "Retake" : "Start test"}</button>}
        {r && <span className="small faint">{passed ? <><CheckCircle2 size={14} color="var(--ok)" style={{ verticalAlign: -2 }} /> Passed</> : "Not passed yet"} · {r.tries} {r.tries === 1 ? "attempt" : "attempts"}</span>}
      </div>
    </div>
  );
}

export default function Assessments({ route = [] }) {
  if (route[1] === "generalist") return <Generalist />;
  return <AssessmentsHub />;
}

function AssessmentsHub() {
  const st = useStore();
  const teacher = useAuth().profile?.role === "teacher";
  const [run, setRun] = useState(null); // { t, deck }
  const start = (t) => setRun({ t, deck: makeTest(t) });
  const finals = Object.values(COURSES).flatMap((c) => c.parts.map((p) => ({ c, p, best: st.path?.[`final:${p.id}`]?.best })));
  const finalsDone = finals.filter((f) => (f.best ?? 0) >= 0.6).length;
  const coreDone = CORE.filter((s) => (st.path?.[`core-${s.n}`]?.best ?? 0) >= 1).length;
  const path = pathwayProgress(st);
  const testsPassed = TESTS.filter((t) => (st.path?.[`assess:${t.id}`]?.best ?? 0) >= PASS).length;

  return (
    <div className="page">
      <div className="eyebrow">Assessments</div>
      <h1 style={{ marginTop: 8 }}>Test yourself like the platforms do</h1>
      <p className="muted" style={{ maxWidth: 720 }}>Timed screening tests with a fresh set of questions every time, plus every check from your courses, core skills and Pathway, in one place. Answers and explanations are shown at the end.</p>

      <div className="grid g4" style={{ marginTop: 18 }}>
        <div className="card stat"><div className="num">{testsPassed}<span className="faint" style={{ fontSize: "1rem" }}>/{TESTS.length}</span></div><div className="lbl">Screening tests passed</div></div>
        <div className="card stat"><div className="num">{finalsDone}<span className="faint" style={{ fontSize: "1rem" }}>/{finals.length}</span></div><div className="lbl">Module final checks</div></div>
        <div className="card stat"><div className="num">{coreDone}<span className="faint" style={{ fontSize: "1rem" }}>/30</span></div><div className="lbl">Core skill checks</div></div>
        <div className="card stat"><div className="num">{path.steps.filter((s) => s.ready).length}<span className="faint" style={{ fontSize: "1rem" }}>/{path.steps.length}</span></div><div className="lbl">Pathway steps ready</div></div>
      </div>

      <a className="card gn-feature section" href="#/assessments/generalist">
        <span className="as-ico"><ListChecks size={24} /></span>
        <span className="grow"><span className="as-level">New · Practice assessment</span><b style={{ display: "block", fontSize: "1.15rem", marginTop: 2 }}>Generalist assessment practice</b>
          <span className="small muted">Apply a rule set with priorities and overrides, judge statements as Objective, Timeless and Verifiable, and write an image prompt, ideal response and Yes/No rubric, the three task styles general screenings use.</span></span>
        <ArrowRight size={20} />
      </a>

      <section className="section">
        <div className="section-head"><div><div className="eyebrow">Timed · in order</div><h2>Screening tests</h2></div><span className="small muted">Take them in order: each one unlocks the next. Technical tests (+) are optional.</span></div>
        <div className="grid g2">{(() => { let n = 0, blocked = false; return TESTS.map((t) => {
          const passedT = (st.path?.[`assess:${t.id}`]?.best ?? 0) >= PASS;
          const locked = !t.optional && blocked && !teacher;
          if (!t.optional) { n++; if (!passedT) blocked = true; }
          return <TestCard key={t.id} t={t} st={st} start={start} n={n} locked={locked} />;
        }); })()}</div>
      </section>

      <section className="section">
        <div className="section-head"><div><div className="eyebrow">Courses</div><h2>Module final checks</h2></div><span className="small muted">Unlock when you pass every lesson in the module</span></div>
        {Object.values(COURSES).map((c) => (
          <div key={c.id} className="card" style={{ marginTop: 12 }}>
            <h3>{c.title}</h3>
            <div className="as-finals">
              {c.parts.map((p) => {
                const b = st.path?.[`final:${p.id}`]?.best;
                const ok = (b ?? 0) >= 0.6;
                return (
                  <a key={p.id} href={`#/${c.route}#${p.id}`} className={`as-final${ok ? " ok" : ""}`}>
                    <PartIcon part={p} size={30} />
                    <span className="grow"><span className="small faint">{p.syllabus ? `Module ${p.syllabus}` : `Part ${p.number}`}</span><b>{p.title}</b></span>
                    {ok ? <CheckCircle2 size={18} color="var(--ok)" /> : b != null ? <span className="small faint">{pct(b)}%</span> : <Flag size={16} className="faint" />}
                  </a>
                );
              })}
            </div>
          </div>
        ))}
      </section>

      <section className="section grid g2">
        <a className="card as-link" href="#/core"><Award size={22} /><span className="grow"><b>30 core skill checks</b><span className="small muted">Two quick questions for each core skill. {coreDone} of 30 passed.</span></span><ArrowRight size={18} /></a>
        <a className="card as-link" href="#/pathway"><Route size={22} /><span className="grow"><b>Pathway readiness checks</b><span className="small muted">Pass the skills and live tasks in each step to unlock the next platform.</span></span><ArrowRight size={18} /></a>
      </section>

      {run && <LessonPlayer key={run.deck.quiz.map((q) => q.id).join()} deck={run.deck} onClose={() => setRun(null)}
        onRetake={() => setRun({ t: run.t, deck: makeTest(run.t) })}
        onFinish={({ right, total }) => total && savePath(`assess:${run.t.id}`, { score: right / total, at: Date.now() })} />}
    </div>
  );
}
