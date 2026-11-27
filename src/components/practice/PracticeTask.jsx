import { useState } from "react";
import { CheckCircle2, XCircle, Volume2, Scale, Lightbulb, ListChecks, Image as ImageIcon } from "lucide-react";
import Rich from "../Rich.jsx";
import Pip from "../Pip.jsx";
import EmojiScene from "./EmojiScene.jsx";
import { speak } from "../Walkthrough.jsx";

const mark = (note) => {
  const c = note.trim()[0];
  return c === "✓" ? "y" : c === "✗" ? "n" : c === "~" ? "p" : "e";
};
const strip = (note) => note.replace(/^[✓✗~=]\s*/, "");
const Mark = ({ note, ok }) => {
  const k = note !== undefined ? mark(note) : ok ? "y" : "n";
  return <span className={`mark ${k}`} aria-hidden="true">{{ y: "✓", n: "✗", p: "~", e: "=" }[k]}</span>;
};

function ReadAloud({ text }) {
  return <button className="btn sm" onClick={() => speak(text)}><Volume2 size={15} /> Read aloud</button>;
}

function Verdict({ ok, children }) {
  return (
    <div className="fb-head">
      {ok ? <CheckCircle2 size={22} color="var(--ok)" /> : <XCircle size={22} color="var(--bad)" />}
      <span>{ok ? "Correct!" : "Not quite."}</span>
      <span className="grow" />
      {children}
    </div>
  );
}

// ---------------- Preference rating ----------------
function Preference({ task, swap, saved, onAnswer }) {
  const [pick, setPick] = useState(saved?.choice ?? null);
  const done = !!saved;
  // What the learner sees: display slot 0 = "Response A", slot 1 = "Response B".
  const order = swap ? ["B", "A"] : ["A", "B"];
  const shown = order.map((canon) => ({ canon, text: canon === "A" ? task.a : task.b }));
  const col = (canon) => (canon === "A" ? 1 : 2);
  const labelOf = (canon) => (order[0] === canon ? "A" : "B");
  const expected = task.answer === "tie" ? "tie" : labelOf(task.answer);
  const submit = () => onAnswer(pick, pick === expected);

  let fb = null;
  if (done) {
    const ok = saved.ok;
    const expectedText = expected === "tie" ? "About the same" : `Response ${expected}`;
    const differ = task.checks.find((c) => mark(c[1]) !== mark(c[2]));
    const neutral = task.answer === "tie"
      ? `Yes. Both responses are equally good on what matters (${task.checks.map((c) => c[0].toLowerCase()).join(", ")}). Small differences in style don't make one clearly better.`
      : `Not this time. They differ on ${differ ? differ[0].toLowerCase() : "an important point"}, so one response is clearly better.`;
    const verdictOf = (canon) => task.answer === "tie" ? "equal" : task.answer === canon ? "better" : "weaker";
    const speech = [
      ok ? "Correct!" : `Not quite. The expected answer was ${expectedText}.`,
      ...shown.map((r, i) => `Response ${"AB"[i]}: ${task.checks.map((c) => `${c[0]}: ${strip(c[col(r.canon)])}`).join(". ")}.`),
      `About the same? ${neutral}`,
      `Remember: ${task.lesson}`,
    ].join(" ");
    fb = (
      <div className={`fb-card ${ok ? "ok" : "bad"}`} role="status">
        <Verdict ok={ok}><ReadAloud text={speech} /></Verdict>
        <div><strong>Expected answer:</strong> {expectedText}{!ok && <> · <strong>You chose:</strong> {pick === "tie" ? "About the same" : `Response ${pick}`}</>}</div>
        <div className="grid g2">
          {shown.map((r, i) => (
            <div key={r.canon} className="fb-section">
              <h4>Response {"AB"[i]} <span className={`badge-tag ${verdictOf(r.canon)}`}>{{ better: "Better", weaker: "Weaker", equal: "Equal" }[verdictOf(r.canon)]}</span></h4>
              <ul>{task.checks.map((c) => <li key={c[0]}><Mark note={c[col(r.canon)]} /><span><strong>{c[0]}:</strong> {strip(c[col(r.canon)])}</span></li>)}</ul>
            </div>
          ))}
        </div>
        <div className="fb-section"><h4><Scale size={16} /> What about “About the same”?</h4><p style={{ margin: 0 }}>{neutral}</p></div>
        <div className="fb-section">
          <h4><ListChecks size={16} /> Step by step, line by line</h4>
          <table className="checks">
            <thead><tr><th>Check</th><th>Response A</th><th>Response B</th></tr></thead>
            <tbody>{task.checks.map((c) => (
              <tr key={c[0]}><td>{c[0]}</td>{shown.map((r) => <td key={r.canon}><Mark note={c[col(r.canon)]} /> {strip(c[col(r.canon)])}</td>)}</tr>
            ))}</tbody>
          </table>
        </div>
        <div className="pip-say"><Pip size={52} mood={ok ? "happy" : "think"} /><div className="say-bubble"><strong>Remember:</strong> {task.lesson}</div></div>
      </div>
    );
  }

  return (
    <>
      <div className="context"><strong>User prompt:</strong> {task.prompt}</div>
      <p className="muted small" style={{ margin: 0 }}>Read the prompt and both responses, then choose the one a trained rater would prefer, or “About the same”.</p>
      {shown.map((r, i) => {
        const L = "AB"[i];
        let cls = "resp";
        if (done) { if (L === expected) cls += " right"; else if (pick === L) cls += " wrong"; }
        else if (pick === L) cls += " on";
        return (
          <button key={L} className={cls} disabled={done} onClick={() => setPick(L)} aria-pressed={pick === L}>
            <div className="resp-label">Response {L}</div>
            <div className="resp-body">{r.text}</div>
          </button>
        );
      })}
      <button className={`resp neutral-btn ${!done && pick === "tie" ? "on" : ""} ${done && expected === "tie" ? "right" : done && pick === "tie" ? "wrong" : ""}`} disabled={done} onClick={() => setPick("tie")} aria-pressed={pick === "tie"}>
        ⚖️ About the same (neither is meaningfully better)
      </button>
      {!done && <button className="btn primary" disabled={!pick} onClick={submit}>Submit answer</button>}
      {fb}
    </>
  );
}

