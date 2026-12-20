// Step 1 (Learn) arranged as a library of SUBJECTS, not levels:
//   Start here · AI-training skills · Python & coding · By job role
// Each subject lists its courses; each course opens to show every lesson (and its final check) right there.
import { useMemo, useState } from "react";
import { Compass, Sparkles, Code2, Briefcase, Check, ChevronRight, Flag, Play, Terminal, ArrowRight, ArrowLeft, BookOpen, Clock3, BookMarked, Layers, Tags, Scale, PenLine, GraduationCap, BarChart3, Bot, Wrench, Cpu, Rocket, Trophy } from "lucide-react";
import { PARTS, PY_PARTS } from "../../data/catalog.js";
import { skillResult, savePath } from "../../lib/store.js";
import { INTRO, introDone, introProgress } from "../../data/intro.js";
import { CORE, GROUPS } from "../../core/index.js";
import { ROLE_TRACKS, CODING_TRACKS } from "../../data/roleTracks.js";
import { TRACK_ICONS, trackProgress } from "./RoleTrack.jsx";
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
  sub: label,
  minutes: part.skills.reduce((a, s) => a + (s.minutes || 5), 0),
  lessons: part.skills.map((s) => { const r = skillResult(s, st); return { id: s.id, title: s.title, href: `#/skill/${s.id}`, done: r.passed, score: r.attempted ? r.score : null, mins: s.minutes || 5 }; }),
});
const introCourse = (st) => ({
  id: "intro", title: "Introduction to AI and AI-training work", sub: "Start here", blurb: "What AI is, how models are trained, why they need people, the jobs and tasks, the skills, and how platforms hire.",
  minutes: INTRO.length * 6,
  lessons: [...INTRO.map((c, i) => ({ id: c.id, title: `${i + 1}. ${c.title}`, href: `#/intro/${c.id}`, done: introDone(st, c.id), mins: 6 })), { id: "glossary", title: "Glossary of AI terms", href: "#/intro/glossary", done: introProgress(st).pct >= 1, mins: 5, extra: true }],
});
const coreCourse = (g, st, k) => ({
  id: `core-${g.id}`, title: g.title, sub: `Core skills ${k * 10 + 1}–${k * 10 + 10}`, blurb: g.blurb,
  minutes: 60,
  lessons: CORE.filter((s) => s.group === g.id).map((s) => ({ id: s.id, title: `${s.n}. ${s.title}`, href: `#/core/${s.n}`, done: corePassed(st, s), mins: 6 })),
});

const PY_STAGES = [
  { title: "Beginner", text: "No coding experience needed. Set up, write your first programs, and use AI as your coding buddy.", from: 1, to: 14 },
  { title: "Intermediate", text: "Real programs: AI scripts, errors, files, classes, libraries, algorithms and automation.", from: 15, to: 21 },
  { title: "Advanced", text: "Databases and SQL, APIs, web apps, testing, data analysis and machine learning.", from: 22, to: 28 },
  { title: "Professional", text: "AI coding workflows, Git and GitHub, and capstone projects for your portfolio.", from: 29, to: 31 },
];

const stageCourse = (g, k, st) => {
  const parts = PY_PARTS.filter((p) => p.number >= g.from && p.number <= g.to);
  const sections = parts.map((p) => ({ part: p, title: `Module ${p.number}: ${p.title}`, lessons: fromPart(p, st).lessons }));
  return {
    id: `py-stage-${k + 1}`, title: `Python ${g.title}`, sub: `Python · Stage ${k + 1} · Modules ${g.from}–${g.to}`, blurb: g.text, sections,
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
    { title: "Specialist and newer task types", text: "Audio, images and video, AI agents, search rating, safety and conversation writing: newer, often better-paid work.", courses: [fromPart(partById("specialist"), st, `AI skills · Part ${partById("specialist").number}`)] },
  ];
  if (id === "coding") return [
    { title: "Python: Beginner to Advanced", text: "One course in four stages, from your first line of code to AI apps.", courses: PY_STAGES.map((g, k) => stageCourse(g, k, st)) },
    { title: "Coding for AI work", text: "The technical skills AI companies hire for: reviewing AI code, SQL, data analysis and building AI apps.", courses: ["coding", "data", "ai-dev"].map((p) => fromPart(partById(p), st, `AI skills · Part ${partById(p).number}`)) },
  ];
  return [];
}
const pctOf = (courses) => { const ls = courses.flatMap((c) => c.lessons); return ls.length ? ls.filter((l) => l.done).length / ls.length : 0; };
export function subjectProgress(id, st) {
  if (id === "roles") { const ts = [...ROLE_TRACKS, ...CODING_TRACKS].map((t) => trackProgress(t, st)); return Math.max(0, ...ts.map((p) => p.pct)); }
  return pctOf(subjectCourses(id, st).flatMap((g) => g.courses));
}

