import { useEffect, useMemo, useRef, useState } from "react";
import { Play, ArrowLeft, ArrowRight, Lightbulb, AlertTriangle, Clock, Briefcase, PartyPopper, CheckCircle2 } from "lucide-react";
import { moduleById, COURSES, PASS_MARK } from "../data/catalog.js";
import { useStore, saveTask, skillResult, savePath } from "../lib/store.js";
import { warmUp } from "../lib/python.js";
import Rich from "../components/Rich.jsx";
import CodeBlock from "../components/CodeBlock.jsx";
import Task from "../components/Tasks.jsx";
import PartIcon from "../components/PartIcon.jsx";
import Flowchart from "../components/Flowchart.jsx";
import SqlBlock from "../components/SqlBlock.jsx";
import Illustration from "../components/Illustrations.jsx";
import LessonVideo from "../components/visual/LessonVideo.jsx";
import LessonPhoto from "../components/visual/LessonPhoto.jsx";
import SimpleExample from "../components/visual/SimpleExample.jsx";
import { teachSlides, lessonSlides, deepSlides } from "../visual/slides.js";
import { matchTheme, THEMES } from "../visual/themes.js";
// A skill whose title matches a broader photo set than the one that fits best.
const PHOTO_THEME = { "image-video-evaluation": "video" };
const photoTheme = (s) => THEMES.find((t) => t.id === PHOTO_THEME[s.id]) || matchTheme(s.title, s.summary);
import { useLocks } from "../lib/useLocks.js";
import { ContinueCard } from "./Program.jsx";
import Locked, { NextStep } from "../components/Locked.jsx";
import LessonPlayer from "../components/lesson/LessonPlayer.jsx";
import { lessonDeck } from "../lesson/decks.js";
import { Lock, Layers } from "lucide-react";
import RealVideos from "../components/visual/RealVideos.jsx";
import { openExplain } from "../components/ai/bus.js";
import LectureVideos from "../components/LectureVideos.jsx";
import DeepLesson from "../components/DeepLesson.jsx";
import { DEEP } from "../data/deep/index.js";
import { extraPractice } from "../data/deep/practice.js";
import { DIAGRAMS } from "../data/deep/diagrams.js";

// Group the lesson into sections (one per heading) so each gets a picture and a simple example.
function sections(blocks) {
  const out = [];
  let cur = { title: null, blocks: [] };
  for (const b of blocks) {
    if (b.t === "h") { if (cur.title || cur.blocks.length) out.push(cur); cur = { title: b.x, blocks: [] }; }
    else cur.blocks.push(b);
  }
  if (cur.title || cur.blocks.length) out.push(cur);
  return out;
}
// The section's words (headings, paragraphs, lists, tips) as plain lines for the line-by-line explainer.
const proseOf = (sec) => [sec.title, ...sec.blocks.flatMap((b) => (b.t === "list" ? b.x : ["p", "tip", "warn"].includes(b.t) ? [b.x] : []))]
  .filter(Boolean).map((x) => String(x).replace(/\*\*([^*]+)\*\*/g, "$1").replace(/`([^`]+)`/g, "$1")).join("\n");
const textOf = (bs) => bs.map((b) => (Array.isArray(b.x) ? b.x.join(" ") : typeof b.x === "string" && b.t !== "code" ? b.x : "")).join(" ");

function Sections({ skill, plain = false }) {
  const secs = sections(skill.blocks);
  const used = new Set();
  return secs.map((sec, k) => {
    const text = textOf(sec.blocks);
    let theme = matchTheme(sec.title || skill.title, text);
    if (theme.id === "default") theme = matchTheme(skill.title, `${skill.summary} ${text}`);
    const shows = !!sec.title || k === secs.length - 1;
    const fresh = shows && theme.example && !used.has(theme.id);
    if (fresh) used.add(theme.id);
    const hasPicture = sec.blocks.some((b) => b.t === "illus" || b.t === "flow");
    return (
      <section key={k} className="lesson-sec">
        {sec.title && <h2 className="lesson-h">{sec.title}</h2>}
        {sec.title && !hasPicture && !plain && <LessonPhoto theme={theme} title={sec.title} seed={sec.title} height={190} />}
        {sec.blocks.map((b, j) => <Block key={j} b={b} />)}
        {text.trim().split(/\s+/).length > 12 && <button className="btn sm explain-sec" onClick={() => openExplain(proseOf(sec))}><Lightbulb size={15} /> Explain this section line by line</button>}
        {shows && <SimpleExample theme={fresh ? theme : { ...theme, example: null }} title={sec.title || skill.title} text={text.slice(0, 2500)} />}
      </section>
    );
  });
}

function Block({ b }) {
  if (b.t === "p") return <p><Rich text={b.x} /></p>;
  if (b.t === "h") return <h2 className="h3like">{b.x}</h2>;
  if (b.t === "list") return <ul>{b.x.map((x, i) => <li key={i}><Rich text={x} /></li>)}</ul>;
  if (b.t === "tip") return <div className="callout tip"><Lightbulb size={18} /><div><Rich text={b.x} /></div></div>;
  if (b.t === "warn") return <div className="callout warn"><AlertTriangle size={18} /><div><Rich text={b.x} /></div></div>;
  if (b.t === "code" && b.lang === "sql") return <SqlBlock code={b.x} setup={b.setup} />;
  if (b.t === "code") return <>{b.online && <div className="online-note">Uses extra libraries that download from the internet the first time you press Run (about 10–30 seconds).</div>}<CodeBlock code={b.x} run={b.run !== false} stdin={b.stdin} explain={b.explain} noWatch={b.online || b.expectError} prelude={b.prelude} /></>;
  if (b.t === "illus") return <Illustration name={b.name} caption={b.caption} />;
  if (b.t === "video") return (
    <figure className="video">
      <iframe src={`https://www.youtube-nocookie.com/embed/${b.id}`} title={b.title || "Lesson video"} loading="lazy" allow="accelerometer; encrypted-media; gyroscope; picture-in-picture" allowFullScreen />
      {b.title && <figcaption>{b.title}</figcaption>}
    </figure>
  );
  if (b.t === "flow") return <Flowchart title={b.title} steps={b.steps} note={b.note} />;
  return null;
}

