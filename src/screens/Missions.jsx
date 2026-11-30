// Daily missions (replaces the long 7-Day Bootcamp pages): 7 days, each ~20 minutes in 4 steps.
import { useEffect, useState } from "react";
import { Rocket, Brain, FileText, Star, ShieldCheck, KeyRound, Mic, CheckCircle2, ArrowRight, ArrowLeft, BookOpen, Target, ListChecks, Flag, Sparkles, Loader2, Eye, Check, X, Award, Clock, Lock, Play } from "lucide-react";
import { MDAY as dayByN, MQA as QA, WEEKS, weekOf } from "../bootcamp/missions.js";
import { BADGE_ICONS } from "../bootcamp/badgeIcons.js";
import { BADGES, QUIZ_SIZE, QUIZ_PASS, missionCards, missionStats, missionsProgress, pickQuiz } from "../bootcamp/missions.js";
import { useStore, savePath, getState } from "../lib/store.js";
import { aiStatus, checkAnswerAi } from "../ai/client.js";
import { useAuth } from "../lib/auth.js";
import LectureVideos from "../components/LectureVideos.jsx";

const Badge = ({ n, on, size = 22 }) => { const I = BADGE_ICONS[BADGES[n][1]]; return <span className={`m-badge${on ? " on" : ""}`} title={BADGES[n][0]}><I size={size} /></span>; };
const STEP_NAMES = [["Learn", BookOpen], ["Practise", Target], ["Quiz", ListChecks], ["Do it", Flag]];

// ------------------------------------------------------------------ overview: the 7-day path
export function MissionsOverview() {
  const st = useStore();
  const w1 = missionsProgress(st, 1);
  const [week, setWeek] = useState(() => (w1.done === 7 ? 2 : 1));
  const W = WEEKS[week - 1];
  const p = missionsProgress(st, week);
  const all = missionsProgress(st, "all");
  const nextI = Math.max(0, p.days.findIndex((d) => !d.done));
  const next = W.days[nextI];
  const allDone = p.done === 7;
  return (
    <div className="page">
      <section className="m-hero">
        <div>
          <div className="m-eyebrow">Daily missions · {W.title}</div>
          <h1>{week === 1 ? "From zero to your first AI-training interview" : "From beginner to trusted AI trainer"}</h1>
          <p>{week === 1 ? "One mission a day, about 20 minutes: quick cards, one real task, a 5-question quiz and one action. Earn XP and a badge every day." : "Seven advanced missions: senior-level rating, rubrics and ideal answers, fast fact-checking, code and maths checks, safety, reviewer-level quality and earning more."}</p>
          <div className="row wrap" style={{ gap: 8 }}>
            <a className="btn primary" href={`#/bootcamp/${next.n}`}><Play size={15} /> {allDone ? "Review missions" : `Start Day ${next.n}`}</a>
          </div>
        </div>
        <div className="m-hero-stats">
          <div><b>{p.done}/7</b><span>this week</span></div>
          <div><b>{all.xp}</b><span>mission XP</span></div>
          <div><b>{all.done}</b><span>badges</span></div>
        </div>
      </section>
      <nav className="seg-tabs" aria-label="Weeks">
        {WEEKS.map((x) => { const d = missionsProgress(st, x.n).done; return <button key={x.n} aria-pressed={week === x.n} className={week === x.n ? "on" : ""} onClick={() => setWeek(x.n)}>{x.title} · {d}/7</button>; })}
      </nav>
      {week === 2 && w1.done < 7 && <div className="notice small">Week 2 builds on Week 1. You can start it any time, but finishing Week 1 first makes it easier.</div>}
      {allDone && <a className="fb-note ok" href="#/certificates" style={{ marginTop: 14, textDecoration: "none" }}><Award size={16} /><span><b>{week === 1 ? "Week 1" : "Week 2"} complete!</b> Your certificate is ready in Certificates →</span></a>}

      <ol className="m-path">
        {W.days.map((d, i) => {
          const s = p.days[i];
          const now = i === nextI && !s.done;
          return (
            <li key={d.n} className={`m-node${s.done ? " done" : ""}${now ? " now" : ""}`}>
              <a href={`#/bootcamp/${d.n}`} className="m-node-card">
                <span className="m-node-dot">{s.done ? <CheckCircle2 size={22} /> : <b>{d.n}</b>}</span>
                <span className="grow">
                  <span className="m-node-day">Day {d.n}{now ? " · next" : ""}</span>
                  <b className="m-node-title">{d.title}</b>
                  <span className="m-steps" aria-label={`${s.stepsDone} of 4 steps done`}>{STEP_NAMES.map(([name], k) => <i key={name} className={s.steps[k] ? "on" : ""} title={name} />)}</span>
                  <span className="small muted">{s.done ? `+${s.xp} XP · ${BADGES[d.n][0]} badge` : `~${d.minutes > 30 ? 20 : d.minutes} min · ${s.stepsDone}/4 steps`}</span>
                </span>
                <Badge n={d.n} on={s.done} />
              </a>
            </li>
          );
        })}
      </ol>
      <p className="small muted" style={{ marginTop: 14 }}>All days are open; do them in any order. Each mission links to its full notes and task bank.</p>
    </div>
  );
}

