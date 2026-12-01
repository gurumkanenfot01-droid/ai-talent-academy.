import { useEffect, useRef, useState } from "react";
import PageHero from "../components/PageHero.jsx";
import { Sparkles, Check, X, Award, Briefcase, BookOpen, Target, Lightbulb, GraduationCap, FileUp, FileText, Trash2, ShieldCheck, Volume2, Loader2, CircleDashed, CheckCircle2, ClipboardPaste, XCircle, Copy, Download, Wrench, LayoutDashboard, BookMarked, AlertTriangle, ArrowRight, Wand2, Medal } from "lucide-react";
import { CV_SECTIONS, BY_BACKGROUND, CV_TIPS, CV_TEMPLATE } from "../cvlab/guide.js";
import { useCvLab, addVersion, updateVersion, deleteVersion } from "../cvlab/storage.js";
import { extractText } from "../cvlab/extract.js";
import { analyseStrict } from "../cvlab/scan.js";
import CvScanner from "../components/cvlab/CvScanner.jsx";
import { updateCv, setLevel, useStore } from "../lib/store.js";
import { speak } from "../components/Walkthrough.jsx";
import Pip from "../components/Pip.jsx";
import { SKILLS } from "../data/catalog.js";
import CvEditor from "../components/cvlab/CvEditor.jsx";
import LearnCv from "../components/cvlab/LearnCv.jsx";

const Tag = ({ explicit }) => <span className={`chip ${explicit ? "brand-chip" : ""}`}>{explicit ? "Explicitly stated" : "Evidence inferred"}</span>;
const Card = ({ icon: I, title, sub, children, speakText }) => (
  <section className="card stack" style={{ marginTop: 16 }}>
    <div className="row"><I size={20} color="var(--brand)" /><h2 className="grow" style={{ fontSize: "1.2rem" }}>{title}</h2>{speakText && <button className="icon-btn sm" aria-label={`Read ${title} aloud`} onClick={() => speak(speakText)}><Volume2 size={15} /></button>}</div>
    {sub && <p className="muted small" style={{ margin: 0 }}>{sub}</p>}
    {children}
  </section>
);
const SkillList = ({ items }) => (
  <div className="stack">
    {items.map((s) => (
      <div key={s.name} className="cv-item">
        <div className="row wrap" style={{ gap: 8 }}><strong>{s.name}</strong><Tag explicit={s.explicit} /><span className="faint small">{s.confidence}% confidence</span></div>
        <div className="muted">“{s.quote}”</div>
      </div>
    ))}
  </div>
);

function Suggestions({ version, report }) {
  const st = useStore();
  const done = version.decided || {};
  const pending = report.suggestions.filter((s) => !done[s.id]);
  if (!pending.length) return null;
  const skillName = (id) => SKILLS.find((s) => s.id === id)?.title || id;
  const apply = (s) => {
    if (s.kind === "skill") setLevel(s.skill, s.level);
    if (s.kind === "experience") updateCv({ experience: [st.cv.experience, s.value].filter(Boolean).join("\n") });
    if (s.kind === "education") updateCv({ education: [st.cv.education, s.value].filter(Boolean).join("\n") });
    if (s.kind === "languages") updateCv({ languages: s.value });
    updateVersion(version.id, { decided: { ...done, [s.id]: "added" } });
  };
  return (
    <Card icon={Sparkles} title="Add these to your profile?" sub="Each suggestion comes from evidence in your CV. Added items appear on your My CV page.">
      <div className="stack">
        {pending.map((s) => (
          <div key={s.id} className="cv-item">
            <strong>{s.title}{s.kind === "skill" && <span className="faint small"> → {skillName(s.skill)} ({s.level})</span>}</strong>
            <div className="muted small">{s.detail}</div>
            <div className="row" style={{ marginTop: 8 }}>
              <button className="btn sm primary" onClick={() => apply(s)}><Check size={14} /> Add</button>
              <button className="btn sm ghost" onClick={() => updateVersion(version.id, { decided: { ...done, [s.id]: "ignored" } })}><X size={14} /> Ignore</button>
            </div>
          </div>
        ))}
      </div>
    </Card>
  );
}

