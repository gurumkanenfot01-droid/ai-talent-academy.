import { useEffect, useMemo, useState } from "react";
import PageHero from "../components/PageHero.jsx";
import { Check, Lock, BookOpen, Flag, ChevronRight, Award, Clock3, ListChecks } from "lucide-react";
import LessonPlayer from "../components/lesson/LessonPlayer.jsx";
import { finalDeck } from "../lesson/decks.js";
import { useLocks } from "../lib/useLocks.js";
import { NextStep } from "../components/Locked.jsx";
import { COURSES } from "../data/catalog.js";
import { useStore, skillResult, partResult, savePath } from "../lib/store.js";
import PartIcon from "../components/PartIcon.jsx";
import { SearchBox } from "../components/Search.jsx";

export default function Modules({ course = "skills" }) {
  const st = useStore();
  const locks = useLocks();
  const c = COURSES[course];
  // #/modules#<part> scrolls to that part
  useEffect(() => {
    const id = location.hash.split("#")[2];
    if (id) document.getElementById(id)?.scrollIntoView({ block: "start" });
  }, []);

  return (
    <div className="page narrow">
      <PageHero eyebrow={course === "python" ? "Course" : "AI Platform Skills"} title={course === "python" ? c.title : "The skills AI companies hire for"} photo={course === "python" ? "error" : "compare"} accent={course === "python" ? "violet" : "teal"}
        text={course === "python"
          ? "From zero coding experience to Python programs that use AI, with an AI chatbot as your coding buddy. Run every example in the browser. Every lesson is open: start anywhere, or follow the recommended order."
          : "Short lessons with pictures, videos and line-by-line explanations, then practice tasks. Every lesson is open: start with any one. Score 70% to pass it."}
        stats={[[c.parts.length, course === "python" ? "modules" : "parts"], [c.modules.length, "lessons"], [`${c.parts.filter((x) => partResult(x, st).complete).length}`, "completed"]]} />
      <div style={{ margin: "14px 0" }}><SearchBox placeholder={course === "python" ? "Search Python lessons: loops, f-strings, APIs…" : "Search skills: rubric, fact-checking, prompts…"} /></div>
      {course === "python" && (
        <div className="card tools-card" style={{ marginTop: 16 }}>
          <span style={{ fontSize: "1.6rem" }} aria-hidden="true">🎬</span>
          <div className="small"><strong>New to coding? Use the learning tools in every lesson:</strong> pictures of each idea, <strong>Explain line by line</strong> in simple English, and <strong>Watch it run</strong>, an animated, step-by-step replay narrated by Pip (with voice).</div>
          <a className="btn sm" href="#/pictures">Open the picture guide</a>
        </div>
      )}
      {(() => {
        const active = c.parts.find((p) => !partDone(p, st)) || null;
        return c.parts.map((part, k) => <PartCourse key={part.id} part={part} st={st} locks={locks} active={part === active} after={c.parts[k + 1]} />);
      })()}
    </div>
  );
}

const finalKey = (part) => `final:${part.id}`;
const finalPassed = (part, st) => (st.path?.[finalKey(part)]?.best ?? 0) >= 0.6;
const partDone = (part, st) => partResult(part, st).complete && finalPassed(part, st);