function LessonStart({ skill, list, i, playing, setPlaying, labelAnswers, onResult, next, lessonOpen, onPracticeTab }) {
  const deck = useMemo(() => lessonDeck(skill, i, list.length), [skill, i, list.length]);
  const cardsN = deck.cards.filter((c) => !["intro", "result", "quiz-intro"].includes(c.kind)).length;
  const extra = skill.tasks.some((t) => !["choice", "label"].includes(t.type));
  const onAnswer = (q, ok) => {
    if (!q.save) return;
    if (q.save.task) onResult(q.save.task, ok ? 1 : 0);
    if (q.save.label) {
      const m = (labelAnswers.current[q.save.label] ||= {});
      m[q.save.item] = ok;
      const vals = Object.values(m);
      if (vals.length === q.save.of) onResult(q.save.label, vals.filter(Boolean).length / q.save.of);
    }
  };
  return (
    <>
      <div className="lesson-start">
        <span className="lz-cards-ico" aria-hidden="true"><Layers size={22} /></span>
        <div className="grow"><b>Quick cards</b><div className="small">{cardsN} short cards{deck.quiz.length ? ` · quiz of ${deck.quiz.length}` : ""} · about {skill.minutes || 5} min</div></div>
        <button className="btn" onClick={() => setPlaying(true)}><Play size={16} /> Start</button>
      </div>
      {playing && <LessonPlayer deck={deck} onClose={() => setPlaying(false)} onAnswer={onAnswer}
        nextHref={!extra && next && lessonOpen(next) ? `#/skill/${next.id}` : null} nextLabel={next ? `Next lesson: ${next.title}` : null}
        onPractice={extra ? () => { setPlaying(false); onPracticeTab?.(); } : null} />}
    </>
  );
}