function Ring({ value, size = 110 }) {
  const r = 46, c = 2 * Math.PI * r;
  const col = value >= 80 ? "var(--ok)" : value >= 60 ? "var(--c-amber)" : "var(--coral)";
  return (
    <svg width={size} height={size} viewBox="0 0 110 110" className="cv-ring" role="img" aria-label={`CV score ${value} out of 100`}>
      <circle cx="55" cy="55" r={r} fill="none" stroke="var(--surface-2)" strokeWidth="10" />
      <circle cx="55" cy="55" r={r} fill="none" stroke={col} strokeWidth="10" strokeLinecap="round" strokeDasharray={`${(c * value) / 100} ${c}`} transform="rotate(-90 55 55)" />
      <text x="55" y="58" textAnchor="middle" dominantBaseline="middle" style={{ font: "700 30px var(--serif)", fill: "var(--text)" }}>{value}</text>
      <text x="55" y="80" textAnchor="middle" style={{ font: "600 10px Inter", fill: "var(--muted)" }}>/ 100</text>
    </svg>
  );
}

function copy(text, done) { navigator.clipboard?.writeText(text).then(done, () => {}); }

function Overview({ r, go }) {
  const fails = (r.checklist || []).filter((c) => !c.ok);
  return (
    <>
      <section className="card cv-hero">
        <Ring value={r.quality.overall} />
        <div className="grow">
          <div className="eyebrow">CV score</div>
          <h2 style={{ marginTop: 6 }}>{r.quality.summary}</h2>
          <div className="small faint" style={{ marginTop: 4 }}>Strict 100-point scan · ready to send at 90+{r.target ? ` · target: ${r.target}` : ""}</div>
          <div className="cv-stats">
            {r.stats.years != null && <span><b>~{r.stats.years}</b> yrs experience</span>}
            <span><b>{r.stats.roles}</b> roles</span>
            <span><b>{r.stats.qualifications}</b> qualifications</span>
            <span><b>{r.aiSkills.length}</b> AI-relevant skills</span>
          </div>
        </div>
      </section>
      <section className="card cv-cta">
        <Wand2 size={22} />
        <div className="grow"><b>{r.quality.overall >= 90 ? "Your CV is ready. Keep polishing or download it" : `Optimise your CV to 90+ (now ${r.quality.overall})`}</b><div className="small muted">Live line-by-line scan, one-click fixes, guided additions for what's missing, then download Word or PDF.</div></div>
        <button className="btn primary" onClick={() => go("edit")}>Fix & download <ArrowRight size={15} /></button>
      </section>
      <Card icon={Sparkles} title="CV overview" speakText={r.overview}>
        <p style={{ margin: 0 }}>{r.overview}</p>
        <div className="cv-facts">
          {r.person?.headline && <div className="cv-fact wide"><span>From your CV</span><b>{r.person.headline}</b></div>}
          <div className="cv-fact"><span>Roles listed</span><b>{r.stats.roles}</b></div>
          <div className="cv-fact"><span>Qualifications</span><b>{r.stats.qualifications}</b></div>
          {r.stats.years != null && <div className="cv-fact"><span>Experience</span><b>~{r.stats.years} yrs</b></div>}
          {r.stats.languages?.length > 0 && <div className="cv-fact wide"><span>Languages</span><b>{r.stats.languages.map((l) => `${l.name} (${l.level})`).join(", ")}</b></div>}
        </div>
      </Card>
      {r.strengths?.length > 0 && <Card icon={Medal} title="Professional strengths" sub="Each strength is tied to something your CV actually shows.">
        {r.strengths.map((x) => <div key={x.name}><strong>{x.name}</strong><p className="muted small" style={{ margin: "2px 0 0" }}>{x.text}</p></div>)}
      </Card>}
      {r.platforms && <Card icon={Target} title="Readiness by platform" sub="How well your CV shows what each kind of platform looks for. Based only on what's written in it.">
        {r.platforms.map((p) => (
          <div key={p.id} className="cv-item">
            <div className="row"><strong className="grow">{p.name}</strong><span className={`cv-pct ${p.score >= 75 ? "ok" : p.score >= 50 ? "mid" : "low"}`}>{p.score}%</span></div>
            <div className="bar" style={{ margin: "8px 0" }}><i style={{ width: `${p.score}%`, background: p.score >= 75 ? "var(--ok)" : p.score >= 50 ? "var(--c-amber)" : "var(--coral)" }} /></div>
            <div className="muted small">{p.tip}</div>
          </div>
        ))}
      </Card>}
      <Card icon={Wrench} title="Your top fixes">
        {r.improvements.slice(0, 3).map((i) => <div key={i.title} className="fb-note mid"><Lightbulb size={16} /><span><b>{i.title}.</b> {i.detail}</span></div>)}

      </Card>
    </>
  );
}

