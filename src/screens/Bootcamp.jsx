// The 7-Day AI Training Roles Bootcamp: the introduction course. Each day has the lecture notes,
// a task bank (answer, then reveal the explanation and mark yourself), homework and practice links.
import { useEffect, useMemo, useState } from "react";
import { CalendarDays, CheckCircle2, Circle, ArrowRight, ArrowLeft, Clock, Eye, Check, X, ListChecks, BookOpen, Target, RotateCcw, Rocket, Volume2 } from "lucide-react";
import PageHero, { photoUrl } from "../components/PageHero.jsx";
import Markup, { headings, slug, parseMarkup } from "../components/Markup.jsx";
import LessonVideo from "../components/visual/LessonVideo.jsx";
import { lessonSlides } from "../visual/slides.js";
import { DAYS, dayByN } from "../bootcamp/days.js";
import { QA } from "../bootcamp/qa.js";
import { useStore, savePath } from "../lib/store.js";
import { speak, stopSpeaking } from "../components/Walkthrough.jsx";
import { aiStatus, checkAnswerAi } from "../ai/client.js";
import { useAuth } from "../lib/auth.js";
import { Sparkles, Loader2, GraduationCap, PlayCircle, Plus } from "lucide-react";
import { useData, listBootcampCourses, isTeacher } from "../community/api.js";
import { missionStats, MDAY, MQA } from "../bootcamp/missions.js";
import { MissionsOverview, MissionPage } from "./Missions.jsx";
import LectureVideos from "../components/LectureVideos.jsx";

export function dayStats(st, n) {
  const qa = MQA[n] || [];
  const right = qa.filter((_, i) => st.path?.[`boot:${n}:q${i}`] === 1).length;
  const tried = qa.filter((_, i) => st.path?.[`boot:${n}:q${i}`] != null).length;
  const hw = (MDAY[n].homework || []).filter((_, i) => st.path?.[`boot:${n}:hw${i}`]).length;
  const read = !!st.path?.[`boot:${n}:read`];
  // complete = the day's mission finished, or (the old way) notes read + 70% of the task bank right
  const done = missionStats(st, n).done || (read && qa.length > 0 && right / qa.length >= 0.7);
  return { qa: qa.length, right, tried, hw, read, done };
}
export const bootcampProgress = (st) => { const s = DAYS.map((d) => dayStats(st, d.n)); return { days: s, done: s.filter((x) => x.done).length, pct: s.filter((x) => x.done).length / DAYS.length }; };

function Overview() {
  const st = useStore();
  const p = bootcampProgress(st);
  const next = DAYS.find((d, i) => !p.days[i].done) || DAYS[0];
  return (
    <div className="page">
      <PageHero eyebrow="Start here · 7-Day Bootcamp" title="From zero to your first AI training interview in 7 days" photo="default" accent="teal"
        text="The complete introduction: what AI training work is, the 10 must-know skills, your CV and LinkedIn, an honest setup, creating accounts on every platform, and passing assessments and interviews. One day at a time, with 185 practice questions."
        stats={[[`${p.done}/7`, "days complete"], ["185", "practice questions"], ["12", "sample CVs"]]}>
        <a className="btn primary" href={`#/bootcamp/${next.n}`}><Rocket size={16} /> {p.done ? "Continue" : "Start"} Day {next.n}: {next.short}</a>
      </PageHero>
      {p.done === 7 && <a className="fb-note ok" href="#/certificates" style={{ marginTop: 14, textDecoration: "none" }}><CheckCircle2 size={16} /><span><b>Bootcamp complete!</b> Your certificate is ready to download in Certificates →</span></a>}
      <div className="notice" style={{ marginTop: 14 }}><BookOpen size={15} /> Each day: read the notes, answer the task bank (reveal each explanation and mark yourself), then do the homework and the practice on this site. A day is complete when you've read it and got 70% of its questions right. Finish all 7 for your Bootcamp certificate. All days are open; any order works.</div>
      <div className="boot-days">
        {DAYS.map((d, i) => {
          const s = p.days[i];
          return (
            <a key={d.n} href={`#/bootcamp/${d.n}`} className={`card boot-day${s.done ? " done" : ""}`}>
              <div className="boot-img" style={{ backgroundImage: `url(${photoUrl(d.photo, 1) || photoUrl(d.photo)})` }}><span className="boot-n">Day {d.n}</span>{s.done && <span className="boot-tick"><CheckCircle2 size={18} /></span>}</div>
              <div className="boot-body">
                <b>{d.title}</b>
                <span className="small muted">{d.goal}</span>
                <span className="small faint"><Clock size={12} style={{ verticalAlign: -2 }} /> about {d.minutes} min · {s.qa} questions{s.tried ? ` · ${s.right} right` : ""}</span>
                <span className="bar"><i style={{ width: `${(s.read ? 0.3 : 0) * 100 + (s.qa ? (s.right / s.qa) * 70 : 0)}%` }} /></span>
              </div>
            </a>
          );
        })}
      </div>
    </div>
  );
}

