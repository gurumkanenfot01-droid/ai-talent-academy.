import { useMemo, useState } from "react";
import { Sparkles, Rocket, Route, ListChecks, Mic, LayoutGrid, Terminal, Target, FileSearch, Plus, Pencil, Trash2, CheckCircle2, Circle, ArrowLeft, ArrowRight, Loader2, ExternalLink, Lock, EyeOff } from "lucide-react";
import { HubTabs, DemoNote, Banner, Modal, RichText, COLORS } from "./shared.jsx";
import { useData, listCourses, saveCourse, deleteCourse, saveLesson, deleteLesson, uploadImage, isTeacher } from "../../community/api.js";
import { embedUrl, isHttpUrl } from "../../community/media.js";
import { START_HERE } from "../../community/starthere.js";
import { useStore, overall, markLesson } from "../../lib/store.js";
import { SKILLS, PY_MODULES, PY_PARTS } from "../../data/catalog.js";
import { ALL as PRACTICE_ALL } from "../../practice/index.js";
import { useCvLab } from "../../cvlab/storage.js";
import { pathwayProgress } from "../../pathway/progress.js";
import { CORE } from "../../core/index.js";
import { cloudEnabled } from "../../lib/supa.js";
import { useAuth } from "../../lib/auth.js";
import { SearchBox } from "../../components/Search.jsx";
import { ContinueCard } from "../Program.jsx";
import PageHero, { photoUrl } from "../../components/PageHero.jsx";
import LessonVideo from "../../components/visual/LessonVideo.jsx";
import LessonPhoto from "../../components/visual/LessonPhoto.jsx";
import { lessonSlides } from "../../visual/slides.js";
import { matchTheme } from "../../visual/themes.js";
import { openExplain } from "../../components/ai/bus.js";
import { Lightbulb } from "lucide-react";
import RoleTrack, { TRACK_ICONS, trackProgress } from "./RoleTrack.jsx";
import { bootcampProgress } from "../Bootcamp.jsx";
import { ROLE_TRACKS, CODING_TRACKS } from "../../data/roleTracks.js";

// Turn a lesson's plain text into blocks (paragraphs and bullet lists) for the video and picture.
function bodyBlocks(text) {
  const out = [];
  for (const chunk of String(text || "").split(/\n\s*\n/)) {
    const lines = chunk.split("\n").map((l) => l.trim()).filter(Boolean);
    if (!lines.length) continue;
    if (lines.every((l) => /^([-•*]|\d+[.)])\s+/.test(l))) out.push({ t: "list", x: lines.map((l) => l.replace(/^([-•*]|\d+[.)])\s+/, "")) });
    else if (lines.length === 1 && /^#+\s/.test(lines[0])) out.push({ t: "h", x: lines[0].replace(/^#+\s*/, "") });
    else out.push({ t: "p", x: lines.join(" ") });
  }
  return out;
}

// Every Classroom lesson gets a picture, a narrated video (unless the teacher added one) and line-by-line help.
function LessonExtras({ l, embed }) {
  const blocks = useMemo(() => bodyBlocks(l.body), [l.body]);
  const theme = useMemo(() => matchTheme(l.title, l.body || ""), [l.title, l.body]);
  const words = (l.body || "").split(/\s+/).length;
  return (
    <>
      {!embed && <div style={{ marginTop: 14 }}><LessonPhoto theme={theme} title={l.title} seed={l.title} height={200} /></div>}
      {!embed && words > 25 && <div style={{ marginTop: 14 }}><LessonVideo key={l.id} title={`Video lesson: ${l.title}`} slides={lessonSlides({ title: l.title, summary: "", blocks })} /></div>}
      {words > 8 && <button className="btn sm explain-sec" style={{ marginTop: 14 }} onClick={() => openExplain(l.body)}><Lightbulb size={15} /> Explain this lesson line by line</button>}
    </>
  );
}

