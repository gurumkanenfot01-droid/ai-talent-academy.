// "Learn your CV": your own CV explained section by section and bullet by bullet, a short CV course
// with quick checks, and a glossary.
import { useMemo, useState } from "react";
import { BookOpen, FileText, CheckCircle2, XCircle, ChevronDown, MessageSquareQuote, Mic, Lightbulb, BookMarked, GraduationCap, AlertTriangle } from "lucide-react";
import { explainCv, CV_LESSONS, GLOSSARY } from "../../cvlab/learn.js";
import { savePath, useStore } from "../../lib/store.js";

function Quiz({ l }) {
  const st = useStore();
  const key = `cvlearn:${l.id}`;
  const [pick, setPick] = useState(null);
  const done = !!st.path?.[key];
  return (
    <div className="cvl-quiz">
      <b>Quick check: {l.quiz.q}</b>
      {l.quiz.options.map((o, k) => (
        <button key={k} className={`cvl-opt${pick === null ? "" : k === l.quiz.a ? " right" : k === pick ? " wrong" : ""}`} disabled={pick !== null} onClick={() => { setPick(k); if (k === l.quiz.a) savePath(key, Date.now()); }}>{o}</button>
      ))}
      {pick !== null && <div className={`fb-note ${pick === l.quiz.a ? "ok" : "bad"}`}>{pick === l.quiz.a ? <CheckCircle2 size={16} /> : <XCircle size={16} />}<span><b>{pick === l.quiz.a ? "Right." : "Not quite."}</b> {l.quiz.why}</span></div>}
      {pick !== null && pick !== l.quiz.a && <button className="btn sm" style={{ width: "fit-content" }} onClick={() => setPick(null)}>Try again</button>}
      {done && pick === null && <span className="small" style={{ color: "var(--ok)" }}><CheckCircle2 size={13} style={{ verticalAlign: -2 }} /> Passed</span>}
    </div>
  );
}

export function CvCourse() {
  const st = useStore();
  const [open, setOpen] = useState(0);
  const passed = CV_LESSONS.filter((l) => st.path?.[`cvlearn:${l.id}`]).length;
  return (
    <section className="card stack" style={{ marginTop: 16 }}>
      <div className="row"><GraduationCap size={20} color="var(--brand)" /><h2 className="grow" style={{ fontSize: "1.2rem" }}>CV course: everything about your CV</h2><span className="chip">{passed}/{CV_LESSONS.length} passed</span></div>
      <p className="muted small" style={{ margin: 0 }}>Eight short lessons on how CVs are read for AI-training work, each with a quick check. All open; any order.</p>
      {CV_LESSONS.map((l, k) => (
        <div key={l.id} className="cvl-lesson">
          <button className="cvl-head" onClick={() => setOpen(open === k ? null : k)} aria-expanded={open === k}>
            <span className={`cvl-n${st.path?.[`cvlearn:${l.id}`] ? " ok" : ""}`}>{st.path?.[`cvlearn:${l.id}`] ? <CheckCircle2 size={15} /> : k + 1}</span>
            <b className="grow">{l.title}</b><span className="small faint">{l.time}</span><ChevronDown size={16} className={open === k ? "rot" : ""} />
          </button>
          {open === k && <div className="stack" style={{ gap: 10, padding: "4px 0 14px 40px" }}>
            {l.body.map((p, j) => <p key={j} style={{ margin: 0 }}>{p}</p>)}
            <div className="grid g2">
              <div>{l.dos.map((d) => <div key={d} className="fb-note ok"><CheckCircle2 size={15} /><span>{d}</span></div>)}</div>
              <div>{l.donts.map((d) => <div key={d} className="fb-note bad"><XCircle size={15} /><span>{d}</span></div>)}</div>
            </div>
            <Quiz l={l} />
            {l.link && <a className="btn sm primary" style={{ width: "fit-content" }} href={l.link[1]}><Mic size={14} /> {l.link[0]}</a>}
          </div>}
        </div>
      ))}
    </section>
  );
}

