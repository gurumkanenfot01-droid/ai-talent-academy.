// One role's skills in one place: every lesson open, a recommended order, progress, and that role's
// practice, interview and test.
import { Sparkles, Scale, Tags, BarChart3, PenLine, Languages, GraduationCap, Code2, Cpu, Headphones, ShieldCheck, CheckCircle2, Circle, PlayCircle, ArrowRight, ArrowLeft, Target } from "lucide-react";
import { trackById, trackSkills } from "../../data/roleTracks.js";
import { useEffect } from "react";
import { useStore, skillResult, savePath, getState } from "../../lib/store.js";
import PageHero from "../../components/PageHero.jsx";
import LectureVideos from "../../components/LectureVideos.jsx";

export const TRACK_ICONS = { Sparkles, Scale, Tags, BarChart3, PenLine, Languages, GraduationCap, Code2, Cpu, Headphones, ShieldCheck };

export function trackProgress(t, st) {
  const skills = trackSkills(t);
  const passed = skills.filter((s) => skillResult(s, st).passed).length;
  return { skills, passed, pct: skills.length ? passed / skills.length : 0, next: skills.find((s) => !skillResult(s, st).passed) };
}

export default function RoleTrack({ id }) {
  const st = useStore();
  const t = trackById[id];
  useEffect(() => { if (t && !getState().path?.[`seen:role-${id}`]) savePath(`seen:role-${id}`, Date.now()); }, [id]); // eslint-disable-line react-hooks/exhaustive-deps
  if (!t) return <div className="card" style={{ marginTop: 16 }}>That track doesn't exist. <a href="#/classroom">Back to Learn</a></div>;
  const p = trackProgress(t, st);
  return (
    <div style={{ marginTop: 16 }}>
      <a href="#/classroom" className="btn ghost sm"><ArrowLeft size={16} /> Learn</a>
      <div style={{ marginTop: 10 }}>
        <PageHero eyebrow={`Skills for ${t.who.toLowerCase().startsWith("anyone") ? "everyone" : "this role"}`} title={t.name} photo={t.photo} text={`${t.blurb} For: ${t.who}.`}
          stats={[[`${p.passed}/${p.skills.length}`, "lessons passed"], [`${Math.round(p.pct * 100)}%`, "complete"]]}>
          {p.next && <a className="btn primary" href={`#/skill/${p.next.id}`}><PlayCircle size={16} /> {p.passed ? "Continue" : "Start"}: {p.next.title}</a>}
        </PageHero>
      </div>
      <div style={{ marginTop: 16 }}><LectureVideos lectureKey={`track:${t.id}`} /></div>
      <section className="card stack" style={{ marginTop: 16 }}>
        <div className="row"><h2 className="grow" style={{ fontSize: "1.2rem" }}>Lessons</h2><span className="small faint">All open · recommended order</span></div>
        <ol className="track-list">
          {p.skills.map((s, k) => {
            const r = skillResult(s, st);
            return (
              <li key={s.id}><a href={`#/skill/${s.id}`} className={`track-row${r.passed ? " done" : s === p.next ? " next" : ""}`}>
                <span className="track-n">{r.passed ? <CheckCircle2 size={18} /> : k + 1}</span>
                <span className="grow"><b>{s.title}</b><span className="small muted">{s.summary}</span><span className="small faint">{s.part?.title} · {s.tasks.length} tasks{r.attempted ? ` · best ${Math.round((r.score || 0) * 100)}%` : ""}</span></span>
                {s === p.next ? <span className="btn primary sm">Start</span> : r.passed ? <span className="chip ok-chip">Passed</span> : <ArrowRight size={16} className="faint" />}
              </a></li>
            );
          })}
        </ol>
      </section>
      <section className="card stack" style={{ marginTop: 16 }}>
        <div className="row"><Target size={20} color="var(--brand)" /><h2 className="grow" style={{ fontSize: "1.2rem" }}>Practise for this role</h2></div>
        <div className="row wrap" style={{ gap: 8 }}>{t.links.map(([label, href]) => <a key={href + label} className="btn" href={href}>{label} <ArrowRight size={14} /></a>)}</div>
      </section>
    </div>
  );
}
