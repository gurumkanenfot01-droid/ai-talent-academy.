// Step 1 (Learn) arranged as a library of SUBJECTS, not levels:
//   Start here · AI-training skills · Python & coding · By job role
// Each subject lists its courses; each course opens to show every lesson (and its final check) right there.
import { useEffect, useMemo, useState } from "react";
import { Compass, Sparkles, Code2, Briefcase, ChevronDown, Check, ChevronRight, Flag, Play, Terminal, ArrowRight, BookOpen, Clock3, BookMarked, Layers } from "lucide-react";
import { PARTS, PY_PARTS } from "../../data/catalog.js";
import { skillResult, savePath } from "../../lib/store.js";
import { INTRO, introDone, introProgress } from "../../data/intro.js";
import { CORE, GROUPS } from "../../core/index.js";
import { ROLE_TRACKS, CODING_TRACKS } from "../../data/roleTracks.js";
import { TRACK_ICONS, trackProgress } from "./RoleTrack.jsx";
import PartIcon from "../../components/PartIcon.jsx";
import LessonPlayer from "../../components/lesson/LessonPlayer.jsx";
import { finalDeck } from "../../lesson/decks.js";
import { CODE_GROUPS } from "../CodeGym.jsx";

const partById = (id) => PARTS.find((p) => p.id === id);
const finalKey = (part) => `final:${part.id}`;
const finalPassed = (part, st) => (st.path?.[finalKey(part)]?.best ?? 0) >= 0.6;
const corePassed = (st, s) => (st.path?.[s.id]?.best ?? 0) >= 1;

// --- course builders: every course is { id, title, sub, icon, lessons[], part? } ---
const fromPart = (part, st, label) => ({
  id: part.id, part, title: part.title, blurb: part.blurb,
  sub: label, icon: <PartIcon part={part} size={44} />,
  minutes: part.skills.reduce((a, s) => a + (s.minutes || 5), 0),
  lessons: part.skills.map((s) => { const r = skillResult(s, st); return { id: s.id, title: s.title, href: `#/skill/${s.id}`, done: r.passed, score: r.attempted ? r.score : null, mins: s.minutes || 5 }; }),
});
const introCourse = (st) => ({
  id: "intro", title: "Introduction to AI and AI-training work", sub: "Start here", blurb: "What AI is, how models are trained, why they need people, the jobs and tasks, the skills, and how platforms hire.",
  icon: <span className="ll-ico" style={{ background: "linear-gradient(135deg,#6D28D9,#2563EB)" }}><Compass size={22} /></span>, minutes: INTRO.length * 6,
  lessons: [...INTRO.map((c, i) => ({ id: c.id, title: `${i + 1}. ${c.title}`, href: `#/intro/${c.id}`, done: introDone(st, c.id), mins: 6 })), { id: "glossary", title: "Glossary of AI terms", href: "#/intro/glossary", done: introProgress(st).pct >= 1, mins: 5, extra: true }],
});
const coreCourse = (g, st, k) => ({
  id: `core-${g.id}`, title: g.title, sub: `Core skills ${k * 10 + 1}–${k * 10 + 10}`, blurb: g.blurb,
  icon: <span className="ll-ico" style={{ background: ["linear-gradient(135deg,#0F766E,#0891B2)", "linear-gradient(135deg,#C2410C,#DB2777)", "linear-gradient(135deg,#4338CA,#7C3AED)"][k] }}><Layers size={22} /></span>, minutes: 60,
  lessons: CORE.filter((s) => s.group === g.id).map((s) => ({ id: s.id, title: `${s.n}. ${s.title}`, href: `#/core/${s.n}`, done: corePassed(st, s), mins: 6 })),
});

const PY_STAGES = [
  { title: "Beginner", text: "No coding experience needed. Set up, write your first programs, and use AI as your coding buddy.", from: 1, to: 14 },
  { title: "Intermediate", text: "Real programs: AI scripts, errors, files, classes, libraries, algorithms and automation.", from: 15, to: 21 },
  { title: "Advanced", text: "Databases and SQL, APIs, web apps, testing, data analysis and machine learning.", from: 22, to: 28 },
  { title: "Professional", text: "AI coding workflows, Git and GitHub, and capstone projects for your portfolio.", from: 29, to: 31 },
];

