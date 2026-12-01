// A section banner in the step's colours: title, intro, optional stats, and a clean icon illustration
// (no stock photos), so every page header looks consistent and product-like.
import { GraduationCap, Target, ClipboardCheck, Mic, Briefcase, FileText, Sparkles, BookOpen, CheckCircle2, Star, Award, Users, Wallet, Route, Share2, ShieldCheck, Code2, BarChart3, MessageSquare, Lightbulb } from "lucide-react";
import { PHOTOS } from "../visual/photos.js";

export const photoUrl = (theme, k = 0) => { const l = PHOTOS[theme]; return l?.length ? `photos/${l[k % l.length][0]}` : null; };

// Pick the illustration from the page's eyebrow (its step), e.g. "Step 2 of 5 · Practice".
const ARTS = [
  [/cv|resume/i, FileText, [CheckCircle2, Star, Sparkles]],
  [/linkedin/i, Share2, [Users, Star, CheckCircle2]],
  [/earn|pay/i, Wallet, [BarChart3, Star, CheckCircle2]],
  [/certificate/i, Award, [Star, CheckCircle2, Sparkles]],
  [/platform|pathway/i, Route, [Briefcase, CheckCircle2, Star]],
  [/set ?up/i, ShieldCheck, [CheckCircle2, Star, Sparkles]],
  [/python|coding|code/i, Code2, [CheckCircle2, Lightbulb, Sparkles]],
  [/practi/i, Target, [CheckCircle2, Star, Sparkles]],
  [/test|assess/i, ClipboardCheck, [CheckCircle2, Award, Star]],
  [/interview/i, Mic, [MessageSquare, CheckCircle2, Star]],
  [/hired|career/i, Briefcase, [FileText, Award, CheckCircle2]],
  [/learn|skill|intro|start/i, GraduationCap, [BookOpen, Lightbulb, CheckCircle2]],
  [/community|group|ask/i, Users, [MessageSquare, Star, Sparkles]],
];

export default function PageHero({ eyebrow, title, text, stats, children, accent = "teal" }) {
  const [, Main, chips] = ARTS.find(([re]) => re.test(eyebrow || "")) || ARTS.find(([re]) => re.test(title || "")) || [null, Sparkles, [Star, CheckCircle2, Lightbulb]];
  return (
    <header className={`page-hero accent-${accent} with-art`}>
      <div className="page-hero-in">
        {eyebrow && <div className="page-hero-eyebrow">{eyebrow}</div>}
        <h1>{title}</h1>
        {text && <p>{text}</p>}
        {stats?.length > 0 && (
          <div className="page-hero-stats">
            {stats.map(([v, l]) => <div key={l}><b>{v}</b><span>{l}</span></div>)}
          </div>
        )}
        {children && <div className="page-hero-actions">{children}</div>}
      </div>
      <div className="ph-art" aria-hidden="true">
        <span className="ph-ring r1" /><span className="ph-ring r2" />
        <span className="ph-main"><Main size={54} strokeWidth={1.6} /></span>
        {chips.map((C, i) => <span key={i} className={`ph-chip c${i}`}><C size={18} /></span>)}
      </div>
    </header>
  );
}
