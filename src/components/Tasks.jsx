import { rankWhyFor, rankSummaryFor } from "../data/rankWhy.js";
import { useState } from "react";
import { whyEachFor } from "../data/choiceWhy.js";
import { CheckCircle2, XCircle, ArrowUp, ArrowDown, RotateCcw, Lightbulb, Eye, Play } from "lucide-react";
import Rich from "./Rich.jsx";
import { explainItem } from "../data/labelNotes.js";
import Editor from "./Editor.jsx";
import Output from "./Output.jsx";
import CodeBlock from "./CodeBlock.jsx";
import { runPython } from "../lib/python.js";
import { runSql, sameRows } from "../lib/sql.js";
import { SqlResult, TablesPreview } from "./SqlBlock.jsx";

// Every task gets: task, saved ({score} or undefined), onResult(score 0..1)

function Context({ text }) {
  if (!text) return null;
  return <div className="context">{text}</div>;
}

function Feedback({ ok, partial, why, children }) {
  const cls = ok ? "fb ok" : partial ? "fb partial" : "fb bad";
  return (
    <div className={cls} role="status">
      {ok ? <CheckCircle2 size={18} /> : <XCircle size={18} />}
      <div>{children}{why && <div className="why"><Rich text={why} /></div>}</div>
    </div>
  );
}

const pct = (x) => `${Math.round(x * 100)}%`;

export function ChoiceTask({ task, onResult }) {
  const [pick, setPick] = useState(null);
  const done = pick !== null;
  const choose = (i) => { if (done) return; setPick(i); onResult(i === task.answer ? 1 : 0); };
  const each = whyEachFor(task);
  return (
    <>
      <Context text={task.context} />
      <div className="opts">
        {task.options.map((o, i) => {
          let cls = "opt";
          if (done && i === task.answer) cls += " right";
          else if (done && i === pick) cls += " wrong";
          return <div key={i} className="opt-wrap"><button className={cls} disabled={done} onClick={() => choose(i)}><Rich text={o} /></button>
            {done && each?.[i] && <p className={`opt-why${i === task.answer ? " ok" : i === pick ? " bad" : ""}`}><b>{i === task.answer ? "Correct answer: " : i === pick ? "Why your answer is wrong: " : "Why not this: "}</b>{each[i]}</p>}</div>;
        })}
      </div>
      {done && <Feedback ok={pick === task.answer} why={each ? null : task.why}><strong>{pick === task.answer ? "Correct!" : "Not quite — every option is explained above."}</strong></Feedback>}
      {done && <button className="btn sm ghost" onClick={() => setPick(null)}><RotateCcw size={14} /> Try again</button>}
    </>
  );
}

// After checking: your answer, why the right label fits, and why each other label doesn't.
function LabelWhy({ task, k, picked }) {
  const it = task.items[k];
  const { why, not } = explainItem(task, k);
  const ok = picked === it.answer;
  return (
    <div className={`label-why ${ok ? "ok" : "bad"}`}>
      <div className="label-verdict">{ok ? <><CheckCircle2 size={16} /> Correct: <b>{it.answer}</b></> : <><XCircle size={16} /> You chose <b>{picked}</b>. The right label is <b>{it.answer}</b>.</>}</div>
      {why && <p className="label-because"><b>Why {it.answer}:</b> {why}</p>}
      {not.length > 0 && <ul className="label-not">{not.map(([l, t]) => <li key={l}><b>Why not {l}:</b> {t}</li>)}</ul>}
    </div>
  );
}

