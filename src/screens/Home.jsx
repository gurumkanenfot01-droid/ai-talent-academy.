import { ArrowRight, Play, Flame, Award, FileText, Target, Users } from "lucide-react";
import { PARTS, SKILLS } from "../data/catalog.js";
import { useStore, skillResult, partResult, overall, streak } from "../lib/store.js";
import PartIcon from "../components/PartIcon.jsx";

const ROLES = ["AI trainers", "AI evaluators", "Subject-matter experts", "Data annotators", "Software developers", "Researchers", "Writers"];

export function PartCard({ part, st }) {
  const r = partResult(part, st);
  return (
    <a href={`#/modules#${part.id}`} className="card stack" style={{ display: "block" }}>
      <div className="row">
        <PartIcon part={part} />
        <div className="grow">
          <div className="faint small" style={{ fontWeight: 600 }}>Part {part.number} · {part.skills.length} modules</div>
          <h3>{part.title}</h3>
        </div>
      </div>
      <p className="muted" style={{ margin: "12px 0" }}>{part.blurb}</p>
      <div className="row">
        <div className="bar grow"><i style={{ width: `${(r.passed / r.total) * 100}%` }} /></div>
        <span className="faint small">{r.passed}/{r.total}</span>
      </div>
    </a>
  );
}

export default function Home() {
  const st = useStore();
  const all = overall(st);
  const next = SKILLS.find((s) => !skillResult(s, st).passed);
  const started = Object.keys(st.tasks).length > 0;
  const certs = PARTS.filter((p) => partResult(p, st).complete).length;

  return (
    <>
      <section className="hero">
        <div className="eyebrow" style={{ color: "#5EE6D8" }}>Train for AI platform jobs</div>
        <h1 style={{ marginTop: 12, maxWidth: 700 }}>Build the <span className="hl">40 skills</span> AI companies hire for.</h1>
        <p>Short lessons and realistic practice: label data, rate and rank AI answers, check facts, write prompts and code. Then turn what you've proven into a CV and certificates.</p>
        <div className="row wrap" style={{ marginTop: 24 }}>
          {next && <a className="btn coral" href={`#/skill/${next.id}`}><Play size={17} />{started ? "Continue" : "Start"}: Module {next.number}. {next.title}</a>}
          <a className="btn" href="#/modules" style={{ background: "transparent", color: "#E8EEF6", borderColor: "rgba(255,255,255,.25)" }}>See all modules <ArrowRight size={16} /></a>
        </div>
        <div className="role-cloud">{ROLES.map((r) => <span key={r}>{r}</span>)}</div>
      </section>

      <section className="grid g4 section" style={{ marginTop: 20 }}>
        <div className="card stat"><div className="num">{all.passed}<span className="faint" style={{ fontSize: "1rem" }}>/{all.total}</span></div><div className="lbl">Skills passed</div></div>
        <div className="card stat"><div className="num">{Math.round(all.score * 100)}%</div><div className="lbl">Average score</div></div>
        <div className="card stat"><div className="num row" style={{ gap: 6 }}><Flame size={24} color="var(--coral)" />{streak(st.days)}</div><div className="lbl">Day streak</div></div>
        <div className="card stat"><div className="num">{certs}</div><div className="lbl">Certificates</div></div>
      </section>

      <section className="section">
        <div className="section-head">
          <div><div className="eyebrow">The course</div><h2>8 parts · 40 modules</h2></div>
          <a href="#/modules" className="btn sm">All modules <ArrowRight size={15} /></a>
        </div>
        <div className="grid g2">{PARTS.map((p) => <PartCard key={p.id} part={p} st={st} />)}</div>
      </section>

      <section className="section grid g2">
        {[
          [Target, "Practice like the real job", "Labelling, side-by-side ranking (RLHF), rubric rating, fact-checking, written justifications and coding tasks with instant feedback."],
          [FileText, "Honest CV & profile builder", "Rate your real level for each skill. Modules you pass are marked as verified. Copy the text straight into platform profiles."],
          [Award, "Certificates", "Earn a downloadable certificate for each part you complete, and a full certificate for all 40 skills."],
          [Users, "Learn with a class", "Sign in to save progress across devices. Teachers see every learner's progress and scores."],
        ].map(([I, t, d]) => (
          <div key={t} className="card row" style={{ alignItems: "flex-start" }}>
            <span className="swatch" style={{ background: "var(--brand-soft)", color: "var(--brand)" }}><I size={22} /></span>
            <div><h3>{t}</h3><p className="muted" style={{ margin: "6px 0 0" }}>{d}</p></div>
          </div>
        ))}
      </section>
    </>
  );
}
