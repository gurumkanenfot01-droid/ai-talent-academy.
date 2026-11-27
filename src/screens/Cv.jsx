import { useState } from "react";
import { Copy, Download, Printer, ShieldCheck, Check } from "lucide-react";
import { PARTS, SKILLS, PY_MODULES } from "../data/catalog.js";
import { useStore, updateCv, setLevel, skillResult, overall } from "../lib/store.js";
import { useAuth } from "../lib/auth.js";
import { certificateList } from "../lib/certs.js";
import PartIcon from "../components/PartIcon.jsx";

const LEVELS = ["Beginner", "Intermediate", "Advanced", "Expert"];
const RANK = { Beginner: 1, Intermediate: 2, Advanced: 3, Expert: 4 };

function buildCv(st, name) {
  const cv = st.cv;
  const listed = SKILLS.map((s) => ({ s, level: cv.levels?.[s.id], r: skillResult(s, st) })).filter((x) => x.level);
  const verified = listed.filter((x) => x.r.passed);
  const strong = [...listed].sort((a, b) => (RANK[b.level] - RANK[a.level]) || (b.r.score - a.r.score)).slice(0, 4).map((x) => x.s.title);

  // Roles suggested from skills rated Intermediate or higher
  const roleCount = {};
  listed.filter((x) => RANK[x.level] >= 2).forEach((x) => x.s.roles.forEach((role) => { if (!/every/i.test(role)) roleCount[role] = (roleCount[role] || 0) + 1; }));
  const roles = Object.entries(roleCount).sort((a, b) => b[1] - a[1]).slice(0, 4).map(([role]) => role);

  const certs = certificateList(st, name).filter((c) => c.unlocked);
  const pyDone = overall(st, PY_MODULES);
  const lines = [];
  lines.push((name || "YOUR NAME").toUpperCase());
  if (cv.headline) lines.push(cv.headline);
  const contact = [cv.email, cv.phone, cv.location].filter(Boolean).join(" | ");
  if (contact) lines.push(contact);
  lines.push("");
  lines.push("PROFILE");
  const summary = cv.summary?.trim() || [
    `${name || "I am a"}${name ? " is a" : ""} detail-oriented professional preparing for remote AI training and evaluation work`,
    strong.length ? `, with skills in ${strong.join(", ").replace(/, ([^,]*)$/, " and $1")}.` : ".",
    verified.length ? ` Completed ${verified.length} assessed module${verified.length > 1 ? "s" : ""} in AI training, evaluation and related skills through AI Talent Academy.` : "",
    roles.length ? ` Suited to roles such as ${roles.join(", ")}.` : "",
    cv.availability ? ` Available ${cv.availability}.` : "",
  ].join("");
  lines.push(summary);
  lines.push("");
  if (listed.length) {
    lines.push("SKILLS");
    for (const part of PARTS) {
      const inPart = listed.filter((x) => x.s.part === part);
      if (!inPart.length) continue;
      lines.push(`${part.title}:`);
      inPart.forEach((x) => lines.push(`  • ${x.s.title} (${x.level})${x.r.passed ? ` · assessed ${Math.round(x.r.score * 100)}%` : ""}`));
    }
    lines.push("");
  }
  if (pyDone.passed) { lines.push("TRAINING"); lines.push(`  • Python Programming course: ${pyDone.passed} of ${pyDone.total} modules passed (average ${Math.round(pyDone.score * 100)}%)`); lines.push(""); }
  if (cv.experience?.trim()) { lines.push("EXPERIENCE"); lines.push(cv.experience.trim()); lines.push(""); }
  if (cv.education?.trim()) { lines.push("EDUCATION & QUALIFICATIONS"); lines.push(cv.education.trim()); lines.push(""); }
  if (cv.languages?.trim()) { lines.push("LANGUAGES"); lines.push(cv.languages.trim()); lines.push(""); }
  if (certs.length) {
    lines.push("CERTIFICATES");
    certs.forEach((c) => lines.push(`  • AI Talent Academy: ${c.title} (${c.date.getFullYear()}, ID ${c.id})`));
    lines.push("");
  }
  if (cv.availability) { lines.push("AVAILABILITY"); lines.push(cv.availability); }
  return { text: lines.join("\n").trim(), roles, listed: listed.length, verified: verified.length };
}

function Field({ id, label, value, onChange, area, placeholder }) {
  return (
    <div className="field">
      <label htmlFor={id}>{label}</label>
      {area
        ? <textarea id={id} className="input" rows={3} value={value || ""} placeholder={placeholder} onChange={(e) => onChange(e.target.value)} />
        : <input id={id} className="input" value={value || ""} placeholder={placeholder} onChange={(e) => onChange(e.target.value)} />}
    </div>
  );
}

