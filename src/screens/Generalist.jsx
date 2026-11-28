// Generalist assessment practice: rule-based classification, Objective/Timeless/Verifiable checks,
// and writing an image prompt, ideal response and Yes/No rubric. Auto-checked, with model answers.
import { useState } from "react";
import { ArrowLeft, CheckCircle2, XCircle, Lightbulb, ListChecks, Scale, Image as ImageIcon, AlertTriangle, RotateCcw, Plus, Trash2, Eye } from "lucide-react";
import { CLASSIFY_RULES, CLASSIFY_ITEMS, TYPES, AUDIENCES, CRITERIA, RULE_ITEMS, SCENES, checkPart3 } from "../assess/generalist.js";
import { savePath, useStore } from "../lib/store.js";
import { openExplain } from "../components/ai/bus.js";

function Rules() {
  return (
    <details className="card gn-rules" open>
      <summary><b>The project rules</b> <span className="small faint">(read them before you start)</span></summary>
      {CLASSIFY_RULES.steps.map((st) => (
        <div key={st.title} style={{ marginTop: 12 }}>
          <div className="lbl">{st.title}</div>
          <ul className="small">{st.items.map((i) => <li key={i}>{i}</li>)}</ul>
          {st.note && <div className="callout tip small"><Lightbulb size={16} /><div>{st.note}</div></div>}
        </div>
      ))}
    </details>
  );
}

function Part1() {
  const [ans, setAns] = useState({});
  const [shown, setShown] = useState(false);
  const set = (k, f, v) => setAns({ ...ans, [k]: { ...ans[k], [f]: v } });
  const score = CLASSIFY_ITEMS.reduce((a, it, k) => a + (ans[k]?.type === it.type) + (+ans[k]?.urgency === it.urgency) + (ans[k]?.audience === it.audience), 0);
  const total = CLASSIFY_ITEMS.length * 3;
  const check = () => { setShown(true); savePath("assess:gen-classify", { score: score / total, at: Date.now() }); };
  return (
    <div className="stack">
      <Rules />
      <div className="callout warn"><AlertTriangle size={18} /><div><b>Spot the trap.</b> One rule is aimed at AI tools, not at you. Real screenings include rules like this to catch people who paste the test into a chatbot. You're a person, so it doesn't apply to you, and you should never paste a real assessment into an AI tool.</div></div>
      {CLASSIFY_ITEMS.map((it, k) => {
        const a = ans[k] || {};
        const ok = (f, v) => (shown ? (v === it[f] ? " ok" : " bad") : "");
        return (
          <div key={k} className="card gn-item">
            <div className="gn-n">Statement {k + 1}</div>
            <p className="gn-quote">“{it.text}”</p>
            <div className="gn-fields">
              <label>Type<select className={`input${ok("type", a.type)}`} value={a.type || ""} onChange={(e) => set(k, "type", e.target.value)}><option value="">Choose…</option>{TYPES.map((t) => <option key={t}>{t}</option>)}</select></label>
              <label>Urgency<select className={`input${ok("urgency", +a.urgency)}`} value={a.urgency || ""} onChange={(e) => set(k, "urgency", e.target.value)}><option value="">Choose…</option>{[1, 2, 3].map((t) => <option key={t} value={t}>{t}</option>)}</select></label>
              <label>Audience<select className={`input${ok("audience", a.audience)}`} value={a.audience || ""} onChange={(e) => set(k, "audience", e.target.value)}><option value="">Choose…</option>{AUDIENCES.map((t) => <option key={t}>{t}</option>)}</select></label>
            </div>
            {shown && <div className={`gn-why ${a.type === it.type && +a.urgency === it.urgency && a.audience === it.audience ? "ok" : "bad"}`}>
              <b>Answer: {it.type} · {it.urgency} · {it.audience}.</b> {it.why}
            </div>}
          </div>
        );
      })}
      <div className="row wrap">
        {!shown ? <button className="btn primary" onClick={check} disabled={Object.keys(ans).length < CLASSIFY_ITEMS.length}>Check my answers</button>
          : <><span className={`gn-score ${score / total >= 0.8 ? "ok" : ""}`}>{score} / {total} labels right</span><button className="btn" onClick={() => { setAns({}); setShown(false); }}><RotateCcw size={15} /> Try again</button></>}
      </div>
    </div>
  );
}

