// "Scan & optimise": a live, strict scan of the CV (100 points, ready at 90+), line-by-line issues,
// guided additions for facts only the learner knows, one-click fixes, an instruction box (AI when on),
// and Word / PDF downloads. Nothing leaves the device unless the AI is used.
import { useDeferredValue, useEffect, useMemo, useState } from "react";
import { Wand2, Undo2, RotateCcw, Download, FileText, FileType2, Save, Eye, Pencil, Sparkles, Check, Loader2, Send, Lightbulb, ShieldCheck, HelpCircle, Rocket, CheckCircle2, XCircle, ChevronDown, Plus, ScanLine, AlertTriangle, Target } from "lucide-react";
import { FIXES, runFixes, interpret, addInfo, fillPlaceholder } from "../../cvlab/fix.js";
import { scanCv, READY, keywordsFor } from "../../cvlab/scan.js";
import { optimise, autoAction, appendToBullet, roleFor } from "../../cvlab/optimise.js";
import { toBlocks, toDocx, toPdf, saveBlob } from "../../cvlab/export.js";
import { analyseStrict } from "../../cvlab/scan.js";
import { updateVersion, addVersion } from "../../cvlab/storage.js";
import { aiStatus, cvFixWithAi } from "../../ai/client.js";
import { useAuth } from "../../lib/auth.js";
import { useStore } from "../../lib/store.js";
import { certificateList } from "../../lib/certs.js";
import { ROLE_KEYWORDS } from "../../cvlab/scan.js";

const EXAMPLES = ["Fix everything you recommend", "Tailor my CV for an AI Response Evaluator role", "Make it shorter and more concise", "Separate my core skills from my tools", "Remove personal details like date of birth"];
const COMMON_TOOLS = ["Microsoft Excel", "Google Sheets", "SQL", "Python", "Label Studio", "CVAT", "Labelbox", "Looker Studio", "Power BI", "Jira", "Git/GitHub", "Microsoft Word"];

function Preview({ text, lines }) {
  const flagged = new Set(lines.filter((l) => !l.ok).map((l) => l.text.slice(0, 60)));
  return (
    <div className="cv-doc">
      {toBlocks(text).map((b, k) => {
        if (b.t === "gap") return null;
        if (b.t === "name") return <div key={k} className="cv-doc-name">{b.text}</div>;
        if (b.t === "contact") return <div key={k} className="cv-doc-contact">{b.text}</div>;
        if (b.t === "h") return <div key={k} className="cv-doc-h">{b.text}</div>;
        if (b.t === "li") return <div key={k} className={`cv-doc-li${flagged.has(b.text.slice(0, 60)) ? " flag" : ""}`}>{b.text}</div>;
        const m = !b.role && b.text.match(/^([A-Z][^:]{1,30}):\s(.+)$/);
        return <p key={k} className={b.role ? "cv-doc-role" : "cv-doc-p"}>{m ? <><b>{m[1]}:</b> {m[2]}</> : b.text}</p>;
      })}
    </div>
  );
}

function Gauge({ score }) {
  const col = score >= READY ? "var(--ok)" : score >= 75 ? "var(--c-amber, #D97706)" : "var(--coral)";
  return (
    <div className="cv-gauge">
      <div className="cv-gauge-num" style={{ color: col }}>{score}<span>/100</span></div>
      <div className="cv-gauge-bar"><i style={{ width: `${score}%`, background: col }} /><b style={{ left: `${READY}%` }} title={`Ready at ${READY}`} /></div>
      <div className="cv-gauge-scale"><span>0</span><span style={{ left: `${READY}%` }}>{READY} ready</span><span>100</span></div>
    </div>
  );
}

