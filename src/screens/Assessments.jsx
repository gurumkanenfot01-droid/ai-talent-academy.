// Assessments: timed screening tests, course final checks, core-skill checks and Pathway readiness, in one place.
import { useState } from "react";
import NextStep from "../components/NextStep.jsx";
import PageHero from "../components/PageHero.jsx";
import { Star, Scale, Tags, PenLine, Code2, GraduationCap, BarChart3, ShieldCheck, Trophy, Sparkles, Clock, ListChecks, Play, CheckCircle2, ArrowRight, Route, Award, Flag, Lock } from "lucide-react";
import { TESTS, makeTest, PASS } from "../assess/tests.js";
import { COURSES } from "../data/catalog.js";
import { CORE } from "../core/index.js";
import { useStore, savePath } from "../lib/store.js";
import { pathwayProgress } from "../pathway/progress.js";
import LessonPlayer from "../components/lesson/LessonPlayer.jsx";
import PartIcon from "../components/PartIcon.jsx";
import Generalist from "./Generalist.jsx";
import { useAuth } from "../lib/auth.js";

const ICONS = { Star, Scale, Tags, PenLine, Code2, GraduationCap, BarChart3, ShieldCheck, Trophy, Sparkles };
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
          <h2 className="h3like">{t.title}</h2>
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
  const [tab, setTab] = useState("screening");
  const start = (t) => setRun({ t, deck: makeTest(t) });
  const finals = Object.values(COURSES).flatMap((c) => c.parts.map((p) => ({ c, p, best: st.path?.[`final:${p.id}`]?.best })));
  const finalsDone = finals.filter((f) => (f.best ?? 0) >= 0.6).length;
  const coreDone = CORE.filter((s) => (st.path?.[`core-${s.n}`]?.best ?? 0) >= 1).length;
  const path = pathwayProgress(st);
  const testsPassed = TESTS.filter((t) => (st.path?.[`assess:${t.id}`]?.best ?? 0) >= PASS).length;

  return (
    <div className="page">
      <PageHero eyebrow="Step 3 of 5 · Test yourself" title="Test yourself like the platforms do" photo="factcheck" accent="gold"
        text="Timed screening tests like the real platforms, plus every check from your courses, core skills and Pathway." />

      <div className="mini-stats">
        <div><b>{testsPassed}<span className="faint">/{TESTS.length}</span></b><span>Screening tests</span></div>
        <div><b>{finalsDone}<span className="faint">/{finals.length}</span></b><span>Module checks</span></div>
        <div><b>{coreDone}<span className="faint">/30</span></b><span>Core skills</span></div>
        <div><b>{path.steps.filter((s) => s.ready).length}<span className="faint">/{path.steps.length}</span></b><span>Pathway steps</span></div>
      </div>

      <nav className="seg-tabs" aria-label="Test sections">
        {[["screening", "Screening tests", ListChecks], ["modules", "Module checks", Flag], ["more", "More checks", Award]].map(([id, name, I]) => <button key={id} aria-pressed={tab === id} className={tab === id ? "on" : ""} onClick={() => setTab(id)}><I size={16} /> {name}</button>)}
      </nav>

      {tab === "screening" && <>
        <a className="card gn-feature" href="#/assessments/generalist">
          <span className="as-ico"><ListChecks size={24} /></span>
          <span className="grow"><span className="as-level">Practice assessment</span><b style={{ display: "block", fontSize: "1.1rem", marginTop: 2 }}>Generalist assessment practice</b>
            <span className="small muted">Rule sets, Objective / Timeless / Verifiable statements, and writing a prompt, ideal response and rubric.</span></span>
          <ArrowRight size={20} />
        </a>
        <p className="small muted" style={{ margin: "14px 0 10px" }}>Timed, with fresh questions every time. Take them in order; technical tests (+) are optional. Answers and explanations at the end.</p>
        <div className="grid g2">{(() => { let n = 0; return TESTS.map((t) => {
          if (!t.optional) n++;
          return <TestCard key={t.id} t={t} st={st} start={start} n={n} locked={false} />;
        }); })()}</div>
      </>}

      {tab === "modules" && <>
        <p className="small muted" style={{ margin: "0 0 10px" }}>A final check for each part of your courses. Tap one to open it in its course.</p>
        {Object.values(COURSES).map((c, ci) => {
          const done = c.parts.filter((p) => (st.path?.[`final:${p.id}`]?.best ?? 0) >= 0.6).length;
          return (
            <details key={c.id} className="card as-course" open={ci === 0}>
              <summary className="row"><b className="grow">{c.title}</b><span className="chip">{done}/{c.parts.length}</span></summary>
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
            </details>
          );
        })}
      </>}

      {tab === "more" && (
        <div className="grid g2">
          <a className="card as-link" href="#/core"><Award size={22} /><span className="grow"><b>30 core skill checks</b><span className="small muted">Quick questions for each core skill. {coreDone} of 30 passed.</span></span><ArrowRight size={18} /></a>
          <a className="card as-link" href="#/pathway"><Route size={22} /><span className="grow"><b>Pathway readiness checks</b><span className="small muted">Pass the skills and live tasks in each step to be ready for that platform.</span></span><ArrowRight size={18} /></a>
          <a className="card as-link" href="#/interviews"><ListChecks size={22} /><span className="grow"><b>Mock interviews</b><span className="small muted">AI video interview from your CV, graded point by point.</span></span><ArrowRight size={18} /></a>
        </div>
      )}

      {run && <LessonPlayer key={run.deck.quiz.map((q) => q.id).join()} deck={run.deck} onClose={() => setRun(null)}
        onRetake={() => setRun({ t: run.t, deck: makeTest(run.t) })}
        onFinish={({ right, total }) => total && savePath(`assess:${run.t.id}`, { score: right / total, at: Date.now() })} />}
      <div className="section"><NextStep n={4} /></div>
    </div>
  );
}