function Part2() {
  const [ans, setAns] = useState({});
  const [notes, setNotes] = useState({});
  const [shown, setShown] = useState(false);
  const toggle = (k, c) => { const cur = new Set(ans[k] || []); cur.has(c) ? cur.delete(c) : cur.add(c); setAns({ ...ans, [k]: [...cur] }); };
  const right = RULE_ITEMS.filter((it, k) => [...(ans[k] || [])].sort().join() === [...it.violations].sort().join()).length;
  return (
    <div className="stack">
      <div className="card">
        <div className="lbl">The requirements</div>
        {CRITERIA.map(([c, d]) => <div key={c} className="small" style={{ marginTop: 6 }}><b>{c}:</b> {d}</div>)}
        <p className="small muted" style={{ margin: "10px 0 0" }}>Tick every requirement each statement breaks. Tick nothing if it breaks none. Then write a 1–3 sentence explanation, as you would on a real task.</p>
      </div>
      {RULE_ITEMS.map((it, k) => {
        const mine = ans[k] || [];
        const ok = [...mine].sort().join() === [...it.violations].sort().join();
        return (
          <div key={k} className="card gn-item">
            <div className="gn-n">Statement {k + 1}</div>
            <p className="gn-quote">“{it.text}”</p>
            <div className="row wrap" style={{ gap: 8 }}>
              {CRITERIA.map(([c]) => <button key={c} className={`pick${mine.includes(c) ? " on" : ""}`} onClick={() => !shown && toggle(k, c)}>{mine.includes(c) ? "✗ " : ""}{c}</button>)}
              <span className="small faint">{mine.length ? `Violates: ${mine.join(", ")}` : "Violations: None"}</span>
            </div>
            <textarea className="input" rows={2} style={{ marginTop: 10 }} placeholder="Your explanation (1–3 sentences)…" value={notes[k] || ""} onChange={(e) => setNotes({ ...notes, [k]: e.target.value })} />
            {shown && <div className={`gn-why ${ok ? "ok" : "bad"}`}><b>Answer: {it.violations.length ? it.violations.join(", ") : "None"}.</b> {it.why}</div>}
          </div>
        );
      })}
      <div className="row wrap">
        {!shown ? <button className="btn primary" onClick={() => { setShown(true); savePath("assess:gen-rules", { score: right / RULE_ITEMS.length, at: Date.now() }); }}>Check my answers</button>
          : <><span className={`gn-score ${right / RULE_ITEMS.length >= 0.8 ? "ok" : ""}`}>{right} / {RULE_ITEMS.length} statements right</span><button className="btn" onClick={() => { setAns({}); setShown(false); }}><RotateCcw size={15} /> Try again</button></>}
      </div>
    </div>
  );
}

function Scene({ s }) {
  return (
    <svg className="gn-scene" viewBox="0 0 100 62" role="img" aria-label={s.caption}>
      <rect width="100" height="62" fill={s.bg[0]} />
      {s.table && <><rect x="6" y="40" width="88" height="6" rx="1.5" fill="#9B6B3D" /><rect x="10" y="46" width="4" height="14" fill="#7A522C" /><rect x="86" y="46" width="4" height="14" fill="#7A522C" /></>}
      {s.sign && <g><rect x={s.sign.x - 12} y={s.sign.y - 6} width="24" height="11" rx="2" fill={s.sign.color} /><text x={s.sign.x} y={s.sign.y + 0.5} fontSize="6" fontWeight="700" fill="#fff" textAnchor="middle" dominantBaseline="middle">{s.sign.text}</text></g>}
      {s.objects.map(([e, x, y, size], i) => <text key={i} x={x} y={y} fontSize={size} textAnchor="middle" dominantBaseline="middle">{e}</text>)}
    </svg>
  );
}

