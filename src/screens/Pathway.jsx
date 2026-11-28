import { useState } from "react";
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
import LessonVideo from "../components/visual/LessonVideo.jsx";
import ConceptArt from "../components/visual/ConceptArt.jsx";
import SimpleExample from "../components/visual/SimpleExample.jsx";
import { lessonSlides } from "../visual/slides.js";
import { matchTheme } from "../visual/themes.js";
import { Lightbulb, ListChecks } from "lucide-react";

const pctTxt = (x) => `${Math.round(x * 100)}%`;

function Roadmap({ prog }) {
  return (
    <div className="page">
      <div className="row" style={{ alignItems: "flex-end" }}>
        <Pip size={70} mood="point" />
        <div className="grow"><div className="eyebrow">Platform Pathway</div><h1 style={{ fontSize: "2.1rem", marginTop: 6 }}>Step by step to your first AI platform job</h1></div>
      </div>
      <p className="muted" style={{ maxWidth: 720 }}>Each step: <b>1 Learn</b> how it works → <b>2 Practise</b> each skill until you pass → <b>3 Live tasks</b> in a realistic timed workflow → <b>4 Readiness check</b>. Pass it to unlock the next step.</p>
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

function StepTabs({ step, tab, row }) {
  const tabs = step.id === "more"
    ? [["learn", "1 Learn", BookOpen], ["platforms", "2 Platforms", Search], ["ready", "3 Readiness", Flag]]
    : step.id === "apply"
      ? [["learn", "1 Learn", BookOpen], ["ready", "2 Checklist", Flag]]
      : [["learn", "1 Learn", BookOpen], ["practise", "2 Practise skills", Dumbbell], ["live", "3 Live tasks", PlayCircle], ["ready", "4 Readiness", Flag]];
  return (
    <div className="hub-tabs step-tabs">
      {tabs.map(([id, label, I]) => {
        const locked = !row.unlocked && id !== "learn";
        return <a key={id} href={locked ? undefined : `#/pathway/${step.id}/${id}`} className={`${tab === id ? "on" : ""}${locked ? " locked" : ""}`}>{locked ? <Lock size={14} /> : <I size={16} />}{label}</a>;
      })}
    </div>
  );
}

function Learn({ step, nextTab }) {
  const [on, setOn] = useState(null);
  const read = (i, text) => { if (on === i) { stopSpeaking(); setOn(null); } else { setOn(i); speak(text, () => setOn(null)); } };
  return (
    <div className="stack" style={{ marginTop: 16 }}>
      <LessonVideo key={step.id} title={`Video lesson: Step ${step.number} ${step.name}`} slides={lessonSlides({ title: `Step ${step.number}: ${step.name}`, summary: step.tagline, sections: step.learn.map(([h, t]) => ({ title: h, blocks: [{ t: "p", x: t }] })) })} />
      {step.learn.map(([h, text], i) => (
        <section key={i} className="card learn-card">
          <ConceptArt theme={matchTheme(h, text)} title={h} height={120} compact />
          <div className="row"><span className="learn-num">{i + 1}</span><h3 className="grow">{h}</h3>
            <button className="btn sm ghost" onClick={() => openExplain(text)}><Lightbulb size={15} /> Explain line by line</button>
            <button className="btn sm ghost" onClick={() => read(i, `${h}. ${text}`)}><Volume2 size={15} /> {on === i ? "Stop" : "Read aloud"}</button></div>
          <div className="learn-text">{text}</div>
          {matchTheme(h, text).example && step.learn.findIndex(([hh, tt]) => matchTheme(hh, tt).example) === i
            ? <div style={{ marginTop: 12 }}><SimpleExample theme={matchTheme(h, text)} title={h} text={text} /></div>
            : null}
        </section>
      ))}
      {step.site && <a className="btn" href={step.site} target="_blank" rel="noreferrer" style={{ width: "fit-content" }}><ExternalLink size={16} /> {step.platform}'s official website</a>}
      <a className="btn primary" href={nextTab} style={{ width: "fit-content" }}>Next <ArrowRight size={16} /></a>
    </div>
  );
}

function ItemRow({ x }) {
  return (
    <div className="card practise-row">
      {x.done ? <CheckCircle2 size={22} color="var(--ok)" /> : <Circle size={22} className="faint" />}
      <div className="grow"><b>{x.label}</b><div className="small faint">{x.detail}</div>
        {x.any && <div className="chips" style={{ marginTop: 8 }}>{x.any.map((y) => <a key={y.href} href={y.href} className={`pick${y.done ? " on" : ""}`}>{y.done ? "✓ " : ""}{y.label}</a>)}</div>}
      </div>
      {x.href && <a className="btn sm" href={x.href}>{x.done ? "Review" : "Practise"}</a>}
    </div>
  );
}

function Practise({ step, row }) {
  return (
    <div style={{ marginTop: 16 }}>
      <p className="muted">Pass each of these. Practise as many times as you like until you understand it well: every lesson and practice task has explanations, line-by-line breakdowns and read-aloud.</p>
      <div className="stack">{row.items.map((x, i) => <ItemRow key={i} x={x} />)}</div>
      <a className="btn primary" href={`#/pathway/${step.id}/live`} style={{ marginTop: 16 }}>Go to live tasks <ArrowRight size={16} /></a>
    </div>
  );
}

function Live({ step, row, st }) {
  const tasks = row.live;
  const nextTask = tasks.find((t) => (st.path?.[t.id]?.best ?? 0) < PASS) || tasks[0];
  const secs = tasks.reduce((a, t) => a + (st.path?.[t.id]?.secs || 0), 0);
  const weekAgo = Date.now() - 7 * 86400000;
  const thisWeek = tasks.filter((t) => (st.path?.[t.id]?.at || 0) > weekAgo).length;
  return (
    <div className="live-layout">
      <div>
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
          {tasks.map((t) => {
            const p = st.path?.[t.id];
            return (
              <a key={t.id} className="card task-row" href={`#/pathway/${step.id}/task/${t.id}`}>
                {(p?.best ?? 0) >= PASS ? <CheckCircle2 size={20} color="var(--ok)" /> : p ? <AlertTriangle size={20} color="var(--warn)" /> : <Circle size={20} className="faint" />}
                <div className="grow"><b>{t.title}</b><div className="small faint"><code>{t.type}</code> · {t.limitMin} min</div></div>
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
  const prog = pathwayProgress(st);
  const step = stepById[route[1]];
  if (!step) return <Roadmap prog={prog} />;
  const row = prog.steps.find((s) => s.step.id === step.id);
  if (route[2] === "task") {
    const task = liveById[route[3]];
    if (!task || !row.unlocked) return <div className="page card">This task is locked or doesn't exist. <a href={`#/pathway/${step.id}`} style={{ color: "var(--brand)" }}>Back</a></div>;
    const list = LIVE[step.id];
    const i = list.findIndex((t) => t.id === task.id);
    return <div className="page"><Simulator step={step} task={task} next={list[i + 1] ? `#/pathway/${step.id}/task/${list[i + 1].id}` : `#/pathway/${step.id}/ready`} backHref={`#/pathway/${step.id}/live`} /></div>;
  }
  let tab = route[2] || "learn";
  if (!row.unlocked) tab = "learn";
  const order = step.id === "more" ? ["learn", "platforms", "ready"] : step.id === "apply" ? ["learn", "ready"] : ["learn", "practise", "live", "ready"];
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
      <StepTabs step={step} tab={tab} row={row} />
      {tab === "learn" && <Learn step={step} nextTab={row.unlocked ? nextTab : `#/pathway/${prevStep?.id}`} />}
      {tab === "practise" && <Practise step={step} row={row} />}
      {tab === "live" && row.live.length > 0 && <Live step={step} row={row} st={st} />}
      {tab === "platforms" && <Platforms prog={prog} st={st} />}
      {tab === "ready" && <Ready step={step} row={row} />}
    </div>
  );
}