function FixIt({ r }) {
  const [copied, setCopied] = useState(null);
  return (
    <>
      {r.checklist && <Card icon={ListIcon} title="CV checklist" sub={`${r.checklist.filter((c) => c.ok).length} of ${r.checklist.length} done. The structure AI-training platforms expect.`}>
        <div className="cv-check">
          {r.checklist.map((c) => (
            <div key={c.id} className={`cv-check-row ${c.ok ? "ok" : "bad"}`}>
              {c.ok ? <CheckCircle2 size={18} /> : <XCircle size={18} />}
              <div><b>{c.label}</b><div className="small muted">{c.detail}</div></div>
            </div>
          ))}
        </div>
      </Card>}
      {r.rewrites?.length > 0 && <Card icon={Wrench} title="Make these bullets stronger" sub="Fill in the [brackets] with real numbers only. Never invent results.">
        {r.rewrites.map((w, k) => (
          <div key={k} className="cv-rewrite">
            <div className="small faint">Now</div><p className="cv-before">{w.original}</p>
            <div className="small faint">Better</div><p className="cv-after">{w.better}</p>
            <div className="row wrap" style={{ gap: 8 }}><span className="small muted grow">{w.why}</span>
              <button className="btn sm" onClick={() => copy(w.better, () => setCopied(k))}>{copied === k ? <><Check size={14} /> Copied</> : <><Copy size={14} /> Copy</>}</button></div>
          </div>
        ))}
      </Card>}
      <Card icon={Lightbulb} title="All recommended improvements" speakText={r.improvements.map((i) => `${i.title}. ${i.detail}`).join(" ")}>
        {r.improvements.map((i) => <div key={i.title}><strong>{i.title}</strong><p className="muted" style={{ margin: "2px 0 0" }}>{i.detail}</p></div>)}
      </Card>
      <Card icon={Award} title="Score breakdown" sub={r.quality.summary}>
        {r.quality.bands.map((b) => (
          <div key={b.name}>
            <div className="row"><strong className="grow">{b.name}</strong><span>{b.score}</span></div>
            <div className="bar" style={{ margin: "6px 0" }}><i style={{ width: `${b.score}%`, background: b.score >= 80 ? "var(--brand)" : b.score >= 60 ? "var(--c-amber)" : "var(--coral)" }} /></div>
            <div className="muted small">{b.note}</div>
          </div>
        ))}
      </Card>
    </>
  );
}
const ListIcon = (p) => <CheckCircle2 {...p} />;

function Evidence({ r }) {
  return (
    <>
      {r.aiSkills.length > 0 && <Card icon={Sparkles} title="AI-relevant skills" sub="Skills that map directly onto AI training work, with the line from your CV that proves each one."><SkillList items={r.aiSkills} /></Card>}
      {r.technical.length > 0 && <Card icon={BookOpen} title="Technical skills"><SkillList items={r.technical} /></Card>}
      {r.transferable.length > 0 && <Card icon={Briefcase} title="Transferable skills"><SkillList items={r.transferable} /></Card>}
      <Card icon={Target} title="AI training relevance" sub="Where your CV does and doesn't show evidence.">
        <ul className="relevance">
          {r.relevance.map((x) => (
            <li key={x.name}>{x.shown ? <CheckCircle2 size={18} color="var(--brand)" /> : <CircleDashed size={18} className="faint" />}
              <div><strong>{x.name}</strong><div className="muted small">{x.shown ? `${x.explicit ? "Explicitly stated" : "Evidence inferred"}: “${x.text}”` : x.text}</div></div>
            </li>
          ))}
        </ul>
      </Card>
      <Card icon={Award} title="Capabilities" sub="Rated only from CV evidence.">
        {r.capabilities.map((c) => (
          <div key={c.name}>
            <div className="row"><strong className="grow">{c.name}</strong><span className={`chip ${c.level === "Strong" ? "brand-chip" : c.level === "Moderate" ? "" : "coral"}`}>{c.level}</span></div>
            <p className="muted small" style={{ margin: "2px 0 0" }}>{c.evidence.length ? c.evidence.join(" ") : "The CV doesn't show evidence for this yet."}</p>
          </div>
        ))}
      </Card>
    </>
  );
}