export default function Cv() {
  const st = useStore();
  const auth = useAuth();
  const cv = st.cv;
  const name = cv.name || auth.profile?.full_name || "";
  const out = buildCv(st, name);
  const [copied, setCopied] = useState(false);
  const f = (k) => (v) => updateCv({ [k]: v });

  const copy = async () => {
    try { await navigator.clipboard.writeText(out.text); setCopied(true); setTimeout(() => setCopied(false), 2000); } catch { /* ignore */ }
  };
  const download = () => {
    const a = document.createElement("a");
    a.href = URL.createObjectURL(new Blob([out.text], { type: "text/plain" }));
    a.download = `${(name || "my").replace(/\s+/g, "-")}-AI-CV.txt`;
    a.click();
  };

  return (
    <div className="page">
      <div className="no-print">
        <div className="eyebrow">My CV & profile</div>
        <h1 style={{ fontSize: "2.1rem", marginTop: 6 }}>Build your AI platform profile</h1>
        <p className="muted" style={{ maxWidth: 720 }}>Choose a level only for skills you really have. <ShieldCheck size={15} style={{ verticalAlign: -2, color: "var(--ok)" }} /> means you passed that module's assessment here. Your CV text updates as you go.</p>
      </div>

      <div className="grid" style={{ gridTemplateColumns: "repeat(auto-fit, minmax(min(100%, 420px), 1fr))", marginTop: 20, alignItems: "start" }}>
        <div className="stack no-print">
          <div className="card stack">
            <h3>About you</h3>
            <Field id="cv-name" label="Full name" value={cv.name} placeholder={auth.profile?.full_name || "e.g. Amara Okafor"} onChange={f("name")} />
            <Field id="cv-head" label="Headline" value={cv.headline} placeholder="e.g. Registered Nurse | Medical AI Evaluator | Data Annotator" onChange={f("headline")} />
            <div className="grid g3">
              <Field id="cv-email" label="Email" value={cv.email} onChange={f("email")} />
              <Field id="cv-phone" label="Phone" value={cv.phone} onChange={f("phone")} />
              <Field id="cv-loc" label="Location / time zone" value={cv.location} placeholder="Lagos, Nigeria (WAT)" onChange={f("location")} />
            </div>
            <Field id="cv-avail" label="Availability" value={cv.availability} placeholder="20–30 hours per week, remote" onChange={f("availability")} />
            <Field id="cv-sum" area label="Profile summary (optional, leave empty to auto-write)" value={cv.summary} onChange={f("summary")} />
            <Field id="cv-exp" area label="Experience" value={cv.experience} placeholder="Job title, organisation, dates: one or two achievements" onChange={f("experience")} />
            <Field id="cv-edu" area label="Education & qualifications" value={cv.education} placeholder="BSc Nursing, University of …, 2019. Registered Nurse licence." onChange={f("education")} />
            <Field id="cv-lang" area label="Languages (with honest level)" value={cv.languages} placeholder="English (fluent), Yoruba (native), French (basic)" onChange={f("languages")} />
          </div>

          <div className="card">
            <h3>Your skills</h3>
            <p className="muted small" style={{ marginTop: 4 }}>{out.listed} skills listed · {out.verified} verified by assessment</p>
            {PARTS.map((part) => (
              <div key={part.id} style={{ marginTop: 18 }}>
                <div className="row" style={{ gap: 10 }}><PartIcon part={part} size={28} /><strong>{part.title}</strong></div>
                {part.skills.map((s) => {
                  const r = skillResult(s, st);
                  const lv = cv.levels?.[s.id];
                  return (
                    <div key={s.id} className="row wrap" style={{ padding: "10px 0", borderBottom: "1px solid var(--line)", gap: 8 }}>
                      <div className="grow" style={{ minWidth: 180 }}>
                        <span>{s.number}. {s.title}</span>{" "}
                        {r.passed && <ShieldCheck size={15} style={{ verticalAlign: -2, color: "var(--ok)" }} aria-label="Verified" />}
                      </div>
                      <div className="level-select" role="group" aria-label={`${s.title} level`}>
                        {LEVELS.map((l) => <button key={l} className={lv === l ? "on" : ""} onClick={() => setLevel(s.id, lv === l ? undefined : l)}>{l}</button>)}
                      </div>
                    </div>
                  );
                })}
              </div>
            ))}
          </div>
        </div>

        <div className="card stack" style={{ position: "sticky", top: 84 }}>
          <div className="row wrap no-print">
            <h3 className="grow">Your CV text</h3>
            <button className="btn sm" onClick={copy}>{copied ? <Check size={15} /> : <Copy size={15} />}{copied ? "Copied" : "Copy"}</button>
            <button className="btn sm" onClick={download}><Download size={15} /> .txt</button>
            <button className="btn sm" onClick={() => window.print()}><Printer size={15} /> Print / PDF</button>
          </div>
          {out.roles.length > 0 && <div className="no-print small muted">Roles you match: {out.roles.map((r) => <span key={r} className="chip coral" style={{ marginRight: 6 }}>{r}</span>)}</div>}
          <div className="cv-preview">{out.text}</div>
          <p className="faint small no-print" style={{ margin: 0 }}>Tip: paste the Profile and Skills sections into AI platform applications, LinkedIn and job forms. Only list skills you can demonstrate.</p>
        </div>
      </div>
    </div>
  );
}