// ---------- look: one icon + gradient per course ----------
const LOOK = {
  intro: [Compass, "#7C3AED", "#2563EB"], "core-A": [Layers, "#0D9488", "#0891B2"], "core-B": [Sparkles, "#EA580C", "#DB2777"], "core-C": [Wrench, "#4338CA", "#7C3AED"],
  annotation: [Tags, "#0D9488", "#2563EB"], evaluation: [Scale, "#7C3AED", "#DB2777"], writing: [PenLine, "#EA580C", "#E11D48"], expertise: [GraduationCap, "#0369A1", "#7C3AED"],
  professional: [Briefcase, "#15803D", "#0D9488"], coding: [Code2, "#1E293B", "#2563EB"], data: [BarChart3, "#0891B2", "#15803D"], "ai-dev": [Bot, "#7C3AED", "#1D4ED8"],
  "py-stage-1": [Code2, "#0EA5E9", "#2563EB"], "py-stage-2": [Terminal, "#2563EB", "#7C3AED"], "py-stage-3": [Cpu, "#7C3AED", "#DB2777"], "py-stage-4": [Rocket, "#0F172A", "#2563EB"],
};
const look = (id) => LOOK[id] || [BookOpen, "#5B3FE0", "#2563EB"];
const grad = (id) => { const [, a, b] = look(id); return `linear-gradient(135deg, ${a}, ${b})`; };

function stats(c, st) {
  const sections = c.sections || [{ part: c.part, lessons: c.lessons }];
  const finals = sections.filter((x) => x.part);
  const done = c.lessons.filter((l) => l.done).length + finals.filter((x) => finalPassed(x.part, st)).length;
  const total = c.lessons.length + finals.length;
  return { sections, finals, done, total, pct: total ? done / total : 0, next: c.lessons.find((l) => !l.done) };
}
const time = (m) => (m >= 90 ? `${Math.round(m / 60)} h` : `${m} min`);

function Ring({ pct, size = 54, stroke = 6, light }) {
  const r = (size - stroke) / 2, C = 2 * Math.PI * r;
  return (
    <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`} className="ll-ring" aria-hidden="true">
      <circle cx={size / 2} cy={size / 2} r={r} fill="none" stroke={light ? "rgba(255,255,255,.25)" : "var(--surface-2)"} strokeWidth={stroke} />
      <circle cx={size / 2} cy={size / 2} r={r} fill="none" stroke={light ? "#fff" : "var(--brand)"} strokeWidth={stroke} strokeLinecap="round" strokeDasharray={C} strokeDashoffset={C * (1 - pct)} transform={`rotate(-90 ${size / 2} ${size / 2})`} />
      <text x="50%" y="50%" dominantBaseline="central" textAnchor="middle" fontSize={size * 0.26} fontWeight="800" fill={light ? "#fff" : "var(--text)"}>{Math.round(pct * 100)}%</text>
    </svg>
  );
}

function CourseTile({ c, st }) {
  const [I] = look(c.id); const s = stats(c, st);
  return (
    <a href={`#/classroom/c/${c.id}`} className="ll-tile">
      <span className="ll-cover" style={{ background: grad(c.id) }}>
        <I className="ll-cover-big" size={96} strokeWidth={1.4} aria-hidden="true" />
        <span className="ll-cover-ico"><I size={22} /></span>
        {s.pct >= 1 ? <span className="ll-badge done"><Check size={12} /> Done</span> : s.done > 0 ? <span className="ll-badge">In progress</span> : null}
      </span>
      <span className="ll-tile-body">
        <span className="ll-sub">{c.sub}</span>
        <b className="ll-tile-t">{c.title}</b>
        <span className="ll-meta">{c.sections && <>{c.sections.length} modules · </>}{c.lessons.length} lessons · {time(c.minutes)}</span>
        <span className="ll-prog"><span className="ll-bar"><i style={{ width: `${s.pct * 100}%`, background: grad(c.id) }} /></span><span className="small faint">{Math.round(s.pct * 100)}%</span></span>
      </span>
    </a>
  );
}