function RoleMatch({ r }) {
  return (
    <>
      {r.domains.length > 0 && <Card icon={GraduationCap} title="Your fields (domain expertise)" sub="Fields where your CV shows real experience or study.">
        {r.domains.map((d) => (
          <div key={d.name} className="cv-item">
            <div className="row"><strong className="grow">{d.name}</strong><span className="faint small">{d.years}</span></div>
            <div className="bar" style={{ margin: "8px 0" }}><i style={{ width: `${Math.max(8, d.weight * 100)}%` }} /></div>
            <div className="muted small">{d.detail}</div>
          </div>
        ))}
      </Card>}
      {r.alignment.length > 0 && <Card icon={Target} title="Best-matching AI training roles" sub="Based only on what your CV shows.">
        {r.alignment.map((a) => (
          <div key={a.name} className="cv-item">
            <div className="row wrap"><strong className="grow">{a.name}</strong><span className="chip">{a.score}% match</span></div>
            <div className="bar" style={{ margin: "8px 0" }}><i style={{ width: `${a.score}%` }} /></div>
            {a.demonstrate.length > 0 && <><div className="small" style={{ fontWeight: 600 }}>You already show</div><ul className="ticks">{a.demonstrate.map((d) => <li key={d}><CheckCircle2 size={15} color="var(--brand)" /> {d}</li>)}</ul></>}
            <div className="small" style={{ fontWeight: 600, marginTop: 6 }}>To add (only if true)</div>
            <div className="muted small">{a.gaps.length ? a.gaps.join(", ") : "Nothing required is missing."}</div>
          </div>
        ))}
        <div className="row wrap"><a className="btn sm" href="#/interviews">Practise the interview for these roles</a><a className="btn sm" href="#/assessments">Take a screening test</a></div>
      </Card>}
    </>
  );
}

export function CvGuide() {
  const [copied, setCopied] = useState(false);
  const download = () => {
    const url = URL.createObjectURL(new Blob([CV_TEMPLATE], { type: "text/plain" }));
    const a = Object.assign(document.createElement("a"), { href: url, download: "cv-template-ai-training.txt" });
    a.click(); URL.revokeObjectURL(url);
  };
  return (
    <>
      <Card icon={BookMarked} title="How to write a CV for AI-training platforms" sub="Clarity, honesty and relevance matter more than length. Reviewers should see in seconds what you know, what you can do and how it fits the work.">
        <ol className="cv-order">{CV_SECTIONS.map((x) => <li key={x.title}>{x.title.replace(/ \(.*\)$/, "")}</li>)}</ol>
        <div className="row wrap" style={{ gap: 8 }}>
          <button className="btn primary sm" onClick={() => copy(CV_TEMPLATE, () => setCopied(true))}>{copied ? <><Check size={14} /> Template copied</> : <><Copy size={14} /> Copy the CV template</>}</button>
          <button className="btn sm" onClick={download}><Download size={14} /> Download template</button>
          <a className="btn sm" href="#/cv">Build it in My CV</a>
        </div>
      </Card>
      {CV_SECTIONS.map((x, k) => (
        <details key={x.title} className="card cv-guide-sec" open={k === 0}>
          <summary><span className="cv-guide-n">{k + 1}</span><b className="grow">{x.title}</b></summary>
          <p className="muted">{x.why}</p>
          <div className="grid g2">
            <div><div className="lbl" style={{ color: "var(--ok)" }}>Include</div>{x.include.map((i) => <div key={i} className="fb-note ok"><CheckCircle2 size={15} /><span>{i}</span></div>)}</div>
            <div><div className="lbl" style={{ color: "var(--bad)" }}>Avoid</div>{x.avoid.map((i) => <div key={i} className="fb-note bad"><XCircle size={15} /><span>{i}</span></div>)}</div>
          </div>
          <div className="lbl" style={{ marginTop: 10 }}>Example</div>
          <pre className="cv-example">{x.example}</pre>
        </details>
      ))}
      <Card icon={GraduationCap} title="Hard skills to highlight, by background">
        <div className="cv-bg">{BY_BACKGROUND.map(([b, k]) => <div key={b} className="cv-bg-row"><b>{b}</b><span className="muted small">{k}</span></div>)}</div>
      </Card>
      <Card icon={Lightbulb} title="Before you send it">
        {CV_TIPS.map((t) => <div key={t} className="fb-note ok"><CheckCircle2 size={15} /><span>{t}</span></div>)}
      </Card>
    </>
  );
}

