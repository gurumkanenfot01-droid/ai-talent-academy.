import { useEffect } from "react";
import { Check, Clock, Lock } from "lucide-react";
import { useLocks } from "../lib/useLocks.js";
import { NextStep } from "../components/Locked.jsx";
import { COURSES } from "../data/catalog.js";
import { useStore, skillResult, partResult } from "../lib/store.js";
import PartIcon from "../components/PartIcon.jsx";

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
      <div className="eyebrow">{course === "python" ? "Course" : "Curriculum"}</div>
      <h1 style={{ fontSize: "2.1rem", marginTop: 6 }}>{course === "python" ? c.title : `All ${c.modules.length} modules`}</h1>
      <p className="muted">
        {course === "python"
          ? "From zero coding experience to writing Python programs on your own. Every lesson has examples you can run in the browser and exercises that check your code. New parts are added as the course grows."
          : "Each module has a short lesson and practice tasks. Score 70% or more on a module to pass it and mark the skill as verified on your CV."}
        {" "}Lessons open one at a time: pass one to unlock the next.
      </p>
      <NextStep next={locks.next()} />
      {course === "python" && (
        <div className="card row wrap" style={{ marginTop: 16, gap: 14 }}>
          <span style={{ fontSize: "1.6rem" }} aria-hidden="true">🎬</span>
          <div className="grow small"><strong>New to coding? Use the learning tools in every lesson:</strong> pictures of each idea, <strong>Explain line by line</strong> in simple English, and <strong>Watch it run</strong>, an animated, step-by-step replay narrated by Pip (with voice).</div>
          <a className="btn sm" href="#/pictures">Open the picture guide</a>
        </div>
      )}
      {c.parts.map((part) => {
        const r = partResult(part, st);
        return (
          <section key={part.id} id={part.id} className="section" style={{ scrollMarginTop: 80 }}>
            <div className="part-head">
              <PartIcon part={part} size={48} />
              <div className="grow">
                <div className="faint small" style={{ fontWeight: 600 }}>{part.syllabus ? `MODULE ${part.syllabus}` : `PART ${part.number}`} · {r.passed}/{r.total} passed</div>
                <h2>{part.title}</h2>
              </div>
            </div>
            <p className="muted">{part.blurb}</p>
            <div className="stack">
              {part.skills.map((s) => {
                const sr = skillResult(s, st);
                const open = locks.lessonOpen(s);
                const cls = sr.passed ? "done" : sr.attempted ? "started" : open ? "" : "locked";
                return (
                  <a key={s.id} href={`#/skill/${s.id}`} className={`skill-row${open ? "" : " is-locked"}`} aria-disabled={!open}>
                    <span className={`mod-num ${cls}`}>{sr.passed ? <Check size={17} /> : open ? s.number : <Lock size={14} />}</span>
                    <div className="grow">
                      <div className="faint small" style={{ fontWeight: 600 }}>Lesson{s.tasks.length ? " · Quiz" : ""} · {s.minutes || 5} min</div>
                      <div style={{ fontWeight: 600 }}>{s.title}</div>
                      <div className="faint small">{s.summary}</div>
                    </div>
                    {sr.attempted > 0 && <span className={`chip ${sr.passed ? "ok" : ""}`}>{Math.round(sr.score * 100)}%</span>}
                  </a>
                );
              })}
            </div>
          </section>
        );
      })}
    </div>
  );
}
