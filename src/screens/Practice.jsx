import { useEffect } from "react";
import { ArrowLeft, ArrowRight, Play, Lock, CheckCircle2, BookOpen, Target, RotateCcw, Lightbulb, Scale, Tags, Image as ImageIcon, ScanText, Volume2 } from "lucide-react";
import { TYPES, TIERS, SESSION_SIZE, PASS_SCORE, UNLOCK_DISTINCT, taskById, tierStats, tierUnlocked, pickSession, overallPractice } from "../practice/index.js";
import { typeById } from "../practice/types.js";
import { useStore, practiceAnswer, setPracticeSession, finishPracticeSession } from "../lib/store.js";
import PracticeTask from "../components/practice/PracticeTask.jsx";
import ExplainerVideo from "../components/practice/ExplainerVideo.jsx";
import { LIVE } from "../pathway/index.js";
import { STEPS } from "../pathway/steps.js";
import { HowLive } from "./Pathway.jsx";
import Illustration from "../components/Illustrations.jsx";
import Rich from "../components/Rich.jsx";
import { GuideGrid, GuidePage } from "./Guides.jsx";
import { ContinueCard } from "./Program.jsx";
import { BRIEFS, SESSION_FACTS } from "../practice/briefs.js";
import { useState } from "react";
import { openExplain } from "../components/ai/bus.js";
import LessonPhoto from "../components/visual/LessonPhoto.jsx";
import { matchTheme } from "../visual/themes.js";
import Pip from "../components/Pip.jsx";
import { speak } from "../components/Walkthrough.jsx";

const ICONS = { Scale, Tags, Image: ImageIcon, ScanText };
const pct = (x) => `${Math.round(x * 100)}%`;
const tierName = (id) => TIERS.find((t) => t.id === id)?.name;

function TierRows({ type, practice }) {
  return (
    <div className="stack">
      {TIERS.map((tier, i) => {
        const st = tierStats(practice, type.id, tier.id);
        const open = tierUnlocked(practice, type.id, tier.id);
        const below = TIERS[i - 1];
        return (
          <div key={tier.id} className="tier-row">
            <strong style={{ minWidth: 70 }}>{tier.name}</strong>
            <span className={`chip ${open ? "ok" : ""}`}>{open ? <><CheckCircle2 size={12} /> Unlocked</> : <><Lock size={12} /> Locked</>}</span>
            <div className="bar"><i style={{ width: `${(st.correct / st.total) * 100}%` }} /></div>
            <span className="faint small">{st.correct}/{st.total} correct · best {pct(st.best)}</span>
            {open
              ? <a className="btn sm primary" href={`#/practice/${type.id}/${tier.id}`}><Play size={14} /> Start</a>
              : <span className="faint small" style={{ width: "100%" }}>Pass {below.name} ({Math.round(PASS_SCORE * SESSION_SIZE)}/{SESSION_SIZE} in a session) or get {UNLOCK_DISTINCT[tier.id]} different {below.name.toLowerCase()} tasks right to unlock.</span>}
          </div>
        );
      })}
    </div>
  );
}

