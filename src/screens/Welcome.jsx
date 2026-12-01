// Welcome + placement: pick a goal, your experience and daily time, take a 10-question level check,
// and get a personal plan saying exactly where to start. Saved in kit.plan (synced to the account).
import { useMemo, useState } from "react";
import { Sparkles, Scale, Tags, GraduationCap, Code2, Languages, ArrowRight, ArrowLeft, Check, X, Clock, Rocket, Target, ClipboardCheck, Mic, Briefcase } from "lucide-react";
import { CORE } from "../core/index.js";
import { trackById } from "../data/roleTracks.js";
import { useStore, setKit, savePath, getState } from "../lib/store.js";

export const GOALS = [
  ["generalist", "Generalist AI trainer", "Rate and compare AI answers, follow guidelines, write clearly. Best if you're new.", Sparkles],
  ["evaluator", "AI response evaluator", "Grade and rank model answers with rubrics.", Scale],
  ["annotator", "Data annotator", "Label text, images and audio carefully and consistently.", Tags],
  ["expert", "Expert in my field", "Doctors, nurses, lawyers, accountants, scientists, teachers…", GraduationCap],
  ["coder", "AI coding evaluator", "Review, test and compare code written by AI.", Code2],
  ["writer", "Writer / language specialist", "Write ideal answers, edit and translate.", Languages],
];
const EXP = [["new", "I'm completely new", "Never done AI-training work"], ["some", "I know a little", "I've read about it or tried a few tasks"], ["done", "I've worked on platforms", "Mercor, Outlier, micro1, Handshake…"]];
const TIMES = [[15, "15 min a day", "Light"], [30, "30 min a day", "Steady (recommended)"], [60, "1 hour a day", "Fast track"]];

// 10 questions: one from each of these core skills (coders get two coding questions instead of two others)
const BASE = [1, 3, 4, 5, 6, 8, 11, 13, 14, 16];
const CODER = [1, 3, 5, 6, 8, 11, 13, 14, 23, 24];
function buildTest(goal) {
  return (goal === "coder" ? CODER : BASE).map((n) => { const s = CORE.find((c) => c.n === n); return { skill: s.title, n, ...s.quiz[0] }; });
}

export function levelOf(score) { return score >= 0.8 ? "ready" : score >= 0.5 ? "developing" : "starter"; }
export const LEVELS = { starter: ["Starter", "Begin with the basics: you'll move fast."], developing: ["Developing", "You know the basics. Fill a few gaps, then practise."], ready: ["Nearly ready", "Strong start! Go straight to practice and tests."] };

import { START_HERE } from "../community/starthere.js";
const START_HERE_ID = START_HERE.id;
// The personal plan: 5 next steps based on goal and level
export function planSteps(plan) {
  const track = trackById[plan.goal] || trackById.generalist;
  const weak = (plan.weak || []).slice(0, 2);
  const learn = [`#/classroom/role/${track.id}`, `Learn: ${track.name} skills`, Target];
  const steps = {
    starter: [[`#/classroom/${START_HERE_ID}`, "Start Here: how the academy works (15 min)", Rocket], learn, ...weak.map((n) => [`#/core/${n}`, `Fix a gap: ${CORE.find((c) => c.n === n)?.title}`, Target]), ["#/practice", "Practise: Easy drills", Target], ["#/assessments", "Take the Foundations screening test", ClipboardCheck]],
    developing: [learn, ...weak.map((n) => [`#/core/${n}`, `Fix a gap: ${CORE.find((c) => c.n === n)?.title}`, Target]), ["#/practice", "Practise: Medium drills and live tasks", Target], ["#/assessments", "Take 2 screening tests", ClipboardCheck], ["#/interviews", "Do an AI mock interview", Mic]],
    ready: [["#/practice", "Practise: Hard drills and live timed tasks", Target], ["#/assessments", "Pass the screening tests", ClipboardCheck], ["#/interviews/live", "AI video interview from your CV", Mic], ["#/cvlab", "Get your CV to 90+", Briefcase], ["#/hired", "Apply to the platforms", Briefcase]],
  };
  return steps[plan.level || "starter"].slice(0, 5);
}

