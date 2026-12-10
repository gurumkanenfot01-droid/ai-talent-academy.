// "Fix my CV": for every skill the CV lists without proof, suggest a bullet, let the learner edit it and
// choose the job it belongs to, then build the improved CV and send it to the CV Lab (or use it here).
import { useState, useEffect } from "react";
import { Wrench, ChevronDown, Check, FileText, Loader2, Wand2, AlertTriangle, ArrowRight } from "lucide-react";
import { bulletFor, insertBullets } from "../../interview/cvFix.js";
import { addVersion } from "../../cvlab/storage.js";
import { analyseStrict } from "../../cvlab/scan.js";
import { analyseCv } from "../../cvlab/analyse.js";
import { setInterview, saveNote } from "../../interview/storage.js";
import { aiStatus, cvFixWithAi } from "../../ai/client.js";

export default function CvFixer({ study, iv }) {
  const gaps = study.skills.filter((s) => !s.evidence.length);
  const [open, setOpen] = useState(false);
  const [rows, setRows] = useState(() => gaps.map((s) => ({ name: s.name, text: bulletFor(s.name), job: study.roles.length ? 0 : -1, on: true })));
  const [out, setOut] = useState(null);
  const [ai, setAi] = useState(false);
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState(null);
  useEffect(() => { aiStatus().then((s) => setAi(!!s.enabled)); }, []);
  if (!iv.cv?.text) return null;
  const set = (i, p) => setRows(rows.map((r, k) => (k === i ? { ...r, ...p } : r)));
  const build = () => {
    const jobs = study.roles.map((r, k) => ({ title: r.title, add: rows.filter((x) => x.on && x.job === k && x.text.trim()).map((x) => x.text.trim().replace(/\.$/, "")) }));
    setOut(insertBullets(iv.cv.text, jobs)); setMsg(null);
  };
  const polish = async () => {
    setBusy(true); setMsg(null);
    try {
      const r = await cvFixWithAi({ cv: out, instruction: "Improve the wording of the CV bullets so each shows an action and a result. Keep every [bracket] placeholder where a detail is missing. Do not invent facts, numbers or employers. Keep the layout." });
      if (r.cv) setOut(r.cv);
      setMsg(r.changes?.length ? `AI changes: ${r.changes.slice(0, 4).join(" · ")}` : "Polished.");
    } catch (e) { setMsg(e.message); }
    setBusy(false);
  };
  const toLab = () => {
    addVersion({ id: String(Date.now()), name: `${iv.cv.name} (improved)`, size: out.length, at: Date.now(), report: analyseStrict(out), text: out.slice(0, 40000), decided: {} });
    saveNote("study:fixcv", true); location.hash = "#/cvlab";
  };
  const useHere = () => { saveNote("study:fixcv", true); setInterview({ cv: { name: `${iv.cv.name} (improved)`, report: analyseCv(out), text: out.slice(0, 15000), at: Date.now() } }); window.scrollTo(0, 0); };
  const blanks = out ? (out.match(/\[[^\]]+\]/g) || []).length : 0;
  return (
    <section id="fix-cv" className={`card cf${open ? " open" : ""}`}>
      <button className="cf-head" onClick={() => setOpen(!open)} aria-expanded={open}>
        <span className="cf-ico"><Wrench size={18} /></span>
        <span className="grow"><b>Fix my CV</b><span className="small muted">{gaps.length ? `${gaps.length} skill${gaps.length > 1 ? "s" : ""} on your CV ha${gaps.length > 1 ? "ve" : "s"} no example. Add proof in 2 minutes and send the better CV to the CV Lab.` : "Every skill on your CV has an example. Nice! You can still improve wording in the CV Lab."}</span></span>
        {iv.notes?.["study:fixcv"] && <Check size={18} className="lp-ok" />}<ChevronDown size={18} className="ll-chev" />
      </button>
      {open && <div className="cf-body">
        {gaps.length === 0 ? <a className="btn" href="#/cvlab">Open the CV Lab <ArrowRight size={15} /></a> : <>
          <p className="small muted" style={{ margin: 0 }}>Edit each suggestion so it's true. Replace the [brackets] with your real details, or untick a skill you don't really have — then remove it from your CV.</p>
          {rows.map((r, i) => (
            <div key={r.name} className={`cf-row${r.on ? "" : " off"}`}>
              <label className="cf-top"><input type="checkbox" checked={r.on} onChange={(e) => set(i, { on: e.target.checked })} /><b>{r.name}</b></label>
              <textarea className="input" rows={2} value={r.text} disabled={!r.on} onChange={(e) => set(i, { text: e.target.value })} aria-label={`Bullet for ${r.name}`} />
              <label className="small cf-job">Add under:
                <select value={r.job} disabled={!r.on} onChange={(e) => set(i, { job: Number(e.target.value) })}>
                  {study.roles.map((x, k) => <option key={x.key} value={k}>{x.roleName}{x.org ? ` — ${x.org}` : ""}</option>)}
                  <option value={-1}>Don't add (I'll remove this skill)</option>
                </select></label>
            </div>
          ))}
          <button className="btn primary" onClick={build}><FileText size={16} /> Build my improved CV</button>
        </>}
        {out && <div className="cf-out">
          <div className="small muted"><b>Your improved CV</b> — you can edit it here too.</div>
          <textarea className="input cf-pre" rows={14} value={out} onChange={(e) => setOut(e.target.value)} aria-label="Improved CV" />
          {blanks > 0 && <p className="small tt-warn"><AlertTriangle size={14} /> {blanks} [bracket]{blanks > 1 ? "s" : ""} still to fill with your real details before you send this CV to anyone.</p>}
          {msg && <p className="small muted">{msg}</p>}
          <div className="row wrap" style={{ gap: 8 }}>
            <button className="btn primary" onClick={toLab}>Save to CV Lab & download <ArrowRight size={15} /></button>
            <button className="btn" onClick={useHere}>Study this version instead</button>
            {ai && <button className="btn ghost" disabled={busy} onClick={polish}>{busy ? <Loader2 size={15} className="spin" /> : <Wand2 size={15} />} Polish wording with AI</button>}
          </div>
        </div>}
      </div>}
    </section>
  );
}
