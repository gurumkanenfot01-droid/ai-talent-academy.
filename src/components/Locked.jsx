import { Lock, ArrowRight } from "lucide-react";

// Shown instead of a page that isn't unlocked yet.
export default function Locked({ title, reason, href, action }) {
  return (
    <div className="card locked-card">
      <span className="locked-ico"><Lock size={26} /></span>
      <h2>{title}</h2>
      <p className="muted">{reason}</p>
      {href && <a className="btn primary" href={href}>{action} <ArrowRight size={16} /></a>}
    </div>
  );
}

export function NextStep({ next }) {
  if (!next) return null;
  return (
    <a className="next-step" href={next.href}>
      <span className="next-step-tag">Your next step</span>
      <span className="grow">{next.label}</span>
      <ArrowRight size={18} />
    </a>
  );
}