const STAGE_COLORS = ["linear-gradient(135deg,#0EA5E9,#2563EB)", "linear-gradient(135deg,#2563EB,#7C3AED)", "linear-gradient(135deg,#7C3AED,#DB2777)", "linear-gradient(135deg,#1E293B,#2563EB)"];
const stageCourse = (g, k, st) => {
  const parts = PY_PARTS.filter((p) => p.number >= g.from && p.number <= g.to);
  const sections = parts.map((p) => ({ part: p, title: `Module ${p.number}: ${p.title}`, lessons: fromPart(p, st).lessons }));
  return {
    id: `py-stage-${k + 1}`, title: `Python ${g.title}`, sub: `Python · Stage ${k + 1} · Modules ${g.from}–${g.to}`, blurb: g.text, sections,
    icon: <span className="ll-ico" style={{ background: STAGE_COLORS[k] }}><Code2 size={22} /></span>,
    minutes: parts.reduce((a, p) => a + p.skills.reduce((b, s) => b + (s.minutes || 5), 0), 0), lessons: sections.flatMap((x) => x.lessons),
  };
};

export const SUBJECTS = [
  { id: "start", title: "Start here", icon: Compass, color: "#6D28D9", text: "What AI-training work is, plus the 30 basic skills every platform checks." },
  { id: "skills", title: "AI-training skills", icon: Sparkles, color: "#0F766E", text: "Labelling, judging and ranking AI answers, writing, your field, and platform work." },
  { id: "coding", title: "Python & coding", icon: Code2, color: "#2563EB", text: "Python from zero to AI apps, plus coding, data and AI-development skills." },
  { id: "roles", title: "By job role", icon: Briefcase, color: "#C2410C", text: "Only the lessons for the job you want." },
];

function subjectCourses(id, st) {
  if (id === "start") return [{ courses: [introCourse(st), ...GROUPS.map((g, k) => coreCourse(g, st, k))] }];
  if (id === "skills") return [
    { title: "Core AI-training work", text: "The work platforms pay for most. Start with these two.", courses: ["annotation", "evaluation"].map((p) => fromPart(partById(p), st, `AI skills · Part ${partById(p).number}`)) },
    { title: "Writing and your field", text: "For the higher-paid writing and expert projects.", courses: ["writing", "expertise"].map((p) => fromPart(partById(p), st, `AI skills · Part ${partById(p).number}`)) },
    { title: "Working on platforms", text: "Guidelines, quality scores, remote work and your platform profile.", courses: [fromPart(partById("professional"), st, "AI skills · Part 8")] },
  ];
  if (id === "coding") return [
    { title: "Python: Beginner to Advanced", text: "One course in four stages. Each stage opens to show its modules and lessons.", courses: PY_STAGES.map((g, k) => stageCourse(g, k, st)) },
    { title: "Coding for AI work", text: "The technical skills AI companies hire for: reviewing AI code, SQL, data analysis and building AI apps.", courses: ["coding", "data", "ai-dev"].map((p) => fromPart(partById(p), st, `AI skills · Part ${partById(p).number}`)) },
  ];
  return [];
}
const pctOf = (courses) => { const ls = courses.flatMap((c) => c.lessons); return ls.length ? ls.filter((l) => l.done).length / ls.length : 0; };
export function subjectProgress(id, st) {
  if (id === "roles") { const ts = [...ROLE_TRACKS, ...CODING_TRACKS].map((t) => trackProgress(t, st)); return Math.max(0, ...ts.map((p) => p.pct)); }
  return pctOf(subjectCourses(id, st).flatMap((g) => g.courses));
}

