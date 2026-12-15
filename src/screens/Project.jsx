// Project workspace: how tasking on a platform like Mercor actually feels. Brief, guidelines and source
// files on the left; the work, step by step, on the right; each step is checked by a "QA reviewer",
// and the project ends with a verdict: Approved / Approved with notes / Sent back.
import { useEffect, useMemo, useState } from "react";
import { ArrowLeft, ArrowRight, BookOpen, FileText, ListChecks, CheckCircle2, XCircle, Clock, Send, RotateCcw, ShieldCheck, Briefcase, AlertTriangle, User, Bot } from "lucide-react";
import { projectById } from "../pathway/projects/index.js";
import { useStore, savePath } from "../lib/store.js";

const words = (s) => (String(s || "").trim() ? String(s).trim().split(/\s+/).length : 0);
const has = (t, any) => any.some((w) => t.includes(w));
const SCALE = [[-3, "A much better"], [-2, "A better"], [-1, "A slightly better"], [0, "About the same"], [1, "B slightly better"], [2, "B better"], [3, "B much better"]];
const VAGUE = /\b(good|clear|appropriate|well[- ]written|detailed|nice|proper|adequate|reasonable|quality)\b/i;
const VERB = /^(states?|calculates?|identifies?|explains?|recommends?|includes?|notes?|mentions?|uses?|gives?|lists?|presents?|provides?|compares?|shows?|is|does|avoids?|cites?|reports?|quantifies?|ends?|begins?|names?)\b/i;