function CourseCard({ href, title, text, color, image, icon, pct, badge, seed }) {
  return (
    <a href={href} className="card course-card">
      <Banner color={color} image={image} icon={icon} seed={seed || title} />
      <div className="course-body">
        <div className="row" style={{ gap: 8 }}><h3 className="grow">{title}</h3>{badge}</div>
        <p className="muted small" style={{ margin: "6px 0 14px" }}>{text}</p>
        <div className="row" style={{ marginTop: "auto" }}>
          <div className="bar grow"><i style={{ width: `${Math.round(pct * 100)}%` }} /></div>
          <span className="small faint" style={{ minWidth: 36, textAlign: "right" }}>{Math.round(pct * 100)}%</span>
        </div>
      </div>
    </a>
  );
}

const done = (st, lessons) => (lessons.length ? lessons.filter((l) => st.classroom?.[l.id]).length / lessons.length : 0);

function CourseForm({ course, onClose }) {
  const [f, setF] = useState({ title: "", description: "", color: "teal", image_url: "", published: true, ...course });
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState(null);
  const run = async (fn) => { setBusy(true); setErr(null); try { await fn(); } catch (e) { setErr(e.message); } setBusy(false); };
  return (
    <Modal title={course?.id ? "Edit course" : "New course"} onClose={onClose}>
      <form className="stack" onSubmit={(e) => { e.preventDefault(); run(async () => { const id = await saveCourse(f); onClose(); if (!course?.id) location.hash = `#/classroom/${id}`; }); }}>
        <div className="field"><label htmlFor="cf-t">Title</label><input id="cf-t" className="input" required value={f.title} onChange={(e) => setF({ ...f, title: e.target.value })} autoFocus /></div>
        <div className="field"><label htmlFor="cf-d">Short description</label><textarea id="cf-d" className="input" rows={3} value={f.description} onChange={(e) => setF({ ...f, description: e.target.value })} /></div>
        <div className="field"><label htmlFor="cf-b">Show on a 7-Day Bootcamp day (optional)</label>
          <select id="cf-b" className="input" value={f.bootDay || 0} onChange={(e) => setF({ ...f, bootDay: Number(e.target.value) })}>
            <option value={0}>No, only in Classroom</option>
            {[1, 2, 3, 4, 5, 6, 7].map((n) => <option key={n} value={n}>Day {n}: show under "From your teachers"</option>)}
          </select>
          <span className="small faint">Students on that Bootcamp day see this course with its lessons (recordings, notes, extra tasks).</span>
        </div>
        <div className="field"><label>Card colour</label>
          <div className="chips">{COLORS.map((c) => <button type="button" key={c} className={`color-dot${f.color === c ? " on" : ""}`} style={{ background: `var(--c-${c})` }} onClick={() => setF({ ...f, color: c })} aria-label={c} />)}</div>
        </div>
        <div className="field"><label>Banner picture (optional)</label>
          {f.image_url ? <div className="row"><img src={f.image_url} alt="" style={{ height: 60, borderRadius: 10 }} /><button type="button" className="btn sm" onClick={() => setF({ ...f, image_url: "" })}>Remove</button></div>
            : <label className="btn sm" style={{ width: "fit-content" }}>Choose picture<input type="file" accept="image/*" hidden onChange={(e) => { const file = e.target.files[0]; if (file) run(async () => setF({ ...f, image_url: await uploadImage(file) })); }} /></label>}
        </div>
        <label className="check"><input type="checkbox" checked={f.published} onChange={(e) => setF({ ...f, published: e.target.checked })} /><span>Published (members can see it)</span></label>
        {err && <div className="notice bad">{err}</div>}
        <div className="row" style={{ justifyContent: "flex-end" }}>
          {course?.id && <button type="button" className="btn ghost" style={{ marginRight: "auto", color: "var(--bad)" }} onClick={() => confirm("Delete this course and all its lessons?") && run(async () => { await deleteCourse(course.id); onClose(); location.hash = "#/classroom"; })}><Trash2 size={15} /> Delete</button>}
          <button type="button" className="btn ghost" onClick={onClose}>Cancel</button>
          <button className="btn primary" disabled={busy}>{busy && <Loader2 size={16} className="spin" />}Save</button>
        </div>
      </form>
    </Modal>
  );
}