function CourseBlock({ c, st, open, onToggle }) {
  const [playing, setPlaying] = useState(null);
  const sections = c.sections || [{ part: c.part, lessons: c.lessons }];
  const deck = useMemo(() => (playing ? finalDeck(playing) : null), [playing]);
  const finals = sections.filter((x) => x.part);
  const done = c.lessons.filter((l) => l.done).length;
  const fDone = finals.filter((x) => finalPassed(x.part, st)).length;
  const total = c.lessons.length + finals.length;
  const got = done + fDone;
  const next = c.lessons.find((l) => !l.done);
  const nextFinal = !next && finals.find((x) => !finalPassed(x.part, st));
  const complete = got === total;
  const many = sections.length > 1;
  return (
    <article id={`c-${c.id}`} className={`card ll-course${open ? " open" : ""}${complete ? " done" : ""}`}>
      <button className="ll-head" onClick={onToggle} aria-expanded={open}>
        {c.icon}
        <span className="grow ll-head-t">
          <span className="ll-sub">{c.sub}</span>
          <b>{c.title}</b>
          <span className="ll-meta">{many && <>{sections.length} modules<span aria-hidden="true">·</span></>}<BookOpen size={13} /> {c.lessons.length} lessons<span aria-hidden="true">·</span><Clock3 size={13} /> ~{c.minutes >= 120 ? `${Math.round(c.minutes / 60)} h` : `${c.minutes} min`}{got > 0 && <><span aria-hidden="true">·</span><b className={complete ? "ll-okt" : ""}>{complete ? "Completed" : `${got}/${total} done`}</b></>}</span>
          <span className="ll-bar" aria-hidden="true"><i style={{ width: `${(got / total) * 100}%` }} /></span>
        </span>
        <ChevronDown size={20} className="ll-chev" />
      </button>
      {open && <div className="ll-body">
        {c.blurb && <p className="small muted" style={{ margin: "0 0 10px" }}>{c.blurb}</p>}
        {sections.map((sec, k) => (
          <div key={k} className={many ? "ll-mod" : ""}>
            {many && <div className="ll-mod-h">{sec.title}</div>}
            <ol className="ll-lessons">
              {sec.lessons.map((l, i) => (
                <li key={l.id}><a href={l.href} className={l === next ? "now" : ""}>
                  <span className={`ll-dot${l.done ? " ok" : ""}`}>{l.done ? <Check size={14} /> : l.extra ? <BookMarked size={13} /> : i + 1}</span>
                  <span className="grow">{l.title.replace(/^\d+\.\s/, "")}{l === next && <span className="ll-next">Up next</span>}</span>
                  {l.score != null && !l.done && <span className="chip">{Math.round(l.score * 100)}%</span>}
                  <span className="small faint">{l.mins} min</span>
                  <ChevronRight size={16} className="faint" />
                </a></li>
              ))}
              {sec.part && <li><button className={nextFinal === sec ? "now" : ""} onClick={() => setPlaying(sec.part)}>
                <span className={`ll-dot final${finalPassed(sec.part, st) ? " ok" : ""}`}>{finalPassed(sec.part, st) ? <Check size={14} /> : <Flag size={13} />}</span>
                <span className="grow">{many ? "Module check" : "Final check"}</span>
                <span className="small faint">4 min</span>
                <ChevronRight size={16} className="faint" />
              </button></li>}
            </ol>
          </div>
        ))}
        <div className="row" style={{ marginTop: 12 }}>
          {next ? <a className="btn primary sm" href={next.href}><Play size={14} /> {done ? "Continue" : "Start"}: {next.title.replace(/^\d+\.\s/, "")}</a>
            : nextFinal ? <button className="btn primary sm" onClick={() => setPlaying(nextFinal.part)}><Flag size={14} /> Take the {many ? "module" : "final"} check</button>
            : <span className="small ll-okt"><Check size={14} /> You finished this course</span>}
        </div>
      </div>}
      {playing && deck && deck.quiz.length > 0 && <LessonPlayer deck={deck} onClose={() => setPlaying(null)}
        onFinish={({ right, total: t }) => t && savePath(finalKey(playing), { score: right / t, at: Date.now() })} />}
    </article>
  );
}

function CodingExercises({ st }) {
  const all = CODE_GROUPS.flatMap((g) => g.tasks);
  const solved = all.filter((t) => (st.tasks?.[t.id]?.score ?? 0) >= 0.7).length;
  const next = CODE_GROUPS.find((g) => g.tasks.some((t) => (st.tasks?.[t.id]?.score ?? 0) < 0.7)) || CODE_GROUPS[0];
  return (
    <a className="card ll-code" href={`#/practice/code/${next.id}`}>
      <span className="ll-ico" style={{ background: "linear-gradient(135deg,#1E293B,#2563EB)" }}><Terminal size={22} /></span>
      <span className="grow"><b>Coding exercises: {all.length} problems with automatic tests</b>
        <span className="small muted">Write real Python and SQL in your browser and see which tests pass. {solved} solved · next set: {next.title}</span></span>
      <ArrowRight size={18} />
    </a>
  );
}

