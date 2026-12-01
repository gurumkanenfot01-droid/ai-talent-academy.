// Step 5 of the journey: Get hired. Everything needed to apply, in order.
import { FileText, Files, Share2, ShieldCheck, Route, ListChecks, Award, ArrowRight, CheckCircle2, Globe, Wallet } from "lucide-react";
import PageHero from "../components/PageHero.jsx";
import { useStore } from "../lib/store.js";
import { pathwayProgress } from "../pathway/progress.js";

export default function Hired() {
  const st = useStore();
  const cvScore = st.path?.["cvlab:score"]?.best ?? null;
  const tracker = (st.kit?.tracker || []).length;
  const pw = pathwayProgress(st);
  const items = [
    [FileText, "Fix your CV to 90+", "Upload your CV: a strict 100-point scan, one-tap fixes, then download it as Word or PDF.", "#/cvlab", cvScore != null ? `Last score ${Math.round(cvScore * 100)}` : null],
    [Files, "See 12 sample CVs", "Strong CVs for 12 AI-training roles to copy the structure from.", "#/cvlab/samples", null],
    [Share2, "Optimise your LinkedIn", "Headline, About and skills that recruiters search for, written with you.", "#/linkedin", null],
    [ShieldCheck, "Set up honestly", "Device, ID, payment and a quiet place to work: the checklist platforms expect.", "#/setup", null],
    [Route, "Apply to the platforms", "Mercor → micro1 → Handshake AI → Outlier and 80+ more, each with its own tasks and readiness check.", "#/pathway", `${Math.round(pw.pct * 100)}% ready`],
    [ListChecks, "Track your applications", "Where you applied, status, follow-up dates and ready-made messages.", "#/setup/tracker", tracker ? `${tracker} tracked` : null],
    [Award, "Share verified certificates", "Each has a QR code and verify link; add them to LinkedIn with one tap.", "#/certificates", null],
    [Wallet, "Know what you can earn", "Reported pay by platform, an earnings calculator, getting paid and tax basics.", "#/earnings", null],
    [Globe, "Publish your portfolio", "A public page with your badges, certificates, scores and work samples to send to recruiters.", "#/profile", null],
  ];
  return (
    <div className="page">
      <PageHero eyebrow="Step 5 of 5 · Get hired" title="Get hired on AI-training platforms" photo="career" accent="teal"
        text="You've learned, practised, tested and rehearsed your interview. Now make your CV and profile strong and apply, in this order." />
      <ol className="hired-list">
        {items.map(([I, t, d, h, meta], i) => (
          <li key={h}>
            <a className="card hired-card" href={h}>
              <span className="hired-n" aria-hidden="true">{i + 1}</span>
              <span className="hired-ico"><I size={22} /></span>
              <span className="grow"><b>{t}</b><span className="small muted">{d}</span>{meta && <span className="hired-meta"><CheckCircle2 size={13} /> {meta}</span>}</span>
              <ArrowRight size={18} className="faint" />
            </a>
          </li>
        ))}
      </ol>
      <div className="card hired-tip">
        <b>Not ready to apply yet?</b>
        <span className="small muted">Go back a step: <a href="#/interviews">4 · Interview</a> to rehearse, or <a href="#/assessments">3 · Test yourself</a> to check your level.</span>
      </div>
    </div>
  );
}