export default function Welcome() {
  const st = useStore();
  const old = st.kit?.plan;
  const [step, setStep] = useState(0);
  const [goal, setGoal] = useState(old?.goal || "");
  const [exp, setExp] = useState(old?.exp || "");
  const [minutes, setMinutes] = useState(old?.minutes || 30);
  const test = useMemo(() => buildTest(goal), [goal]);
  const [qi, setQi] = useState(0);
  const [picked, setPicked] = useState(null);
  const [answers, setAnswers] = useState([]);
  const [plan, setPlan] = useState(null);

  const finish = (ans) => {
    const right = ans.filter(Boolean).length;
    const score = right / test.length;
    const weak = test.filter((_, i) => !ans[i]).map((q) => q.n);
    const p = { goal, exp, minutes, score, level: levelOf(score), weak, at: Date.now() };
    setKit("plan", p);
    savePath("seen:welcome", Date.now());
    setPlan(p); setStep(4);
  };
  const choose = (k) => {
    if (picked != null) return;
    setPicked(k);
  };
  const nextQ = () => {
    const a = [...answers, !!test[qi].options[picked][1]];
    setAnswers(a); setPicked(null);
    if (qi + 1 < test.length) setQi(qi + 1); else finish(a);
  };
  const skip = () => { savePath("seen:welcome", Date.now()); location.hash = "#/"; };

  return (
    <div className="page narrow wel">
      <div className="wel-top">
        <div className="m-dots" aria-hidden="true">{[0, 1, 2, 3, 4].map((k) => <i key={k} className={k < step ? "on" : k === step ? "cur" : ""} />)}</div>
        {step < 4 && <button className="btn sm ghost" onClick={skip}>Skip for now</button>}
      </div>

      {step === 0 && (
        <section className="stack">
          <div className="wel-hello"><span className="wel-emoji" aria-hidden="true">👋</span><div><h1>Welcome! Let's make your plan</h1><p className="muted">4 quick questions and a 2-minute level check. Then you'll know exactly where to start.</p></div></div>
          <h2 className="h3like">1. What do you want to become?</h2>
          <div className="wel-grid">
            {GOALS.map(([id, t, d, I]) => (
              <button key={id} className={`wel-opt${goal === id ? " on" : ""}`} onClick={() => setGoal(id)} aria-pressed={goal === id}>
                <span className="wel-ico"><I size={22} /></span><b>{t}</b><span className="small muted">{d}</span>
              </button>
            ))}
          </div>
          <div className="m-card-nav"><span /><button className="btn primary" disabled={!goal} onClick={() => setStep(1)}>Next <ArrowRight size={15} /></button></div>
        </section>
      )}

      {step === 1 && (
        <section className="stack">
          <h2 className="h3like">2. How much experience do you have?</h2>
          <div className="wel-list">{EXP.map(([id, t, d]) => <button key={id} className={`wel-opt row${exp === id ? " on" : ""}`} onClick={() => setExp(id)} aria-pressed={exp === id}><span className="grow"><b>{t}</b><span className="small muted">{d}</span></span>{exp === id && <Check size={18} />}</button>)}</div>
          <div className="m-card-nav"><button className="btn" onClick={() => setStep(0)}><ArrowLeft size={15} /> Back</button><button className="btn primary" disabled={!exp} onClick={() => setStep(2)}>Next <ArrowRight size={15} /></button></div>
        </section>
      )}

      {step === 2 && (
        <section className="stack">
          <h2 className="h3like">3. How much time can you give each day?</h2>
          <div className="wel-list">{TIMES.map(([m, t, d]) => <button key={m} className={`wel-opt row${minutes === m ? " on" : ""}`} onClick={() => setMinutes(m)} aria-pressed={minutes === m}><Clock size={18} /><span className="grow"><b>{t}</b><span className="small muted">{d}</span></span>{minutes === m && <Check size={18} />}</button>)}</div>
          <p className="small muted" style={{ margin: 0 }}>You can add a daily reminder to your phone's calendar from the Home page.</p>
          <div className="m-card-nav"><button className="btn" onClick={() => setStep(1)}><ArrowLeft size={15} /> Back</button><button className="btn primary" onClick={() => setStep(3)}>Start the level check <ArrowRight size={15} /></button></div>
        </section>
      )}

      {step === 3 && (() => {
        const q = test[qi];
        return (
          <section className="card m-card">
            <div className="m-card-top"><span className="m-pill">4. Level check · {qi + 1} of {test.length}</span><span className="small faint">{q.skill}</span></div>
            <div className="m-dots" aria-hidden="true">{test.map((_, k) => <i key={k} className={k < answers.length ? (answers[k] ? "on" : "bad") : k === qi ? "cur" : ""} />)}</div>
            <h2 className="m-card-title">{q.q}</h2>
            <div className="wel-list">
              {q.options.map(([t, ok, why], k) => {
                const state = picked == null ? "" : ok ? " right" : k === picked ? " wrong" : "";
                return (
                  <button key={k} className={`wel-ans${state}`} onClick={() => choose(k)} disabled={picked != null}>
                    <span className="grow">{t}</span>{picked != null && ok && <Check size={17} />}{picked === k && !ok && <X size={17} />}
                    {picked != null && (k === picked || ok) && <span className="small wel-why">{why}</span>}
                  </button>
                );
              })}
            </div>
            <div className="m-card-nav"><span className="small muted">No pressure: this only decides where you start.</span><button className="btn primary" disabled={picked == null} onClick={nextQ}>{qi + 1 < test.length ? "Next" : "See my plan"} <ArrowRight size={15} /></button></div>
          </section>
        );
      })()}

      {step === 4 && plan && <PlanResult plan={plan} />}
    </div>
  );
}

function PlanResult({ plan }) {
  const g = GOALS.find((x) => x[0] === plan.goal);
  const [lvl, lvlText] = LEVELS[plan.level];
  return (
    <section className="stack">
      <div className="m-hero">
        <div>
          <div className="m-eyebrow">Your plan</div>
          <h1>{g?.[1] || "AI trainer"} · {lvl}</h1>
          <p>You scored {Math.round(plan.score * 10)}/10. {lvlText} About {plan.minutes} minutes a day.</p>
          <a className="btn primary" href={planSteps(plan)[0][0]}><Rocket size={15} /> Start step 1</a>
        </div>
      </div>
      <div className="card">
        <h2 className="h3like">Your first 5 steps</h2>
        <ol className="wel-plan">{planSteps(plan).map(([h, t, I], i) => <li key={h + i}><a href={h}><span className="hired-n">{i + 1}</span><I size={18} /><span className="grow">{t}</span><ArrowRight size={16} /></a></li>)}</ol>
        <p className="small muted" style={{ marginBottom: 0 }}>Your plan is saved and shown on Home. You can redo this check any time from Home.</p>
      </div>
    </section>
  );
}