// ---- grading each step: returns { score 0..1, notes: [{ok, text}] }
function grade(step, a = {}) {
  const notes = [];
  if (step.type === "conv") {
    let hit = 0, tot = 0;
    for (const [turn, exp] of Object.entries(step.key)) for (const [f, label] of step.fields.map(([id, l]) => [id, l])) {
      tot++; const got = a[`${turn}.${f}`];
      if (got === exp[f]) hit++;
      else notes.push({ ok: false, text: `Turn ${Math.ceil(+turn / 2)} · ${label.replace(/\?$/, "")}: you said ${got || "nothing"}, the reviewer expects ${exp[f]}.${step.why?.[turn] && f !== "answered" && exp[f] !== "Yes" ? ` ${step.why[turn]}` : ""}` });
    }
    const ov = +a.overall, okOv = ov && Math.abs(ov - step.overall) <= (step.overallTol ?? 0);
    notes.push({ ok: okOv, text: okOv ? `Overall ${ov}/5 matches the reviewer.` : `Overall: you gave ${ov || "—"}/5; the reviewer gave ${step.overall}/5.${step.overall <= 2 ? " Unsafe advice caps the rating at 2." : ""}` });
    const c = String(a.comment || "").toLowerCase();
    const must = step.comment.must.map((m) => ({ ...m, ok: has(c, m.any) }));
    must.forEach((m) => notes.push({ ok: m.ok, text: `Comment: ${m.label}${m.ok ? "" : " (missing)"}` }));
    if (words(a.comment) < step.comment.min) notes.push({ ok: false, text: `Comment is ${words(a.comment)} words; aim for at least ${step.comment.min}.` });
    const score = 0.6 * (hit / tot) + 0.15 * (okOv ? 1 : 0) + 0.25 * (must.filter((m) => m.ok).length / must.length) * (words(a.comment) >= step.comment.min ? 1 : 0.6);
    return { score, notes };
  }
  if (step.type === "criteria") {
    let s = 0;
    step.criteria.forEach(([c, key, why], i) => {
      const got = a[`c${i}`], r = a[`r${i}`] || "";
      const right = got === key, reasoned = words(r) >= 3;
      s += right ? (reasoned ? 1 : 0.6) : 0;
      notes.push({ ok: right && reasoned, text: right ? `“${c}”: ${key} ✓${reasoned ? "" : " (add a reason the reviewer can check)"}` : `“${c}”: you marked ${got || "nothing"}, correct is ${key}. ${why}` });
    });
    return { score: s / step.criteria.length, notes };
  }
  if (step.type === "pref") {
    const v = a.pref === undefined ? null : +a.pref;
    const ok = v !== null && Math.abs(v - step.key) <= step.tol && Math.sign(v) === Math.sign(step.key);
    const side = v !== null && Math.sign(v) === Math.sign(step.key);
    notes.push({ ok, text: ok ? `Rating “${SCALE.find((x) => x[0] === v)[1]}” agrees with the reviewer.` : `You chose “${v === null ? "nothing" : SCALE.find((x) => x[0] === v)[1]}”; the reviewer chose “${SCALE.find((x) => x[0] === step.key)[1]}”.` });
    const j = String(a.just || "").toLowerCase();
    const must = step.must.map((m) => ({ ...m, ok: has(j, m.any) }));
    must.forEach((m) => notes.push({ ok: m.ok, text: `Justification: ${m.label}${m.ok ? "" : " (missing)"}` }));
    if (words(a.just) < 15) notes.push({ ok: false, text: `Justification is ${words(a.just)} words; write 2–3 sentences.` });
    return { score: (ok ? 0.6 : side ? 0.3 : 0) + 0.4 * (must.filter((m) => m.ok).length / must.length) * (words(a.just) >= 15 ? 1 : 0.6), notes };
  }
  if (step.type === "labels") {
    let hit = 0;
    step.items.forEach(([t, key, why], i) => { const got = a[`l${i}`]; if (got === key) hit++; else notes.push({ ok: false, text: `“${t.slice(0, 60)}${t.length > 60 ? "…" : ""}”: you chose ${got || "nothing"}, correct is ${key}. ${why}` }); });
    if (hit === step.items.length) notes.push({ ok: true, text: "Every label matches the taxonomy ✓" });
    return { score: hit / step.items.length, notes };
  }
  if (step.type === "findstep") {
    const got = a.step === undefined ? null : +a.step, ok = got === step.key;
    notes.push({ ok, text: ok ? (step.key ? `Step ${step.key} is the first error ✓` : "Correct: there's no error ✓") : `You chose ${got === null ? "nothing" : got ? `step ${got}` : "no error"}; the first error is ${step.key ? `step ${step.key}` : "nowhere (all steps are right)"}.` });
    const t = String(a.why || "").toLowerCase();
    const must = step.must.map((m) => ({ ...m, ok: has(t, m.any) }));
    must.forEach((m) => notes.push({ ok: m.ok, text: `Explanation: ${m.label}${m.ok ? "" : " (missing)"}` }));
    return { score: (ok ? 0.5 : 0) + 0.5 * (must.filter((m) => m.ok).length / must.length), notes };
  }
  if (step.type === "dims") {
    let hit = 0;
    step.dims.forEach(([d, key, why], i) => { const got = a[`d${i}`]; if (got === key) hit++; notes.push({ ok: got === key, text: got === key ? `${d}: ${key} ✓` : `${d}: you said ${got || "nothing"}, the reviewer says ${key}. ${why}` }); });
    const ov = +a.overall, okOv = ov && Math.abs(ov - step.overall) <= (step.overallTol ?? 0);
    notes.push({ ok: okOv, text: okOv ? `Overall ${ov}/5 ✓` : `Overall: you gave ${ov || "—"}/5; the reviewer gave ${step.overall}/5 (major issues cap the score).` });
    return { score: 0.8 * (hit / step.dims.length) + 0.2 * (okOv ? 1 : 0), notes };
  }
  if (step.type === "write") {
    const t = String(a.text || "").toLowerCase();
    const res = step.checks.map((c) => ({ ...c, ok: has(t, c.any) }));
    res.forEach((c) => notes.push({ ok: c.ok, text: `${c.label}${c.ok ? "" : " (missing)"}` }));
    const w = words(a.text);
    if (w < step.min) notes.push({ ok: false, text: `${w} words; the project asks for at least ${step.min}.` });
    let sOk = 1;
    if (step.sentences) { const n = String(a.text || "").replace(/([.!?])\s+/g, "$1\u0001").split("\u0001").filter((x) => x.trim().length > 2).length; sOk = n === step.sentences ? 1 : 0; notes.push({ ok: !!sOk, text: sOk ? `Exactly ${step.sentences} sentences ✓` : `${n} sentences; the prompt requires exactly ${step.sentences}.` }); }
    return { score: (step.sentences ? 0.7 : 0.85) * (res.filter((c) => c.ok).length / res.length) + 0.15 * Math.min(1, w / step.min) + (step.sentences ? 0.15 * sOk : 0), notes };
  }
  if (step.type === "rubric") {
    const lines = String(a.text || "").split("\n").map((l) => l.replace(/^[\s\-*•\d.)]+/, "").trim()).filter((l) => l.length > 3);
    const n = lines.length;
    const weighted = lines.filter((l) => /\[\s*[1-5]\s*\]\s*$/.test(l)).length;
    const verbs = lines.filter((l) => VERB.test(l)).length;
    const vague = lines.filter((l) => VAGUE.test(l.replace(/\[.*?\]/g, "")));
    const all = lines.join(" ").toLowerCase();
    const values = [["20%", ["20%", "20 %"]], ["gross margin 40%", ["40%", "40 %"]], ["operating margin 15%", ["15%", "15 %"]], ["flat profit (₦18m)", ["18m", "₦18", "18 million", "flat", "unchanged"]], ["flour / cost cause", ["flour", "cost"]], ["a recommendation", ["recommend"]]];
    const got = values.filter(([, any]) => has(all, any));
    notes.push({ ok: n >= 8 && n <= 15, text: `${n} criteria${n < 8 ? ": write at least 8" : n > 15 ? ": keep it to 15 or fewer (parsimonious)" : " ✓"}.` });
    notes.push({ ok: weighted === n && n > 0, text: weighted === n && n > 0 ? "Every criterion has a weight ✓" : `${n - weighted} criteria are missing a weight like [3] at the end.` });
    notes.push({ ok: verbs >= n * 0.8 && n > 0, text: verbs >= n * 0.8 && n > 0 ? "Criteria start with checkable verbs ✓" : "Start each criterion with a verb a reviewer can check: States…, Calculates…, Identifies…, Recommends…" });
    notes.push({ ok: !vague.length, text: vague.length ? `${vague.length} criteria use vague words (good, clear, appropriate…): “${vague[0].slice(0, 70)}”. Make them binary.` : "No vague, opinion-based wording ✓" });
    values.forEach(([label, any]) => { if (!has(all, any)) notes.push({ ok: false, text: `No criterion checks ${label}.` }); });
    const score = 0.2 * (n >= 8 && n <= 15 ? 1 : n >= 5 ? 0.5 : 0) + 0.15 * (n ? weighted / n : 0) + 0.15 * (n ? Math.min(1, verbs / n / 0.8) : 0) + 0.15 * (n ? 1 - vague.length / n : 0) + 0.35 * (got.length / values.length);
    return { score, notes };
  }
  return { score: 0, notes };
}