function Featured({ c, st }) {
  const [I] = look(c.id); const s = stats(c, st);
  return (
    <section className="ll-feat" style={{ background: grad(c.id) }}>
      <I className="ll-feat-big" size={180} strokeWidth={1.2} aria-hidden="true" />
      <div className="ll-feat-main">
        <span className="ll-feat-eye">{s.done ? "Continue learning" : "Start here"}</span>
        <h2>{c.title}</h2>
        {s.next && <p>Next lesson: <b>{s.next.title.replace(/^\d+\.\s/, "")}</b></p>}
        <div className="row wrap" style={{ gap: 8, marginTop: 12 }}>
          <a className="btn ll-feat-btn" href={s.next?.href || `#/classroom/c/${c.id}`}><Play size={16} /> {s.done ? "Continue" : "Start"}</a>
          <a className="btn ll-feat-ghost" href={`#/classroom/c/${c.id}`}>View course</a>
        </div>
      </div>
      <Ring pct={s.pct} size={84} stroke={8} light />
    </section>
  );
}

export function findCourse(id, st) {
  for (const sub of SUBJECTS) for (const g of subjectCourses(sub.id, st)) for (const c of g.courses) if (c.id === id || c.sections?.some((x) => x.part?.id === id)) return { c, sub };
  return null;
}

export function CourseView({ id, st }) {
  const found = findCourse(id, st);
  const [playing, setPlaying] = useState(null);
  const deck = useMemo(() => (playing ? finalDeck(playing) : null), [playing]);
  if (!found) return <div className="card" style={{ marginTop: 20 }}>Course not found. <a href="#/classroom">Back to Learn</a></div>;
  const { c, sub } = found; const [I] = look(c.id); const s = stats(c, st);
  const many = s.sections.length > 1;
  let n = 0;
  return (
    <div className="ll-course-page">
      <a className="btn sm ghost" href={`#/classroom/${sub.id}`} style={{ paddingLeft: 0, marginTop: 14 }}><ArrowLeft size={16} /> {sub.title}</a>
      <header className="ll-banner" style={{ background: grad(c.id) }}>
        <I className="ll-feat-big" size={200} strokeWidth={1.2} aria-hidden="true" />
        <div className="grow" style={{ position: "relative" }}>
          <span className="ll-feat-eye">{c.sub}</span>
          <h1>{c.title}</h1>
          {c.blurb && <p>{c.blurb}</p>}
          <div className="ll-chips">
            {many && <span><Layers size={14} /> {s.sections.length} modules</span>}
            <span><BookOpen size={14} /> {c.lessons.length} lessons</span>
            <span><Clock3 size={14} /> {time(c.minutes)}</span>
            {s.finals.length > 0 && <span><Trophy size={14} /> {many ? `${s.finals.length} module checks` : "Final check"}</span>}
          </div>
          <a className="btn ll-feat-btn" style={{ marginTop: 16 }} href={s.next?.href || "#"} onClick={(e) => { if (!s.next) { e.preventDefault(); const f = s.finals.find((x) => !finalPassed(x.part, st)); if (f) setPlaying(f.part); } }}>
            <Play size={16} /> {s.pct >= 1 ? "Review" : s.done ? "Continue" : "Start the course"}
          </a>
        </div>
        <Ring pct={s.pct} size={96} stroke={9} light />
      </header>
      <div className="ll-timeline">
        {s.sections.map((sec, k) => (
          <section key={k} className="ll-tl-sec">
            {many && <h3 className="ll-tl-h"><span>Module {sec.part?.number}</span>{sec.part?.title}</h3>}
            <ol>
              {sec.lessons.map((l) => { n++; const now = l === s.next; return (
                <li key={l.id} className={`${l.done ? "ok" : ""}${now ? " now" : ""}`}>
                  <a href={l.href}>
                    <span className="ll-tl-dot">{l.done ? <Check size={15} /> : l.extra ? <BookMarked size={14} /> : n}</span>
                    <span className="grow"><b>{l.title.replace(/^\d+\.\s/, "")}</b><span className="small faint">{l.mins} min{l.score != null && !l.done ? ` · ${Math.round(l.score * 100)}% so far` : ""}</span></span>
                    {now ? <span className="ll-now">Up next</span> : <ChevronRight size={18} className="faint" />}
                  </a>
                </li>
              ); })}
              {sec.part && <li className={finalPassed(sec.part, st) ? "ok" : ""}>
                <button onClick={() => setPlaying(sec.part)}>
                  <span className="ll-tl-dot final">{finalPassed(sec.part, st) ? <Check size={15} /> : <Flag size={14} />}</span>
                  <span className="grow"><b>{many ? "Module check" : "Final check"}</b><span className="small faint">Short quiz · 4 min</span></span>
                  <ChevronRight size={18} className="faint" />
                </button>
              </li>}
            </ol>
          </section>
        ))}
      </div>
      {playing && deck && deck.quiz.length > 0 && <LessonPlayer deck={deck} onClose={() => setPlaying(null)}
        onFinish={({ right, total: t }) => t && savePath(finalKey(playing), { score: right / t, at: Date.now() })} />}
    </div>
  );
}