function TaskBank({ n }) {
  const st = useStore();
  const qa = MQA[n] || [];
  const [open, setOpen] = useState({});
  const [draft, setDraft] = useState({});
  const [ai, setAi] = useState(false);
  const [checks, setChecks] = useState({});
  const auth = useAuth();
  useEffect(() => { aiStatus().then((s) => setAi(!!s.enabled && (!s.signin || !!auth.session))); }, [auth.session]);
  const reveal = (i) => {
    setOpen((o) => ({ ...o, [i]: true }));
    const a = (draft[i] || "").trim();
    if (ai && a.length >= 2) {
      setChecks((c) => ({ ...c, [i]: { busy: true } }));
      checkAnswerAi({ question: qa[i].q, model: qa[i].a, answer: a })
        .then((r) => setChecks((c) => ({ ...c, [i]: r })))
        .catch(() => setChecks((c) => ({ ...c, [i]: null })));
    }
  };
  const key = (i) => `boot:${n}:q${i}`;
  const s = dayStats(st, n);
  const [show, setShow] = useState(() => typeof window === "undefined" || window.innerWidth > 760 || s.tried > 0);
  if (!show) return (
    <section className="card stack" id="bank">
      <div className="row"><ListChecks size={20} color="var(--brand)" /><h2 className="grow" style={{ fontSize: "1.2rem" }}>Task bank: {qa.length} questions</h2></div>
      <button className="btn primary" onClick={() => setShow(true)}><ListChecks size={16} /> Start the {qa.length} questions</button>
    </section>
  );
  return (
    <section className="card stack" id="bank">
      <div className="row wrap" style={{ gap: 8 }}><ListChecks size={20} color="var(--brand)" /><h2 className="grow" style={{ fontSize: "1.25rem" }}>Task bank: {qa.length} questions</h2><span className="chip">{s.right}/{qa.length} right</span>
        {s.tried > 0 && <button className="btn sm ghost" onClick={() => { if (confirm("Clear your answers for this day's task bank?")) qa.forEach((_, i) => savePath(key(i), null)); setOpen({}); }}><RotateCcw size={13} /> Reset</button>}</div>
      <p className="small muted" style={{ margin: 0 }}>Answer each question first (in your head or in the box), then reveal the answer and explanation and mark yourself honestly. If you type your answer, the AI checks it too. 70% right completes the day.</p>
      {qa.map((x, i) => {
        const v = st.path?.[key(i)];
        return (
          <div key={i} className={`boot-q${v === 1 ? " right" : v === 0 ? " wrong" : ""}`}>
            <div className="row" style={{ gap: 10, alignItems: "flex-start" }}><span className="boot-qn">{i + 1}</span><b className="grow">{x.q}</b></div>
            {!open[i] && v == null ? (
              <div className="stack" style={{ gap: 6, marginLeft: 38 }}>
                <input className="input" placeholder="Your answer (optional)" value={draft[i] || ""} onChange={(e) => setDraft({ ...draft, [i]: e.target.value })} onKeyDown={(e) => e.key === "Enter" && reveal(i)} />
                <button className="btn sm" style={{ width: "fit-content" }} onClick={() => reveal(i)}><Eye size={14} /> {ai && (draft[i] || "").trim() ? "Check my answer" : "Reveal the answer"}</button>
              </div>
            ) : (
              <div className="stack" style={{ gap: 6, marginLeft: 38 }}>
                {draft[i] && <div className="small faint">You wrote: “{draft[i]}”</div>}
                {checks[i]?.busy && <div className="small faint"><Loader2 size={13} className="spin" /> The AI is checking your answer…</div>}
                {checks[i]?.verdict && <div className={`fb-note ${checks[i].verdict === "correct" ? "ok" : checks[i].verdict === "partly" ? "mid" : "bad"}`}><Sparkles size={15} /><span><b>{checks[i].verdict === "correct" ? "Correct." : checks[i].verdict === "partly" ? "Partly right." : "Not quite."}</b> {checks[i].feedback}</span></div>}
                <div className="boot-a"><b>Answer:</b> {x.a}</div>
                {v == null ? <div className="row wrap" style={{ gap: 6 }}><span className="small muted">Did you get it?</span>
                  <button className="btn sm ok-btn" onClick={() => savePath(key(i), 1)}><Check size={14} /> I got it right</button>
                  <button className="btn sm ghost" onClick={() => savePath(key(i), 0)}><X size={14} /> Not quite</button></div>
                  : <div className="small" style={{ color: v === 1 ? "var(--ok)" : "var(--coral)" }}>{v === 1 ? "✓ Marked right" : "✗ Marked not quite: re-read the matching part above."} <button className="linklike" onClick={() => savePath(key(i), null)}>change</button></div>}
              </div>
            )}
          </div>
        );
      })}
    </section>
  );
}

