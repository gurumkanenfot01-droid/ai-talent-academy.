// The live task workflow: brief → pick task type (timer starts) → do the task →
// submit → confirm time → feedback. Modelled on how timed AI-training projects run.
import { useEffect, useMemo, useRef, useState } from "react";
import { Lightbulb, AlertTriangle, Pin, CheckSquare, Timer, Pause, Play, X, CheckCircle2, XCircle, MinusCircle, Volume2, RotateCcw, ArrowRight, ListChecks, Loader2 } from "lucide-react";
import { TOOLS, canSubmit, Conversation } from "./Tools.jsx";
import DesignArt from "./DesignArt.jsx";
import EmojiScene from "../practice/EmojiScene.jsx";
import Pip from "../Pip.jsx";
import { speak, stopSpeaking } from "../Walkthrough.jsx";
import { grade, PASS, SCALE, scaleName } from "../../pathway/grade.js";
import { LEVELS, OVERALL, TYPES } from "../../pathway/tasks/common.js";
import { LIVE } from "../../pathway/index.js";
import { savePath, useStore } from "../../lib/store.js";

const hms = (s) => [Math.floor(s / 3600), Math.floor(s / 60) % 60, Math.floor(s % 60)].map((n) => String(n).padStart(2, "0")).join(":");

function useTimer(running) {
  const [secs, setSecs] = useState(0);
  const last = useRef(null);
  useEffect(() => {
    if (!running) { last.current = null; return; }
    last.current = Date.now();
    const t = setInterval(() => { const now = Date.now(); const d = (now - last.current) / 1000; last.current = now; setSecs((s) => s + d); }, 250);
    return () => clearInterval(t);
  }, [running]);
  return [secs, setSecs];
}