// ---------------- Text labelling ----------------
function TextLabel({ task, saved, onAnswer }) {
  const [pick, setPick] = useState(saved?.choice ?? null);
  const done = !!saved;
  let fb = null;
  if (done) {
    const ok = saved.ok;
    const others = task.labels.filter((l) => l !== task.answer);
    const whyNot = (l) => task.not[l] || (l === "Unclear" ? "The guideline gives a clear answer here, so Unclear isn't needed." : `“${l}” doesn't match the guideline for this text.`);
    const neutral = task.labels.includes("Unclear")
      ? task.answer === "Unclear" ? "Here “Unclear” is the honest choice: the guideline can't decide it, so flagging is better than guessing." : "“Unclear” is for genuinely undecidable items. This one can be decided with the guideline, so commit to a label."
      : null;
    const speech = [ok ? "Correct!" : `Not quite. The right label is ${task.answer}.`, `Why ${task.answer}: ${task.why}`, ...others.map((l) => `Why not ${l}: ${whyNot(l)}`), neutral || "", task.lesson ? `Remember: ${task.lesson}` : ""].join(" ");
    fb = (
      <div className={`fb-card ${ok ? "ok" : "bad"}`} role="status">
        <Verdict ok={ok}><ReadAloud text={speech} /></Verdict>
        <div className="fb-section"><h4><span className="mark y">✓</span> Why “{task.answer}” is right</h4><p style={{ margin: 0 }}>{task.why}</p></div>
        {!ok && <div className="fb-section"><h4><span className="mark n">✗</span> Why not your choice, “{pick}”</h4><p style={{ margin: 0 }}>{whyNot(pick)}</p></div>}
        <div className="fb-section">
          <h4><ListChecks size={16} /> Every label, one by one</h4>
          <ul>{task.labels.map((l) => <li key={l}><Mark ok={l === task.answer} /><span><strong>{l}:</strong> {l === task.answer ? task.why : whyNot(l)}</span></li>)}</ul>
        </div>
        {neutral && <div className="fb-section"><h4><Scale size={16} /> About “Unclear”</h4><p style={{ margin: 0 }}>{neutral}</p></div>}
        {task.lesson && <div className="pip-say"><Pip size={52} mood={ok ? "happy" : "think"} /><div className="say-bubble"><strong>Remember:</strong> {task.lesson}</div></div>}
      </div>
    );
  }
  return (
    <>
      <div className="callout tip"><Lightbulb size={18} /><div><strong>Guideline:</strong> {task.guideline}</div></div>
      <div className="context" style={{ fontSize: "1.05rem" }}>“{task.text}”</div>
      <div className="label-opts" role="radiogroup" aria-label="Labels">
        {task.labels.map((l) => {
          let cls = "pick";
          if (done && l === task.answer) cls += " answer";
          if (pick === l) cls += " on";
          return <button key={l} role="radio" aria-checked={pick === l} className={cls} disabled={done} onClick={() => setPick(l)}>{l}</button>;
        })}
      </div>
      {!done && <button className="btn primary" disabled={!pick} onClick={() => onAnswer(pick, pick === task.answer)}>Submit answer</button>}
      {fb}
    </>
  );
}

