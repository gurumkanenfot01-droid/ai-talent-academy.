import { useRef, useState } from "react";
import { Sparkles, Check, X, Award, Briefcase, BookOpen, Target, Lightbulb, GraduationCap, FileUp, FileText, Trash2, ShieldCheck, Volume2, Loader2, CircleDashed, CheckCircle2, ClipboardPaste } from "lucide-react";
import { useCvLab, addVersion, updateVersion, deleteVersion } from "../cvlab/storage.js";
import { extractText } from "../cvlab/extract.js";
import { analyseCv } from "../cvlab/analyse.js";
import { updateCv, setLevel, useStore } from "../lib/store.js";
import { speak } from "../components/Walkthrough.jsx";
import Pip from "../components/Pip.jsx";
import { SKILLS } from "../data/catalog.js";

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

function Report({ version }) {
  const r = version.report;
  return (
    <>
      <Suggestions version={version} report={r} />

      <Card icon={Sparkles} title="CV overview" speakText={r.overview}>
        <p style={{ margin: 0 }}>{r.overview}</p>
        <div className="grid g3" style={{ borderTop: "1px solid var(--line)", paddingTop: 12 }}>
          {r.person.headline && <div><div className="faint small">From your CV</div><strong>{r.person.headline}</strong></div>}
          <div><div className="faint small">Roles listed</div><strong>{r.stats.roles}</strong></div>
          <div><div className="faint small">Qualifications</div><strong>{r.stats.qualifications}</strong></div>
          {r.stats.years != null && <div><div className="faint small">Work experience</div><strong>~{r.stats.years} years</strong></div>}
        </div>
        {r.stats.languages.length > 0 && <div className="faint small">Languages: {r.stats.languages.map((l) => `${l.name}: ${l.level}`).join(", ")}</div>}
      </Card>

      {r.strengths.length > 0 && (
        <Card icon={Award} title="Professional strengths" sub="Each strength is tied to something your CV actually shows.">
          {r.strengths.map((s) => <div key={s.name}><strong>{s.name}</strong><p className="muted" style={{ margin: "2px 0 0" }}>{s.text}</p></div>)}
        </Card>
      )}
      {r.transferable.length > 0 && <Card icon={Briefcase} title="Transferable skills"><SkillList items={r.transferable} /></Card>}
      {r.technical.length > 0 && <Card icon={BookOpen} title="Technical skills"><SkillList items={r.technical} /></Card>}
      {r.aiSkills.length > 0 && <Card icon={Sparkles} title="AI-relevant skills" sub="Skills that map directly onto AI training work."><SkillList items={r.aiSkills} /></Card>}

      <Card icon={Award} title="Capabilities" sub="Rated only from CV evidence.">
        {r.capabilities.map((c) => (
          <div key={c.name}>
            <div className="row"><strong className="grow">{c.name}</strong><span className={`chip ${c.level === "Strong" ? "brand-chip" : c.level === "Moderate" ? "" : "coral"}`}>{c.level}</span></div>
            <p className="muted small" style={{ margin: "2px 0 0" }}>{c.evidence.length ? c.evidence.join(" ") : "The CV doesn't show evidence for this yet."}</p>
          </div>
        ))}
      </Card>

      <Card icon={Target} title="AI training relevance" sub="Where your CV does and doesn't show evidence.">
        <ul className="relevance">
          {r.relevance.map((x) => (
            <li key={x.name}>{x.shown ? <CheckCircle2 size={18} color="var(--brand)" /> : <CircleDashed size={18} className="faint" />}
              <div><strong>{x.name}</strong><div className="muted small">{x.shown ? `${x.explicit ? "Explicitly stated" : "Evidence inferred"}: “${x.text}”` : x.text}</div></div>
            </li>
          ))}
        </ul>
      </Card>

      {r.domains.length > 0 && (
        <Card icon={GraduationCap} title="Domain expertise" sub="Domains where your CV shows real experience.">
          {r.domains.map((d) => (
            <div key={d.name} className="cv-item">
              <div className="row"><strong className="grow">{d.name}</strong><span className="faint small">{d.years}</span></div>
              <div className="bar" style={{ margin: "8px 0" }}><i style={{ width: `${Math.max(8, d.weight * 100)}%` }} /></div>
              <div className="muted small">{d.detail}</div>
            </div>
          ))}
        </Card>
      )}

      {r.alignment.length > 0 && (
        <Card icon={Target} title="CV alignment with AI training roles" sub="Based only on what your CV shows.">
          {r.alignment.map((a) => (
            <div key={a.name} className="cv-item">
              <div className="row wrap"><strong className="grow">{a.name}</strong><span className="chip">{a.score}% CV alignment</span></div>
              <div className="bar" style={{ margin: "8px 0" }}><i style={{ width: `${a.score}%` }} /></div>
              {a.demonstrate.length > 0 && <><div className="small" style={{ fontWeight: 600 }}>You already demonstrate</div><ul className="ticks">{a.demonstrate.map((d) => <li key={d}><CheckCircle2 size={15} color="var(--brand)" /> {d}</li>)}</ul></>}
              <div className="small" style={{ fontWeight: 600, marginTop: 6 }}>Development areas</div>
              <div className="muted small">{a.gaps.length ? a.gaps.join(", ") : "No required skills missing."}</div>
            </div>
          ))}
        </Card>
      )}

      <Card icon={Award} title="CV quality" sub={r.quality.summary}>
        <div><span className="display" style={{ fontSize: "2.6rem", fontWeight: 700 }}>{r.quality.overall}</span> <span className="muted">/ 100 overall</span></div>
        {r.quality.bands.map((b) => (
          <div key={b.name}>
            <div className="row"><strong className="grow">{b.name}</strong><span>{b.score}</span></div>
            <div className="bar" style={{ margin: "6px 0" }}><i style={{ width: `${b.score}%`, background: b.score >= 80 ? "var(--brand)" : b.score >= 60 ? "var(--c-amber)" : "var(--coral)" }} /></div>
            <div className="muted small">{b.note}</div>
          </div>
        ))}
      </Card>

      <Card icon={Lightbulb} title="Recommended improvements" speakText={r.improvements.map((i) => `${i.title}. ${i.detail}`).join(" ")}>
        {r.improvements.map((i) => <div key={i.title}><strong>{i.title}</strong><p className="muted" style={{ margin: "2px 0 0" }}>{i.detail}</p></div>)}
      </Card>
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
  const fileRef = useRef(null);
  const primary = lab.versions.find((v) => v.id === viewId) || lab.versions.find((v) => v.primary);

  const run = async (raw, name, size) => {
    setBusy(true); setErr(null);
    try {
      const report = analyseCv(raw);
      addVersion({ id: String(Date.now()), name, size, at: Date.now(), report, decided: {} });
      setViewId(null);
      window.scrollTo(0, 0);
    } catch (e) { setErr(e.message); }
    setBusy(false);
  };
  const onFile = async (file) => {
    if (!file) return;
    setBusy(true); setErr(null);
    try { await run(await extractText(file), file.name, file.size); } catch (e) { setErr(e.message); setBusy(false); }
  };

  return (
    <div className="page narrow">
      <div className="row" style={{ alignItems: "flex-end" }}>
        <Pip size={64} mood="point" />
        <div className="grow">
          <div className="eyebrow">Career</div>
          <h1 style={{ fontSize: "2.1rem", marginTop: 6 }}>CV Intelligence Lab</h1>
        </div>
      </div>
      <p className="muted">Upload your CV and we'll turn it into structured career intelligence: evidenced skills, domain expertise, a quality score and alignment with AI-training roles. Every finding is tied to what your CV actually says.</p>
      <div className="row wrap"><a className="btn sm" href="#/practice">AI Training Practice</a><a className="btn sm" href="#/cv">My CV builder</a></div>

      {primary ? <Report key={primary.id} version={primary} /> : (
        <div className="card row" style={{ marginTop: 16 }}><Pip size={56} mood="think" /><div>No CV analysed yet. Upload your CV below to see your report.</div></div>
      )}

      <section className="card stack" style={{ marginTop: 16 }}>
        <h2 style={{ fontSize: "1.2rem" }}>Upload your CV</h2>
        <div className={`dropzone ${drag ? "on" : ""}`} onDragOver={(e) => { e.preventDefault(); setDrag(true); }} onDragLeave={() => setDrag(false)} onDrop={(e) => { e.preventDefault(); setDrag(false); onFile(e.dataTransfer.files[0]); }}>
          <FileUp size={30} color="var(--brand)" />
          <div>Drag your CV here, or choose a file</div>
          <div className="faint small">PDF, Word (.docx) or text · maximum 10 MB</div>
          <input ref={fileRef} type="file" accept=".pdf,.docx,.txt,.md" hidden onChange={(e) => onFile(e.target.files[0])} />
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