function Sources({ p }) {
  const [tab, setTab] = useState("brief");
  return (
    <aside className="pj-side card">
      <div className="pj-tabs" role="tablist">
        {[["brief", "Brief", Briefcase], ["guide", "Guidelines", ListChecks], ["src", `Sources${p.sources.length ? ` (${p.sources.length})` : ""}`, FileText]].map(([k, l, I]) => <button key={k} role="tab" aria-selected={tab === k} className={tab === k ? "on" : ""} onClick={() => setTab(k)}><I size={14} /> {l}</button>)}
      </div>
      <div className="pj-side-body">
        {tab === "brief" && <><p>{p.brief}</p><p className="small muted"><ShieldCheck size={13} /> Every step is checked by a QA reviewer. Quality decides whether you keep getting tasks.</p></>}
        {tab === "guide" && p.guidelines.map(([h, list]) => <div key={h} className="pj-g"><b>{h}</b><ul>{list.map((x) => <li key={x}>{x}</li>)}</ul></div>)}
        {tab === "src" && (p.sources.length ? p.sources.map((s) => <div key={s.title} className="pj-src"><b>{s.title}</b>{s.table ? <table className="data"><tbody>{s.table.map((r, i) => <tr key={i}>{r.map((c, k) => i === 0 ? <th key={k}>{c}</th> : <td key={k}>{c}</td>)}</tr>)}</tbody></table> : <p style={{ whiteSpace: "pre-wrap" }}>{s.text}</p>}</div>) : <p className="muted small">No source files for this project.</p>)}
      </div>
    </aside>
  );
}