// ---------------- Image labelling (multi-select) ----------------
function ImageLabel({ task, saved, onAnswer }) {
  const [sel, setSel] = useState(new Set(saved?.choice || []));
  const done = !!saved;
  const toggle = (id) => { const s = new Set(sel); s.has(id) ? s.delete(id) : s.add(id); setSel(s); };
  const submit = () => {
    const ok = task.options.every((o) => o.correct === sel.has(o.id));
    onAnswer([...sel], ok);
  };
  let fb = null;
  if (done) {
    const ok = saved.ok;
    const right = task.options.filter((o) => o.correct === sel.has(o.id)).length;
    const speech = [ok ? "Correct! Every label is right." : `Not quite. You got ${right} of ${task.options.length} labels right.`, task.summary, ...task.options.map((o) => `${o.label}: ${o.correct ? "should be ticked" : "should not be ticked"}. ${o.note}`), `Remember: ${task.lesson}`].join(" ");
    fb = (
      <div className={`fb-card ${ok ? "ok" : "bad"}`} role="status">
        <Verdict ok={ok}><ReadAloud text={speech} /></Verdict>
        <div><strong>What's really in the picture:</strong> {task.summary}</div>
        <div className="fb-section">
          <h4><ListChecks size={16} /> Every label, one by one</h4>
          <ul>{task.options.map((o) => (
            <li key={o.id}><Mark ok={o.correct} /><span><strong>{o.label}</strong> · {o.correct ? "tick it" : "leave it unticked"}{o.correct !== sel.has(o.id) && <em style={{ color: "var(--bad)" }}> (you {sel.has(o.id) ? "ticked it" : "missed it"})</em>}. {o.note}</span></li>
          ))}</ul>
        </div>
        <div className="pip-say"><Pip size={52} mood={ok ? "happy" : "think"} /><div className="say-bubble"><strong>Remember:</strong> {task.lesson}</div></div>
      </div>
    );
  }
  return (
    <>
      <EmojiScene scene={task.scene} />
      <div className="grid" style={{ gap: 8 }}>
        {task.options.map((o) => {
          let cls = "check-opt";
          if (done) cls += o.correct === sel.has(o.id) ? " right" : " wrong";
          return (
            <label key={o.id} className={cls}>
              <input type="checkbox" checked={sel.has(o.id)} disabled={done} onChange={() => toggle(o.id)} />
              <span>{o.label}</span>
            </label>
          );
        })}
      </div>
      {!done && <button className="btn primary" onClick={submit}>Submit answer</button>}
      {fb}
    </>
  );
}