function CodingExercises({ st }) {
  const all = CODE_GROUPS.flatMap((g) => g.tasks);
  const solved = all.filter((t) => (st.tasks?.[t.id]?.score ?? 0) >= 0.7).length;
  const next = CODE_GROUPS.find((g) => g.tasks.some((t) => (st.tasks?.[t.id]?.score ?? 0) < 0.7)) || CODE_GROUPS[0];
  return (
    <a className="ll-code" href={`#/practice/code/${next.id}`}>
      <span className="ll-code-term" aria-hidden="true"><i /><i /><i /><code>&gt;&gt;&gt; print("hi")</code></span>
      <span className="grow"><b>{all.length} coding exercises with automatic tests</b>
        <span className="small">Write real Python and SQL in your browser. {solved} solved · next: {next.title}</span></span>
      <ArrowRight size={20} />
    </a>
  );
}

function RoleCards({ st }) {
  const card = (t) => {
    const I = TRACK_ICONS[t.icon] || Sparkles; const p = trackProgress(t, st);
    return (
      <a key={t.id} href={`#/classroom/role/${t.id}`} className="ll-role">
        <span className="ll-role-ico"><I size={20} /></span>
        <span className="grow"><b>{t.name}</b><span className="small muted">{t.who}</span>
          <span className="ll-prog"><span className="ll-bar"><i style={{ width: `${p.pct * 100}%` }} /></span><span className="small faint">{p.passed}/{p.skills.length}</span></span></span>
        <ArrowRight size={16} className="faint" />
      </a>
    );
  };
  return (
    <>
      <div className="ll-group"><h3>AI-training roles</h3><p className="small muted">Pick the job you want: only its lessons, in order, with its practice, test and interview.</p></div>
      <div className="ll-roles">{ROLE_TRACKS.map(card)}</div>
      <div className="ll-group"><h3>Coding roles</h3><p className="small muted">For programmers and data people.</p></div>
      <div className="ll-roles">{CODING_TRACKS.map(card)}</div>
    </>
  );
}

export default function LearnLibrary({ st, tab }) {
  const sub = SUBJECTS.find((s) => s.id === tab) || SUBJECTS[0];
  const groups = useMemo(() => subjectCourses(sub.id, st), [sub.id, st]);
  const courses = groups.flatMap((g) => g.courses);
  const feat = courses.find((c) => { const s = stats(c, st); return s.done > 0 && s.pct < 1; }) || courses.find((c) => stats(c, st).pct < 1);
  return (
    <>
      <nav className="ll-seg" aria-label="Subjects">
        {SUBJECTS.map((s) => { const I = s.icon; const p = subjectProgress(s.id, st); return (
          <a key={s.id} href={`#/classroom/${s.id}`} className={s === sub ? "on" : ""} aria-current={s === sub ? "page" : undefined}>
            <I size={17} /><span>{s.title}</span>{s.id !== "roles" && p > 0 && <em>{Math.round(p * 100)}%</em>}
          </a>
        ); })}
      </nav>
      <p className="ll-lead">{sub.text}</p>
      {sub.id === "roles" ? <RoleCards st={st} /> : <>
        {feat && <Featured c={feat} st={st} />}
        {sub.id === "coding" && <CodingExercises st={st} />}
        {groups.map((g, k) => (
          <section key={k} className="ll-sec">
            {g.title && <div className="ll-group"><h3>{g.title}</h3>{g.text && <p className="small muted">{g.text}</p>}</div>}
            <div className="ll-grid">{g.courses.map((c) => <CourseTile key={c.id} c={c} st={st} />)}</div>
          </section>
        ))}
      </>}
    </>
  );
}