function LessonForm({ lesson, courseId, position, onClose }) {
  const [f, setF] = useState({ title: "", video_url: "", body: "", resources: "", position, course_id: courseId, ...lesson });
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState(null);
  const embed = embedUrl(f.video_url);
  return (
    <Modal title={lesson?.id ? "Edit lesson" : "New lesson"} onClose={onClose} wide>
      <form className="stack" onSubmit={async (e) => { e.preventDefault(); setBusy(true); setErr(null); try { const id = await saveLesson(f); onClose(); location.hash = `#/classroom/${courseId}/${id}`; } catch (x) { setErr(x.message); } setBusy(false); }}>
        <div className="field"><label htmlFor="lf-t">Lesson title</label><input id="lf-t" className="input" required value={f.title} onChange={(e) => setF({ ...f, title: e.target.value })} autoFocus /></div>
        <div className="field"><label htmlFor="lf-v">Video link (YouTube, Vimeo, Loom or Google Drive)</label><input id="lf-v" className="input" value={f.video_url || ""} placeholder="https://youtu.be/…" onChange={(e) => setF({ ...f, video_url: e.target.value })} />
          {f.video_url && <span className="small" style={{ color: embed ? "var(--ok)" : "var(--warn)" }}>{embed ? "✓ This video will play inside the lesson." : "This link can't be embedded; learners will get a button to open it."}</span>}
        </div>
        <div className="field"><label htmlFor="lf-b">Lesson notes</label><textarea id="lf-b" className="input" rows={8} value={f.body} onChange={(e) => setF({ ...f, body: e.target.value })} /></div>
        <div className="field"><label htmlFor="lf-r">Resources: one per line, as "Name | link"</label><textarea id="lf-r" className="input" rows={3} value={f.resources} placeholder={"Slides | https://…\nWorksheet | https://…"} onChange={(e) => setF({ ...f, resources: e.target.value })} /></div>
        {err && <div className="notice bad">{err}</div>}
        <div className="row" style={{ justifyContent: "flex-end" }}>
          {lesson?.id && <button type="button" className="btn ghost" style={{ marginRight: "auto", color: "var(--bad)" }} onClick={async () => { if (confirm("Delete this lesson?")) { await deleteLesson(lesson.id); onClose(); location.hash = `#/classroom/${courseId}`; } }}><Trash2 size={15} /> Delete</button>}
          <button type="button" className="btn ghost" onClick={onClose}>Cancel</button>
          <button className="btn primary" disabled={busy}>{busy && <Loader2 size={16} className="spin" />}Save lesson</button>
        </div>
      </form>
    </Modal>
  );
}

// Quick check at the end of a built-in lesson: every answer explained; passing marks the lesson done.
function LessonQuiz({ l }) {
  const [picks, setPicks] = useState({});
  const quiz = l.quiz;
  const done = Object.keys(picks).length === quiz.length;
  const right = quiz.filter((q, i) => picks[i] !== undefined && q[1][picks[i]][1]).length;
  return (
    <div className="card stack lesson-quiz" style={{ marginTop: 16 }}>
      <b>Quick check</b>
      {quiz.map(([q, opts], i) => (
        <div key={i} className="stack" style={{ gap: 6 }}>
          <div>{i + 1}. {q}</div>
          {opts.map(([t, ok, why], j) => {
            const picked = picks[i] === j, shown = picks[i] !== undefined;
            return <button key={j} disabled={shown} className={`cvl-opt${shown && ok ? " right" : picked ? " wrong" : ""}`} onClick={() => { const next = { ...picks, [i]: j }; setPicks(next); if (Object.keys(next).length === quiz.length && quiz.every((qq, k) => qq[1][next[k]][1])) markLesson(l.id, true); }}>{t}{shown && (picked || ok) && <div className="small" style={{ marginTop: 4, fontWeight: 400 }}>{why}</div>}</button>;
          })}
        </div>
      ))}
      {done && <div className={`fb-note ${right === quiz.length ? "ok" : "mid"}`}><CheckCircle2 size={16} /><span>{right === quiz.length ? "All right: lesson complete." : `${right} of ${quiz.length} right. Read the explanations, then try again.`}</span></div>}
      {done && right < quiz.length && <button className="btn sm" style={{ width: "fit-content" }} onClick={() => setPicks({})}>Try again</button>}
    </div>
  );
}

