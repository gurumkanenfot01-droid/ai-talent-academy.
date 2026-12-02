import Project from "./Project.jsx";
import { PROJECTS } from "../pathway/projects/index.js";
import { useMemo, useState } from "react";
import { Lock, CheckCircle2, Circle, ArrowRight, ArrowLeft, Volume2, BookOpen, Dumbbell, PlayCircle, Flag, ExternalLink, Star, Search, Timer, AlertTriangle } from "lucide-react";
import Pip from "../components/Pip.jsx";
import Simulator from "../components/pathway/Simulator.jsx";
import { speak, stopSpeaking } from "../components/Walkthrough.jsx";
import { STEPS, stepById } from "../pathway/steps.js";
import { LIVE, liveById } from "../pathway/index.js";
import { PASS } from "../pathway/grade.js";
import { pathwayProgress, trackReady, LIVE_SHARE } from "../pathway/progress.js";
import { PLATFORMS, TRACKS } from "../pathway/platforms.js";
import { useStore, savePath } from "../lib/store.js";
import { openExplain } from "../components/ai/bus.js";
import { useLocks } from "../lib/useLocks.js";
import Locked, { NextStep } from "../components/Locked.jsx";
import LessonPlayer from "../components/lesson/LessonPlayer.jsx";
import { stepDeck } from "../lesson/decks.js";
import { Play } from "lucide-react";
import LessonVideo from "../components/visual/LessonVideo.jsx";
import LessonPhoto from "../components/visual/LessonPhoto.jsx";
import SimpleExample from "../components/visual/SimpleExample.jsx";
import { lessonSlides } from "../visual/slides.js";
import { matchTheme } from "../visual/themes.js";
import { Lightbulb, ListChecks } from "lucide-react";
import LectureVideos from "../components/LectureVideos.jsx";

const pctTxt = (x) => `${Math.round(x * 100)}%`;

function Roadmap({ prog, next }) {
  return (
    <div className="page">
      <div className="row" style={{ alignItems: "flex-end" }}>
        <Pip size={70} mood="point" />
        <div className="grow"><div className="eyebrow">Platform Pathway</div><h1 style={{ fontSize: "2.1rem", marginTop: 6 }}>Step by step to your first AI platform job</h1></div>
      </div>
      <p className="muted" style={{ maxWidth: 720 }}>Each step: <b>1 Learn</b> how it works → <b>2 Practise</b> each skill until you pass → <b>3 Live tasks</b> in a realistic timed workflow → <b>4 Readiness check</b>. Pass it to unlock the next step.</p>
      <div style={{ maxWidth: 820, marginBottom: 12 }}><NextStep next={next} /></div>
      <a href="#/core" className="card row core-link" style={{ maxWidth: 820, marginBottom: 12 }}><ListChecks size={22} color="var(--c-amber)" /><span className="grow"><b>30 Core Skills Checklist</b><br /><span className="small muted">Every step below includes the core skills it needs. See them all, rate yourself, and pass the quick checks.</span></span><ArrowRight size={18} className="faint" /></a>
      <div className="notice small" style={{ maxWidth: 720 }}>Unofficial training. We're not affiliated with any platform named here, and their processes change often. Always follow each platform's own instructions.</div>
      <div className="road">
        {prog.steps.map(({ step, unlocked, ready, pct }) => {
          const current = prog.current.step.id === step.id && !ready;
          return (
            <a key={step.id} href={unlocked ? `#/pathway/${step.id}` : undefined} className={`road-step card${ready ? " done" : current ? " current" : ""}${unlocked ? "" : " locked"}`} aria-disabled={!unlocked}>
              <span className="road-num" style={{ background: unlocked ? `var(--c-${step.color})` : undefined }}>{ready ? <CheckCircle2 size={20} /> : unlocked ? step.number : <Lock size={16} />}</span>
              <div className="grow">
                <div className="faint small" style={{ fontWeight: 600 }}>Step {step.number}{current && <span className="chip coral" style={{ marginLeft: 8 }}>You are here</span>}{ready && <span className="chip ok" style={{ marginLeft: 8 }}>Ready</span>}</div>
                <h3>{step.name}</h3>
                <p className="muted small" style={{ margin: "4px 0 10px" }}>{step.tagline}</p>
                {unlocked ? <div className="row"><div className="bar grow"><i style={{ width: pctTxt(pct) }} /></div><span className="small faint">{pctTxt(pct)}</span></div>
                  : <span className="small faint">Finish Step {step.number - 1} to unlock.</span>}
              </div>
              {unlocked && <ArrowRight size={18} className="faint" />}
            </a>
          );
        })}
      </div>
    </div>
  );
}