const WHAT = {
  interview: "You'll answer an interview question in writing or out loud, like an AI interview.",
  rubric: "You'll grade an AI answer against a checklist (rubric): mark each item met or not met, then explain why.",
  compare: "You'll compare two AI answers, choose which is better on a 5-point scale, and explain why.",
  rate: "You'll rate one AI answer on several dimensions (accuracy, instructions, safety, writing).",
  rewrite: "You'll rewrite a weak AI answer into the ideal one.",
  write: "You'll write expert content from scratch: a prompt, a rubric or an ideal answer.",
};
function Brief({ step, task }) {
  const tool = task.typeName;
  const [why, setWhy] = useState(false);
  return (
    <>
      <section className="sim-box sim-explain">
        <h3><Lightbulb size={17} color="var(--brand)" /> What is this page?</h3>
        <p style={{ margin: "4px 0 8px" }}>This is a <b>practice copy of a real AI-training task screen</b>. Real platforms show the same parts: instructions, a list of task types, a timer and the task itself. It's here so the real thing feels familiar.</p>
        <ol className="sim-steps">
          <li><b>Read</b> the instructions below.</li>
          <li><b>Click the highlighted task type</b> (<code>{task.type}</code>, “{tool}”) in the box further down. That starts your {task.limitMin}-minute timer.</li>
          <li><b>Do the task.</b> {WHAT[task.tool] || ""}</li>
          <li><b>Submit.</b> You'll get a score, what you got right and wrong, a model answer and a short lesson.</li>
        </ol>
        <button className="btn sm ghost" onClick={() => setWhy(!why)}>{why ? "Hide" : "What are “task types” and “certified”?"}</button>
        {why && <p className="small muted" style={{ margin: "8px 0 0" }}>On real projects each kind of work has a code (a “task type”). You pass a short test for each one; once you pass, you're <b>certified</b> for it. You may only work on types you're certified for, and you must select the type you're doing so your time is paid correctly. The “not certified” codes are here on purpose, so you learn not to click them.</p>}
      </section>
      <section className="sim-box">
        <h3><AlertTriangle size={17} color="var(--c-amber)" /> Important</h3>
        <ol>
          <li>Read the task inputs and every instruction before you answer.</li>
          <li>Select the task type you're working on from the approved list below. <b>This starts your timer.</b>
            <ul><li>Note: each task type has a different time limit. This one: <b>{task.limitMin} minutes</b>.</li></ul></li>
          <li>Complete your task: <b>{tool}</b>{task.tool === "compare" ? ", including written feedback" : ""}.</li>
          <li>Submit, then confirm your time.</li>
        </ol>
      </section>
      <section className="sim-box">
        <h3><Pin size={17} color="var(--coral)" /> Notes</h3>
        <ul>
          <li>Only complete task types that appear in your <b>certified task list</b>.</li>
          <li>Do <b>not</b> work on tasks that aren't in your list.</li>
          <li>Your written feedback must fit inside the time limit too.</li>
          <li>For questions, use the Community or join the live Q&A in the Calendar.</li>
        </ul>
        <p className="small faint" style={{ margin: "8px 0 0" }}>Practice project: {step.project?.name}. Unofficial simulation for learning; real platforms' screens and rules differ.</p>
      </section>
    </>
  );
}

function TypePicker({ step, task, onPick, picked }) {
  const [warn, setWarn] = useState(null);
  const certified = [...new Set((LIVE[step.id] || []).map((t) => t.type))];
  const others = Object.keys(TYPES).filter((k) => !certified.includes(k)).slice(0, 2);
  return (
    <section className="sim-box">
      <h3><CheckSquare size={17} color="var(--ok)" /> Please select the task type you're working on from the approved list below.</h3>
      <div className="small muted" style={{ margin: "4px 0 10px" }}>Your assigned task: <b>{task.typeName}</b>. Click the matching code (<code>{task.type}</code>) to start.</div>
      <div className="type-list">
        {certified.map((k) => (
          <button key={k} className={`type-chip${picked === k ? " on" : ""}`} disabled={!!picked} onClick={() => {
            if (k !== task.type) setWarn(`"${TYPES[k].name}" is certified, but it isn't the task you were assigned. On real projects your time is tracked against the task type you select, so always pick the matching one.`);
            else { setWarn(null); onPick(k); }
          }}>{picked === k && "✓ "}<code>{k}</code> <span className="small muted">{TYPES[k].name}</span>{!picked && k === task.type && <span className="type-hint">← Click this one: it matches your task</span>}</button>
        ))}
        {others.map((k) => <button key={k} className="type-chip locked" disabled={!!picked} onClick={() => setWarn(`"${k}" isn't in your certified list. Never work on uncertified task types; that time may not be paid.`)}><code>{k}</code> <span className="faint small">{TYPES[k].name} · not certified</span></button>)}
      </div>
      {warn && <div className="notice" style={{ marginTop: 10 }}>{warn}</div>}
    </section>
  );
}

function TimerChip({ secs, limit, running, onToggle }) {
  const over = secs > limit * 60;
  return (
    <div className={`timer-chip${over ? " over" : secs > limit * 48 ? " near" : ""}`}>
      <Timer size={15} /> {hms(secs)} / {hms(limit * 60)}
      {onToggle && <button onClick={onToggle} aria-label={running ? "Pause timer" : "Resume timer"}>{running ? <Pause size={14} /> : <Play size={14} />}</button>}
    </div>
  );
}

// ---------------- Feedback ----------------
const mark = (s) => (s.startsWith("✓") ? ["ok", CheckCircle2] : s.startsWith("✗") ? ["bad", XCircle] : ["mid", MinusCircle]);
function Notes({ title, list }) {
  return (
    <div className="fb-notes">
      <div className="lbl">{title}</div>
      {list.map((n, i) => { const [cls, I] = mark(n); return <div key={i} className={`fb-note ${cls}`}><I size={16} /><span>{n.replace(/^[✓✗~=]\s*/, "")}</span></div>; })}
    </div>
  );
}

function ReadAloud({ text }) {
  const [on, setOn] = useState(false);
  useEffect(() => () => stopSpeaking(), []);
  return <button className="btn sm" onClick={() => { if (on) { stopSpeaking(); setOn(false); } else { setOn(true); speak(text, () => setOn(false)); } }}><Volume2 size={15} /> {on ? "Stop" : "Read aloud"}</button>;
}

function ScaleCompare({ mine, ans }) {
  return (
    <div className="scale-cmp">
      {SCALE.map(([v, n]) => (
        <div key={v} className={`sc${v === ans.best ? " best" : (ans.accept || []).includes(v) ? " ok" : ""}${v === mine ? " mine" : ""}`}>
          <span>{n}</span>
          {v === mine && <b className="tag you">You</b>}
          {v === ans.best && <b className="tag ex">Expected</b>}
        </div>
      ))}
    </div>
  );
}

function FeedbackView({ task, r, g, secs, onRetry, next, backHref }) {
  const pct = Math.round(g.score * 100);
  const pass = g.score >= PASS;
  const w = g.writing;
  const whole = [task.model, ...(task.lesson || [])].join(" ");
  return (
    <div className="stack fadeup">
      <div className={`card result-head ${pass ? "pass" : "fail"}`}>
        <Pip size={64} mood={pass ? "wow" : "oops"} />
        <div className="grow">
          <div className="result-score">{pct}%</div>
          <div>{pass ? "Passed: great work! This counts towards your readiness." : "Not yet. Read the feedback below, then try again. You need 70%."}</div>
          <div className="small faint">Time used {hms(secs)} of {hms(task.limitMin * 60)}{secs > task.limitMin * 60 ? " (over the limit; on real projects that can count against you)" : ""}</div>
        </div>
      </div>

      {task.tool === "compare" && <div className="card">
        <h3>Your preference vs the expected answer</h3>
        <p className="small muted">You chose <b>{scaleName(r.pref)}</b>. Expected: <b>{scaleName(task.answer.best)}</b>{task.answer.accept?.length ? ` (also accepted: ${task.answer.accept.map(scaleName).join(", ")})` : ""}.</p>
        <ScaleCompare mine={r.pref} ans={task.answer} />
        <div className="grid g2" style={{ marginTop: 16 }}>
          <Notes title={`About ${task.type === "hs-text-to-image-compare" ? "Image" : "Response"} A`} list={task.notes.a} />
          <Notes title={`About ${task.type === "hs-text-to-image-compare" ? "Image" : "Response"} B`} list={task.notes.b} />
        </div>
      </div>}

      {task.tool === "rate" && <div className="card">
        <h3>Your ratings vs the expected ratings</h3>
        <div className="table-wrap"><table className="fb-table"><thead><tr><th>Dimension</th><th>You</th><th>Expected</th><th>Why</th></tr></thead><tbody>
          {g.dims.map((d) => <tr key={d.id} className={d.ok === 1 ? "ok" : d.ok ? "mid" : "bad"}><td>{d.name}</td><td>{LEVELS[d.v] ?? "—"}</td><td><b>{LEVELS[d.answer]}</b></td><td>{d.note}</td></tr>)}
          <tr className={g.overall === 1 ? "ok" : g.overall ? "mid" : "bad"}><td>Overall</td><td>{OVERALL.find((o) => o[0] === r.overall)?.[1]}</td><td><b>{OVERALL.find((o) => o[0] === task.overall)?.[1]}</b></td><td>Your overall score should agree with your dimension ratings.</td></tr>
        </tbody></table></div>
      </div>}

      {task.tool === "rubric" && <div className="card">
        <h3>Rubric: your marks vs the expected marks</h3>
        <div className="stack" style={{ marginTop: 10 }}>
          {g.items.map((it, i) => <div key={i} className={`fb-note ${it.ok ? "ok" : "bad"}`}>{it.ok ? <CheckCircle2 size={16} /> : <XCircle size={16} />}
            <span><b>{it.text}</b><br />You: {it.v === undefined ? "—" : it.v ? "Met" : "Not met"} · Expected: <b>{it.met ? "Met" : "Not met"}</b>. {it.why}</span></div>)}
        </div>
      </div>}

      {task.tool === "rewrite" && <div className="card"><Notes title="Problems in the original response" list={task.issues} /></div>}

      <div className="card">
        <h3>{task.tool === "interview" ? "What a strong answer includes" : task.tool === "rewrite" ? "What your rewrite needed" : "What a strong justification mentions"}</h3>
        <div className="stack" style={{ marginTop: 10 }}>
          {w.found.map((p, i) => <div key={i} className={`fb-note ${p.ok ? "ok" : "bad"}`}>{p.ok ? <CheckCircle2 size={16} /> : <XCircle size={16} />}<span>{p.label}{p.ok ? "" : ": not found in your text"}</span></div>)}
          <div className={`fb-note ${w.lengthOk ? "ok" : "bad"}`}>{w.lengthOk ? <CheckCircle2 size={16} /> : <XCircle size={16} />}<span>Length: {w.len} characters (minimum {task.minChars ?? 100})</span></div>
        </div>
        {task.need && task.need < w.found.length && <p className="small faint" style={{ margin: "8px 0 0" }}>Full marks need any {task.need} of the {w.found.length} points.</p>}
      </div>

      <div className="card">
        <div className="row wrap"><h3 className="grow">{task.tool === "interview" ? "Model answer" : task.tool === "rewrite" ? "Model ideal response" : "Model justification"}</h3><ReadAloud text={task.model} /></div>
        <p className="model-text">{task.model}</p>
      </div>

      {task.lesson && <div className="card">
        <div className="row wrap"><h3 className="grow">Line by line: how to get this right</h3><ReadAloud text={whole} /></div>
        <ol className="lesson-steps">{task.lesson.map((l, i) => <li key={i}>{l}</li>)}</ol>
      </div>}

      <div className="row wrap" style={{ gap: 8 }}>
        <button className="btn" onClick={onRetry}><RotateCcw size={16} /> Try again</button>
        <span className="grow" />
        <a className="btn" href={backHref}><ListChecks size={16} /> Project tasks</a>
        {next && <a className="btn primary" href={next}>Next task <ArrowRight size={16} /></a>}
      </div>
    </div>
  );
}

// ---------------- the whole flow ----------------
export default function Simulator({ step, task, next, backHref }) {
  const st = useStore();
  const [phase, setPhase] = useState("brief"); // brief → work → returned → confirm → feedback
  const [picked, setPicked] = useState(null);
  const [paused, setPaused] = useState(false);
  const [r, setR] = useState({});
  const running = (phase === "work" || phase === "returned") && !paused;
  const [secs, setSecs] = useTimer(running);
  const [editing, setEditing] = useState(false);
  const [busy, setBusy] = useState(false);
  const g = useMemo(() => (phase === "feedback" ? grade(task, r) : null), [phase, task, r]);
  const Tool = TOOLS[task.tool];
  const prev = st.path?.[task.id];
  const set = (patch) => setR((x) => ({ ...x, ...patch }));
  const externalTool = step.id === "handshake";
  const limit = task.limitMin * 60;

  const restart = () => { setPhase("brief"); setPicked(null); setR({}); setSecs(0); setPaused(false); window.scrollTo(0, 0); };
  useEffect(() => { restart(); }, [task.id]); // eslint-disable-line react-hooks/exhaustive-deps

  const confirm = () => {
    setBusy(true);
    const res = grade(task, r);
    savePath(task.id, { score: res.score, at: Date.now(), secs: Math.round(secs) });
    setTimeout(() => { setBusy(false); setPhase("feedback"); window.scrollTo(0, 0); }, 350);
  };

  return (
    <div className="sim">
      <h1 className="sr-only">{task.title || task.typeName || "Practice task"}</h1><h2 className="sr-only">Task screen</h2>
      <div className="sim-top">
        <span className="small faint sim-crumb">{step.project?.name} / <b>{task.title}</b></span>
        {phase !== "feedback" && <TimerChip secs={secs} limit={task.limitMin} running={running} onToggle={phase === "work" ? () => setPaused(!paused) : null} />}
        <a href={backHref} className="btn ghost sm" onClick={stopSpeaking}><X size={15} /> Exit</a>
      </div>
      {prev && phase === "brief" && <div className="notice ok small" style={{ marginBottom: 12 }}>Your best on this task so far: {Math.round(prev.best * 100)}%. Doing it again is great practice.</div>}
      {(phase === "work" || phase === "returned") && secs > limit * 0.8 && <div className={`notice${secs > limit ? " bad" : ""} small sim-warn`}>{secs > limit ? "You're over the time limit." : "Approaching the time limit."} Remember that writing your feedback needs to fit within the time limit too.</div>}

      {phase === "brief" && <>
        <Brief step={step} task={task} />
        <TypePicker step={step} task={task} picked={picked} onPick={(k) => { setPicked(k); setPhase("work"); }} />
      </>}

      {phase === "work" && <>
        {paused && <div className="modal-back"><div className="modal card" style={{ maxWidth: 420 }}>
          <h3>Timer paused</h3>
          <ol className="small" style={{ paddingLeft: 18 }}><li>Your work is kept.</li><li>Resume when you're ready to continue the task.</li><li>Only track time you actually work.</li></ol>
          <button className="btn primary" style={{ width: "100%" }} onClick={() => setPaused(false)}>Resume task</button>
          <a className="btn ghost" style={{ width: "100%", marginTop: 6 }} href={backHref}>Exit task</a>
        </div></div>}
        <div className="sim-tool card">
          <div className="sim-tool-head"><b>{task.typeName}</b>{externalTool && <span className="faint small"> · labelling tool (on real projects this opens in a separate tab)</span>}</div>
          <Tool task={task} r={r} set={set} />
          <div className="row" style={{ marginTop: 16 }}>
            <button className="btn primary" disabled={!canSubmit(task, r)} onClick={() => { stopSpeaking(); if (externalTool) setPhase("returned"); else setPhase("confirm"); window.scrollTo(0, 0); }}>Submit</button>
            {!canSubmit(task, r) && <span className="small faint">Complete every part (and the minimum characters) to submit.</span>}
          </div>
        </div>
      </>}

      {phase === "returned" && <section className="sim-box">
        <h3><Timer size={17} /> Time tracking</h3>
        <p>The timer is running. You've submitted in the labelling tool; now return here and submit your time to get paid.</p>
        <p className="small faint">Selected task type: <code>{picked}</code></p>
        <button className="btn primary" onClick={() => setPhase("confirm")}>I submitted my task in the labelling tool</button>
      </section>}

      {phase === "confirm" && <div className="card confirm-box">
        <h2 style={{ textAlign: "center" }}>Task complete!</h2>
        <div className="confirm-times">
          <div className="row"><span className="grow">Time this session</span>{editing ? <input className="input" style={{ width: 110 }} type="number" min={0} value={Math.round(secs / 60)} onChange={(e) => setSecs(Math.max(0, Number(e.target.value)) * 60)} aria-label="Minutes worked" /> : <b>{hms(secs)}</b>}</div>
          <div className="row"><span className="grow">Time remaining</span><b>{hms(Math.max(0, limit - secs))}</b></div>
        </div>
        <button className="btn primary" style={{ width: "100%" }} disabled={busy} onClick={confirm}>{busy && <Loader2 size={16} className="spin" />}Confirm time</button>
        <div className="row" style={{ justifyContent: "center", marginTop: 8 }}><span className="small">Is the session time incorrect?</span><button className="btn sm" onClick={() => setEditing(!editing)}>{editing ? "Done" : "Edit time"}</button></div>
        <p className="small faint" style={{ textAlign: "center" }}>On real projects, confirming means you agree the time accurately reflects your work. It's used for your pay, so only confirm time you really worked.</p>
      </div>}

      {phase === "feedback" && g && <>
        {task.scene && <div className="card" style={{ marginBottom: 14 }}><div className="sim-label">The image</div><EmojiScene scene={task.scene} /></div>}
        {task.a?.art && <div className="sim-ab" style={{ marginBottom: 14 }}><div className="sim-pane"><div className="sim-label">Image A</div><DesignArt spec={task.a.art} label="Image A" /></div><div className="sim-pane"><div className="sim-label">Image B</div><DesignArt spec={task.b.art} label="Image B" /></div></div>}
        {task.conversation && <div style={{ marginBottom: 14 }}><Conversation turns={task.conversation} /></div>}
        <FeedbackView task={task} r={r} g={g} secs={secs} onRetry={restart} next={next} backHref={backHref} />
      </>}
    </div>
  );
}