function Hub() {
  const st = useStore();
  const p = st.practice;
  const o = overallPractice(p);
  const cur = p.current;
  return (
    <div className="page">
      <div className="row" style={{ alignItems: "flex-end" }}>
        <Pip size={64} mood="happy" />
        <div className="grow">
          <div className="eyebrow">AI Training Practice</div>
          <h1 style={{ fontSize: "2.1rem", marginTop: 6 }}>Practise real AI-training tasks</h1>
          <p className="muted" style={{ margin: "6px 0 0" }}>Four core task types. <strong>Learn first</strong> (definitions, a short lesson and a narrated video), then practise Easy, Medium and Hard sets with instant feedback that explains <strong>every option</strong>, step by step.</p>
        </div>
      </div>
      <div style={{ marginTop: 16 }}><ContinueCard title="Next on your path" /></div>
      <nav className="pr-tabs" aria-label="Practice sections">
        <a href="#pr-howto" onClick={(e) => { e.preventDefault(); document.getElementById("pr-howto")?.scrollIntoView({ behavior: "smooth" }); }}><BookOpen size={16} /> How-to guides</a>
        <a href="#pr-live" onClick={(e) => { e.preventDefault(); document.getElementById("pr-live")?.scrollIntoView({ behavior: "smooth" }); }}><Play size={16} /> Live tasks</a>
        <a href="#pr-drills" onClick={(e) => { e.preventDefault(); document.getElementById("pr-drills")?.scrollIntoView({ behavior: "smooth" }); }}><Target size={16} /> Practice drills</a>
        <a href="#/assessments"><CheckCircle2 size={16} /> Tests</a>
      </nav>
      <section className="section" id="pr-howto" style={{ scrollMarginTop: 90 }}>
        <div className="section-head"><div><div className="eyebrow">Step 1</div><h2>How to do each task</h2><p className="muted" style={{ margin: "4px 0 0" }}>A clear method for every common task type, with do's, don'ts, a video and where to practise.</p></div></div>
        <GuideGrid />
      </section>
      <section className="live-hub" id="pr-live" style={{ scrollMarginTop: 90 }}>
        <div className="section-head" style={{ marginBottom: 10 }}>
          <div><div className="eyebrow">Step 2 · Live tasks</div><h2>Do real platform tasks, live and timed</h2>
            <p className="muted" style={{ margin: "4px 0 0" }}>The same workflow as real AI-training platforms: instructions, task type, timer, your answer, then full feedback. One free sample per platform:</p></div>
        </div>
        <div className="grid g3">
          {STEPS.filter((s) => LIVE[s.id]?.length).map((s) => {
            const t = LIVE[s.id][0];
            const best = st.path?.[t.id]?.best;
            return (
              <a key={s.id} className="card live-sample" href={`#/pathway/${s.id}/task/${t.id}`} style={{ "--c": `var(--c-${s.color})` }}>
                <span className="ls-tag">{s.platform || "Warm-up"}</span>
                <b>{t.title}</b>
                <span className="small muted">{t.typeName} · {t.limitMin} min</span>
                <span className="ls-go">{best !== undefined ? `Best ${Math.round(best * 100)}% · Try again` : "Start sample task"} <ArrowRight size={15} /></span>
              </a>
            );
          })}
        </div>
        <div style={{ marginTop: 12 }}><HowLive /></div>
        <p className="small muted" style={{ margin: "10px 0 0" }}>All {Object.values(LIVE).reduce((a, l) => a + l.length, 0)} live tasks are in the <a href="#/pathway" style={{ color: "var(--brand)", fontWeight: 600 }}>Pathway</a>, step by step: each step's <b>3 Live tasks</b> tab.</p>
      </section>

      <div className="grid g4" style={{ marginTop: 20 }}>
        <div className="card stat"><div className="num">{o.completed}</div><div className="lbl">Tasks completed</div></div>
        <div className="card stat"><div className="num">{o.accuracy === null ? "–" : pct(o.accuracy)}</div><div className="lbl">Overall accuracy</div></div>
        <div className="card stat"><div className="num">{o.sessions}</div><div className="lbl">Sessions finished</div></div>
        <div className="card stat"><div className="num">{o.correct}</div><div className="lbl">Tasks mastered</div></div>
      </div>
      {cur && (
        <div className="card row wrap" style={{ marginTop: 16, borderColor: "var(--brand)" }}>
          <div className="grow"><strong>You have a session in progress</strong><div className="muted small">{typeById[cur.type].title} · {tierName(cur.tier)} · task {cur.i + 1} of {cur.ids.length}</div></div>
          <a className="btn primary" href={`#/practice/${cur.type}/${cur.tier}`}>Resume session</a>
        </div>
      )}
      <div className="section-head" id="pr-drills" style={{ marginTop: 32, scrollMarginTop: 90 }}><div><div className="eyebrow">Step 3</div><h2>Practice drills: Easy, Medium, Hard</h2></div></div>
      <div className="stack">
        {TYPES.map((t) => {
          const I = ICONS[t.icon] || Tags;
          const mastered = TIERS.reduce((a, tier) => a + tierStats(p, t.id, tier.id).correct, 0);
          const total = TIERS.reduce((a, tier) => a + tierStats(p, t.id, tier.id).total, 0);
          return (
            <section key={t.id} className="card stack">
              <div className="row">
                <span className="swatch" style={{ background: "var(--brand-soft)", color: "var(--brand)" }}><I size={22} /></span>
                <div className="grow"><h2 style={{ fontSize: "1.3rem" }}>{t.title}</h2><div className="faint small">{t.focus} · {mastered}/{total} tasks mastered</div></div>
              </div>
              <p className="muted" style={{ margin: 0 }}>{t.blurb}</p>
              <a className="btn" href={`#/practice/${t.id}`} style={{ justifySelf: "start" }}><BookOpen size={16} /> Learn first: definitions, lesson and video</a>
              <TierRows type={t} practice={p} />
            </section>
          );
        })}
      </div>
    </div>
  );
}