function CoursePlayer({ course, lessonId, builtIn }) {
  const st = useStore();
  const [edit, setEdit] = useState(null);
  const lessons = course.lessons;
  const idx = Math.max(0, lessons.findIndex((l) => l.id === lessonId));
  const l = lessons[idx];
  const teacher = !builtIn && isTeacher();
  const pct = done(st, lessons);
  const embed = l && embedUrl(l.video_url);
  const resources = (l?.resources || "").split("\n").map((x) => x.split("|").map((s) => s.trim())).filter((x) => x[0]);
  return (
    <div style={{ marginTop: 16 }}>
      <a href="#/classroom" className="btn ghost sm"><ArrowLeft size={16} /> Classroom</a>
      <div className="player">
        <aside className="card player-side">
          <h3>{course.title}</h3>
          <div className="row" style={{ margin: "10px 0 12px" }}><div className="bar grow"><i style={{ width: `${pct * 100}%` }} /></div><span className="small faint">{Math.round(pct * 100)}%</span></div>
          {!course.published && <div className="chip" style={{ marginBottom: 8 }}><EyeOff size={12} /> Draft: only teachers see it</div>}
          <nav className="lesson-list">
            {lessons.map((x, i) => (
              <a key={x.id} href={`#/classroom/${course.id}/${x.id}`} className={i === idx ? "on" : ""}>
                {st.classroom?.[x.id] ? <CheckCircle2 size={17} color="var(--ok)" /> : <Circle size={17} className="faint" />}
                <span>{x.title}</span>
              </a>
            ))}
          </nav>
          {teacher && <div className="row wrap" style={{ marginTop: 12, gap: 6 }}>
            <button className="btn sm" onClick={() => setEdit({ lesson: {} })}><Plus size={15} /> Lesson</button>
            <button className="btn sm" onClick={() => setEdit({ course })}><Pencil size={15} /> Course</button>
          </div>}
        </aside>
        <section className="card player-main">
          {!l ? <div className="muted">No lessons yet.{teacher && " Add the first one with the + Lesson button."}</div> : <>
            <div className="row wrap"><h2 className="grow">{l.title}</h2>{teacher && <button className="btn sm" onClick={() => setEdit({ lesson: l })}><Pencil size={15} /> Edit</button>}</div>
            {embed && <div className="video-frame"><iframe src={embed} title={l.title} allow="autoplay; fullscreen; picture-in-picture" allowFullScreen /></div>}
            {l.video_url && !embed && isHttpUrl(l.video_url) && <a className="btn" href={l.video_url} target="_blank" rel="noreferrer" style={{ marginTop: 14 }}><ExternalLink size={16} /> Open the video</a>}
            <LessonExtras l={l} embed={embed} />
            <div style={{ marginTop: 16 }}><RichText text={l.body} /></div>
            {l.action && <a className="btn primary" href={l.action[1]} style={{ marginTop: 16 }}>{l.action[0]} <ArrowRight size={16} /></a>}
            {l.quiz && <LessonQuiz key={l.id} l={l} />}
            {resources.length > 0 && <div style={{ marginTop: 20 }}><div className="lbl">Resources</div>
              <ul>{resources.map(([n, u], i) => <li key={i}>{u ? <a href={u} target={u.startsWith("#") ? undefined : "_blank"} rel="noreferrer" style={{ color: "var(--brand)" }}>{n}</a> : n}</li>)}</ul></div>}
            <div className="row wrap" style={{ marginTop: 24, borderTop: "1px solid var(--line)", paddingTop: 16 }}>
              <button className={`btn${st.classroom?.[l.id] ? "" : " primary"}`} onClick={() => markLesson(l.id, !st.classroom?.[l.id])}>
                {st.classroom?.[l.id] ? <><CheckCircle2 size={16} color="var(--ok)" /> Completed</> : "Mark complete"}
              </button>
              <span className="grow" />
              {idx > 0 && <a className="btn ghost" href={`#/classroom/${course.id}/${lessons[idx - 1].id}`}><ArrowLeft size={16} /> Previous</a>}
              {idx < lessons.length - 1 && <a className="btn" href={`#/classroom/${course.id}/${lessons[idx + 1].id}`} onClick={() => markLesson(l.id, true)}>Next <ArrowRight size={16} /></a>}
            </div>
          </>}
        </section>
      </div>
      {edit?.lesson && <LessonForm lesson={edit.lesson.id ? edit.lesson : null} courseId={course.id} position={lessons.length} onClose={() => setEdit(null)} />}
      {edit?.course && <CourseForm course={edit.course} onClose={() => setEdit(null)} />}
    </div>
  );
}

