import { useEffect } from "react";
import NextStep from "../components/NextStep.jsx";
import { CodePractice, CodeSet, SkillPractice } from "./CodeGym.jsx";
import PageHero from "../components/PageHero.jsx";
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
import LectureVideos from "../components/LectureVideos.jsx";

const ICONS = { Scale, Tags, Image: ImageIcon, ScanText };
const pct = (x) => `${Math.round(x * 100)}%`;
const tierName = (id) => TIERS.find((t) => t.id === id)?.name;

// Easy / Medium / Hard as three compact buttons with progress
function TierRows({ type, practice }) {
  return (
    <div className="tier-btns">
      {TIERS.map((tier) => {
        const st = tierStats(practice, type.id, tier.id);
        return (
          <a key={tier.id} className="tier-btn" href={`#/practice/${type.id}/${tier.id}`} aria-label={`${type.title}, ${tier.name}: ${st.correct} of ${st.total} correct. Start`}>
            <span className="tier-btn-top"><b>{tier.name}</b><Play size={13} aria-hidden /></span>
            <span className="bar"><i style={{ width: `${(st.correct / st.total) * 100}%` }} /></span>
            <span className="faint small">{st.correct}/{st.total}{st.best ? ` · best ${pct(st.best)}` : ""}</span>
          </a>
        );
      })}
    </div>
  );
}

const PR_TABS = [["drills", "Drills", Target], ["howto", "Guides", BookOpen], ["live", "Live tasks", Play]];
const savedTab = () => { try { return localStorage.getItem("ata-pr-tab") || "drills"; } catch { return "drills"; } };

