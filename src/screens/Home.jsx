import { ArrowRight, Play, Flame, Award, FileText, Target, Users, Terminal } from "lucide-react";
import { PARTS, SKILLS, PY_PARTS, PY_MODULES } from "../data/catalog.js";
import { useStore, skillResult, partResult, overall, streak } from "../lib/store.js";
import PartIcon from "../components/PartIcon.jsx";
import { SearchBox } from "../components/Search.jsx";
import { pathwayProgress } from "../pathway/progress.js";
import { useLocks } from "../lib/useLocks.js";
import { Route, CheckCircle2, Lock } from "lucide-react";

const ROLES = ["AI trainers", "AI evaluators", "Subject-matter experts", "Data annotators", "Software developers", "Researchers", "Writers"];

export function PartCard({ part, st }) {
  const r = partResult(part, st);
  return (
    <a href={`#/${part.course === "python" ? "python" : "modules"}#${part.id}`} className="card stack" style={{ display: "block" }}>
      <div className="row">
        <PartIcon part={part} />
        <div className="grow">
          <div className="faint small" style={{ fontWeight: 600 }}>{part.syllabus ? `Module ${part.syllabus}` : `Part ${part.number}`} · {part.skills.length} {part.course === "python" ? "lessons" : "modules"}</div>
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
  const certs = PARTS.filter((p) => partResult(p, st).complete).length;
  const locks = useLocks();
  const path = locks.prog;
  const nextUp = locks.next();
  const cur = path.current;

  return (
    <>
      <section className="hero">
        <div className="eyebrow" style={{ color: "#5EE6D8" }}>Train for AI platform jobs</div>
        <h1 style={{ marginTop: 12, maxWidth: 700 }}>Build the <span className="hl">40 skills</span> AI companies hire for.</h1>
        <p>Short lessons and realistic practice: label data, rate and rank AI answers, check facts, write prompts and code. Then turn what you've proven into a CV and certificates.</p>
        <div className="row wrap" style={{ marginTop: 24 }}>
          <a className="btn coral" href={nextUp.href}><Play size={17} />{path.pct > 0 ? "Continue" : "Start"}: {nextUp.label}</a>
          <a className="btn" href="#/pathway" style={{ background: "transparent", color: "#E8EEF6", borderColor: "rgba(255,255,255,.25)" }}>See the whole pathway <ArrowRight size={16} /></a>
        </div>
        <div className="role-cloud">{ROLES.map((r) => <span key={r}>{r}</span>)}</div>
      </section>
      <div className="home-search"><SearchBox placeholder="Search 300+ lessons, skills, platforms and pages…" /></div>

      <section className="card home-path" style={{ marginTop: 20 }}>
        <div className="row wrap"><Route size={20} color="var(--brand)" /><h2 className="grow" style={{ fontSize: "1.2rem" }}>Your step-by-step pathway</h2><a href="#/pathway" className="btn sm">Open <ArrowRight size={15} /></a></div>
        <p className="small muted" style={{ margin: "8px 0 0" }}>Built around the <a href="#/core" style={{ color: "var(--brand)", fontWeight: 600 }}>30 core skills</a> AI &amp; data platforms look for, with simple line-by-line explanations everywhere. Turn on <b>Explain</b> at the top, or tap <b>Ask AI</b>.</p>
        <div className="home-steps">
          {path.steps.map(({ step, ready, unlocked, pct }) => (
            <a key={step.id} href={unlocked ? `#/pathway/${step.id}` : undefined} className={`home-step${ready ? " done" : ""}${cur.step.id === step.id && !ready ? " current" : ""}${unlocked ? "" : " locked"}`}>
              <span className="hs-dot">{ready ? <CheckCircle2 size={16} /> : unlocked ? step.number : <Lock size={13} />}</span>
              <span className="hs-name">{step.name}</span>
              {unlocked && !ready && <span className="hs-pct">{Math.round(pct * 100)}%</span>}
            </a>
          ))}
        </div>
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

      <section className="section">
        <div className="section-head">
          <div><div className="eyebrow">Second course</div><h2>Python Programming: Beginner to Advanced</h2></div>
          <div className="row" style={{ gap: 8 }}><a href="#/pictures" className="btn sm">Picture guide</a><a href="#/python" className="btn sm">Open the course <ArrowRight size={15} /></a></div>
        </div>
        <p className="muted" style={{ marginTop: -6, maxWidth: 720 }}>No coding experience needed. Learn how programming works, set up Python, and write real code with exercises checked instantly in your browser.</p>
        <div className="grid g2">{PY_PARTS.map((p) => <PartCard key={p.id} part={p} st={st} />)}</div>
        {(() => { const n = PY_MODULES.find((m) => !skillResult(m, st).passed); return n && <a className="btn primary" style={{ marginTop: 16 }} href={`#/skill/${n.id}`}><Terminal size={16} /> {Object.keys(st.tasks).some((k) => k.startsWith("py-")) ? "Continue" : "Start"} Python: {n.title}</a>; })()}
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
      <p className="small faint" style={{ textAlign: "center", margin: "28px 0 8px" }}><a href="#/credits">Photo credits</a></p>
    </>
  );
}
