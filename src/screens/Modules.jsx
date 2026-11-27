import { useEffect } from "react";
import { Check, Clock } from "lucide-react";
import { PARTS } from "../data/catalog.js";
import { useStore, skillResult, partResult } from "../lib/store.js";
import PartIcon from "../components/PartIcon.jsx";

export default function Modules() {
  const st = useStore();
  // #/modules#<part> scrolls to that part
  useEffect(() => {
    const id = location.hash.split("#")[2];
    if (id) document.getElementById(id)?.scrollIntoView({ block: "start" });
  }, []);

  return (
    <div className="page narrow">
      <div className="eyebrow">Curriculum</div>
      <h1 style={{ fontSize: "2.1rem", marginTop: 6 }}>All 40 modules</h1>
      <p className="muted">Each module has a short lesson and practice tasks. Score 70% or more on a module to pass it and mark the skill as verified on your CV.</p>
      {PARTS.map((part) => {
        const r = partResult(part, st);
        return (
          <section key={part.id} id={part.id} className="section" style={{ scrollMarginTop: 80 }}>
            <div className="part-head">
              <PartIcon part={part} size={48} />
              <div className="grow">
                <div className="faint small" style={{ fontWeight: 600 }}>PART {part.number} · {r.passed}/{r.total} passed</div>
                <h2>{part.title}</h2>
              </div>
            </div>
            <p className="muted">{part.blurb}</p>
            <div className="stack">
              {part.skills.map((s) => {
                const sr = skillResult(s, st);
                const cls = sr.passed ? "done" : sr.attempted ? "started" : "";
                return (
                  <a key={s.id} href={`#/skill/${s.id}`} className="skill-row">
                    <span className={`mod-num ${cls}`}>{sr.passed ? <Check size={17} /> : s.number}</span>
                    <div className="grow">
                      <div style={{ fontWeight: 600 }}>{s.title}</div>
                      <div className="faint small">{s.summary}</div>
                    </div>
                    <span className="faint small row" style={{ gap: 4 }}><Clock size={13} />{s.minutes}m</span>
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