// Inline form for one kind of missing fact.
function AddForm({ kind, scan, onAdd }) {
  const st = useStore();
  const [v, setV] = useState("");
  const [pick, setPick] = useState([]);
  const toggle = (x) => setPick((p) => (p.includes(x) ? p.filter((y) => y !== x) : [...p, x]));
  const single = { email: ["Professional email", "firstname.lastname@email.com"], phone: ["Phone with country code", "+234 800 000 0000"], location: ["City, Country", "Lagos, Nigeria"], link: ["LinkedIn or portfolio link", "linkedin.com/in/your-name"], education: ["Degree, institution, year", "BSc Statistics, University of Jos, 2018"], languages: ["Languages with levels", "English (fluent), Hausa (native)"], availability: ["Availability (one line)", "Remote · 30 hours/week · GMT+1"] }[kind];
  if (single) return (
    <div className="cv-addform"><label className="small faint">{single[0]}</label>
      <div className="row" style={{ gap: 8 }}><input className="input" value={v} onChange={(e) => setV(e.target.value)} placeholder={single[1]} /><button className="btn primary sm" disabled={!v.trim()} onClick={() => { onAdd(kind, v); setV(""); }}><Plus size={14} /> Add</button></div>
    </div>
  );
  if (kind === "keywords") return (
    <div className="cv-addform"><label className="small faint">Tap the terms that are TRUE for you (only those), then add them to your skills. Better still: mention them in a bullet with evidence.</label>
      <div className="cv-examples">{scan.keywords.miss.map((k) => <button key={k} className={`chip-btn${pick.includes(k) ? " on" : ""}`} onClick={() => toggle(k)}>{pick.includes(k) && <Check size={12} />} {k}</button>)}</div>
      <button className="btn primary sm" disabled={!pick.length} onClick={() => { onAdd("keywords", pick); setPick([]); }}><Plus size={14} /> Add {pick.length || ""} to skills</button>
    </div>
  );
  if (kind === "tools") {
    const missing = COMMON_TOOLS.filter((t) => !scan.report.technical.some((x) => x.name === t));
    return (
      <div className="cv-addform"><label className="small faint">Tools you have really used:</label>
        <div className="cv-examples">{missing.map((k) => <button key={k} className={`chip-btn${pick.includes(k) ? " on" : ""}`} onClick={() => toggle(k)}>{pick.includes(k) && <Check size={12} />} {k}</button>)}</div>
        <button className="btn primary sm" disabled={!pick.length} onClick={() => { onAdd("tools", pick); setPick([]); }}><Plus size={14} /> Add {pick.length || ""} tools</button>
      </div>
    );
  }
  if (kind === "certs") {
    const earned = certificateList(st, "").filter((c) => c.unlocked).map((c) => `${c.title}, AI Talent Academy${c.date ? `, ${new Date(c.date).getFullYear()}` : ""}`);
    return (
      <div className="cv-addform">
        {earned.length > 0 && <><label className="small faint">Certificates you earned here:</label><div className="cv-examples">{earned.map((k) => <button key={k} className={`chip-btn${pick.includes(k) ? " on" : ""}`} onClick={() => toggle(k)}>{pick.includes(k) && <Check size={12} />} {k}</button>)}</div></>}
        <label className="small faint">Or type a certificate, course or project (name, issuer, year):</label>
        <div className="row" style={{ gap: 8 }}><input className="input" value={v} onChange={(e) => setV(e.target.value)} placeholder="Google Data Analytics Certificate, Coursera, 2024" />
          <button className="btn primary sm" disabled={!v.trim() && !pick.length} onClick={() => { onAdd("certs", [...pick, v.trim()].filter(Boolean)); setV(""); setPick([]); }}><Plus size={14} /> Add</button></div>
        {!earned.length && <a className="small" href="#/certificates">Earn free certificates in the academy →</a>}
      </div>
    );
  }
  if (kind === "practice") return <div className="cv-addform small">Your CV needs more evidence of AI-training work (evaluation, ranking, rubrics, annotation, QA). Build it honestly: <a href="#/practice">do practice tasks</a> and <a href="#/program">finish your path</a>, then describe what you did with numbers, e.g. “Completed 120 preference-rating practice tasks at 85% accuracy”.</div>;
  return null;
}