const TAB_NAMES = { learn: "Learn", practise: "Practise skills", live: "Live tasks", platforms: "Platforms", ready: "Readiness" };
const TAB_NEEDS = { practise: "Finish reading Learn first, then press \"I've finished reading\" at the bottom.", platforms: "Finish reading Learn first, then press \"I've finished reading\" at the bottom.", live: "Pass every item in Practise skills first.", ready: "Finish the live tasks first." };

function StepTabs({ step, tab, gates }) {
  const tabs = step.id === "more"
    ? [["learn", "1 Learn", BookOpen], ["platforms", "2 Platforms", Search], ["live", "3 Live tasks", Timer], ["ready", "4 Readiness", Flag]]
    : step.id === "apply"
      ? [["learn", "1 Learn", BookOpen], ["ready", "2 Checklist", Flag]]
      : [["learn", "1 Learn", BookOpen], ["practise", "2 Practise skills", Dumbbell], ["live", "3 Live tasks", PlayCircle], ["ready", "4 Readiness", Flag]];
  return (
    <div className="hub-tabs step-tabs">
      {tabs.map(([id, label, I]) => {
        const locked = !gates.tabs[id];
        return <a key={id} href={locked ? undefined : `#/pathway/${step.id}/${id}`} className={`${tab === id ? "on" : ""}${locked ? " locked" : ""}`}>{locked ? <Lock size={14} /> : <I size={16} />}{label}</a>;
      })}
    </div>
  );
}