function TrackCard({ t, st }) {
  const I = TRACK_ICONS[t.icon] || Sparkles;
  const p = trackProgress(t, st);
  return (
    <a href={`#/classroom/role/${t.id}`} className="card track-card">
      <span className="track-ico"><I size={20} /></span>
      <span className="grow"><b>{t.name}</b><span className="small muted">{t.who}</span>
        <span className="row" style={{ gap: 8, marginTop: 8 }}><span className="bar grow"><i style={{ width: `${p.pct * 100}%` }} /></span><span className="small faint">{p.passed}/{p.skills.length}</span></span></span>
      <ArrowRight size={16} className="faint" />
    </a>
  );
}
const Sec = ({ eyebrow, title, text, children, right }) => (
  <section className="section">
    <div className="section-head"><div><div className="eyebrow">{eyebrow}</div><h2>{title}</h2>{text && <p className="muted small" style={{ margin: "4px 0 0", maxWidth: 720 }}>{text}</p>}</div>{right}</div>
    {children}
  </section>
);

function Grid({ courses }) {
  const st = useStore();
  const [creating, setCreating] = useState(false);
  const pyOverall = overall(st, PY_MODULES);
  const path = pathwayProgress(st);
  const practiced = Object.keys(st.practice?.answers || {}).length;
  const cv = useCvLab();
  return (
    <>
      <Sec eyebrow="Begin here" title="Foundations" text="New to AI-training work? Start with the 7-Day Bootcamp: the full introduction, one day at a time. Everything else is open too.">
        <div className="grid g3">
          <CourseCard href="#/bootcamp" image={photoUrl("default", 1) || photoUrl("default")} title="7-Day Bootcamp: start here" text="What AI training is, the top 10 skills, CV, LinkedIn, honest setup, accounts on every platform, and assessments and interviews. 185 practice questions." color="teal" icon={Rocket} pct={bootcampProgress(st).pct} />
          <CourseCard href={`#/classroom/${START_HERE.id}`} image={photoUrl("prompt", 1) || photoUrl("prompt")} title={START_HERE.title} text={START_HERE.description} color="orange" icon={Rocket} pct={done(st, START_HERE.lessons)} />
          <CourseCard href="#/core" image={photoUrl("rubric", 1) || photoUrl("rubric")} title="30 Core Skills Checklist" text="The skills AI and data platforms look for: learn each one line by line, self-rate, and pass a quick check." color="amber" icon={ListChecks} pct={CORE.filter((c) => (st.path?.[c.id]?.best ?? 0) >= 1).length / CORE.length} />
        </div>
      </Sec>
      <Sec eyebrow="AI-training skills" title="Skills by role" text="Pick the role you're aiming for and learn only what it needs. Lessons shared by several roles count for all of them." right={<a className="btn sm" href="#/modules"><LayoutGrid size={14} /> All 40 skills by topic</a>}>
        <div className="grid g2">{ROLE_TRACKS.map((t) => <TrackCard key={t.id} t={t} st={st} />)}</div>
      </Sec>
      <Sec eyebrow="On its own" title="Python & coding" text="A complete Python course, from your first line of code to AI apps, plus coding tracks for AI code-evaluation and AI development roles.">
        <div className="grid g2">
          <CourseCard href="#/python" image={photoUrl("error", 1) || photoUrl("error")} title="Python: Beginner to Advanced" text={`${PY_PARTS.length} modules (${PY_MODULES.length} lessons), from your first program to AI apps, with an AI coding buddy.`} color="blue" icon={Terminal} pct={pyOverall.passed / PY_MODULES.length} />
          <div className="stack" style={{ gap: 12 }}>{CODING_TRACKS.map((t) => <TrackCard key={t.id} t={t} st={st} />)}</div>
        </div>
      </Sec>
      <Sec eyebrow="Put it into practice" title="Practice, interviews and career" text="Separate sections in the menu. Each opens straight away.">
        <div className="grid g4 learn-links">
          {[[Target, "Practice tasks", `${practiced} done`, "#/practice"], [Mic, "Interviews", "AI video interview from your CV", "#/interviews"], [Route, "Platform pathway", `${Math.round(path.pct * 100)}% done`, "#/pathway"], [FileSearch, "CV Lab", (cv.versions || []).length ? "CV uploaded" : "Upload your CV", "#/cvlab"]].map(([I, t, s, h]) => (
            <a key={h} href={h} className="card learn-link"><I size={20} /><b>{t}</b><span className="small faint">{s}</span></a>
          ))}
        </div>
      </Sec>
      {(courses.length > 0 || isTeacher()) && <Sec eyebrow="From your teachers" title="Teacher courses" right={isTeacher() && <button className="btn primary sm" onClick={() => setCreating(true)}><Plus size={15} /> New course</button>}>
        <div className="grid g3">{courses.map((c) => <CourseCard key={c.id} href={`#/classroom/${c.id}`} title={c.title} text={c.description || `${c.lessons.length} lessons`} color={c.color} image={c.image_url} seed={c.id} pct={done(st, c.lessons)} badge={!c.published ? <span className="chip"><EyeOff size={12} /> Draft</span> : c.bootDay ? <span className="chip">Bootcamp Day {c.bootDay}</span> : null} />)}</div>
      </Sec>}
      {creating && <CourseForm onClose={() => setCreating(false)} />}
    </>
  );
}

