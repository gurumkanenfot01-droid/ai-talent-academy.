import { Tags, ScanSearch, PenLine, GraduationCap, Code2, BarChart3, Cpu, Briefcase, Sparkles } from "lucide-react";
const ICONS = { Tags, ScanSearch, PenLine, GraduationCap, Code2, BarChart3, Cpu, Briefcase, Sparkles };
export const partColor = (part) => `var(--c-${part.color})`;
export default function PartIcon({ part, size = 44 }) {
  const I = ICONS[part.icon] || Tags;
  return <span className="swatch" style={{ background: partColor(part), width: size, height: size, borderRadius: size * 0.3 }}><I size={size * 0.5} /></span>;
}