function LineScan({ lines, onFill, onAppend, onFix }) {
  const bad = lines.filter((l) => !l.ok);
  const [vals, setVals] = useState({});
  if (!lines.length) return <p className="muted small">No bullet points found yet. Experience and achievements should be written as bullets.</p>;
  return (
    <div className="stack">
      <div className="small muted"><b style={{ color: "var(--ok)" }}>{lines.length - bad.length}</b> of {lines.length} bullets pass every check.</div>
      {bad.map((l) => {
        const holders = l.text.match(/\[[^\]]{2,80}\]/g) || [];
        const key = l.text.slice(0, 60);
        return (
          <div key={key} className="cv-line">
            <div className="cv-line-text">{l.text}</div>
            <div className="cv-examples">{l.issues.map((i) => <span key={i.id} className="cv-issue" title={i.tip}><AlertTriangle size={12} /> {i.label}</span>)}</div>
            <div className="small muted">{l.issues[0].tip}</div>
            {holders.map((h) => (
              <div key={h} className="row" style={{ gap: 8 }}>
                <input className="input" placeholder={h.slice(1, -1)} value={vals[key + h] || ""} onChange={(e) => setVals({ ...vals, [key + h]: e.target.value })} />
                <button className="btn primary sm" onClick={() => onFill(l.text, h, vals[key + h] || "")}>{vals[key + h] ? "Fill" : "Remove"}</button>
              </div>
            ))}
            {!holders.length && l.issues.some((i) => i.id === "number") && (
              <div className="row" style={{ gap: 8 }}>
                <input className="input" placeholder="Add the real scale or result, e.g. across 1,200 tasks at 97% accuracy" value={vals[key] || ""} onChange={(e) => setVals({ ...vals, [key]: e.target.value })} />
                <button className="btn primary sm" disabled={!(vals[key] || "").trim()} onClick={() => onAppend(l.text, vals[key])}>Add</button>
              </div>
            )}
            {l.issues.some((i) => i.fix) && <button className="btn sm" style={{ width: "fit-content" }} onClick={() => onFix("verbs")}><Wand2 size={14} /> Fix the wording</button>}
          </div>
        );
      })}
    </div>
  );
}