// A short narrated video per day: each part's opening content, its warnings and its plain-English summary.
function daySlides(d) {
  const sections = [];
  for (const b of parseMarkup(d.body)) {
    if (b.t === "h") { if (/must-know/i.test(b.text)) break; sections.push({ title: b.text.replace(/^Part \d+\.\s*/, ""), blocks: [], n: 0 }); continue; }
    const s = sections[sections.length - 1]; if (!s) continue;
    if (b.t === "call" && (b.kind === "careful" || b.kind === "simple")) s.blocks.push({ t: b.kind === "careful" ? "warn" : "tip", x: b.text });
    else if (s.n < 1 && (b.t === "p" || b.t === "ul" || b.t === "ol")) { s.blocks.push(b.t === "p" ? { t: "p", x: b.text } : { t: "list", x: b.items.slice(0, 4) }); s.n++; }
    else if (s.n < 1 && b.t === "table") { s.blocks.push({ t: "list", x: b.rows.slice(0, 4).map((r) => `${r[0]}: ${r[1] || ""}`) }); s.n++; }
  }
  return lessonSlides({ title: `Day ${d.n}: ${d.title}`, summary: d.goal, sections: sections.map(({ title, blocks }) => ({ title, blocks: blocks.slice(0, 3) })) });
}

function DayPage({ n }) {
  const st = useStore();
  const d = MDAY[n];
  const parts = useMemo(() => (d ? headings(d.body) : []), [d]);
  const [reading, setReading] = useState(false);
  useEffect(() => () => stopSpeaking(), []);
  if (!d) return <div className="page card">That day doesn't exist. <a href="#/bootcamp">All days</a></div>;
  const s = dayStats(st, n);
  const prev = MDAY[n - 1], next = MDAY[n + 1];
  const plain = d.body.replace(/^> pic:.*$/gm, "").replace(/^##\s+/gm, "").replace(/^>\s*\w+:\s*/gm, "").replace(/^\|.*$/gm, "").replace(/^[-\d.]+\s+/gm, "");
  return (
    <div className="page boot-page">
      <a href={`#/bootcamp/${n}`} className="btn ghost sm"><ArrowLeft size={16} /> Back to the Day {n} mission</a>
      <div style={{ marginTop: 10 }}>
        <PageHero eyebrow={`Day ${d.n} · full notes`} title={d.title} photo={d.photo} accent="teal" text={d.goal}
          stats={[[`~${d.minutes} min`, "to read"], [`${s.right}/${s.qa}`, "questions right"], [s.done ? "Done" : s.read ? "Read" : "New", "status"]]}>
          <a className="btn primary" href="#bank" onClick={(e) => { e.preventDefault(); document.getElementById("bank")?.scrollIntoView({ behavior: "smooth" }); }}><ListChecks size={16} /> Go to the task bank</a>
          <button className="btn" onClick={() => { if (reading) { stopSpeaking(); setReading(false); } else { setReading(true); speak(plain.slice(0, 6000), () => setReading(false)); } }}><Volume2 size={16} /> {reading ? "Stop" : "Read aloud"}</button>
        </PageHero>
      </div>
      <div className="boot-layout">
        <aside className="boot-toc card">
          <div className="small faint" style={{ fontWeight: 700 }}>IN THIS DAY</div>
          {parts.map((h) => <a key={h} href={`#mk-${slug(h)}`} onClick={(e) => { e.preventDefault(); document.getElementById(`mk-${slug(h)}`)?.scrollIntoView({ behavior: "smooth", block: "start" }); }}>{h.replace(/^Part \d+\.\s*/, "")}</a>)}
          <a href="#bank" onClick={(e) => { e.preventDefault(); document.getElementById("bank")?.scrollIntoView({ behavior: "smooth" }); }}><b>Task bank ({s.qa})</b></a>
          <a href="#homework" onClick={(e) => { e.preventDefault(); document.getElementById("homework")?.scrollIntoView({ behavior: "smooth" }); }}><b>Homework</b></a>
        </aside>
        <div className="stack" style={{ minWidth: 0 }}>
          <LectureVideos lectureKey={`boot:${n}`} />
          <LessonVideo key={n} title={`Video lesson: Day ${d.n}`} slides={daySlides(d)} />
          <section className="card"><Markup src={d.body} />
            <div className="row wrap" style={{ gap: 8, marginTop: 16 }}>
              {s.read ? <span className="chip ok-chip"><CheckCircle2 size={13} /> Marked as read</span> : <button className="btn primary" onClick={() => savePath(`boot:${n}:read`, Date.now())}><Check size={16} /> I've read today's notes</button>}
            </div>
          </section>
          <section className="card stack">
            <div className="row"><Target size={20} color="var(--brand)" /><h2 className="grow" style={{ fontSize: "1.2rem" }}>Practise it on this site</h2></div>
            <div className="row wrap" style={{ gap: 8 }}>{d.practice.map(([l, h]) => <a key={h} className="btn" href={h}>{l} <ArrowRight size={14} /></a>)}</div>
          </section>
          <TaskBank n={n} />
          <section className="card stack" id="homework">
            <div className="row"><CalendarDays size={20} color="var(--brand)" /><h2 className="grow" style={{ fontSize: "1.2rem" }}>Homework</h2><span className="chip">{s.hw}/{d.homework.length}</span></div>
            {d.homework.map((h, i) => { const on = !!st.path?.[`boot:${n}:hw${i}`]; return <button key={i} className={`boot-hw${on ? " on" : ""}`} onClick={() => savePath(`boot:${n}:hw${i}`, on ? null : Date.now())}>{on ? <CheckCircle2 size={18} /> : <Circle size={18} />}<span>{h}</span></button>; })}
          </section>
          <FromTeachers n={n} />
          {s.done && <div className="fb-note ok"><CheckCircle2 size={16} /><span><b>Day {n} complete.</b> {next ? `On to Day ${next.n}: ${next.title}.` : "You've finished the bootcamp. Keep practising and apply with confidence!"}</span></div>}
          <nav className="row" style={{ justifyContent: "space-between", gap: 8 }}>
            {prev ? <a className="btn" href={`#/bootcamp/${prev.n}`}><ArrowLeft size={16} /> Day {prev.n}: {prev.short}</a> : <span />}
            {next ? <a className="btn primary" href={`#/bootcamp/${next.n}`}>Day {next.n}: {next.short} <ArrowRight size={16} /></a> : <a className="btn primary" href="#/program">See my path <ArrowRight size={16} /></a>}
          </nav>
        </div>
      </div>
    </div>
  );
}

// Courses a teacher has attached to this day in Classroom ("Show on a 7-Day Bootcamp day").
function FromTeachers({ n }) {
  const { data } = useData(() => listBootcampCourses(n), [n]);
  const courses = data || [];
  const teacher = isTeacher();
  if (!courses.length && !teacher) return null;
  return (
    <section className="card stack" id="teachers">
      <div className="row"><GraduationCap size={20} color="var(--brand)" /><h2 className="grow" style={{ fontSize: "1.2rem" }}>From your teachers</h2>{courses.length > 0 && <span className="chip">{courses.length}</span>}</div>
      {courses.length === 0 && <p className="small muted" style={{ margin: 0 }}>Nothing added for Day {n} yet. As a teacher, create a course in Classroom (recordings, notes, extra tasks) and choose <b>Show on a 7-Day Bootcamp day → Day {n}</b>. It will appear here for every student.</p>}
      {courses.map((c) => (
        <div key={c.id} className="boot-teach">
          <a href={`#/classroom/${c.id}`} className="boot-teach-h"><b>{c.title}</b>{!c.published && <span className="chip">Draft</span>}<ArrowRight size={15} /></a>
          {c.description && <p className="small muted" style={{ margin: "2px 0 6px" }}>{c.description}</p>}
          {c.lessons.length > 0 && <ul className="boot-teach-l">{c.lessons.map((l) => <li key={l.id}><a href={`#/classroom/${c.id}/${l.id}`}><PlayCircle size={14} /> {l.title}</a></li>)}</ul>}
        </div>
      ))}
      {teacher && <a className="btn sm" href="#/classroom" style={{ width: "fit-content" }}><Plus size={15} /> Add a course for Day {n}</a>}
    </section>
  );
}

export default function Bootcamp({ route }) {
  useEffect(() => { window.scrollTo(0, 0); }, [route[1], route[2]]);
  if (!route[1]) return <MissionsOverview />;
  return route[2] === "notes" ? <DayPage n={+route[1]} /> : <MissionPage n={+route[1]} />;
}