function Learn({ step, nextTab, gates }) {
  const [on, setOn] = useState(null);
  const [playing, setPlaying] = useState(false);
  const deck = useMemo(() => stepDeck(step), [step]);
  const read = (i, text) => { if (on === i) { stopSpeaking(); setOn(null); } else { setOn(i); speak(text, () => setOn(null)); } };
  return (
    <div className="stack" style={{ marginTop: 16 }}>
      <div className="lesson-start" style={{ marginTop: 0 }}>
        <span style={{ fontSize: "2rem" }} aria-hidden="true">📖</span>
        <div className="grow"><b>Start Step {step.number} lesson</b><div className="small">{deck.cards.length - 2} short cards · about {Math.max(3, step.learn.length * 2)} min</div></div>
        <button className="btn" onClick={() => setPlaying(true)}><Play size={16} /> Start</button>
      </div>
      {playing && <LessonPlayer deck={deck} onClose={() => setPlaying(false)}
        onFinish={() => gates.row.unlocked && savePath(`read:${step.id}`, Date.now())}
        nextHref={gates.row.unlocked ? nextTab : null} nextLabel={`Next: ${TAB_NAMES[nextTab.split("/").pop()]}`} />}
      <LectureVideos lectureKey={`step:${step.id}`} />
      <LessonVideo key={step.id} title={`Video lesson: Step ${step.number} ${step.name}`} slides={lessonSlides({ title: `Step ${step.number}: ${step.name}`, summary: step.tagline, sections: step.learn.map(([h, t]) => ({ title: h, blocks: [{ t: "p", x: t }] })) })} />
      {step.learn.map(([h, text], i) => (
        <section key={i} className="card learn-card">
          <LessonPhoto theme={matchTheme(h, text)} title={h} seed={h} height={150} compact />
          <div className="learn-head"><span className="learn-num">{i + 1}</span><h3>{h}</h3></div>
          <div className="learn-actions">
            <button className="chip-btn" onClick={() => openExplain(text)}><Lightbulb size={15} /> Explain line by line</button>
            <button className="chip-btn" onClick={() => read(i, `${h}. ${text}`)}><Volume2 size={15} /> {on === i ? "Stop" : "Read aloud"}</button>
          </div>
          <div className="learn-text">{text}</div>
          {matchTheme(h, text).example && step.learn.findIndex(([hh, tt]) => matchTheme(hh, tt).example) === i
            ? <div style={{ marginTop: 12 }}><SimpleExample theme={matchTheme(h, text)} title={h} text={text} /></div>
            : null}
        </section>
      ))}
      {["mercor", "micro1", "handshake", "outlier"].includes(step.id) && <a className="next-step" href="#/interview"><span className="next-step-tag">Interview Prep</span><span className="grow">Practise a {step.platform}-style interview with your own CV</span><ArrowRight size={18} /></a>}
      {step.site && <a className="btn" href={step.site} target="_blank" rel="noreferrer" style={{ width: "fit-content" }}><ExternalLink size={16} /> {step.platform}'s official website</a>}
      {!gates.row.unlocked ? <div className="notice"><Lock size={14} /> This step opens after you finish the step before it.</div>
        : gates.read ? <a className="btn primary" href={nextTab} style={{ width: "fit-content" }}>Next: {TAB_NAMES[nextTab.split("/").pop()]} <ArrowRight size={16} /></a>
        : <button className="btn primary big-next" onClick={() => { savePath(`read:${step.id}`, Date.now()); location.hash = nextTab; }}><CheckCircle2 size={18} /> I've finished reading: go to {TAB_NAMES[nextTab.split("/").pop()]} <ArrowRight size={16} /></button>}
    </div>
  );
}

function ItemRow({ x, open, current, n }) {
  if (!open) return (
    <div className="card practise-row is-locked">
      <Lock size={20} className="faint" />
      <div className="grow"><b>{n}. {x.label}</b><div className="small faint">Opens after the item above is passed</div></div>
    </div>
  );
  return (
    <div className={`card practise-row${current ? " is-current" : ""}`}>
      {x.done ? <CheckCircle2 size={22} color="var(--ok)" /> : <Circle size={22} className="faint" />}
      <div className="grow">{current && <span className="chip coral" style={{ marginBottom: 4 }}>Do this now</span>}<b style={{ display: "block" }}>{n}. {x.label}</b><div className="small faint">{x.detail}</div>
        {x.any && <div className="chips" style={{ marginTop: 8 }}>{x.any.map((y) => <a key={y.href} href={y.href} className={`pick${y.done ? " on" : ""}`}>{y.done ? "✓ " : ""}{y.label}</a>)}</div>}
      </div>
      {x.href && <a className={`btn sm${current ? " primary" : ""}`} href={x.href}>{x.done ? "Review" : "Start"}</a>}
    </div>
  );
}

function Practise({ step, row, gates }) {
  const cur = row.items.findIndex((x) => !x.done);
  return (
    <div style={{ marginTop: 16 }}>
      <p className="muted">Everything here is open. The order below is recommended, but you can start with any item. Practise as many times as you like: every lesson has explanations, line-by-line breakdowns and read-aloud.</p>
      <div className="stack">{row.items.map((x, i) => <ItemRow key={i} n={i + 1} x={x} open={gates.itemOpen(i)} current={i === cur} />)}</div>
      {gates.tabs.live
        ? <a className="btn primary" href={`#/pathway/${step.id}/live`} style={{ marginTop: 16 }}>Next: Live tasks <ArrowRight size={16} /></a>
        : <div className="notice" style={{ marginTop: 16 }}><Lock size={14} /> Live tasks open when all {row.items.length} items above are passed ({row.itemsDone} done).</div>}
    </div>
  );
}

export const HOW_LIVE = ["Open the project and press Start task.", "Read the Important and Notes boxes.", "Select your assigned task type from the approved list. The timer starts.", "Do the task: compare, rate, grade, answer an interview question or rewrite.", "Write your justification (the minimum length is shown).", "Submit and confirm your time.", "Get feedback: what was right and wrong in both responses, a model answer and a line-by-line lesson."];

export function HowLive({ open = false }) {
  return (
    <details className="card how-live" open={open}>
      <summary><PlayCircle size={18} /> How live tasks work <span className="faint small">(7 steps)</span></summary>
      <ol>{HOW_LIVE.map((x, i) => <li key={i}>{x}</li>)}</ol>
    </details>
  );
}

function PlatformProjects({ st, step }) {
  const list = PROJECTS[step.id] || [];
  if (!list.length) return null;
  return (
    <section className="pj-list">
      <div className="eyebrow">Real project work</div>
      <h2 className="h3like" style={{ margin: "4px 0 2px" }}>{step.name}-style projects: do the actual work</h2>
      <p className="small muted" style={{ margin: "0 0 10px" }}>This is what tasking means: a project brief, guidelines and source files, then the work itself in steps, checked by a QA reviewer who approves it or sends it back. Each project follows the workflow this platform is known for.</p>
      <div className="pj-cards">
        {list.map((p) => { const b = st.path?.[`proj:${p.id}`]?.best; return (
          <a key={p.id} href={`#/pathway/${step.id}/project/${p.id}`} className="card pj-card">
            <span className="pj-role">{p.role}</span>
            <b>{p.title}</b>
            <span className="small muted">{p.summary}</span>
            <span className="small faint">{p.steps.length} steps · ~{p.minutes} min · {p.pay}</span>
            <span className="pj-go">{b != null ? `Best ${Math.round(b * 100)}% · Open` : "Start project"} <ArrowRight size={14} /></span>
          </a>
        ); })}
      </div>
      <h2 className="h3like" style={{ marginTop: 22 }}>Single-skill tasks</h2>
      <p className="small muted" style={{ margin: 0 }}>Short tasks that drill one part of the work (rubric grading, expert comparisons, multimodal checks).</p>
    </section>
  );
}

function Live({ step, row, st, gates }) {
  const tasks = row.live;
  const nextTask = tasks.find((t, i) => gates.taskOpen(i) && (st.path?.[t.id]?.best ?? 0) < PASS) || tasks[0];
  const secs = tasks.reduce((a, t) => a + (st.path?.[t.id]?.secs || 0), 0);
  const weekAgo = Date.now() - 7 * 86400000;
  const thisWeek = tasks.filter((t) => (st.path?.[t.id]?.at || 0) > weekAgo).length;
  return (
    <div className="live-layout">
      <div>
        <PlatformProjects st={st} step={step} />
        <HowLive />
        {!gates.liveFull && <div className="notice" style={{ marginTop: 14 }}><b>Try the sample task now.</b> Task 1 is open for everyone. The other {tasks.length - 1} tasks open one by one after you finish Practise skills ({row.itemsDone} of {row.items.length} done).</div>}
        <h3 style={{ marginTop: 16 }}>Your projects</h3>
        <div className="card project-card">
          <div className="row" style={{ alignItems: "flex-start" }}>
            <div className="grow"><b>{step.project.name}</b><div className="small muted">{step.project.desc}</div>
              <div className="small faint row" style={{ gap: 6, marginTop: 4 }}><Timer size={13} /> {row.liveDone} of {tasks.length} tasks passed · Practice · Remote</div></div>
            <span className="chip">Practice</span>
          </div>
          <div className="row" style={{ justifyContent: "flex-end", marginTop: 12 }}>
            <a className="btn primary" href={`#/pathway/${step.id}/task/${nextTask.id}`}>Start task</a>
          </div>
        </div>
        <h3 style={{ marginTop: 20 }}>All tasks in this project</h3>
        <div className="stack" style={{ marginTop: 10 }}>
          {tasks.map((t, i) => {
            const p = st.path?.[t.id];
            if (!gates.taskOpen(i)) return (
              <div key={t.id} className="card task-row is-locked"><Lock size={18} className="faint" /><div className="grow"><b>{i + 1}. {t.title}</b><div className="small faint">Opens after task {i} is done</div></div></div>
            );
            return (
              <a key={t.id} className="card task-row" href={`#/pathway/${step.id}/task/${t.id}`}>
                {(p?.best ?? 0) >= PASS ? <CheckCircle2 size={20} color="var(--ok)" /> : p ? <AlertTriangle size={20} color="var(--warn)" /> : <Circle size={20} className="faint" />}
                <div className="grow"><b>{i + 1}. {t.title}</b><div className="small faint"><code>{t.type}</code> · {t.limitMin} min</div></div>
                <span className="small">{p ? `Best ${pctTxt(p.best)}` : "Not started"}</span>
              </a>
            );
          })}
        </div>
      </div>
      <aside className="card live-stats">
        <div className="grid" style={{ gridTemplateColumns: "1fr 1fr", gap: 12 }}>
          <div><div className="small faint">Tasks passed</div><div className="stat-num">{row.liveDone}/{tasks.length}</div></div>
          <div><div className="small faint">Needed</div><div className="stat-num">{row.liveNeed}</div></div>
          <div><div className="small faint">Tasks this week</div><div className="stat-num">{thisWeek}</div></div>
          <div><div className="small faint">Time practised</div><div className="stat-num">{Math.floor(secs / 3600)}:{String(Math.floor(secs / 60) % 60).padStart(2, "0")}</div></div>
        </div>
        <p className="small muted" style={{ margin: "14px 0 0" }}>Pass {Math.round(LIVE_SHARE * 100)}% of the tasks (70% or more each) to complete this part of the step.</p>
      </aside>
    </div>
  );
}

function Platforms({ prog, st }) {
  const [q, setQ] = useState("");
  const [track, setTrack] = useState("all");
  const shown = PLATFORMS.filter((p) => (track === "all" || p.track === track || (track === "starred" && st.path?.[`pick:${p.id}`])) && (!q || p.name.toLowerCase().includes(q.toLowerCase())));
  const readyOf = Object.fromEntries(Object.entries(TRACKS).map(([k, t]) => [k, trackReady(t, st, prog.steps)]));
  return (
    <div style={{ marginTop: 16 }}>
      <div className="grid g3">
        {Object.entries(TRACKS).map(([k, t]) => (
          <button key={k} className={`card track-card${track === k ? " on" : ""}`} onClick={() => setTrack(track === k ? "all" : k)}>
            <div className="row"><b className="grow" style={{ textAlign: "left" }}>{t.name}</b>{readyOf[k].ok ? <span className="chip ok">Ready</span> : <span className="chip">Practising</span>}</div>
            <p className="small muted" style={{ margin: "6px 0 0", textAlign: "left" }}>{t.blurb}</p>
          </button>
        ))}
      </div>
      <div className="row wrap" style={{ marginTop: 16 }}>
        <div className="chips grow">
          <button className={`pick${track === "all" ? " on" : ""}`} onClick={() => setTrack("all")}>All {PLATFORMS.length}</button>
          <button className={`pick${track === "starred" ? " on" : ""}`} onClick={() => setTrack("starred")}><Star size={12} /> My shortlist</button>
        </div>
        <label className="search"><Search size={16} /><input placeholder="Search platforms" value={q} onChange={(e) => setQ(e.target.value)} aria-label="Search platforms" /></label>
      </div>
      <div className="stack" style={{ marginTop: 14 }}>
        {shown.map((p) => {
          const starred = !!st.path?.[`pick:${p.id}`];
          const t = TRACKS[p.track];
          return (
            <div key={p.id} className={`card plat-row${p.closed ? " closed" : ""}`}>
              <span className="plat-n">{p.n}</span>
              <div className="grow">
                <div className="row wrap" style={{ gap: 6 }}><b>{p.name}</b><span className="chip">{t.name}</span>{p.verify && <span className="chip" style={{ background: "var(--warn-soft)", color: "var(--warn)" }}>Verify</span>}{readyOf[p.track].ok && !p.closed && <span className="chip ok">You're ready</span>}</div>
                <div className="small muted" style={{ marginTop: 4 }}>{p.desc || "We couldn't verify details for this platform yet. Research it before applying: find the official site yourself, read recent reviews, and never pay to join."}{p.note && <b> {p.note}</b>}</div>
                <div className="small" style={{ marginTop: 6 }}>
                  {p.step ? <a href={`#/pathway/${p.step}`} style={{ color: "var(--brand)" }}>Full guide and live tasks: Step {stepById[p.step].number} →</a>
                    : <>Prepare with: {t.steps.map((id) => <a key={id} href={`#/pathway/${id}/live`} style={{ color: "var(--brand)", marginRight: 8 }}>Step {stepById[id].number} {stepById[id].name}</a>)}{(t.skills || []).map((id) => <a key={id} href={`#/skill/${id}`} style={{ color: "var(--brand)", marginRight: 8 }}>{id.replace(/-/g, " ")}</a>)}</>}
                </div>
              </div>
              <button className={`icon-btn sm${starred ? " starred" : ""}`} onClick={() => savePath(`pick:${p.id}`, starred ? 0 : Date.now())} aria-label={starred ? `Remove ${p.name} from shortlist` : `Add ${p.name} to shortlist`} aria-pressed={starred}><Star size={16} fill={starred ? "currentColor" : "none"} /></button>
            </div>
          );
        })}
      </div>
    </div>
  );
}

function Ready({ step, row }) {
  const idx = STEPS.findIndex((s) => s.id === step.id);
  const next = STEPS[idx + 1];
  const crit = [];
  if (row.items.length) crit.push([row.itemsDone === row.items.length, `Practise skills passed: ${row.itemsDone} of ${row.items.length}`, `#/pathway/${step.id}/practise`]);
  if (row.live.length) crit.push([row.liveDone >= row.liveNeed, `Live tasks passed: ${row.liveDone} (need ${row.liveNeed} of ${row.live.length})`, `#/pathway/${step.id}/live`]);
  return (
    <div style={{ marginTop: 16 }} className="stack">
      {crit.map(([ok, text, href], i) => <a key={i} href={href} className="card practise-row">{ok ? <CheckCircle2 size={22} color="var(--ok)" /> : <Circle size={22} className="faint" />}<span className="grow">{text}</span><ArrowRight size={16} className="faint" /></a>)}
      {(step.checklist || []).map(([id, text, href]) => {
        const done = row.checkDone([id]);
        return (
          <div key={id} className="card practise-row">
            <button className="check-btn" disabled={id === "shortlist"} onClick={() => savePath(`check:${step.id}:${id}`, done ? 0 : Date.now())} aria-pressed={done} aria-label={text}>{done ? <CheckCircle2 size={22} color="var(--ok)" /> : <Circle size={22} className="faint" />}</button>
            <span className="grow">{text}{id === "shortlist" && ` (${row.picks} starred)`}</span>
            {href && <a className="btn sm" href={href}>Open</a>}
          </div>
        );
      })}
      {row.ready ? (
        <div className="card result-head pass">
          <Pip size={64} mood="wow" />
          <div className="grow"><h3>Step {step.number} complete!</h3><p className="muted" style={{ margin: "4px 0 0" }}>{next ? `You've unlocked Step ${next.number}: ${next.name}.` : "You've finished the whole pathway. Time to apply, and keep practising!"}</p></div>
          {next && <a className="btn primary" href={`#/pathway/${next.id}`}>Start Step {next.number} <ArrowRight size={16} /></a>}
        </div>
      ) : <div className="notice">Finish everything above to complete Step {step.number}{next ? ` and unlock ${next.name}` : ""}.</div>}
      <a className="btn ghost" href="#/pathway" style={{ width: "fit-content" }}><ArrowLeft size={16} /> All steps</a>
    </div>
  );
}

export default function Pathway({ route }) {
  const st = useStore();
  const locks = useLocks();
  const prog = locks.prog;
  const step = stepById[route[1]];
  if (!step) return <Roadmap prog={prog} next={locks.next()} />;
  const row = prog.steps.find((s) => s.step.id === step.id);
  const gates = locks.stepGates(step.id);
  if (route[2] === "project" && route[3]) return <Project id={route[3]} back={`#/pathway/${step.id}/live`} />;
  if (route[2] === "task") {
    const task = liveById[route[3]];
    const list = LIVE[step.id];
    const i = list.findIndex((t) => t.id === task?.id);
    if (!task || !gates.taskOpen(i)) return <div className="page narrow"><Locked title="This task is locked" reason={!gates.tabs.live ? TAB_NEEDS.live : `Live tasks open one at a time. Do task ${i} first.`} href={`#/pathway/${step.id}/${gates.tabs.live ? "live" : "practise"}`} action={gates.tabs.live ? "Go to the task list" : "Go to Practise skills"} /></div>;
    return <div className="page"><Simulator step={step} task={task} next={list[i + 1] ? `#/pathway/${step.id}/task/${list[i + 1].id}` : `#/pathway/${step.id}/ready`} backHref={`#/pathway/${step.id}/live`} /></div>;
  }
  const tab = route[2] || "learn";
  const order = step.id === "more" ? ["learn", "platforms", "live", "ready"] : step.id === "apply" ? ["learn", "ready"] : ["learn", "practise", "live", "ready"];
  const nextTab = `#/pathway/${step.id}/${order[order.indexOf("learn") + 1]}`;
  const prevStep = STEPS[STEPS.indexOf(step) - 1];
  return (
    <div className="page">
      <a href="#/pathway" className="btn ghost sm"><ArrowLeft size={16} /> All steps</a>
      <div className="step-head" style={{ "--step": `var(--c-${step.color})` }}>
        <span className="road-num" style={{ background: `var(--c-${step.color})` }}>{step.number}</span>
        <div className="grow"><div className="eyebrow">Step {step.number}{step.platform ? " · Platform" : ""}</div><h1 style={{ fontSize: "2rem", marginTop: 4 }}>{step.name}</h1><p className="muted" style={{ margin: "6px 0 0" }}>{step.tagline}</p></div>
        <div className="step-pct"><b>{pctTxt(row.pct)}</b><span className="small faint">{row.ready ? "Ready ✓" : "complete"}</span></div>
      </div>
      {!row.unlocked && <div className="notice" style={{ marginTop: 12 }}><Lock size={14} /> Locked: finish <a href={`#/pathway/${prevStep.id}`} style={{ textDecoration: "underline" }}>Step {prevStep.number}: {prevStep.name}</a> first. You can read the Learn section now.</div>}
      {row.unlocked && !row.ready && <div style={{ marginTop: 12 }}><NextStep next={locks.next()} /></div>}
      <StepTabs step={step} tab={tab} gates={gates} />
      {tab !== "learn" && !gates.tabs[tab]
        ? <div style={{ marginTop: 16 }}><Locked title={`${TAB_NAMES[tab] || "This part"} is locked`} reason={!row.unlocked ? `Finish Step ${prevStep?.number}: ${prevStep?.name} first.` : TAB_NEEDS[tab]} href={!row.unlocked ? `#/pathway/${prevStep?.id}` : `#/pathway/${step.id}/${tab === "ready" ? "live" : tab === "live" ? "practise" : "learn"}`} action="Go there" /></div>
        : <>
          {tab === "learn" && <Learn step={step} nextTab={nextTab} gates={gates} />}
          {tab === "practise" && <Practise step={step} row={row} gates={gates} />}
          {tab === "live" && row.live.length > 0 && <Live step={step} row={row} st={st} gates={gates} />}
          {tab === "platforms" && <Platforms prog={prog} st={st} />}
          {tab === "ready" && <Ready step={step} row={row} />}
        </>}
    </div>
  );
}