export function LabelTask({ task, onResult }) {
  const [picks, setPicks] = useState({});
  const [checked, setChecked] = useState(false);
  const right = task.items.filter((it, i) => picks[i] === it.answer).length;
  const submit = () => { setChecked(true); onResult(right / task.items.length); };
  return (
    <>
      <div className="label-items">
        {task.items.map((it, i) => (
          <div key={i} className={`label-item ${checked ? (picks[i] === it.answer ? "ok" : "bad") : ""}`}>
            <div className="label-text">{it.text}</div>
            <div className="chips">
              {task.labels.map((l) => (
                <button key={l} disabled={checked} className={`pick ${picks[i] === l ? "on" : ""} ${checked && l === it.answer ? "answer" : ""}`} onClick={() => setPicks({ ...picks, [i]: l })}>{l}</button>
              ))}
            </div>
            {checked && <LabelWhy task={task} k={i} picked={picks[i]} />}
          </div>
        ))}
      </div>
      {!checked ? (
        <button className="btn primary" disabled={Object.keys(picks).length < task.items.length} onClick={submit}>Check labels</button>
      ) : (
        <>
          <Feedback ok={right === task.items.length} partial={right > 0} why={task.why}><strong>{right} of {task.items.length} correct.</strong> Each item now explains why its label is right and why the others aren't.</Feedback>
          <button className="btn sm ghost" onClick={() => { setPicks({}); setChecked(false); }}><RotateCcw size={14} /> Try again</button>
        </>
      )}
    </>
  );
}

// Score = share of pairs placed in the right relative order.
function pairScore(mine, correct) {
  const pos = Object.fromEntries(correct.map((id, i) => [id, i]));
  let good = 0, all = 0;
  for (let i = 0; i < mine.length; i++) for (let j = i + 1; j < mine.length; j++) { all++; if (pos[mine[i]] < pos[mine[j]]) good++; }
  return all ? good / all : 1;
}

export function RankTask({ task, onResult }) {
  const ids = Object.keys(task.items);
  const [order, setOrder] = useState(ids);
  const [checked, setChecked] = useState(false);
  const move = (i, d) => {
    const j = i + d;
    if (j < 0 || j >= order.length) return;
    const o = [...order];
    [o[i], o[j]] = [o[j], o[i]];
    setOrder(o);
  };
  const score = pairScore(order, task.order);
  const notes = rankWhyFor(task);
  return (
    <>
      <Context text={task.context} />
      <div className="faint small">{task.hint ? <Rich text={task.hint} /> : <>Use the arrows to put the <strong>best</strong> at the top.</>}</div>
      <ol className="rank-list">
        {order.map((id, i) => (
          <li key={id} className="rank-item">
            <span className="rank-pos">{i + 1}</span>
            <span className="rank-id">{id}</span>
            <div className="grow"><Rich text={task.items[id]} /></div>
            {!checked && (
              <div className="rank-btns">
                <button className="icon-btn sm" aria-label={`Move ${id} up`} disabled={i === 0} onClick={() => move(i, -1)}><ArrowUp size={16} /></button>
                <button className="icon-btn sm" aria-label={`Move ${id} down`} disabled={i === order.length - 1} onClick={() => move(i, 1)}><ArrowDown size={16} /></button>
              </div>
            )}
          </li>
        ))}
      </ol>
      {!checked ? (
        <button className="btn primary" onClick={() => { setChecked(true); onResult(score); }}>Submit ranking</button>
      ) : (
        <>
          <Feedback ok={score === 1} partial={score >= 0.5} why={notes ? null : rankSummaryFor(task)}>
            <strong>{score === 1 ? "Perfect ranking!" : `Agreement ${pct(score)}.`}</strong> Expert order: {task.order.join(" > ")}
          </Feedback>
          {notes && (
            <div className="rank-why">
              <div className="rank-why-h">Why each one goes where it does</div>
              <ol>
                {task.order.map((id, k) => {
                  const mine = order.indexOf(id);
                  return (
                    <li key={id} className={mine === k ? "ok" : "bad"}>
                      <div className="rank-why-top"><span className="rank-id">{id}</span><span className="grow"><Rich text={task.items[id]} /></span></div>
                      <p><Rich text={notes[id]} /></p>
                      <p className="faint small">{mine === k ? `✓ You also put this at number ${k + 1}.` : `You put this at number ${mine + 1}; the expert puts it at number ${k + 1}.`}</p>
                    </li>
                  );
                })}
              </ol>
              {rankSummaryFor(task) && <p className="small"><strong>In short:</strong> <Rich text={rankSummaryFor(task)} /></p>}
            </div>
          )}
          <button className="btn sm ghost" onClick={() => setChecked(false)}><RotateCcw size={14} /> Try again</button>
        </>
      )}
    </>
  );
}

