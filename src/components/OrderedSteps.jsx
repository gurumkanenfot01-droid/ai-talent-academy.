// A numbered "do these in order" list built from learning-path steps (done / up next / locked).
import { CheckCircle2, Lock, Play, ArrowRight } from "lucide-react";

export function OrderedSteps({ title, steps, note }) {
  let firstOpen = steps.find((s) => s.status !== "done");
  return (
    <section className="card ordered">
      <div className="row"><h2 className="grow" style={{ fontSize: "1.2rem" }}>{title}</h2><span className="small faint">{steps.filter((s) => s.status === "done").length}/{steps.length} done</span></div>
      {note && <p className="small muted" style={{ margin: "4px 0 0" }}>{note}</p>}
      <ol className="ordered-list">
        {steps.map((s, k) => {
          const next = s === firstOpen;
          const cls = s.status === "done" ? "done" : next ? "next" : s.status === "locked" ? "locked" : "open";
          const inner = (
            <>
              <span className={`ordered-n ${cls}`}>{cls === "done" ? <CheckCircle2 size={16} /> : cls === "locked" ? <Lock size={13} /> : k + 1}</span>
              <span className="grow"><b>{s.title}</b><span className="small muted">{s.meta}</span></span>
              {cls === "next" ? <span className="btn primary sm"><Play size={13} /> Start</span> : cls !== "locked" ? <ArrowRight size={16} className="faint" /> : null}
            </>
          );
          return <li key={s.id}>{cls === "locked" ? <div className="ordered-row locked">{inner}</div> : <a className={`ordered-row ${cls}`} href={s.href}>{inner}</a>}</li>;
        })}
      </ol>
    </section>
  );
}