// ------------------------------------------------------------------ one day's mission
export function MissionPage({ n }) {
  const st = useStore();
  const d = dayByN[n];
  const s = missionStats(st, n);
  const firstOpen = Math.max(0, s.steps.findIndex((x) => !x));
  const [step, setStep] = useState(firstOpen);
  useEffect(() => { setStep(Math.max(0, missionStats(getState(), n).steps.findIndex((x) => !x))); window.scrollTo(0, 0); }, [n]);
  if (!d) return <div className="page card">Mission not found. <a href="#/bootcamp">All missions</a></div>;
  const next = dayByN[n + 1];
  const goNext = () => { const st2 = missionStats(getState(), n); const k = st2.steps.findIndex((x) => !x); setStep(k < 0 ? 4 : k); };
  return (
    <div className="page narrow">
      <a className="btn sm ghost" style={{ paddingLeft: 0 }} href="#/bootcamp"><ArrowLeft size={16} /> All missions</a>
      <section className="m-hero m-hero-day">
        <div>
          <div className="m-eyebrow">Week {weekOf(n)} · Day {n} mission · ~20 min</div>
          <h1>{d.title}</h1>
          <p>{d.goal}</p>
        </div>
        <Badge n={n} on={s.done} size={30} />
      </section>

      <nav className="m-stepper" aria-label="Mission steps">
        {STEP_NAMES.map(([name, I], k) => (
          <button key={name} className={`m-step${step === k ? " on" : ""}${s.steps[k] ? " done" : ""}`} onClick={() => setStep(k)} aria-current={step === k ? "step" : undefined}>
            <span className="m-step-ico">{s.steps[k] ? <Check size={16} /> : <I size={16} />}</span><span>{k + 1}. {name}</span>
          </button>
        ))}
      </nav>

      {step === 0 && <Cards n={n} onDone={goNext} />}
      {step === 1 && <PracticeStep n={n} onDone={goNext} />}
      {step === 2 && <Quiz n={n} onDone={goNext} />}
      {step === 3 && <ActionStep n={n} onDone={goNext} />}

      {s.done && (
        <section className="m-done">
          <Badge n={n} on size={34} />
          <div className="grow"><b>Mission complete! +{s.xp} XP</b><span className="small">You earned the <b>{BADGES[n][0]}</b> badge.</span></div>
          {next ? <a className="btn primary" href={`#/bootcamp/${next.n}`}>Day {next.n} <ArrowRight size={15} /></a> : <a className="btn primary" href="#/certificates">Certificate <Award size={15} /></a>}
        </section>
      )}

      <LectureVideos lectureKey={`boot:${n}`} />
      <div className="card m-more">
        <b>Want more depth?</b>
        <span className="small muted">The full notes for Day {n}, with a narrated video and all {(QA[n] || []).length} task-bank questions.</span>
        <a className="btn sm" href={`#/bootcamp/${n}/notes`}><BookOpen size={15} /> Read the full notes</a>
      </div>
    </div>
  );
}