export function RateTask({ task, onResult }) {
  const [val, setVal] = useState(null);
  const [lo, hi] = task.ok;
  const inRange = val >= lo && val <= hi;
  const off = val === null ? 0 : Math.min(Math.abs(val - lo), Math.abs(val - hi));
  const score = inRange ? 1 : off === 1 ? 0.5 : 0;
  return (
    <>
      <Context text={task.context} />
      <div className="faint small">{task.scale}</div>
      <div className="scale">
        {[1, 2, 3, 4, 5].map((n) => (
          <button key={n} className={`scale-btn ${val === n ? "on" : ""} ${val !== null && n >= lo && n <= hi ? "answer" : ""}`} disabled={val !== null} onClick={() => { setVal(n); const s = n >= lo && n <= hi ? 1 : Math.min(Math.abs(n - lo), Math.abs(n - hi)) === 1 ? 0.5 : 0; onResult(s); }}>{n}</button>
        ))}
      </div>
      {val !== null && (
        <>
          <Feedback ok={inRange} partial={score === 0.5} why={task.why}>
            <strong>{inRange ? "Matches the expert rating." : `Expert rating: ${lo === hi ? lo : `${lo}–${hi}`}.`}</strong>
          </Feedback>
          <button className="btn sm ghost" onClick={() => setVal(null)}><RotateCcw size={14} /> Try again</button>
        </>
      )}
    </>
  );
}

export function WrittenTask({ task, onResult }) {
  const [text, setText] = useState("");
  const [shown, setShown] = useState(false);
  const [ticks, setTicks] = useState({});
  const [saved, setSaved] = useState(false);
  const n = Object.values(ticks).filter(Boolean).length;
  return (
    <>
      <Context text={task.context} />
      <textarea className="answer" rows={5} value={text} onChange={(e) => setText(e.target.value)} placeholder="Write your answer here…" disabled={shown} />
      {!shown ? (
        <button className="btn primary" disabled={text.trim().length < 10} onClick={() => setShown(true)}>Compare with the model answer</button>
      ) : (
        <div className="model">
          <div className="lbl">Model answer</div>
          <p>{task.model}</p>
          <div className="lbl" style={{ marginTop: 12 }}>Self-check: tick what your answer did</div>
          {task.points.map((pt, i) => (
            <label key={i} className="check">
              <input type="checkbox" checked={!!ticks[i]} disabled={saved} onChange={(e) => setTicks({ ...ticks, [i]: e.target.checked })} />
              <span>{pt}</span>
            </label>
          ))}
          {!saved ? (
            <button className="btn primary" style={{ marginTop: 10 }} onClick={() => { setSaved(true); onResult(n / task.points.length); }}>Save my self-check ({n}/{task.points.length})</button>
          ) : (
            <Feedback ok={n === task.points.length} partial={n / task.points.length >= 0.5}><strong>Saved: {n} of {task.points.length} points.</strong></Feedback>
          )}
          {saved && <button className="btn sm ghost" onClick={() => { setShown(false); setSaved(false); setTicks({}); }}><RotateCcw size={14} /> Rewrite</button>}
        </div>
      )}
    </>
  );
}

// Some tasks come with ready-made helpers (e.g. a practice ask_ai function) that run before your code.
const withPrelude = (task, src) => (task.prelude ? `${task.prelude}\n${src}` : src);