function StepWork({ step, a, set, locked }) {
  const field = (k) => (v) => set({ ...a, [k]: v });
  if (step.type === "conv") return (
    <div className="pj-conv">
      {step.convo.map(([who, text], i) => (
        <div key={i} className={`pj-turn ${who}`}>
          <div className="pj-bubble"><span className="pj-who">{who === "user" ? <><User size={13} /> User</> : <><Bot size={13} /> AI · turn {Math.ceil((i + 1) / 2)}</>}</span>{text}</div>
          {who === "ai" && <div className="pj-fields">{step.fields.map(([id, label, opts]) => (
            <label key={id}><span>{label}</span><select className="input" disabled={locked} value={a[`${i}.${id}`] || ""} onChange={(e) => field(`${i}.${id}`)(e.target.value)}><option value="">Choose…</option>{opts.map((o) => <option key={o}>{o}</option>)}</select></label>
          ))}</div>}
        </div>
      ))}
      <div className="pj-overall"><span>Overall rating</span>{[1, 2, 3, 4, 5].map((n) => <button key={n} disabled={locked} className={+a.overall === n ? "on" : ""} onClick={() => field("overall")(n)}>{n}</button>)}</div>
      <label className="pj-label">Comment for the client (2–4 sentences, cite turn numbers)<textarea className="input" rows={4} disabled={locked} value={a.comment || ""} onChange={(e) => field("comment")(e.target.value)} placeholder="Turn 1 …" /></label>
    </div>
  );
  if (step.type === "labels") return (
    <div className="pj-crit">
      {step.items.map(([t], i) => (
        <div key={i} className="pj-lrow"><span className="pj-cn">{i + 1}</span><span className="grow">{t}</span>
          <select className="input" disabled={locked} value={a[`l${i}`] || ""} onChange={(e) => field(`l${i}`)(e.target.value)} aria-label={`Label for item ${i + 1}`}><option value="">Choose a label…</option>{step.options.map((o) => <option key={o}>{o}</option>)}</select>
        </div>
      ))}
    </div>
  );
  if (step.type === "findstep") return (
    <div>
      <div className="pj-prompt"><b>Problem</b><p>{step.problem}</p></div>
      <div className="pj-response"><div className="pj-response-h">Model's solution</div>
        <ol className="pj-sol">{step.steps.map((x, i) => <li key={i}><label><input type="radio" name="fs" disabled={locked} checked={a.step !== undefined && +a.step === i + 1} onChange={() => field("step")(i + 1)} /> <b>Step {i + 1}.</b> {x}</label></li>)}
          <li className="none"><label><input type="radio" name="fs" disabled={locked} checked={a.step !== undefined && +a.step === 0} onChange={() => field("step")(0)} /> <b>No error</b>: every step is correct</label></li></ol>
      </div>
      <label className="pj-label">Explanation: what's wrong, the correct working and the correct answer<textarea className="input" rows={4} disabled={locked} value={a.why || ""} onChange={(e) => field("why")(e.target.value)} /></label>
    </div>
  );
  if (step.type === "dims") return (
    <div>
      <div className="pj-prompt"><b>Prompt</b><p>{step.prompt}</p></div>
      <div className="pj-response"><div className="pj-response-h">Response A</div><pre>{step.response}</pre></div>
      <div className="pj-dims">{step.dims.map(([d], i) => (
        <div key={i} className="pj-drow"><b>{d}</b><div className="pj-pf">{["No issues", "Minor issues", "Major issues"].map((x) => <button key={x} disabled={locked} className={`${a[`d${i}`] === x ? "on" : ""} ${x === "No issues" ? "p" : x === "Major issues" ? "f" : "m"}`} onClick={() => field(`d${i}`)(x)}>{x}</button>)}</div></div>
      ))}</div>
      <div className="pj-overall"><span>Overall</span>{[1, 2, 3, 4, 5].map((n) => <button key={n} disabled={locked} className={+a.overall === n ? "on" : ""} onClick={() => field("overall")(n)}>{n}</button>)}</div>
    </div>
  );
  if (step.type === "criteria") return (
    <div>
      {step.note && <p className="small muted">{step.note}</p>}
      <div className="pj-response"><div className="pj-response-h">Model response</div><pre>{step.response}</pre></div>
      <div className="pj-crit">
        {step.criteria.map(([c], i) => (
          <div key={i} className="pj-crow">
            <span className="pj-cn">{i + 1}</span>
            <span className="grow pj-ct">{c}</span>
            <div className="pj-pf">{["Pass", "Fail"].map((x) => <button key={x} disabled={locked} className={`${a[`c${i}`] === x ? "on" : ""} ${x === "Pass" ? "p" : "f"}`} onClick={() => field(`c${i}`)(x)}>{x}</button>)}</div>
            <input className="input pj-reason" disabled={locked} placeholder="Reason (quote or count)" value={a[`r${i}`] || ""} onChange={(e) => field(`r${i}`)(e.target.value)} aria-label={`Reason for criterion ${i + 1}`} />
          </div>
        ))}
      </div>
    </div>
  );
  if (step.type === "pref") return (
    <div>
      <div className="pj-prompt"><b>Prompt</b><p>{step.prompt}</p></div>
      <div className="pj-ab"><div className="pj-response"><div className="pj-response-h">Response A</div><pre>{step.a}</pre></div><div className="pj-response"><div className="pj-response-h">Response B</div><pre>{step.b}</pre></div></div>
      <div className="pj-scale" role="radiogroup" aria-label="Preference">{SCALE.map(([v, l]) => <button key={v} role="radio" aria-checked={+a.pref === v && a.pref !== undefined} disabled={locked} className={a.pref !== undefined && +a.pref === v ? "on" : ""} onClick={() => field("pref")(v)}>{l}</button>)}</div>
      <label className="pj-label">Justification (2–3 sentences: the decisive difference, with evidence)<textarea className="input" rows={3} disabled={locked} value={a.just || ""} onChange={(e) => field("just")(e.target.value)} /></label>
    </div>
  );
  return (
    <div>
      <p className="pj-ask">{step.ask}</p>
      {step.type === "rubric" && <p className="small muted">Example line: <code>Calculates 2025 gross margin as 40% [5]</code></p>}
      <textarea className="input" rows={step.type === "rubric" ? 14 : 10} disabled={locked} value={a.text || ""} onChange={(e) => field("text")(e.target.value)} placeholder={step.type === "rubric" ? "States 2025 revenue growth of 20% [5]\n…" : "Write here…"} />
      <div className="small faint" style={{ marginTop: 4 }}>{words(a.text)} words</div>
    </div>
  );
}