function Learn({ type }) {
  const st = useStore();
  const glossaryText = type.glossary.map(([t, d]) => `${t}: ${d}`).join(" ");
  return (
    <div className="page narrow">
      <a href="#/practice" className="btn sm ghost" style={{ paddingLeft: 0 }}><ArrowLeft size={16} /> AI Training Practice</a>
      <div className="eyebrow" style={{ marginTop: 12 }}>Learn first</div>
      <h1 style={{ fontSize: "2.1rem", marginTop: 6 }}>{type.title}</h1>
      <p className="muted">{type.blurb}</p>
      <LessonPhoto theme={matchTheme(type.title, type.blurb)} title={type.title} seed={type.id} height={210} />

      <section className="section">
        <h2 style={{ marginBottom: 12 }}>🎬 Video lesson</h2>
        <ExplainerVideo slides={type.video} title={`${type.title} video lesson`} />
      </section>

      <section className="section">
        <div className="row" style={{ marginBottom: 12 }}><h2 className="grow">📖 Key terms (definitions)</h2><button className="btn sm" onClick={() => speak(glossaryText)}><Volume2 size={15} /> Read aloud</button><button className="btn sm" onClick={() => openExplain(type.glossary.map(([t, d]) => `${t}: ${d}`).join("\n"))}><Lightbulb size={15} /> Explain</button></div>
        <div className="glossary">{type.glossary.map(([t, d]) => <div key={t} className="gloss"><strong>{t}</strong><span className="muted"><Rich text={d} /></span></div>)}</div>
      </section>

      <section className="section">
        <h2 style={{ marginBottom: 12 }}>💬 Everything you need to know</h2>
        <div className="stack">
          {type.discussion.map(([h, txt]) => (
            <div key={h} className="card">
              <div className="row"><h3 className="grow">{h}</h3><button className="icon-btn sm" aria-label={`Read “${h}” aloud`} onClick={() => speak(`${h}. ${txt}`)}><Volume2 size={15} /></button></div>
              <p style={{ margin: "6px 0 0" }}><Rich text={txt} /></p>
              <button className="chip-btn" style={{ marginTop: 10 }} onClick={() => openExplain(`${h}\n${txt}`)}><Lightbulb size={15} /> Explain line by line</button>
            </div>
          ))}
        </div>
      </section>

      {type.picture && <section className="section"><Illustration name={type.picture} /></section>}

      <section className="section">
        <h2 style={{ marginBottom: 12 }}>🧪 Worked examples</h2>
        <div className="stack">
          {type.examples.map((ex, i) => (
            <div key={i} className="card stack">
              {ex.prompt && <div className="context"><strong>Prompt:</strong> {ex.prompt}</div>}
              {ex.a && <div className="resp"><div className="resp-label">Response A</div>{ex.a}</div>}
              {ex.b && <div className="resp"><div className="resp-label">Response B</div>{ex.b}</div>}
              {ex.text && <div className="context">{ex.text}</div>}
              <div><strong>Answer:</strong> {ex.verdict ? (ex.verdict === "tie" ? "About the same" : `Response ${ex.verdict}`) : ex.label}</div>
              <div className="muted">{ex.why}</div>
            </div>
          ))}
        </div>
      </section>

      <section className="section">
        <h2 style={{ marginBottom: 12 }}><Target size={20} style={{ verticalAlign: -3 }} /> Start practising</h2>
        <TierRows type={type} practice={st.practice} />
      </section>
    </div>
  );
}