export function Glossary() {
  return (
    <section className="card stack" style={{ marginTop: 16 }}>
      <div className="row"><BookMarked size={20} color="var(--brand)" /><h2 className="grow" style={{ fontSize: "1.2rem" }}>CV words, explained</h2></div>
      <dl className="cvl-gloss">{GLOSSARY.map(([t, d]) => <div key={t}><dt>{t}</dt><dd>{d}</dd></div>)}</dl>
    </section>
  );
}

function YourCv({ text }) {
  const secs = useMemo(() => { try { return explainCv(text); } catch { return []; } }, [text]);
  const [open, setOpen] = useState(null);
  const total = secs.reduce((a, s) => a + s.bullets.length, 0);
  const strong = secs.reduce((a, s) => a + s.bullets.filter((b) => b.strength === "Strong").length, 0);
  return (
    <section className="card stack">
      <div className="row"><FileText size={20} color="var(--brand)" /><h2 className="grow" style={{ fontSize: "1.2rem" }}>Your CV, explained</h2>{total > 0 && <span className="chip">{strong}/{total} bullets strong</span>}</div>
      <p className="muted small" style={{ margin: 0 }}>Every section of your CV: what it's for, what reviewers look for, and for each bullet what it tells them, the skill it proves, and the interview question it will trigger.</p>
      {secs.map((s, k) => (
        <div key={s.key + k} className="cvl-sec">
          <button className="cvl-head" onClick={() => setOpen(open === k ? null : k)} aria-expanded={open === k}>
            <span className="cvl-n">{k + 1}</span><b className="grow">{s.name}</b><span className="small faint">{s.bullets.length ? `${s.bullets.length} bullets` : `${s.count} line${s.count > 1 ? "s" : ""}`}</span><ChevronDown size={16} className={open === k ? "rot" : ""} />
          </button>
          {open === k && <div className="stack" style={{ gap: 10, padding: "4px 0 14px 40px" }}>
            <div className="fb-note mid"><Lightbulb size={16} /><span><b>What it's for:</b> {s.why}</span></div>
            <div><div className="small" style={{ fontWeight: 700 }}>What reviewers look for</div><ul className="small" style={{ margin: "4px 0 0" }}>{s.look.map((x) => <li key={x}>{x}</li>)}</ul></div>
            {s.other.length > 0 && <div><div className="small faint">Yours</div>{s.other.map((o, j) => <p key={j} className="li-answer" style={{ marginTop: 4 }}>{o}</p>)}</div>}
            {s.bullets.map((b, j) => (
              <div key={j} className="cvl-bullet">
                <div className="row" style={{ gap: 8, alignItems: "flex-start" }}><span className={`chip ${b.strength === "Strong" ? "ok-chip" : b.strength === "Good" ? "brand-chip" : "coral"}`}>{b.strength}</span><span className="grow">{b.text}</span></div>
                <div className="small"><b>How a reviewer reads it:</b> {b.reads}</div>
                {b.skills.length > 0 && <div className="small"><b>Skills it proves:</b> {b.skills.join(", ")}</div>}
                {b.issues.length > 0 && <div className="small" style={{ color: "var(--coral)" }}><AlertTriangle size={12} style={{ verticalAlign: -1 }} /> {b.issues.map((i) => i.label).join(" · ")}</div>}
                <div className="cvl-q"><MessageSquareQuote size={15} /><span><b>Likely interview question:</b> “{b.question}”<br /><span className="faint">Start your answer: {b.say}</span></span></div>
              </div>
            ))}
          </div>}
        </div>
      ))}
      <div className="row wrap" style={{ gap: 8 }}><a className="btn primary sm" href="#/interviews/live"><Mic size={14} /> Practise these questions in an AI interview</a></div>
    </section>
  );
}

export default function LearnCv({ text }) {
  return (
    <div className="stack" style={{ marginTop: 16, gap: 0 }}>
      {text ? <YourCv text={text} /> : <div className="notice"><BookOpen size={15} /> Upload your CV below to get your own CV explained line by line. The course and glossary work without it.</div>}
      <CvCourse />
      <Glossary />
    </div>
  );
}