// One part as a course: steps with ticks, a final check, and where it leads.
function PartCourse({ part, st, locks, active, after }) {
  const [playing, setPlaying] = useState(false);
  const deck = useMemo(() => finalDeck(part), [part]);
  const r = partResult(part, st);
  const fDone = finalPassed(part, st);
  const fOpen = true;
  const steps = part.skills.length + 1;
  const done = r.passed + (fDone ? 1 : 0);
  const mins = part.skills.reduce((a, s) => a + (s.minutes || 5), 0) + 4;
  const fCount = deck.quiz.length;
  const nextIdx = part.skills.findIndex((s) => !skillResult(s, st).passed);
  const next = nextIdx >= 0 ? part.skills[nextIdx] : null;
  const cont = next ? (locks.lessonOpen(next) ? { href: `#/skill/${next.id}`, label: `Continue: step ${nextIdx + 1}` } : null)
    : !fDone ? { play: true, label: `Continue: final check` } : after ? { href: `#${location.hash.split("#")[1] || "/modules"}#${after.id}`, label: "Next part" } : null;
  return (
    <section id={part.id} className="section cp" style={{ scrollMarginTop: 80 }}>
      <div className="part-head">
        <PartIcon part={part} size={48} />
        <div className="grow">
          <div className="faint small" style={{ fontWeight: 600 }}>{part.syllabus ? `MODULE ${part.syllabus}` : `PART ${part.number}`}</div>
          <h2>{part.title}</h2>
        </div>
      </div>
      <p className="muted">{part.blurb}</p>
      <div className="cp-meta">
        <span><ListChecks size={14} /> {steps} steps</span>
        <span><Clock3 size={14} /> About {mins} min</span>
        <span><Award size={14} /> Certificate</span>
        <span className="grow" />
        <b className="small">{done} of {steps} steps done</b>
      </div>
      <div className="cp-bar"><i style={{ width: `${(done / steps) * 100}%` }} /></div>
      <div className="cp-list">
        {part.skills.map((s) => {
          const sr = skillResult(s, st);
          const open = locks.lessonOpen(s);
          return (
            <a key={s.id} href={`#/skill/${s.id}`} className={`cp-row${open ? "" : " is-locked"}${s === next && open ? " is-current" : ""}`} aria-disabled={!open}>
              <span className="cp-ico"><BookOpen size={18} /></span>
              <span className="grow">
                <span className="cp-kind">Lesson{s.tasks.length ? " · Quiz" : ""} · {s.minutes || 5} min</span>
                <span className="cp-title">{s.title}</span>
              </span>
              {sr.attempted > 0 && !sr.passed && <span className="chip">{Math.round(sr.score * 100)}%</span>}
              <span className={`cp-state${sr.passed ? " ok" : ""}`}>{sr.passed ? <Check size={15} /> : open ? <ChevronRight size={18} /> : <Lock size={14} />}</span>
            </a>
          );
        })}
        <button className={`cp-row final${fOpen ? "" : " is-locked"}${!next && !fDone && fOpen ? " is-current" : ""}`} disabled={!fOpen} onClick={() => setPlaying(true)}>
          <span className="cp-ico"><Flag size={18} /></span>
          <span className="grow">
            <span className="cp-kind">Final check · 4 min</span>
            <span className="cp-title">{fCount} questions, pass with {deck.need}</span>
            {!fOpen && <span className="cp-kind">Pass every lesson above to unlock</span>}
          </span>
          <span className={`cp-state${fDone ? " ok" : ""}`}>{fDone ? <Check size={15} /> : fOpen ? <ChevronRight size={18} /> : <Lock size={14} />}</span>
        </button>
      </div>
      {active && cont && (
        <div className="cp-leads">
          <div className="cp-leads-h">Where it leads</div>
          <div className="cp-leads-row"><span className="cp-leads-n">{after ? 1 : <Award size={14} />}</span>
            <span><b>{after ? after.title : "Your certificate"}</b><span className="cp-leads-t">{after ? after.blurb : "Pass every part to verify these skills on your CV."}</span></span></div>
          {cont.play ? <button className="btn primary cp-cta" onClick={() => setPlaying(true)}>{cont.label}</button>
            : <a className="btn primary cp-cta" href={cont.href}>{cont.label}</a>}
        </div>
      )}
      {playing && fCount > 0 && <LessonPlayer deck={deck} onClose={() => setPlaying(false)}
        onFinish={({ right, total }) => total && savePath(finalKey(part), { score: right / total, at: Date.now() })} />}
    </section>
  );
}