function Cards({ n, onDone }) {
  const st = useStore();
  const cards = missionCards(n);
  const seen = Math.min(cards.length, Number(st.path?.[`m:${n}:seen`]) || 0);
  const [i, setI] = useState(Math.min(seen, cards.length - 1));
  const c = cards[i];
  const mark = (k) => { if (k + 1 > (Number(getState().path?.[`m:${n}:seen`]) || 0)) savePath(`m:${n}:seen`, k + 1); };
  const nextCard = () => { mark(i); if (i < cards.length - 1) setI(i + 1); else onDone(); };
  return (
    <section className="card m-card" aria-live="polite">
      <div className="m-card-top"><span className="m-pill"><BookOpen size={13} /> Card {i + 1} of {cards.length}</span><span className="small faint">+5 XP each</span></div>
      <div className="m-dots" aria-hidden="true">{cards.map((_, k) => <i key={k} className={k < seen || k === i ? (k === i ? "cur" : "on") : ""} />)}</div>
      <h2 className="m-card-title">{c.title}</h2>
      {c.key && <p className="m-key">{c.key}</p>}
      {c.points.length > 0 && <ul className="m-points">{c.points.map((p, k) => <li key={k}>{p}</li>)}</ul>}
      {c.example && <div className="m-call ex"><Sparkles size={15} /><span><b>Example: </b>{c.example}</span></div>}
      {c.careful && <div className="m-call warn"><Flag size={15} /><span><b>Watch out: </b>{c.careful}</span></div>}
      {c.pic && <figure className="m-pic"><img src={`bootcamp/${c.pic.src}`} alt={c.pic.text} loading="lazy" /><figcaption>{c.pic.text}</figcaption></figure>}
      <div className="m-card-nav">
        <button className="btn" disabled={i === 0} onClick={() => setI(i - 1)}><ArrowLeft size={15} /> Back</button>
        <button className="btn primary" onClick={nextCard}>{i < cards.length - 1 ? <>Got it <ArrowRight size={15} /></> : <>Finish cards <Check size={15} /></>}</button>
      </div>
    </section>
  );
}

function PracticeStep({ n, onDone }) {
  const st = useStore();
  const d = dayByN[n];
  const [main, ...more] = d.practice || [];
  const done = !!st.path?.[`m:${n}:practice`];
  return (
    <section className="card m-card">
      <div className="m-card-top"><span className="m-pill"><Target size={13} /> Practise · +20 XP</span></div>
      <h2 className="m-card-title">Do one real task</h2>
      <p className="m-key">Put today's ideas to work. Open the task, do it, then come back and tick it off.</p>
      {main && <a className="m-task" href={main[1]} target="_self"><span className="m-task-ico"><Target size={20} /></span><span className="grow"><b>{main[0]}</b><span className="small muted">Opens on this site</span></span><ArrowRight size={18} /></a>}
      {more.length > 0 && <details className="m-extra"><summary className="small">More practice for today ({more.length})</summary><ul>{more.map(([t, h]) => <li key={h}><a href={h}>{t}</a></li>)}</ul></details>}
      <div className="m-card-nav">
        {done ? <span className="ok-text small"><CheckCircle2 size={15} /> Done</span> : <span />}
        <button className="btn primary" onClick={() => { if (!done) savePath(`m:${n}:practice`, Date.now()); onDone(); }}>{done ? "Next step" : "I've done it"} <ArrowRight size={15} /></button>
      </div>
    </section>
  );
}