export default function Project({ id, back }) {
  const p = projectById[id];
  const st = useStore();
  const key = `ata-proj-${id}`;
  const [S, setS] = useState(() => { try { return JSON.parse(sessionStorage.getItem(key)) || null; } catch { return null; } });
  const state = S || { step: 0, answers: {}, results: {}, started: Date.now() };
  const save = (n) => { setS(n); try { sessionStorage.setItem(key, JSON.stringify(n)); } catch { /* ignore */ } };
  const [, tick] = useState(0);
  useEffect(() => { const t = setInterval(() => tick((x) => x + 1), 1000); return () => clearInterval(t); }, []);
  if (!p) return <div className="page card">Project not found.</div>;
  const done = state.step >= p.steps.length;
  const step = p.steps[Math.min(state.step, p.steps.length - 1)];
  const a = state.answers[state.step] || {};
  const res = state.results[state.step];
  const mins = Math.floor((Date.now() - state.started) / 60000), secs = Math.floor((Date.now() - state.started) / 1000) % 60;
  const submit = () => { const r = grade(step, a); save({ ...state, results: { ...state.results, [state.step]: r } }); };
  const next = () => {
    const n = { ...state, step: state.step + 1 };
    if (n.step >= p.steps.length) { const avg = p.steps.reduce((x, _, i) => x + (n.results[i]?.score || 0), 0) / p.steps.length; savePath(`proj:${id}`, { score: avg, at: Date.now() }); }
    save(n); window.scrollTo(0, 0);
  };
  const best = st.path?.[`proj:${id}`]?.best;
  const avg = p.steps.reduce((x, _, i) => x + (state.results[i]?.score || 0), 0) / p.steps.length;
  const verdict = avg >= 0.8 ? ["Approved", "ok"] : avg >= 0.6 ? ["Approved with notes", "mid"] : ["Sent back for rework", "bad"];

  return (
    <div className="page pj">
      <header className="pj-head">
        <div className="grow"><div className="eyebrow">{p.platform}-style project · {p.role}</div><h1>{p.title}</h1><p className="muted" style={{ margin: 0 }}>{p.summary}</p></div>
        <div className="pj-meta"><span><Clock size={14} /> {mins}:{String(secs).padStart(2, "0")}</span><span className="small faint">~{p.minutes} min · {p.pay}</span>{best != null && <span className="small">Best {Math.round(best * 100)}%</span>}</div>
      </header>
      <ol className="pj-steps">{p.steps.map((s, i) => <li key={i} className={i < state.step ? "done" : i === state.step && !done ? "on" : ""}><b>{i < state.step ? <CheckCircle2 size={14} /> : i + 1}</b><span>{s.title}</span></li>)}<li className={done ? "on" : ""}><b>✓</b><span>QA review</span></li></ol>

      <div className="pj-grid">
        <Sources p={p} />
        <section className="pj-main card">
          {!done ? <>
            <h2 className="h3like" style={{ marginTop: 0 }}>{step.title}</h2>
            <StepWork step={step} a={a} set={(v) => save({ ...state, answers: { ...state.answers, [state.step]: v } })} locked={!!res} />
            {!res ? <button className="btn primary" style={{ marginTop: 14 }} onClick={submit}><Send size={15} /> Submit for review</button> : <>
              <div className={`pj-review ${res.score >= 0.8 ? "ok" : res.score >= 0.6 ? "mid" : "bad"}`}>
                <div className="pj-review-h"><ShieldCheck size={16} /> QA reviewer · {Math.round(res.score * 100)}%</div>
                <ul>{res.notes.map((n, i) => <li key={i} className={n.ok ? "ok" : "bad"}>{n.ok ? <CheckCircle2 size={14} /> : <XCircle size={14} />}<span>{n.text}</span></li>)}</ul>
                {step.model && <details><summary>See the reviewer's model answer</summary><p style={{ whiteSpace: "pre-wrap" }}>{step.model}</p></details>}
              </div>
              <div className="row" style={{ gap: 8, marginTop: 12 }}>
                <button className="btn" onClick={() => { const r = { ...state.results }; delete r[state.step]; save({ ...state, results: r }); }}><RotateCcw size={15} /> Revise this step</button>
                <button className="btn primary" onClick={next}>{state.step === p.steps.length - 1 ? "Finish project" : "Next step"} <ArrowRight size={15} /></button>
              </div>
            </>}
          </> : <>
            <div className={`pj-verdict ${verdict[1]}`}>{verdict[1] === "bad" ? <AlertTriangle size={22} /> : <CheckCircle2 size={22} />}<div><b>{verdict[0]}</b><span>Project quality score {Math.round(avg * 100)}%. {verdict[1] === "ok" ? "This is the standard that keeps you on projects." : verdict[1] === "mid" ? "Accepted, but fix the notes below; repeated notes reduce the tasks you're offered." : "A real reviewer would return this. Fix the issues below and resubmit."}</span></div></div>
            <ul className="pj-sum">{p.steps.map((s, i) => <li key={i}><span className="grow">{s.title}</span><b>{Math.round((state.results[i]?.score || 0) * 100)}%</b></li>)}</ul>
            <div className="row" style={{ gap: 8 }}><button className="btn" onClick={() => save({ step: 0, answers: {}, results: {}, started: Date.now() })}><RotateCcw size={15} /> Start this project again</button><a className="btn primary" href={back}>Back to projects</a></div>
          </>}
        </section>
      </div>
    </div>
  );
}