// Shown before the first task: definition, a short discussion, what to expect, and how to approach it.
function Briefing({ type, tier, n, onStart, resumed }) {
  const b = BRIEFS[type.id];
  const tierInfo = TIERS.find((t) => t.id === tier);
  if (!b) return null;
  const all = [b.definition, ...b.about, ...b.approach].join("\n");
  return (
    <div className="stack brief fadeup">
      <div className="card brief-def">
        <div className="eyebrow">Definition</div>
        <p className="brief-lead">{b.definition}</p>
        <div className="row wrap" style={{ gap: 8 }}>
          <button className="chip-btn" onClick={() => speak(`${b.definition} ${b.about.join(" ")}`)}><Volume2 size={15} /> Read aloud</button>
          <button className="chip-btn" onClick={() => openExplain(all)}><Lightbulb size={15} /> Explain line by line</button>
        </div>
      </div>
      <div className="card">
        <h3>What this practice is about</h3>
        {b.about.map((t) => <p key={t} style={{ margin: "8px 0 0" }}>{t}</p>)}
      </div>
      <div className="grid g2">
        <div className="card">
          <h3>What to expect · {tierInfo?.name}</h3>
          <p className="small" style={{ margin: "8px 0" }}><b>{tierInfo?.name} level:</b> {b.tiers[tier]}</p>
          <ul className="small brief-list">{SESSION_FACTS(n, PASS_SCORE).map((f) => <li key={f}>{f}</li>)}</ul>
        </div>
        <div className="card">
          <h3>How to approach each task</h3>
          <ol className="small brief-list">{b.approach.map((a) => <li key={a}>{a}</li>)}</ol>
          <div className="lbl" style={{ marginTop: 10 }}>Common mistakes</div>
          <ul className="small brief-list">{b.mistakes.map((m) => <li key={m}>{m}</li>)}</ul>
        </div>
      </div>
      <div className="row wrap" style={{ gap: 10 }}>
        <button className="btn primary big-next" onClick={onStart}><Play size={17} /> {resumed ? "Back to the task" : "Start the first task"}</button>
        <a className="btn" href={`#/practice/${type.id}`}><BookOpen size={15} /> Full lesson and video</a>
      </div>
    </div>
  );
}

