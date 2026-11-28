// "Fix & download": improve the CV with one-tap fixes or a typed instruction, watch the score change,
// undo, save as a new version and download as Word, PDF or text. Nothing leaves the device unless the AI is used.
import { useDeferredValue, useEffect, useMemo, useState } from "react";
import { Wand2, Undo2, RotateCcw, Download, FileText, FileType2, Save, Eye, Pencil, Sparkles, Check, Loader2, Send, Lightbulb, ShieldCheck, ArrowRight, HelpCircle } from "lucide-react";
import { FIXES, RECOMMENDED, runFixes, interpret } from "../../cvlab/fix.js";
import { toBlocks, toDocx, toPdf, saveBlob } from "../../cvlab/export.js";
import { analyseCv } from "../../cvlab/analyse.js";
import { updateVersion, addVersion } from "../../cvlab/storage.js";
import { aiStatus, cvFixWithAi } from "../../ai/client.js";
import { useAuth } from "../../lib/auth.js";

const EXAMPLES = [
  "Fix everything you recommend",
  "Tailor my CV for an AI Response Evaluator role",
  "Make it shorter and more concise",
  "Remove repeated results and shorten my availability",
  "Separate my core skills from my tools",
  "Remove personal details like date of birth",
];

function Preview({ text }) {
  return (
    <div className="cv-doc">
      {toBlocks(text).map((b, k) => {
        if (b.t === "gap") return null;
        if (b.t === "name") return <div key={k} className="cv-doc-name">{b.text}</div>;
        if (b.t === "contact") return <div key={k} className="cv-doc-contact">{b.text}</div>;
        if (b.t === "h") return <div key={k} className="cv-doc-h">{b.text}</div>;
        if (b.t === "li") return <div key={k} className="cv-doc-li">{b.text}</div>;
        const m = !b.role && b.text.match(/^([A-Z][^:]{1,30}):\s(.+)$/);
        return <p key={k} className={b.role ? "cv-doc-role" : "cv-doc-p"}>{m ? <><b>{m[1]}:</b> {m[2]}</> : b.text}</p>;
      })}
    </div>
  );
}