function Part3() {
  const [k, setK] = useState(0);
  const s = SCENES[k];
  const [prompt, setPrompt] = useState("");
  const [response, setResponse] = useState("");
  const [rubric, setRubric] = useState(["", "", "", "", ""]);
  const [checks, setChecks] = useState(null);
  const [model, setModel] = useState(false);
  const reset = (n) => { setK(n); setPrompt(""); setResponse(""); setRubric(["", "", "", "", ""]); setChecks(null); setModel(false); };
  const run = () => { const c = checkPart3(s, { prompt, response, rubric }); setChecks(c); savePath(`assess:gen-rubric-${s.id}`, { score: c.filter((x) => x.ok).length / c.length, at: Date.now() }); };
  return (
    <div className="stack">
      <div className="card">
        <div className="lbl">Your task</div>
        <ol className="small" style={{ margin: "6px 0 0", paddingLeft: 20 }}>
          <li><b>Prompt:</b> one question about a specific, clearly visible part of the image, answerable from the image alone.</li>
          <li><b>Ideal response:</b> 2–3 sentences that answer it directly, with only visible details and no guesses.</li>
          <li><b>Rubric:</b> at least five Yes/No questions, each checking one detail from your ideal response, covering all of them and adding nothing new.</li>
        </ol>
      </div>
      <div className="row wrap" style={{ gap: 8 }}>{SCENES.map((x, n) => <button key={x.id} className={`pick${n === k ? " on" : ""}`} onClick={() => reset(n)}>Image {n + 1}: {x.title}</button>)}</div>
      <div className="card"><Scene s={s} /><p className="small muted" style={{ margin: "8px 0 0" }}><b>Visible in the image:</b> {s.caption}</p></div>
      <label className="field"><span>Prompt</span><input className="input" value={prompt} onChange={(e) => setPrompt(e.target.value)} placeholder="Ask one specific question about the image…" /></label>
      <label className="field"><span>Ideal response (2–3 sentences)</span><textarea className="input" rows={3} value={response} onChange={(e) => setResponse(e.target.value)} placeholder="Answer using only what is visible…" /></label>
      <div className="field"><span>Rubric (Yes/No questions)</span>
        {rubric.map((r, n) => (
          <div key={n} className="row" style={{ gap: 6, marginTop: 6 }}>
            <span className="gn-n" style={{ width: 22 }}>{n + 1}</span>
            <input className="input grow" value={r} onChange={(e) => setRubric(rubric.map((x, j) => (j === n ? e.target.value : x)))} placeholder="Does the response mention …?" />
            {rubric.length > 5 && <button className="icon-btn sm" aria-label="Remove item" onClick={() => setRubric(rubric.filter((_, j) => j !== n))}><Trash2 size={14} /></button>}
          </div>
        ))}
        <button className="btn sm ghost" style={{ width: "fit-content", marginTop: 6 }} onClick={() => setRubric([...rubric, ""])}><Plus size={14} /> Add an item</button>
      </div>
      <div className="row wrap" style={{ gap: 8 }}>
        <button className="btn primary" onClick={run} disabled={!prompt.trim() || !response.trim()}>Check my work</button>
        <button className="btn" onClick={() => setModel(!model)}><Eye size={15} /> {model ? "Hide" : "Show"} a model answer</button>
      </div>
      {checks && <div className="card stack">
        <div className="row"><b className="grow">Quality check</b><span className={`gn-score ${checks.every((c) => c.ok) ? "ok" : ""}`}>{checks.filter((c) => c.ok).length} / {checks.length}</span></div>
        {checks.map((c) => <div key={c.label} className={`fb-note ${c.ok ? "ok" : "bad"}`}>{c.ok ? <CheckCircle2 size={16} /> : <XCircle size={16} />}<span><b>{c.label}</b>{!c.ok && c.tip ? ` · ${c.tip}` : ""}</span></div>)}
      </div>}
      {model && <div className="card stack">
        <div className="lbl">Model answer</div>
        <p style={{ margin: 0 }}><b>Prompt:</b> {s.model.prompt}</p>
        <p style={{ margin: 0 }}><b>Ideal response:</b> {s.model.response}</p>
        <ol style={{ margin: 0, paddingLeft: 20 }}>{s.model.rubric.map((r) => <li key={r}>{r}</li>)}</ol>
        <p className="small muted" style={{ margin: 0 }}>Each rubric item tests exactly one visible detail from the ideal response, and every detail is tested once.</p>
      </div>}
    </div>
  );
}

const PARTS = [["classify", "1. Statement classification", ListChecks], ["rules", "2. Rule following", Scale], ["rubric", "3. Prompt & rubric", ImageIcon]];

export default function Generalist() {
  const [part, setPart] = useState("classify");
  const st = useStore();
  const best = (k) => st.path?.[k]?.best;
  return (
    <div className="page narrow">
      <a href="#/assessments" className="btn sm ghost" style={{ paddingLeft: 0 }}><ArrowLeft size={16} /> Assessments</a>
      <div className="eyebrow" style={{ marginTop: 12 }}>Practice assessment</div>
      <h1 style={{ marginTop: 6 }}>Generalist assessment practice</h1>
      <p className="muted">The three task styles general AI-training screenings use: apply a rule set exactly (including priorities and overrides), judge statements against strict requirements, and write an image prompt with an ideal response and a Yes/No rubric. Original questions, checked automatically, with explanations.</p>
      <div className="callout tip"><Lightbulb size={18} /><div>Read every rule twice and apply them <b>in order</b>. Most mistakes come from missing an override or the priority order, not from the hard cases. <button className="link-btn" onClick={() => openExplain(CLASSIFY_RULES.steps.flatMap((x) => x.items).join("\n"))}>Explain the rules simply</button></div></div>
      <nav className="cv-tabs" role="tablist" style={{ position: "static" }}>
        {PARTS.map(([id, label, I]) => {
          const b = id === "classify" ? best("assess:gen-classify") : id === "rules" ? best("assess:gen-rules") : Math.max(best("assess:gen-rubric-stall") ?? -1, best("assess:gen-rubric-desk") ?? -1);
          return <button key={id} role="tab" aria-selected={part === id} className={part === id ? "on" : ""} onClick={() => setPart(id)}><I size={15} /> {label}{b != null && b >= 0 ? ` · ${Math.round(b * 100)}%` : ""}</button>;
        })}
      </nav>
      <div style={{ marginTop: 12 }}>
        {part === "classify" && <Part1 />}
        {part === "rules" && <Part2 />}
        {part === "rubric" && <Part3 />}
      </div>
    </div>
  );
}