function Hub() {
  const st = useStore();
  const p = st.practice;
  const o = overallPractice(p);
  const cur = p.current;
  let next = null;
  for (const t of TYPES) { for (const tier of TIERS) { if (!tierStats(p, t.id, tier.id).passed && tierUnlocked(p, t.id, tier.id)) { next = { t, tier }; break; } } if (next) break; }
  return (
    <div className="page">
      <PageHero eyebrow="Step 2 of 5 · Practice" title="Practise real AI-training tasks" photo="annotation" accent="teal"
        text="Drills with instant feedback, how-to guides, live timed tasks, Python and coding exercises with automatic tests, and practice for every skill."
        stats={[[o.completed, "tasks done"], [o.accuracy === null ? "–" : `${Math.round(o.accuracy * 100)}%`, "accuracy"], [o.correct, "mastered"]]} />
      {cur && (
        <div className="card row wrap" style={{ marginTop: 14, borderColor: "var(--brand)" }}>
          <div className="grow"><strong>You have a session in progress</strong><div className="muted small">{typeById[cur.type].title} · {tierName(cur.tier)} · task {cur.i + 1} of {cur.ids.length}</div></div>
          <a className="btn primary" href={`#/practice/${cur.type}/${cur.tier}`}>Resume</a>
        </div>
      )}
      {next && !cur && <a className="card pr-next" href={`#/practice/${next.t.id}/${next.tier.id}`}>
        <span className="pr-next-ico"><Play size={20} /></span>
        <span className="grow"><span className="small faint">Do this next</span><b>{next.t.title} · {next.tier.name}</b><span className="small muted">{SESSION_SIZE} tasks with feedback on every answer · pass 8/10 to unlock the next level</span></span>
        <ArrowRight size={18} />
      </a>}
      <ol className="pr-order" aria-label="How to practise">
        <li><button type="button" onClick={() => document.getElementById("pr-drills")?.scrollIntoView({ behavior: "smooth" })}><b>1</b> Drills: easy → medium → hard</button></li>
        <li><button type="button" onClick={() => document.getElementById("pr-guides")?.scrollIntoView({ behavior: "smooth" })}><b>2</b> How-to guides for each task</button></li>
        <li><button type="button" onClick={() => document.getElementById("pr-live")?.scrollIntoView({ behavior: "smooth" })}><b>3</b> Live timed tasks, like the real job</button></li>
        <li><button type="button" onClick={() => document.getElementById("pr-code")?.scrollIntoView({ behavior: "smooth" })}><b>4</b> Python &amp; coding</button></li>
        <li><button type="button" onClick={() => document.getElementById("pr-skills")?.scrollIntoView({ behavior: "smooth" })}><b>5</b> Practise any skill</button></li>
      </ol>
      <section id="pr-drills" className="section">
        <h2 className="pr-h"><span>1</span> Drills</h2>
        <div className="stack">
          <p className="muted small" style={{ margin: 0 }}>Pick a task type and a level. Each session is {SESSION_SIZE} short tasks with feedback on every answer. New to a type? Tap <b>Learn first</b>.</p>
          {TYPES.map((t) => {
            const I = ICONS[t.icon] || Tags;
            const mastered = TIERS.reduce((a, tier) => a + tierStats(p, t.id, tier.id).correct, 0);
            const total = TIERS.reduce((a, tier) => a + tierStats(p, t.id, tier.id).total, 0);
            return (
              <section key={t.id} className="card drill-card">
                <div className="row" style={{ alignItems: "flex-start" }}>
                  <span className="swatch sm" style={{ background: "var(--brand-soft)", color: "var(--brand)" }}><I size={20} /></span>
                  <div className="grow"><h2 className="h3like">{t.title}</h2><div className="faint small">{mastered}/{total} mastered</div></div>
                  <a className="btn sm ghost" href={`#/practice/${t.id}`}><BookOpen size={15} /> Learn first</a>
                </div>
                <p className="muted small drill-blurb">{t.blurb}</p>
                <TierRows type={t} practice={p} />
              </section>
            );
          })}
        </div>
      </section>
      <section id="pr-guides" className="section">
        <h2 className="pr-h"><span>2</span> How-to guides</h2>
        <p className="muted small" style={{ margin: "0 0 12px" }}>A clear method for each common task type: steps, do's and don'ts, and a video. Read one before you drill that task.</p>
        <GuideGrid />
      </section>
      <section id="pr-live" className="section">
        <h2 className="pr-h"><span>3</span> Live timed tasks</h2>
          <p className="muted small" style={{ margin: "0 0 12px" }}>The real platform workflow: instructions, task type, a timer, your answer, then full feedback. One sample per platform; all {Object.values(LIVE).reduce((a, l) => a + l.length, 0)} are in the <a href="#/pathway">Platform pathway</a>.</p>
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
      </section>
      <section id="pr-code" className="section">
        <h2 className="pr-h"><span>4</span> Python &amp; coding practice</h2>
        <CodePractice />
      </section>
      <section id="pr-skills" className="section">
        <h2 className="pr-h"><span>5</span> Practise any skill</h2>
        <SkillPractice />
      </section>
      <div className="section"><NextStep n={3} /></div>
    </div>
  );
}

function Learn({ type }) {
  const st = useStore();
  const glossaryText = type.glossary.map(([t, d]) => `${t}: ${d}`).join(" ");
  return (
    <div className="page narrow">
      <div className="eyebrow" style={{ marginTop: 12 }}>Learn first</div>
      <h1 style={{ fontSize: "2.1rem", marginTop: 6 }}>{type.title}</h1>
      <p className="muted">{type.blurb}</p>
      <LectureVideos lectureKey={`practice:${type.id}`} />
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
        <h2 className="h3like">What this practice is about</h2>
        {b.about.map((t) => <p key={t} style={{ margin: "8px 0 0" }}>{t}</p>)}
      </div>
      <div className="grid g2">
        <div className="card">
          <h2 className="h3like">What to expect · {tierInfo?.name}</h2>
          <p className="small" style={{ margin: "8px 0" }}><b>{tierInfo?.name} level:</b> {b.tiers[tier]}</p>
          <ul className="small brief-list">{SESSION_FACTS(n, PASS_SCORE).map((f) => <li key={f}>{f}</li>)}</ul>
        </div>
        <div className="card">
          <h2 className="h3like">How to approach each task</h2>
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
  if (route[1] === "code" && route[2]) return <CodeSet key={route[2]} id={route[2]} />;
  const type = typeById[route[1]];
  if (!type) return <Hub />;
  if (route[2] && TIERS.some((t) => t.id === route[2])) return <Session key={`${type.id}-${route[2]}`} type={type} tier={route[2]} />;
  return <Learn type={type} />;
}