function Quiz({ n, onDone }) {
  const qa = QA[n] || [];
  const [order, setOrder] = useState(() => pickQuiz(getState(), n));
  const [k, setK] = useState(0);
  const [marks, setMarks] = useState([]);
  const [draft, setDraft] = useState("");
  const [shown, setShown] = useState(false);
  const [check, setCheck] = useState(null);
  const [ai, setAi] = useState(false);
  const auth = useAuth();
  useEffect(() => { aiStatus().then((s) => setAi(!!s.enabled && (!s.signin || !!auth.session))).catch(() => {}); }, [auth.session]);
  const finished = marks.length === order.length;
  const right = marks.filter(Boolean).length;
  const qi = order[k];
  const reveal = () => {
    setShown(true);
    if (ai && draft.trim().length >= 2) {
      setCheck({ busy: true });
      checkAnswerAi({ question: qa[qi].q, model: qa[qi].a, answer: draft.trim() }).then(setCheck).catch(() => setCheck(null));
    }
  };
  const mark = (ok) => {
    savePath(`boot:${n}:q${qi}`, ok ? 1 : 0);
    const m = [...marks, ok];
    setMarks(m); setDraft(""); setShown(false); setCheck(null);
    if (m.length === order.length) savePath(`m:${n}:quiz`, { score: m.filter(Boolean).length / QUIZ_SIZE, at: Date.now() });
    else setK(k + 1);
  };
  const retry = () => { setOrder(pickQuiz(getState(), n)); setK(0); setMarks([]); };
  if (!qa.length) return null;
  if (finished) {
    const pass = right >= QUIZ_PASS;
    return (
      <section className="card m-card">
        <div className="m-card-top"><span className="m-pill"><ListChecks size={13} /> Quiz</span></div>
        <div className={`m-score${pass ? " pass" : ""}`}><b>{right}/{order.length}</b><span>{pass ? "Great, quiz passed!" : `You need ${QUIZ_PASS} to pass. Have another go: you get the ones you missed first.`}</span></div>
        <div className="m-card-nav">
          <button className="btn" onClick={retry}>Try again</button>
          {pass && <button className="btn primary" onClick={onDone}>Next step <ArrowRight size={15} /></button>}
        </div>
      </section>
    );
  }
  const x = qa[qi];
  return (
    <section className="card m-card">
      <div className="m-card-top"><span className="m-pill"><ListChecks size={13} /> Question {k + 1} of {order.length}</span><span className="small faint">{QUIZ_PASS}/{QUIZ_SIZE} to pass · +10 XP each</span></div>
      <div className="m-dots" aria-hidden="true">{order.map((_, j) => <i key={j} className={j < marks.length ? (marks[j] ? "on" : "bad") : j === k ? "cur" : ""} />)}</div>
      <h2 className="m-card-title">{x.q}</h2>
      {!shown ? (
        <>
          <label className="small muted" htmlFor="m-ans">Your answer (type it, or think it, then reveal)</label>
          <textarea id="m-ans" className="input" rows={2} value={draft} onChange={(e) => setDraft(e.target.value)} />
          <div className="m-card-nav"><span /><button className="btn primary" onClick={reveal}><Eye size={15} /> {ai && draft.trim() ? "Check my answer" : "Reveal the answer"}</button></div>
        </>
      ) : (
        <>
          {check?.busy && <div className="small faint"><Loader2 size={13} className="spin" /> The AI is checking your answer…</div>}
          {check?.verdict && <div className={`fb-note ${check.verdict === "correct" ? "ok" : check.verdict === "partly" ? "mid" : "bad"}`}><Sparkles size={15} /><span><b>{check.verdict === "correct" ? "Correct." : check.verdict === "partly" ? "Partly right." : "Not quite."}</b> {check.feedback}</span></div>}
          <div className="m-answer"><b>Answer: </b>{x.a}</div>
          <div className="m-card-nav">
            <button className="btn" onClick={() => mark(false)}><X size={15} /> Not quite</button>
            <button className="btn primary" onClick={() => mark(true)}><Check size={15} /> I got it right</button>
          </div>
        </>
      )}
    </section>
  );
}

function ActionStep({ n, onDone }) {
  const st = useStore();
  const d = dayByN[n];
  const [action, ...bonus] = d.homework || [];
  const done = !!st.path?.[`boot:${n}:hw0`];
  return (
    <section className="card m-card">
      <div className="m-card-top"><span className="m-pill"><Flag size={13} /> Do it · +20 XP</span></div>
      <h2 className="m-card-title">Today's action</h2>
      <div className="m-action"><Flag size={18} /><span>{action}</span></div>
      <p className="small muted" style={{ margin: 0 }}>Do this in real life (outside this site), then tick it off. Honesty matters: this is what gets you hired.</p>
      {bonus.length > 0 && <details className="m-extra"><summary className="small">Bonus actions ({bonus.length})</summary>
        {bonus.map((h, i) => { const on = !!st.path?.[`boot:${n}:hw${i + 1}`]; return <label key={i} className="check"><input type="checkbox" checked={on} onChange={() => savePath(`boot:${n}:hw${i + 1}`, on ? null : Date.now())} /><span>{h}</span></label>; })}
      </details>}
      <div className="m-card-nav">
        {done ? <button className="btn ghost sm" onClick={() => savePath(`boot:${n}:hw0`, null)}>Undo</button> : <span />}
        <button className="btn primary" onClick={() => { if (!done) savePath(`boot:${n}:hw0`, Date.now()); onDone(); }}>{done ? "Done" : "I did it"} <Check size={15} /></button>
      </div>
    </section>
  );
}