function Session({ type, tier }) {
  const [brief, setBrief] = useState(null); // null = decide automatically
  const st = useStore();
  const p = st.practice;
  const open = tierUnlocked(p, type.id, tier);
  let cur = p.current;
  useEffect(() => {
    if (open && (!cur || cur.type !== type.id || cur.tier !== tier)) setPracticeSession(pickSession(p, type.id, tier));
  }, [type.id, tier]);
  if (!open) return <div className="page narrow card">This level is locked. <a href={`#/practice/${type.id}`} style={{ color: "var(--brand)" }}>Go back</a></div>;
  if (!cur || cur.type !== type.id || cur.tier !== tier) return <div className="page narrow muted">Preparing your session…</div>;

  const scored = Object.keys(cur.results).length;
  const score = Object.values(cur.results).filter((r) => r.ok).length;

  if (cur.finished) {
    return (
      <div className="page narrow">
        <a href={`#/practice/${type.id}`} className="btn sm ghost" style={{ paddingLeft: 0 }}><ArrowLeft size={16} /> {type.title}</a>
        <div className="card stack" style={{ marginTop: 12, textAlign: "center" }}>
          <Pip size={80} mood={score / cur.ids.length >= PASS_SCORE ? "wow" : "think"} />
          <div className="results-score">{score}/{cur.ids.length}</div>
          <p style={{ margin: 0 }}>{score / cur.ids.length >= PASS_SCORE ? `Passed! ${tierName(tier)} ${type.title} complete.${tier !== "hard" ? " The next level is unlocked." : ""}` : `You need ${Math.round(PASS_SCORE * cur.ids.length)}/${cur.ids.length} to pass. Review the explanations and try again: each session picks tasks you haven't mastered.`}</p>
          <div className="row wrap" style={{ justifyContent: "center" }}>
            <button className="btn primary" onClick={() => setPracticeSession(pickSession(st.practice, type.id, tier))}><RotateCcw size={16} /> New session</button>
            <a className="btn" href={`#/practice/${type.id}`}>Back to levels</a>
          </div>
        </div>
        <h2 style={{ margin: "28px 0 12px" }}>Review your answers</h2>
        <div className="stack">
          {cur.ids.map((id, k) => (
            <button key={id} className="skill-row" style={{ textAlign: "left", width: "100%" }} onClick={() => setPracticeSession({ ...cur, finished: false, reviewing: true, i: k })}>
              <span className={`mod-num ${cur.results[id]?.ok ? "done" : ""}`}>{k + 1}</span>
              <span className="grow">{taskById[id].prompt?.slice(0, 80) || taskById[id].text?.slice(0, 80)}</span>
              <span className={`chip ${cur.results[id]?.ok ? "ok" : "coral"}`}>{cur.results[id]?.ok ? "Correct" : "Review"}</span>
            </button>
          ))}
        </div>
      </div>
    );
  }

  const id = cur.ids[cur.i];
  const task = taskById[id];
  const saved = cur.results[id];
  const onAnswer = (choice, ok) => {
    practiceAnswer(id, ok);
    setPracticeSession({ ...cur, results: { ...cur.results, [id]: { choice, ok } } });
  };
  const last = cur.i === cur.ids.length - 1;
  const next = () => {
    if (last) {
      if (!cur.reviewing) finishPracticeSession({ type: type.id, tier, score, total: cur.ids.length });
      setPracticeSession({ ...cur, finished: true });
    } else setPracticeSession({ ...cur, i: cur.i + 1 });
    window.scrollTo(0, 0);
  };
  const allDone = scored === cur.ids.length;
  const showBrief = brief ?? (!cur.briefed && !cur.reviewing && scored === 0 && cur.i === 0);
  const startTasks = () => { setBrief(false); if (!cur.briefed) setPracticeSession({ ...cur, briefed: true }); window.scrollTo(0, 0); };

  return (
    <div className="page narrow">
      <div className="sess-top">
        <a href={`#/practice/${type.id}`} className="btn sm ghost" style={{ paddingLeft: 0 }}><ArrowLeft size={16} /> Exit</a>
        <span className="grow" />
        <button className={`btn sm ${showBrief ? "on-soft" : "ghost"}`} onClick={() => (showBrief ? startTasks() : setBrief(true))}><BookOpen size={15} /> {showBrief ? "Hide briefing" : "Briefing"}</button>
      </div>
      <h1 style={{ fontSize: "1.6rem", marginTop: 8 }}>{type.title} · {tierName(tier)}</h1>
      <p className="muted small" style={{ margin: "4px 0 12px" }}>{type.blurb}</p>
      {showBrief ? <Briefing type={type} tier={tier} n={cur.ids.length} onStart={startTasks} resumed={scored > 0 || cur.briefed} /> : <>
      <div className="bar" style={{ height: 10 }}><i style={{ width: `${(scored / cur.ids.length) * 100}%` }} /></div>
      <div className="faint small" style={{ margin: "6px 0 14px" }}>Task {cur.i + 1} of {cur.ids.length} · {scored} scored · {score} correct</div>
      <PracticeTask key={id} task={task} swap={cur.swap?.[id]} saved={saved} onAnswer={onAnswer} />
      <nav className="row" style={{ marginTop: 16, justifyContent: "space-between" }}>
        <button className="btn" disabled={cur.i === 0} onClick={() => setPracticeSession({ ...cur, i: cur.i - 1 })}><ArrowLeft size={16} /> Previous</button>
        {saved && <button className="btn primary" onClick={next}>{last ? (allDone || cur.reviewing ? "See results" : "Finish") : "Next task"} <ArrowRight size={16} /></button>}
      </nav>
      </>}
    </div>
  );
}

export default function Practice({ route }) {
  if (route[1] === "how-to") return route[2] ? <GuidePage key={route[2]} id={route[2]} /> : <div className="page"><a href="#/practice" className="btn sm ghost" style={{ paddingLeft: 0 }}><ArrowLeft size={16} /> Practice</a><div className="eyebrow" style={{ marginTop: 12 }}>How to do tasks</div><h1 style={{ marginTop: 6 }}>Step-by-step task guides</h1><div style={{ marginTop: 18 }}><GuideGrid /></div></div>;
  const type = typeById[route[1]];
  if (!type) return <Hub />;
  if (route[2] && TIERS.some((t) => t.id === route[2])) return <Session key={`${type.id}-${route[2]}`} type={type} tier={route[2]} />;
  return <Learn type={type} />;
}