// ---------------- Image-to-text (captions) ----------------
function Caption({ task, saved, onAnswer }) {
  const [pick, setPick] = useState(saved?.choice ?? null);
  const done = !!saved;
  const right = task.options.find((o) => o.correct);
  let fb = null;
  if (done) {
    const ok = saved.ok;
    const speech = [ok ? "Correct!" : `Not quite. The best answer is: ${right.text}`, task.summary, ...task.options.filter((o) => o.kind !== "none").map((o) => `Caption: ${o.text} ${o.note} ${o.pieces.filter((p) => !p[1]).map((p) => p[2]).join(" ")}`), `Remember: ${task.lesson}`].join(" ");
    fb = (
      <div className={`fb-card ${ok ? "ok" : "bad"}`} role="status">
        <Verdict ok={ok}><ReadAloud text={speech} /></Verdict>
        <div><strong>What's really in the picture:</strong> {task.summary}</div>
        {task.options.filter((o) => o.kind !== "none").map((o) => (
          <div key={o.id} className="fb-section">
            <h4><Mark ok={o.correct} /> “{o.text}”</h4>
            <div className="muted small" style={{ marginBottom: 6 }}>{o.note}</div>
            <ul>{o.pieces.map((p, k) => <li key={k}><Mark ok={p[1]} /><span><strong>{p[0]}</strong>: {p[2]}</span></li>)}</ul>
          </div>
        ))}
        <div className="fb-section"><h4><Scale size={16} /> “None of these is accurate”</h4><p style={{ margin: 0 }}>{task.options.at(-1).note}</p></div>
        <div className="pip-say"><Pip size={52} mood={ok ? "happy" : "think"} /><div className="say-bubble"><strong>Remember:</strong> {task.lesson}</div></div>
      </div>
    );
  }
  return (
    <>
      <EmojiScene scene={task.scene} />
      {task.options.map((o) => {
        let cls = "resp";
        if (done) { if (o.correct) cls += " right"; else if (pick === o.id) cls += " wrong"; }
        else if (pick === o.id) cls += " on";
        if (o.kind === "none") cls += " neutral-btn";
        return <button key={o.id} className={cls} disabled={done} onClick={() => setPick(o.id)} aria-pressed={pick === o.id}>{o.text}</button>;
      })}
      {!done && <button className="btn primary" disabled={pick === null} onClick={() => onAnswer(pick, task.options[pick].correct)}>Submit answer</button>}
      {fb}
    </>
  );
}

const VIEWS = { preference: Preference, "text-labelling": TextLabel, "image-labelling": ImageLabel, "image-to-text": Caption };
const TITLES = { preference: "Preference rating", "text-labelling": "Text labelling", "image-labelling": "Image labelling", "image-to-text": "Image-to-text" };

export default function PracticeTask({ task, swap, saved, onAnswer }) {
  const V = VIEWS[task.type];
  return (
    <section className="card ptask">
      <div className="row wrap" style={{ gap: 8 }}>
        <span className="chip">{task.tier[0].toUpperCase() + task.tier.slice(1)}</span>
        {(task.type === "image-labelling" || task.type === "image-to-text") && <span className="chip"><ImageIcon size={12} /> Picture task</span>}
      </div>
      <h2 style={{ fontSize: "1.25rem" }}>{TITLES[task.type]} {task.tier} #{task.n}</h2>
      {task.prompt && task.type !== "preference" && <p style={{ margin: 0, fontWeight: 600 }}><Rich text={task.prompt} /></p>}
      <V key={task.id} task={task} swap={swap} saved={saved} onAnswer={onAnswer} />
    </section>
  );
}