export default function CvEditor({ version }) {
  const r = version.report;
  const original = version.text || "";
  const [text, setText] = useState(version.draft?.text || original);
  const [hist, setHist] = useState([]);
  const [log, setLog] = useState(version.draft?.log || []);
  const [view, setView] = useState("preview");
  const [prompt, setPrompt] = useState("");
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState(null);
  const [questions, setQuestions] = useState([]);
  const [roleName, setRoleName] = useState(r.alignment?.[0]?.name || "");
  const [ai, setAi] = useState(false);
  const auth = useAuth();
  useEffect(() => { aiStatus().then((s) => setAi(!!s.enabled && (!s.signin || !!auth.session))); }, [auth.session]);

  // live score of the draft
  const deferred = useDeferredValue(text);
  const now = useMemo(() => { try { return analyseCv(deferred); } catch { return null; } }, [deferred]);
  const before = r.quality.overall, after = now?.quality.overall ?? before;

  // keep the draft on this device
  useEffect(() => {
    const t = setTimeout(() => updateVersion(version.id, { draft: text === original && !log.length ? null : { text, log: log.slice(0, 30) } }), 500);
    return () => clearTimeout(t);
  }, [text, log]); // eslint-disable-line react-hooks/exhaustive-deps

  const roles = r.alignment || [];
  const role = roles.find((x) => x.name === roleName) || roles[0];

  const apply = (next, changes, label) => {
    if (!changes.length || next.trim() === text.trim()) { setMsg({ tone: "mid", text: "Nothing needed changing for that. Your CV already does it, or the CV doesn't contain that part." }); return; }
    setHist((h) => [...h, text]);
    setText(next);
    setLog((l) => [{ at: Date.now(), label, changes }, ...l]);
    setMsg({ tone: "ok", text: `Done: ${changes.length} change${changes.length > 1 ? "s" : ""}. Check the result below, then download or save it.` });
  };
  const quick = (ids, label) => { const res = runFixes(text, ids, { report: now || r, role }); apply(res.text, res.changes, label); };

  const ask = async () => {
    const q = prompt.trim(); if (!q) return;
    setBusy(true); setMsg(null); setQuestions([]);
    if (ai) {
      try {
        const res = await cvFixWithAi({ cv: text, instruction: q });
        apply(res.cv.trim() + "\n", res.changes || [], q);
        setQuestions(res.questions || []);
        setPrompt(""); setBusy(false); return;
      } catch (e) { setMsg({ tone: "mid", text: `${e.message} Using the built-in fixer instead.` }); }
    }
    const { ids, role: rl } = interpret(q, roles);
    if (!ids.length) {
      setMsg({ tone: "mid", text: "The built-in fixer couldn't match that instruction. Try one of the examples, or say what to change: format, verbs, tools, availability, repetition, shorter, numbers, personal details, or “tailor for <role>”. You can also edit the text yourself." });
    } else {
      const res = runFixes(text, ids, { report: now || r, role: rl || role });
      apply(res.text, res.changes, q);
      setPrompt("");
    }
    setBusy(false);
  };

  const undo = () => { if (!hist.length) return; setText(hist[hist.length - 1]); setHist(hist.slice(0, -1)); setLog((l) => l.slice(1)); setMsg({ tone: "ok", text: "Undone." }); };
  const reset = () => { if (!confirm("Go back to your original CV? Your changes here will be cleared.")) return; setHist([]); setText(original); setLog([]); setMsg(null); };
  const base = (version.name || "cv").replace(/\.[a-z]+$/i, "").replace(/[^\w-]+/g, "_");
  const dl = async (kind) => {
    if (kind === "docx") saveBlob(toDocx(text), `${base}_improved.docx`);
    if (kind === "pdf") saveBlob(await toPdf(text), `${base}_improved.pdf`);
    if (kind === "txt") saveBlob(new Blob([text], { type: "text/plain" }), `${base}_improved.txt`);
  };
  const saveVersion = () => {
    try {
      const report = analyseCv(text);
      addVersion({ id: String(Date.now()), name: `${base}_improved`, size: text.length, at: Date.now(), report, text, decided: {}, from: version.id });
      window.scrollTo({ top: 0, behavior: "smooth" });
    } catch (e) { setMsg({ tone: "bad", text: e.message }); }
  };

  if (!original) return <div className="notice">Upload your CV again to use the fixer (this older version doesn't have the CV text saved).</div>;

  return (
    <div className="stack" style={{ marginTop: 16 }}>
      <section className="card cv-fix-head">
        <div className="cv-fix-score">
          <div><span className="faint small">Original</span><b>{before}</b></div>
          <ArrowRight size={18} className="faint" />
          <div><span className="faint small">Now</span><b className={after > before ? "up" : after < before ? "down" : ""}>{after}</b></div>
          {after !== before && <span className={`chip ${after > before ? "ok-chip" : "coral"}`}>{after > before ? "+" : ""}{after - before}</span>}
        </div>
        <div className="row wrap" style={{ gap: 8 }}>
          <button className="btn sm" onClick={undo} disabled={!hist.length}><Undo2 size={14} /> Undo</button>
          <button className="btn sm ghost" onClick={reset} disabled={text === original}><RotateCcw size={14} /> Start again</button>
        </div>
      </section>

      <section className="card stack">
        <div className="row"><Wand2 size={20} color="var(--brand)" /><h2 className="grow" style={{ fontSize: "1.15rem" }}>Tell the AI what to change</h2>{ai ? <span className="chip brand-chip"><Sparkles size={12} /> AI on</span> : <span className="chip" title="The site's AI isn't switched on yet; a built-in fixer handles common instructions.">Built-in fixer</span>}</div>
        <textarea className="input" rows={3} value={prompt} onChange={(e) => setPrompt(e.target.value)} placeholder="e.g. Tailor my CV for a Data Quality Analyst role, keep it to one page and make my bullets stronger"
          onKeyDown={(e) => { if (e.key === "Enter" && (e.ctrlKey || e.metaKey)) ask(); }} aria-label="Instruction for fixing your CV" />
        <div className="cv-examples">{EXAMPLES.map((x) => <button key={x} className="chip-btn" onClick={() => setPrompt(x)}>{x}</button>)}</div>
        <div className="row wrap" style={{ gap: 8 }}>
          <button className="btn primary" onClick={ask} disabled={busy || !prompt.trim()}>{busy ? <Loader2 size={16} className="spin" /> : <Send size={16} />} Apply</button>
          <span className="small faint grow">{ai ? "The AI edits your CV but never invents jobs, dates or numbers." : "Never invents facts. When the site's AI is switched on, you can ask for anything."}</span>
        </div>
        {msg && <div className={`fb-note ${msg.tone}`}><Lightbulb size={16} /><span>{msg.text}</span></div>}
        {questions.length > 0 && <div className="fb-note mid"><HelpCircle size={16} /><span><b>To finish, add these yourself:</b> {questions.join(" · ")}</span></div>}
      </section>

      <section className="card stack">
        <h2 style={{ fontSize: "1.15rem" }}>One-tap fixes</h2>
        <button className="btn primary" style={{ width: "fit-content" }} onClick={() => quick(RECOMMENDED, "Apply all recommended fixes")}><Sparkles size={16} /> Apply all recommended fixes</button>
        <div className="cv-fixes">
          {Object.entries(FIXES).map(([id, f]) => (
            <button key={id} className="cv-fix" onClick={() => quick([id], f.label)}><b>{f.label}</b><span>{f.detail}</span></button>
          ))}
          {r.rewrites?.length > 0 && <button className="cv-fix" onClick={() => quick(["rewrites"], "Strengthen weak bullets")}><b>Strengthen weak bullets</b><span>{r.rewrites.length} bullet{r.rewrites.length > 1 ? "s" : ""} get a stronger version with [number] places for you to fill in.</span></button>}
        </div>
        {roles.length > 0 && <div className="cv-tailor">
          <b>Tailor for a role</b>
          <div className="row wrap" style={{ gap: 8 }}>
            <select className="input" value={roleName} onChange={(e) => setRoleName(e.target.value)} aria-label="Role to tailor for">{roles.map((x) => <option key={x.name} value={x.name}>{x.name} ({x.score}% match)</option>)}</select>
            <button className="btn" onClick={() => quick(["tailor"], `Tailor for ${roleName}`)}>Tailor</button>
          </div>
        </div>}
      </section>

      <section className="card stack">
        <div className="row wrap" style={{ gap: 8 }}>
          <h2 className="grow" style={{ fontSize: "1.15rem" }}>Your improved CV</h2>
          <div className="seg"><button className={view === "preview" ? "on" : ""} onClick={() => setView("preview")}><Eye size={14} /> Preview</button><button className={view === "edit" ? "on" : ""} onClick={() => setView("edit")}><Pencil size={14} /> Edit text</button></div>
        </div>
        {view === "preview" ? <Preview text={text} /> : <textarea className="input cv-edit" rows={24} value={text} onChange={(e) => setText(e.target.value)} aria-label="CV text" />}
        <div className="row wrap" style={{ gap: 8 }}>
          <button className="btn primary" onClick={() => dl("docx")}><FileText size={16} /> Download Word</button>
          <button className="btn" onClick={() => dl("pdf")}><FileType2 size={16} /> Download PDF</button>
          <button className="btn ghost" onClick={() => dl("txt")}><Download size={16} /> Text</button>
          <button className="btn" onClick={saveVersion} disabled={text === original}><Save size={16} /> Save as new CV version</button>
        </div>
        <div className="row small muted" style={{ alignItems: "flex-start" }}><ShieldCheck size={16} style={{ flex: "none", marginTop: 2 }} /> Check every line before you send it: you are responsible for your CV being true. Fill in or delete any [brackets].</div>
      </section>

      {log.length > 0 && <section className="card stack">
        <h2 style={{ fontSize: "1.15rem" }}>What changed</h2>
        {log.map((e) => (
          <div key={e.at} className="cv-item">
            <b>{e.label}</b>
            {e.changes.map((c, k) => <div key={k} className="fb-note ok"><Check size={15} /><span>{c}</span></div>)}
          </div>
        ))}
      </section>}
    </div>
  );
}