export function CodeTask({ task, onResult }) {
  const [src, setSrc] = useState(task.starter);
  const [res, setRes] = useState(null);
  const [busy, setBusy] = useState(false);
  const [hint, setHint] = useState(false);
  const [sol, setSol] = useState(false);
  const check = async () => {
    setBusy(true);
    const r = await runPython(withPrelude(task, src), { tests: task.tests, stdin: task.stdin });
    setRes(r);
    setBusy(false);
    const passed = (r.results || []).filter((x) => x.pass).length;
    onResult(passed / task.tests.length);
  };
  const run = async () => { setBusy(true); setRes(await runPython(withPrelude(task, src), { stdin: task.stdin })); setBusy(false); };
  const allPass = res?.results?.every((x) => x.pass);
  return (
    <>
      {task.stdin && <div className="faint small">When checked, your program will receive this typed input, one line per <code>input()</code>: <strong>{task.stdin.split("\n").join(" → ")}</strong></div>}
      {task.prelude && <details className="faint small"><summary>Already set up for you: {task.preludeNote || "helper code that runs before yours"}</summary><CodeBlock code={task.prelude} /></details>}
      <Editor value={src} onChange={setSrc} onRun={check} minLines={6} label="Your code" />
      <div className="runner-bar">
        <button className="btn primary" onClick={check} disabled={busy}><CheckCircle2 size={16} /> Check my code</button>
        <button className="btn" onClick={run} disabled={busy}><Play size={15} /> Run</button>
        <span className="grow" />
        <button className="btn sm ghost" onClick={() => setHint(!hint)}><Lightbulb size={14} /> Hint</button>
        <button className="btn sm ghost" onClick={() => { setSrc(task.starter); setRes(null); }}><RotateCcw size={14} /> Reset</button>
      </div>
      {hint && <div className="callout tip"><Lightbulb size={18} /><div><Rich text={task.hint} /></div></div>}
      <Output result={res} running={busy} />
      {allPass && <Feedback ok><strong>All tests passed!</strong></Feedback>}
      {res && !allPass && !sol && <button className="btn sm ghost" onClick={() => setSol(true)}><Eye size={14} /> Show a solution</button>}
      {sol && <CodeBlock code={task.solution} />}
    </>
  );
}

export function SqlTask({ task, onResult }) {
  const [src, setSrc] = useState(task.starter || "SELECT ");
  const [res, setRes] = useState(null);
  const [ok, setOk] = useState(null);
  const [hint, setHint] = useState(false);
  const [sol, setSol] = useState(false);
  const check = async () => {
    const mine = await runSql(task.setup, src);
    // For changes (INSERT/UPDATE/DELETE) compare the table afterwards.
    const after = task.verify ? await runSql(task.setup, `${src};${task.verify}`) : mine;
    const want = await runSql(task.setup, task.verify ? `${task.solution};${task.verify}` : task.solution);
    const good = !after.error && sameRows(after.rows, want.rows, task.ordered);
    setRes(task.verify ? after : mine);
    setOk(good);
    onResult(good ? 1 : 0);
  };
  return (
    <>
      <TablesPreview setup={task.setup} />
      <Editor value={src} onChange={setSrc} onRun={check} minLines={4} label="Your SQL" />
      <div className="runner-bar">
        <button className="btn primary" onClick={check}><CheckCircle2 size={16} /> Check my query</button>
        <span className="grow" />
        <button className="btn sm ghost" onClick={() => setHint(!hint)}><Lightbulb size={14} /> Hint</button>
      </div>
      {hint && <div className="callout tip"><Lightbulb size={18} /><div><Rich text={task.hint} /></div></div>}
      <SqlResult res={res} />
      {ok !== null && <Feedback ok={ok}><strong>{ok ? "Correct result!" : "The result doesn't match yet."}</strong>{!ok && task.verify && " (Checked by looking at the table after your change.)"}</Feedback>}
      {ok === false && !sol && <button className="btn sm ghost" onClick={() => setSol(true)}><Eye size={14} /> Show a solution</button>}
      {sol && <pre className="code-static">{task.solution}</pre>}
    </>
  );
}

const TYPES = { sql: SqlTask, choice: ChoiceTask, label: LabelTask, rank: RankTask, rate: RateTask, written: WrittenTask, code: CodeTask };
const NAMES = { sql: "SQL query", choice: "Multiple choice", label: "Labelling", rank: "Ranking (RLHF)", rate: "Rating", written: "Written answer", code: "Coding" };

export default function Task({ task, index, saved, onResult }) {
  const C = TYPES[task.type];
  return (
    <section className="card task">
      <div className="task-head">
        <span className="task-num">{index + 1}</span>
        <span className="chip">{task.label || NAMES[task.type]}</span>
        <span className="grow" />
        {saved && <span className={`chip ${saved.score >= 0.7 ? "ok" : ""}`}>Best: {pct(saved.score)}</span>}
      </div>
      <div className="task-q"><Rich text={task.q} /></div>
      <div className="task-body"><C task={task} onResult={onResult} /></div>
    </section>
  );
}
