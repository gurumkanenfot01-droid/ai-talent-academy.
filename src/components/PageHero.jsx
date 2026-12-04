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

// Modern compact page header: a gradient icon tile in the step's colour, eyebrow, big title, short intro,
// stats as pills and optional actions. Same props as before, so every page updates at once.
export default function PageHero({ eyebrow, title, text, stats, children }) {
  const [, Main] = ARTS.find(([re]) => re.test(eyebrow || "")) || ARTS.find(([re]) => re.test(title || "")) || [null, Sparkles];
  return (
    <header className="mh">
      <span className="mh-ico" aria-hidden="true"><Main size={26} strokeWidth={1.9} /></span>
      <div className="mh-in">
        {eyebrow && <div className="mh-eye">{eyebrow}</div>}
        <h1>{title}</h1>
        {text && <p>{text}</p>}
        {stats?.length > 0 && <div className="mh-stats">{stats.map(([v, l]) => <span key={l}><b>{v}</b> {l}</span>)}</div>}
        {children && <div className="mh-actions">{children}</div>}
      </div>
    </header>
  );
}