// More practice from the full lesson; saved separately so it never changes the module's pass mark.
function ExtraPractice({ skill }) {
  const st = useStore();
  const tasks = useMemo(() => extraPractice(skill.id, DEEP[skill.id]), [skill.id]);
  const done = tasks.filter((t) => st.path?.[`xp:${t.id}`]).length;
  const avg = done ? tasks.reduce((a, t) => a + (st.path?.[`xp:${t.id}`]?.best ?? 0), 0) / done : 0;
  return (
    <div className="section" id="more-practice">
      <div className="eyebrow">More practice</div>
      <h2>{tasks.length} more tasks from this lesson</h2>
      <p className="muted small" style={{ margin: "4px 0 12px" }}>Key words, the method, fixing mistakes and scoring the worked example. Extra practice: it doesn't change your pass mark.{done ? ` You've done ${done}/${tasks.length}, average ${Math.round(avg * 100)}%.` : ""}</p>
      {tasks.map((t, k) => <Task key={t.id} task={t} index={k} saved={st.path?.[`xp:${t.id}`] ? { score: st.path[`xp:${t.id}`].best } : undefined} onResult={(score) => savePath(`xp:${t.id}`, { score, at: Date.now() })} />)}
    </div>
  );
}

export default function Skill({ id }) {
  const skill = moduleById[id];
  const st = useStore();
  const locks = useLocks();
  const [toast, setToast] = useState(null);
  const [playing, setPlaying] = useState(false);
  const [tab, setTabState] = useState(() => { try { return sessionStorage.getItem(`ata-lz-${id}`) || "watch"; } catch { return "watch"; } });
  const setTab = (t) => { setTabState(t); try { sessionStorage.setItem(`ata-lz-${id}`, t); } catch { /* ignore */ } document.querySelector(".lz-tabs")?.scrollIntoView({ behavior: "smooth", block: "start" }); };
  const labelAnswers = useRef({});
  const wasPassed = useRef(skill ? skillResult(skill, st).passed : false);

  useEffect(() => {
    if (skill && (skill.tasks.some((t) => t.type === "code") || skill.blocks.some((b) => b.t === "code" && b.run !== false))) warmUp();
  }, [skill]);

  if (!skill) return <div className="card page">Module not found. <a href="#/modules" style={{ color: "var(--brand)" }}>See all modules</a></div>;

  if (!locks.lessonOpen(skill)) {
    const b = locks.lessonBlocker(skill);
    return (
      <div className="page narrow">
        <Locked title={`${skill.title} is locked`} reason={`Lessons open one at a time. Pass "${b.title}" first (70% or more on its tasks), then this lesson unlocks.`} href={`#/skill/${b.id}`} action={`Go to ${b.title}`} />
        <div style={{ marginTop: 14 }}><ContinueCard title="Or continue your path" /></div>
      </div>
    );
  }
  const r = skillResult(skill, st);
  const course = COURSES[skill.course];
  const list = course.modules;
  const i = list.indexOf(skill);
  const prev = list[i - 1], next = list[i + 1];

  const onResult = (taskId, score) => {
    saveTask(taskId, score);
    const after = skillResult(skill);
    if (after.passed && !wasPassed.current) {
      wasPassed.current = true;
      setToast(`Module passed with ${Math.round(after.score * 100)}%!`);
      setTimeout(() => setToast(null), 4000);
    }
  };

  return (
    <article className="page narrow">
      <div className="row wrap" style={{ marginTop: 12 }}>
        <PartIcon part={skill.part} size={40} />
        <div className="faint small" style={{ fontWeight: 600 }}>{skill.course === "python" ? "Python · " : ""}Module {skill.number} of {list.length} · <Clock size={12} style={{ verticalAlign: -1 }} /> {skill.minutes} min</div>
        <span className="grow" />
        {r.passed && <span className="chip ok"><CheckCircle2 size={13} /> Passed</span>}
      </div>
      <h1 style={{ fontSize: "clamp(1.7rem, 4vw, 2.3rem)", marginTop: 14 }}>{skill.title}</h1>
      <p className="muted" style={{ fontSize: "1.08rem", margin: "8px 0 0" }}>{skill.summary}</p>
      <div className="row wrap small faint" style={{ marginTop: 10, gap: 8 }}>
        <Briefcase size={15} /> Used by: {skill.roles.map((role) => <span key={role} className="chip">{role}</span>)}
      </div>

      <div className="lz-tabs" role="tablist" aria-label="Lesson parts">
        {[["watch", "1", "Watch", `${skill.minutes || 5}-min video + quick cards`], ["read", "2", "Read the lesson", DEEP[skill.id] ? "Method, worked example, mistakes" : "The full notes"], ["practice", "3", "Practice & pass", `${r.attempted}/${r.total} tasks · ${Math.round(r.score * 100)}%`]].map(([k, n, t, d]) => (
          <button key={k} role="tab" aria-selected={tab === k} className={tab === k ? "on" : ""} onClick={() => setTab(k)}>
            <b className={k === "practice" && r.passed ? "ok" : ""}>{k === "practice" && r.passed ? <CheckCircle2 size={15} /> : n}</b><span><strong>{t}</strong><span className="small">{d}</span></span>
          </button>
        ))}
      </div>

      {tab === "watch" && <section className="lz-pane">
        <LessonVideo key={skill.id} title={`Video lesson: ${skill.title}`} slides={DEEP[skill.id] ? teachSlides(skill.title, skill.summary, DEEP[skill.id]) : lessonSlides({ title: skill.title, summary: skill.summary, blocks: skill.blocks })} />
        <RealVideos id={skill.id} />
        <LectureVideos lectureKey={`skill:${skill.id}`} />
        <LessonStart skill={skill} list={list} i={i} playing={playing} setPlaying={setPlaying} labelAnswers={labelAnswers} onResult={onResult} next={next} lessonOpen={locks.lessonOpen} onPracticeTab={() => setTab("practice")} />
        <button className="btn primary lz-next" onClick={() => setTab("read")}>Next: read the lesson <ArrowRight size={16} /></button>
      </section>}

      {tab === "read" && <section className="lz-pane">
        {DEEP[skill.id] ? (
          <>
            <DeepLesson lesson={DEEP[skill.id]} diagram={DIAGRAMS[skill.id]} illus={skill.blocks.find((b) => b.t === "illus")} photo={photoTheme(skill)} />
            <details className="dl-extra" open={skill.blocks.some((b) => b.t === "code" || b.t === "flow")}>
              <summary>{skill.blocks.some((b) => b.t === "code") ? "Runnable examples and extra notes" : "Extra notes (the short version)"}</summary>
              <div className="lesson-body"><Sections skill={skill} plain /></div>
            </details>
          </>
        ) : (
          <div className="lesson-body" style={{ marginTop: 8 }}>
            <Sections skill={skill} />
          </div>
        )}
        <button className="btn primary lz-next" onClick={() => setTab("practice")}>Next: practise and pass <ArrowRight size={16} /></button>
      </section>}

      {tab === "practice" && <section className="lz-pane">
        <div id="lesson-practice">
          <h2 style={{ marginTop: 0 }}>{skill.tasks.length} tasks · pass mark {Math.round(PASS_MARK * 100)}%</h2>
          {skill.tasks.map((t, k) => <Task key={t.id} task={t} index={k} saved={st.tasks[t.id]} onResult={(score) => onResult(t.id, score)} />)}
        </div>
        <div className="card result-card row wrap" style={{ marginTop: 24 }}>
          <div className="grow">
            <strong>{r.passed ? "Module passed" : `${r.attempted} of ${r.total} tasks done`}</strong>
            <div className="bar" style={{ marginTop: 8 }}><i style={{ width: `${r.score * 100}%`, background: r.passed ? "var(--ok)" : "var(--brand)" }} /></div>
          </div>
          <span className="display" style={{ fontSize: "1.4rem", fontWeight: 700 }}>{Math.round(r.score * 100)}%</span>
          {r.done && !r.passed && <span className="muted small">Retry tasks to reach 70%</span>}
        </div>
        {DEEP[skill.id] && <details className="dl-extra" style={{ marginTop: 20 }}><summary>More practice from this lesson (optional)</summary><ExtraPractice skill={skill} /></details>}
      </section>}

      <nav className="row" style={{ marginTop: 24, justifyContent: "space-between", gap: 12 }}>
        {prev ? <a className="btn" href={`#/skill/${prev.id}`}><ArrowLeft size={16} /> Previous</a> : <span />}
        {next && (r.passed || locks.lessonOpen(next)
          ? <a className={`btn ${r.passed ? "primary" : ""}`} style={{ textAlign: "left" }} href={`#/skill/${next.id}`}>Next: {next.title} <ArrowRight size={16} /></a>
          : <span className="btn locked-next" title="Pass this lesson to unlock the next one"><Lock size={15} /> Next: {next.title}</span>)}
      </nav>
      {toast && <div className="toast"><PartyPopper size={18} />{toast}</div>}
    </article>
  );
}