function RoleCards({ st }) {
  const card = (t) => {
    const I = TRACK_ICONS[t.icon] || Sparkles; const p = trackProgress(t, st);
    return (
      <a key={t.id} href={`#/classroom/role/${t.id}`} className="card track-card">
        <span className="track-ico"><I size={20} /></span>
        <span className="grow"><b>{t.name}</b><span className="small muted">{t.who}</span>
          <span className="row" style={{ gap: 8, marginTop: 8 }}><span className="bar grow"><i style={{ width: `${p.pct * 100}%` }} /></span><span className="small faint">{p.passed}/{p.skills.length}</span></span></span>
        <ArrowRight size={16} className="faint" />
      </a>
    );
  };
  return (
    <>
      <div className="ll-group"><h3>AI-training roles</h3><p className="small muted">Pick the job you want: you'll see only its lessons, in order, with its practice, test and interview.</p></div>
      <div className="grid g2">{ROLE_TRACKS.map(card)}</div>
      <div className="ll-group"><h3>Coding roles</h3><p className="small muted">For programmers and data people.</p></div>
      <div className="grid g2">{CODING_TRACKS.map(card)}</div>
    </>
  );
}

export default function LearnLibrary({ st, tab, focus }) {
  const sub = SUBJECTS.find((s) => s.id === tab) || SUBJECTS[0];
  const groups = useMemo(() => subjectCourses(sub.id, st), [sub.id, st]);
  const courses = groups.flatMap((g) => g.courses);
  const firstOpen = (courses.find((c) => c.lessons.some((l) => l.done) && c.lessons.some((l) => !l.done)) || courses.find((c) => c.lessons.some((l) => !l.done)) || courses[0])?.id;
  const [openIds, setOpen] = useState(() => new Set([focus || firstOpen]));
  useEffect(() => { setOpen(new Set([focus || firstOpen])); }, [sub.id, focus]); // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => { if (focus) setTimeout(() => document.getElementById(`c-${focus}`)?.scrollIntoView({ block: "start", behavior: "smooth" }), 60); }, [focus]);
  const toggle = (id) => setOpen((s) => { const n = new Set(s); n.has(id) ? n.delete(id) : n.add(id); return n; });
  const nextLesson = courses.flatMap((c) => c.lessons).find((l) => !l.done);
  return (
    <>
      <nav className="ll-tabs" aria-label="Subjects">
        {SUBJECTS.map((s) => { const I = s.icon; const p = subjectProgress(s.id, st); return (
          <a key={s.id} href={`#/classroom/${s.id}`} className={`ll-tab${s === sub ? " on" : ""}`} style={{ "--c": s.color }} aria-current={s === sub ? "page" : undefined}>
            <span className="ll-tab-ico"><I size={20} /></span>
            <span className="ll-tab-t"><b>{s.title}</b><span className="small">{s.id === "roles" ? `${ROLE_TRACKS.length + CODING_TRACKS.length} job paths` : `${Math.round(p * 100)}% done`}</span></span>
          </a>
        ); })}
      </nav>
      <div className="ll-intro" style={{ "--c": sub.color }}>
        <div className="grow"><h2>{sub.title}</h2><p className="muted small">{sub.text}{sub.id !== "roles" && ` ${courses.length} courses · ${courses.reduce((a, c) => a + c.lessons.length, 0)} lessons. Every lesson is open: tap a course to see its lessons.`}</p></div>
        {nextLesson && <a className="btn primary" href={nextLesson.href}><Play size={15} /> Continue</a>}
      </div>
      {sub.id === "coding" && <CodingExercises st={st} />}
      {sub.id === "roles" ? <RoleCards st={st} /> : groups.map((g, k) => (
        <section key={k} className="ll-sec">
          {g.title && <div className="ll-group"><h3>{g.title}</h3>{g.text && <p className="small muted">{g.text}</p>}</div>}
          <div className="ll-list">{g.courses.map((c) => <CourseBlock key={c.id} c={c} st={st} open={openIds.has(c.id)} onToggle={() => toggle(c.id)} />)}</div>
        </section>
      ))}
    </>
  );
}