const TABS = [["overview", "1 · Your score", LayoutDashboard], ["edit", "2 · Fix & download", Wand2], ["evidence", "3 · Skills & roles", Target], ["learn", "4 · Prepare to talk about it", GraduationCap]];

function Report({ version }) {
  const r = version.report;
  const [tab, setTab] = useState("overview");
  const go = (t) => { setTab(t); document.querySelector(".cv-tabs")?.scrollIntoView({ behavior: "smooth", block: "start" }); };
  return (
    <>
      <nav className="cv-tabs" role="tablist">
        {TABS.map(([id, label, I]) => <button key={id} role="tab" aria-selected={tab === id} className={tab === id ? "on" : ""} onClick={() => setTab(id)}><I size={15} /> {label}</button>)}
      </nav>
      {tab === "overview" && <><Overview r={r} go={go} /><FixIt r={r} /><Suggestions version={version} report={r} /></>}
      {tab === "edit" && <CvEditor key={version.id} version={version} />}
      {tab === "learn" && <LearnCv text={version.draft?.text || version.text} />}
      {tab === "evidence" && <><Evidence r={r} /><RoleMatch r={r} /></>}
    </>
  );
}

export default function CvLab() {
  const lab = useCvLab();
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState(null);
  const [paste, setPaste] = useState(false);
  const [text, setText] = useState("");
  const [drag, setDrag] = useState(false);
  const [viewId, setViewId] = useState(null);
  const [scanning, setScanning] = useState(null);
  const [learn, setLearn] = useState(false);
  const [status, setStatus] = useState("");
  const fileRef = useRef(null);
  const primary = lab.versions.find((v) => v.id === viewId) || lab.versions.find((v) => v.primary);
  const [showGuide, setShowGuide] = useState(false);
  // Reports made by the old analyser are refreshed automatically when we still have the text.
  useEffect(() => {
    for (const v of lab.versions) if ((v.report?.version || 1) < 3 && v.text) { try { updateVersion(v.id, { report: analyseStrict(v.text, v.target) }); } catch { /* keep old */ } }
  }, [lab.versions]);

  const run = async (raw, name, size) => {
    setBusy(true); setErr(null);
    try {
      const report = analyseStrict(raw);
      setScanning({ id: String(Date.now()), name, size, at: Date.now(), report, text: raw.slice(0, 40000), decided: {} });
      setPaste(false); setText("");
      window.scrollTo(0, 0);
    } catch (e) { setErr(e.message); }
    setBusy(false);
  };
  const onFile = async (file) => {
    if (!file) return;
    setBusy(true); setErr(null);
    try { await run(await extractText(file, setStatus), file.name, file.size); } catch (e) { setErr(e.message); setBusy(false); } setStatus("");
  };

  return (
    <div className="page narrow">
      <PageHero eyebrow="Step 5 · Get hired · CV Lab" title="Make your CV ready for AI-training platforms" photo="prompt" accent="coral"
        text="Upload your CV and get an honest score, the exact fixes platforms expect, a cleanly formatted improved CV to download, and the roles you match." />
      <ol className="cv-how" aria-label="How CV Lab works">
        {[["Upload", "PDF, Word, photo or text"], ["See your score", "and the top fixes"], ["Fix & download", "Word or PDF, ready at 90+"], ["Prepare", "to explain every line in interviews"]].map(([t, d], i) => <li key={t} className={!primary && i === 0 || primary && i === 1 ? "on" : ""}><b>{i + 1}</b><span><strong>{t}</strong><span className="small muted">{d}</span></span></li>)}
      </ol>
      <div className="row wrap"><a className="btn sm primary" href="#/cvlab/samples">12 sample CVs, line by line</a><a className="btn sm" href="#/cv">My CV builder</a><button className="btn sm" onClick={() => setShowGuide(!showGuide)}><BookMarked size={14} /> {showGuide ? "Hide" : "Read"} the CV guide</button>{!primary && <button className="btn sm" onClick={() => setLearn(!learn)}><GraduationCap size={14} /> Learn about CVs</button>}</div>
      {showGuide && <CvGuide />}
      {learn && !primary && <LearnCv text="" />}

      {scanning && <CvScanner version={scanning} onDone={() => { addVersion(scanning); setScanning(null); setViewId(null); }} />}
      {!scanning && primary ? ((primary.report?.version || 1) < 2 && !primary.text
        ? <div className="notice" style={{ marginTop: 16 }}><AlertTriangle size={15} /> This report was made by an older, less accurate version of the CV Lab. Upload your CV again below for the new report.</div>
        : <Report key={primary.id} version={primary} />) : null}

      <section className="card stack" style={{ marginTop: 16 }}>
        <h2 style={{ fontSize: "1.2rem" }}>Upload your CV</h2>
        <div className={`dropzone ${drag ? "on" : ""}`} onDragOver={(e) => { e.preventDefault(); setDrag(true); }} onDragLeave={() => setDrag(false)} onDrop={(e) => { e.preventDefault(); setDrag(false); onFile(e.dataTransfer.files[0]); }}>
          <FileUp size={30} color="var(--brand)" />
          <div>Drag your CV here, or choose a file</div>
          <div className="faint small">PDF, Word (.docx), text, or a clear photo of your CV · maximum 10 MB</div>
          <input ref={fileRef} type="file" accept=".pdf,.docx,.txt,.md,image/jpeg,image/png,image/webp" hidden onChange={(e) => onFile(e.target.files[0])} />
          <div className="row wrap" style={{ justifyContent: "center" }}>
            <button className="btn primary" disabled={busy} onClick={() => fileRef.current.click()}>{busy ? <Loader2 size={16} className="spin" /> : <FileUp size={16} />} Upload my CV</button>
            <button className="btn" onClick={() => setPaste(!paste)}><ClipboardPaste size={16} /> Paste text instead</button>
          </div>
        </div>
        {paste && (
          <div className="stack">
            <textarea className="input" rows={10} value={text} onChange={(e) => setText(e.target.value)} placeholder="Paste the full text of your CV here…" aria-label="CV text" />
            <button className="btn primary" disabled={busy || text.trim().length < 50} onClick={() => run(text, "Pasted CV", text.length)}>Analyse my CV</button>
          </div>
        )}
        {busy && status && <div className="notice"><Loader2 size={14} className="spin" /> {status}</div>}
        {err && <div className="notice bad">{err}</div>}
        <div className="row small muted" style={{ alignItems: "flex-start" }}><ShieldCheck size={16} style={{ flex: "none", marginTop: 2 }} /> Your CV is read and analysed on this device. It is never uploaded or shared, not even with your teacher. Delete it any time.</div>
      </section>

      {lab.versions.length > 0 && (
        <section className="card stack" style={{ marginTop: 16 }}>
          <h2 style={{ fontSize: "1.2rem" }}>Your CV versions</h2>
          {[...lab.versions].reverse().map((v, k) => (
            <div key={v.id} className={`cv-item ${primary?.id === v.id ? "on" : ""}`}>
              <div className="row wrap" style={{ gap: 8 }}><FileText size={17} /><strong>CV version {lab.versions.length - k}</strong>{v.primary && <span className="chip brand-chip">Primary CV</span>}<span className="chip">Complete · {v.report.quality.overall}/100</span></div>
              <div className="faint small" style={{ margin: "4px 0 8px" }}>{v.name} · {(v.size / 1024).toFixed(0)} KB · {new Date(v.at).toLocaleDateString()}</div>
              <div className="row wrap">
                <button className="btn sm" onClick={() => { setViewId(v.id); window.scrollTo(0, 0); }}>View report</button>
                {!v.primary && <button className="btn sm ghost" onClick={() => updateVersion(v.id, { primary: true })}>Make primary</button>}
                <button className="btn sm ghost" style={{ color: "var(--bad)" }} onClick={() => { if (confirm("Delete this CV version and its report?")) deleteVersion(v.id); }}><Trash2 size={14} /> Delete</button>
              </div>
            </div>
          ))}
        </section>
      )}
    </div>
  );
}
