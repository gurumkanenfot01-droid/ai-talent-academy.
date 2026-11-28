// "My path": the whole academy as one ordered journey. Stages → numbered steps, each done / up next / locked.
import { useMemo } from "react";
import { CheckCircle2, Lock, ArrowRight, Play, Circle, Flag } from "lucide-react";
import { programState } from "../program/program.js";
import { useStore } from "../lib/store.js";
import { useCvLab } from "../cvlab/storage.js";
import { useInterview } from "../interview/storage.js";
import { useAuth } from "../lib/auth.js";

export function useProgram() {
  const st = useStore();
  const lab = useCvLab();
  const iv = useInterview();
  const auth = useAuth();
  const teacher = auth.profile?.role === "teacher";
  return useMemo(() => programState({ st, lab, iv }, teacher), [st, lab, iv, teacher]);
}

// Compact "continue" card used on Home and at the top of hubs.
export function ContinueCard({ title = "Your next step" }) {
  const p = useProgram();
  const stage = p.stages.find((s) => s.steps.includes(p.stages.flatMap((x) => x.steps).find((x) => x.id === p.current?.id)));
  if (!p.current) return (
    <a className="card prog-next done" href="#/program"><Flag size={22} /><span className="grow"><b>You've completed the whole path!</b><span className="small muted">Keep practising and apply on more platforms.</span></span><ArrowRight size={18} /></a>
  );
  const n = p.stages.flatMap((s) => s.steps.filter((x) => !x.optional)).findIndex((x) => x.id === p.current.id) + 1;
  return (
    <a className="card prog-next" href={p.current.href}>
      <span className="prog-next-n">{n}</span>
      <span className="grow">
        <span className="prog-kicker">{title} · {stage?.title} · step {n} of {p.total}</span>
        <b className="prog-next-title">{p.current.title}</b>
        <span className="small muted">{p.current.meta}</span>
        <span className="prog-bar"><i style={{ width: `${p.pct * 100}%` }} /></span>
      </span>
      <span className="btn primary sm prog-go"><Play size={14} /> Continue</span>
    </a>
  );
}

export default function Program() {
  const p = useProgram();
  let n = 0;
  return (
    <div className="page narrow">
      <div className="eyebrow">My path</div>
      <h1 style={{ marginTop: 8 }}>Your learning path, step by step</h1>
      <p className="muted">Everything in the academy, in the order to do it. Finish each step to unlock the next. You can always go back to anything you've done.</p>
      <div className="card prog-overall">
        <div className="row"><b className="grow">{p.done} of {p.total} steps complete</b><span className="prog-pct">{Math.round(p.pct * 100)}%</span></div>
        <div className="prog-bar big"><i style={{ width: `${p.pct * 100}%` }} /></div>
      </div>
      {p.current && <div style={{ marginTop: 14 }}><ContinueCard /></div>}

      <ol className="prog-stages">
        {p.stages.map((stage, si) => {
          const stDone = stage.done === stage.total;
          return (
            <li key={stage.id} className={`prog-stage${stDone ? " done" : ""}`}>
              <div className="prog-stage-head">
                <span className="prog-stage-n">{stDone ? <CheckCircle2 size={20} /> : si + 1}</span>
                <div className="grow"><div className="prog-kicker">Stage {si + 1} · {stage.done}/{stage.total} done</div><h2>{stage.title}</h2><p className="small muted" style={{ margin: "4px 0 0" }}>{stage.blurb}</p></div>
              </div>
              <ol className="prog-steps">
                {stage.steps.map((s) => {
                  if (!s.optional) n++;
                  const Icon = s.status === "done" ? CheckCircle2 : s.status === "locked" ? Lock : Circle;
                  const body = (
                    <>
                      <span className={`prog-step-ico ${s.status}`}>{s.status === "current" ? <Play size={14} /> : <Icon size={s.status === "done" ? 18 : 15} />}</span>
                      <span className="grow">
                        <span className="prog-step-n">{s.optional ? "Optional" : `Step ${n}`}{s.status === "current" ? " · Up next" : ""}</span>
                        <span className="prog-step-title">{s.title}</span>
                        <span className="small muted">{s.meta}</span>
                        {s.status !== "done" && s.pct > 0 && <span className="prog-bar"><i style={{ width: `${s.pct * 100}%` }} /></span>}
                      </span>
                      {s.status === "locked" ? <span className="small faint">Finish the steps above</span> : <ArrowRight size={17} className="faint" />}
                    </>
                  );
                  return <li key={s.id}>{s.status === "locked" ? <div className={`prog-step ${s.status}`} aria-disabled="true">{body}</div> : <a className={`prog-step ${s.status}`} href={s.href}>{body}</a>}</li>;
                })}
              </ol>
            </li>
          );
        })}
      </ol>
    </div>
  );
}