export default function CvEditor({ version }) {
  const original = version.text || "";
  const [text, setText] = useState(version.draft?.text || original);
  const [hist, setHist] = useState([]);
  const [log, setLog] = useState(version.draft?.log || []);
  const [view, setView] = useState("preview");
  const [prompt, setPrompt] = useState("");
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState(null);
  const [questions, setQuestions] = useState([]);
  const [target, setTarget] = useState(version.target || version.report.target || version.report.alignment?.[0]?.name || "AI Response Evaluator (LLM Rater)");
  const [openAdd, setOpenAdd] = useState(null);
  const [openCat, setOpenCat] = useState(null);
  const [ai, setAi] = useState(false);
  const auth = useAuth();
  useEffect(() => { aiStatus().then((s) => setAi(!!s.enabled && (!s.signin || !!auth.session))); }, [auth.session]);

  const deferred = useDeferredValue(text);
  const scan = useMemo(() => { try { return scanCv(deferred, target); } catch { return null; } }, [deferred, target]);
  const start = useMemo(() => { try { return scanCv(original, target).score; } catch { return 0; } }, [original, target]);

  useEffect(() => {
    const t = setTimeout(() => updateVersion(version.id, { target, draft: text === original && !log.length ? null : { text, log: log.slice(0, 40) } }), 500);
    return () => clearTimeout(t);
  }, [text, log, target]); // eslint-disable-line react-hooks/exhaustive-deps

  const roleOptions = [...new Set([...(version.report.alignment || []).map((a) => a.name), ...Object.keys(ROLE_KEYWORDS)])];

  const apply = (next, changes, label, quiet) => {
    if (!changes.length || next.trim() === text.trim()) { if (!quiet) setMsg({ tone: "mid", text: "Nothing needed changing for that." }); return false; }
    setHist((h) => [...h, text]); setText(next);
    setLog((l) => [{ at: Date.now() + Math.random(), label, changes }, ...l]);
    setMsg(null);
    return true;
  };
  const doAuto = (id, label) => { const res = autoAction(text, id, target); apply(res.text, res.changes, label); };
  const doOptimise = () => {
    setBusy(true);
    setTimeout(() => {
      const res = optimise(text, target);
      const ok = apply(res.text, res.changes, `Optimise for ${target.replace(/ \(.*\)$/, "")}`, true);
      const s = res.scan;
      setMsg(s.ready ? { tone: "ok", text: `Optimised: ${s.score}/100. Your CV is ready to send.` }
        : { tone: "mid", text: `${ok ? `Optimised to ${s.score}/100. ` : ""}The last ${s.toReady} point${s.toReady > 1 ? "s" : ""} to ${READY} need facts only you know: see “To reach ${READY}” below. Nothing is invented for you.` });
      setBusy(false);
    }, 450);
  };
  const onAdd = (kind, value) => { const res = addInfo(text, kind, value); if (apply(res.text, res.changes, "Added from you")) setOpenAdd(null); };

  const ask = async () => {
    const q = prompt.trim(); if (!q) return;
    setBusy(true); setMsg(null); setQuestions([]);
    if (ai) {
      try {
        const res = await cvFixWithAi({ cv: text, instruction: `${q}\n(Target role: ${target}.)` });
        apply(res.cv.trim() + "\n", res.changes || [], q);
        setQuestions(res.questions || []); setPrompt(""); setBusy(false); return;
      } catch (e) { setMsg({ tone: "mid", text: `${e.message} Using the built-in fixer instead.` }); }
    }
    const { ids, role } = interpret(q, (version.report.alignment || []));
    if (!ids.length) setMsg({ tone: "mid", text: "The built-in fixer couldn't match that. Try: format, verbs, tools, availability, repetition, shorter, numbers, personal details, “tailor for <role>” or “optimise”. Or edit the text yourself." });
    else if (/optimi[sz]e|90|best|perfect|maximum|highest/.test(q.toLowerCase())) doOptimise();
    else { const res = runFixes(text, ids, { report: scan?.report || version.report, role: role || roleFor(scan?.report || version.report, target) }); apply(res.text, res.changes, q); setPrompt(""); }
    setBusy(false);
  };

  const undo = () => { if (!hist.length) return; setText(hist[hist.length - 1]); setHist(hist.slice(0, -1)); setLog((l) => l.slice(1)); };
  const reset = () => { if (!confirm("Go back to your original CV? Your changes here will be cleared.")) return; setHist([]); setText(original); setLog([]); setMsg(null); };
  const base = (version.name || "cv").replace(/\.[a-z]+$/i, "").replace(/_improved$/, "").replace(/[^\w-]+/g, "_");
  const dl = async (kind) => {
    if (scan && !scan.ready && !confirm(`This CV scores ${scan.score}/100 (ready at ${READY}). Download anyway?`)) return;
    if ((text.match(/\[[^\]]+\]/g) || []).length && !confirm("Your CV still has [brackets] to fill in. Download anyway?")) return;
    if (kind === "docx") saveBlob(toDocx(text), `${base}_improved.docx`);
    if (kind === "pdf") saveBlob(await toPdf(text), `${base}_improved.pdf`);
    if (kind === "txt") saveBlob(new Blob([text], { type: "text/plain" }), `${base}_improved.txt`);
  };
  const saveVersion = () => {
    try { addVersion({ id: String(Date.now()), name: `${base}_improved`, size: text.length, at: Date.now(), report: analyseStrict(text, target), text, target, decided: {}, from: version.id }); window.scrollTo({ top: 0, behavior: "smooth" }); }
    catch (e) { setMsg({ tone: "bad", text: e.message }); }
  };

  if (!original) return <div className="notice">Upload your CV again to use the scanner (this older version doesn't have the CV text saved).</div>;
  if (!scan) return <div className="notice">The CV text is too short to scan.</div>;
  const kwAll = keywordsFor(scan.role);

  return (
    <div className="stack" style={{ marginTop: 16 }}>
      <section className="card stack cv-scan-head">
        <div className="row wrap" style={{ gap: 10 }}>
          <span className="cv-live"><i /> Live scan</span>
          <span className="small faint grow">Updates as you edit. Started at {start}/100.</span>
          <button className="btn sm" onClick={undo} disabled={!hist.length}><Undo2 size={14} /> Undo</button>
          <button className="btn sm ghost" onClick={reset} disabled={text === original}><RotateCcw size={14} /> Start again</button>
        </div>
        <Gauge score={scan.score} />
        <div className={`cv-verdict ${scan.ready ? "ok" : "no"}`}>{scan.ready ? <CheckCircle2 size={18} /> : <Target size={18} />}
          <span>{scan.ready ? <><b>Ready to send.</b> It meets the {READY}+ standard for AI-training platforms.</> : <><b>Not ready yet: {scan.toReady} point{scan.toReady > 1 ? "s" : ""} to {READY}.</b> Optimise first, then add the facts listed below.</>}</span>
        </div>
        <div className="row wrap" style={{ gap: 8 }}>
          <label className="small faint" htmlFor="cv-target">Target role</label>
          <select id="cv-target" className="input cv-target" value={target} onChange={(e) => setTarget(e.target.value)}>{roleOptions.map((x) => <option key={x}>{x}</option>)}</select>
          <button className="btn primary" onClick={doOptimise} disabled={busy}>{busy ? <Loader2 size={16} className="spin" /> : <Rocket size={16} />} Optimise to {READY}+</button>
        </div>
        {msg && <div className={`fb-note ${msg.tone}`}><Lightbulb size={16} /><span>{msg.text}</span></div>}
      </section>

      {scan.failing.length > 0 && <section className="card stack">
        <div className="row"><Target size={20} color="var(--brand)" /><h2 className="grow" style={{ fontSize: "1.15rem" }}>{scan.ready ? "Polish further" : `To reach ${READY}`}</h2><span className="chip">{scan.failing.length} to fix</span></div>
        {scan.failing.slice(0, 10).map((f) => (
          <div key={f.id} className="cv-todo">
            <div className="row" style={{ gap: 10, alignItems: "flex-start" }}>
              <span className="cv-gain">+{f.gain}</span>
              <div className="grow"><b>{f.label}</b><div className="small muted">{f.why}</div></div>
              {f.auto && <button className="btn sm primary" onClick={() => doAuto(f.auto, f.label)}><Wand2 size={14} /> Fix</button>}
              {f.add && <button className="btn sm" onClick={() => setOpenAdd(openAdd === f.id ? null : f.id)}><Plus size={14} /> Add</button>}
              {f.lines && <button className="btn sm" onClick={() => document.getElementById("cv-lines")?.scrollIntoView({ behavior: "smooth" })}><ScanLine size={14} /> Lines</button>}
            </div>
            {openAdd === f.id && f.add && <AddForm kind={f.add} scan={scan} onAdd={onAdd} />}
          </div>
        ))}
      </section>}

      <section className="card stack">
        <h2 style={{ fontSize: "1.15rem" }}>Score breakdown</h2>
        {scan.categories.map((c) => (
          <div key={c.name} className="cv-cat">
            <button className="cv-cat-head" onClick={() => setOpenCat(openCat === c.name ? null : c.name)} aria-expanded={openCat === c.name}>
              <b className="grow">{c.name}</b><span className="small faint">{c.earned}/{c.pts}</span><ChevronDown size={16} className={openCat === c.name ? "rot" : ""} />
            </button>
            <div className="bar"><i style={{ width: `${c.score}%`, background: c.score >= 90 ? "var(--ok)" : c.score >= 70 ? "var(--brand)" : "var(--coral)" }} /></div>
            {openCat === c.name && <div className="stack" style={{ marginTop: 8 }}>
              {c.checks.map((x) => <div key={x.id} className={`cv-check-row ${x.ok ? "ok" : "bad"}`}>{x.ok ? <CheckCircle2 size={17} /> : <XCircle size={17} />}<div className="grow"><b>{x.label}</b> <span className="faint small">{x.earned}/{x.pts}</span><div className="small muted">{x.why}</div></div></div>)}
            </div>}
          </div>
        ))}
        <div className="small muted">Key terms for {scan.role.replace(/ \(.*\)$/, "")}: {kwAll.map((k) => <span key={k} className={`cv-kw ${scan.keywords.hit.includes(k) ? "hit" : ""}`}>{k}</span>)}</div>
      </section>

      <section className="card stack" id="cv-lines">
        <div className="row"><ScanLine size={20} color="var(--brand)" /><h2 className="grow" style={{ fontSize: "1.15rem" }}>Line-by-line scan</h2></div>
        <LineScan lines={scan.lines}
          onFill={(b, h, v) => { const r = fillPlaceholder(text, b, h, v); apply(r.text, r.changes, "Filled a detail"); }}
          onAppend={(b, v) => { const r = appendToBullet(text, b, v); apply(r.text, r.changes, "Added a result"); }}
          onFix={(id) => doAuto(id, "Fix wording")} />
      </section>

      <section className="card stack">
        <div className="row"><Wand2 size={20} color="var(--brand)" /><h2 className="grow" style={{ fontSize: "1.15rem" }}>Tell the AI what to change</h2>{ai ? <span className="chip brand-chip"><Sparkles size={12} /> AI on</span> : <span className="chip">Built-in fixer</span>}</div>
        <textarea className="input" rows={3} value={prompt} onChange={(e) => setPrompt(e.target.value)} placeholder="e.g. Tailor my CV for a Data Quality Analyst role and make my bullets stronger" onKeyDown={(e) => { if (e.key === "Enter" && (e.ctrlKey || e.metaKey)) ask(); }} aria-label="Instruction for fixing your CV" />
        <div className="cv-examples">{EXAMPLES.map((x) => <button key={x} className="chip-btn" onClick={() => setPrompt(x)}>{x}</button>)}</div>
        <div className="row wrap" style={{ gap: 8 }}>
          <button className="btn primary" onClick={ask} disabled={busy || !prompt.trim()}>{busy ? <Loader2 size={16} className="spin" /> : <Send size={16} />} Apply</button>
          <span className="small faint grow">Never invents jobs, dates or numbers.{ai ? "" : " When the site's AI is switched on, you can ask for anything."}</span>
        </div>
        {questions.length > 0 && <div className="fb-note mid"><HelpCircle size={16} /><span><b>To finish, add these yourself:</b> {questions.join(" · ")}</span></div>}
        <details className="cv-more"><summary>More one-tap fixes</summary>
          <div className="cv-fixes">{Object.entries(FIXES).map(([id, f]) => <button key={id} className="cv-fix" onClick={() => doAuto(id, f.label)}><b>{f.label}</b><span>{f.detail}</span></button>)}
            <button className="cv-fix" onClick={() => doAuto("summary", "Write summary")}><b>Rewrite my summary</b><span>2–3 sentences built only from facts in your CV.</span></button>
            <button className="cv-fix" onClick={() => doAuto("headline", "Headline")}><b>Headline for {target.replace(/ \(.*\)$/, "")}</b><span>Target role plus skills your CV proves.</span></button>
          </div>
        </details>
      </section>

      <section className="card stack">
        <div className="row wrap" style={{ gap: 8 }}>
          <h2 className="grow" style={{ fontSize: "1.15rem" }}>Your optimised CV</h2>
          <div className="seg"><button className={view === "preview" ? "on" : ""} onClick={() => setView("preview")}><Eye size={14} /> Preview</button><button className={view === "edit" ? "on" : ""} onClick={() => setView("edit")}><Pencil size={14} /> Edit text</button></div>
        </div>
        {view === "preview" ? <Preview text={text} lines={scan.lines} /> : <textarea className="input cv-edit" rows={24} value={text} onChange={(e) => setText(e.target.value)} aria-label="CV text" />}
        <div className="row wrap" style={{ gap: 8 }}>
          <button className="btn primary" onClick={() => dl("docx")}><FileText size={16} /> Download Word</button>
          <button className="btn" onClick={() => dl("pdf")}><FileType2 size={16} /> Download PDF</button>
          <button className="btn ghost" onClick={() => dl("txt")}><Download size={16} /> Text</button>
          <button className="btn" onClick={saveVersion} disabled={text === original}><Save size={16} /> Save as new CV version</button>
        </div>
        <div className="row small muted" style={{ alignItems: "flex-start" }}><ShieldCheck size={16} style={{ flex: "none", marginTop: 2 }} /> Check every line before you send it: you are responsible for your CV being true. Lines flagged in the preview still have issues.</div>
      </section>

      {log.length > 0 && <section className="card stack">
        <h2 style={{ fontSize: "1.15rem" }}>What changed</h2>
        {log.map((e) => <div key={e.at} className="cv-item"><b>{e.label}</b>{e.changes.map((c, k) => <div key={k} className="fb-note ok"><Check size={15} /><span>{c}</span></div>)}</div>)}
      </section>}
    </div>
  );
}