export default function Classroom({ route }) {
  const auth = useAuth();
  const { data, loading, error } = useData(listCourses, [auth.session?.user?.id]);
  const courses = data || [];
  const id = route[1];
  let body;
  if (!id) body = <Grid courses={courses} />;
  else if (id === "role") body = <RoleTrack id={route[2]} />;
  else if (id === START_HERE.id) body = <CoursePlayer course={{ ...START_HERE, published: true }} lessonId={route[2]} builtIn />;
  else {
    const c = courses.find((x) => x.id === id);
    body = c ? <CoursePlayer course={c} lessonId={route[2]} />
      : loading ? <div className="muted row" style={{ marginTop: 20 }}><Loader2 className="spin" size={18} /> Loading…</div>
      : <div className="card" style={{ marginTop: 20 }}><Lock size={16} /> {cloudEnabled && !auth.session ? "Sign in to see this course." : "This course isn't available."} <a href="#/classroom" style={{ color: "var(--brand)" }}>Back to Classroom</a></div>;
  }
  return (
    <div className="page">
      <HubTabs on="classroom" />
      <DemoNote />
      {error && <div className="notice bad" style={{ marginTop: 14 }}>{error}</div>}
      {!id && <div style={{ marginTop: 16 }}><PageHero eyebrow="Learn" title="Learn what your role needs" photo="dict" accent="teal" text="Everything is open. Start with the foundations, pick the skills for your target role, or go straight to Python and coding. My path suggests an order if you want one." /></div>}
      {!id && <div style={{ marginTop: 12 }}><SearchBox placeholder="Search all courses and lessons…" /></div>}
      {body}
    </div>
  );
}
