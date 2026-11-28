// The scan you watch: the CV's lines pass under a scanning beam while each check group reports its result.
import { useEffect, useState } from "react";
import { CheckCircle2, Loader2, ScanLine } from "lucide-react";
import { READY } from "../../cvlab/scan.js";

export default function CvScanner({ version, onDone }) {
  const r = version.report;
  const bands = r.quality.bands;
  const stages = [
    ["Reading your CV", `${r.stats.words} words`],
    ["Finding sections", `${r.stats.roles} role(s), ${r.stats.qualifications} qualification(s)`],
    ...bands.map((b) => [`Checking ${b.name.toLowerCase()}`, `${b.score}%`]),
    ["Matching AI-training roles", r.alignment?.[0] ? `best: ${r.alignment[0].name} (${r.alignment[0].score}%)` : "done"],
  ];
  const [step, setStep] = useState(0);
  const [shown, setShown] = useState(0);
  const lines = version.text.split("\n").map((l) => l.trim()).filter(Boolean).slice(0, 40);
  useEffect(() => {
    if (step < stages.length) { const t = setTimeout(() => setStep(step + 1), 420); return () => clearTimeout(t); }
    const target = r.quality.overall;
    if (shown < target) { const t = setTimeout(() => setShown(Math.min(target, shown + Math.max(1, Math.round((target - shown) / 6)))), 30); return () => clearTimeout(t); }
    const t = setTimeout(onDone, 1100); return () => clearTimeout(t);
  }, [step, shown]); // eslint-disable-line react-hooks/exhaustive-deps
  const done = step >= stages.length;
  return (
    <section className="card cv-scanner" aria-live="polite">
      <div className="cv-scanner-doc" aria-hidden="true">
        <div className="cv-scanner-lines" style={{ transform: `translateY(-${Math.min(step / stages.length, 1) * 45}%)` }}>{lines.map((l, k) => <div key={k}>{l}</div>)}</div>
        {!done && <div className="cv-beam" />}
      </div>
      <div className="cv-scanner-side">
        <div className="row" style={{ gap: 8 }}><ScanLine size={18} color="var(--brand)" /><b>Scanning your CV</b></div>
        <ol className="cv-stages">
          {stages.map(([label, res], k) => (
            <li key={label} className={k < step ? "done" : k === step ? "now" : ""}>
              {k < step ? <CheckCircle2 size={16} /> : k === step ? <Loader2 size={16} className="spin" /> : <span className="cv-dot" />}
              <span className="grow">{label}</span>{k < step && <span className="small faint">{res}</span>}
            </li>
          ))}
        </ol>
        {done && <div className="cv-scanner-score"><b style={{ color: shown >= READY ? "var(--ok)" : shown >= 75 ? "var(--c-amber, #D97706)" : "var(--coral)" }}>{shown}</b><span>/100 · {shown >= READY ? "ready to send" : `${READY - shown} points to ${READY}`}</span></div>}
      </div>
    </section>
  );
}
