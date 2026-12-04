// Home dashboard: welcome, stats with weekly trends, continue learning, current step + next up,
import { MyCvCard } from "./MyCv.jsx";
// 7-day activity chart, recommended courses, and the founder section.
import { useMemo, useState } from "react";
import { BookOpen, Target, Flame, Star, ArrowRight, Play, ArrowUpRight, Lock, CheckCircle2, Mic, Terminal, FileSearch, ClipboardCheck, Route as RouteIcon, GraduationCap, Briefcase, Rocket } from "lucide-react";
import { pathwayProgress } from "../pathway/progress.js";
import { totalXp, levelFor } from "../lib/xp.js";
import { ChallengeCard } from "./Leaderboard.jsx";
import { GOALS, LEVELS, planSteps } from "./Welcome.jsx";
import { useEffect } from "react";
import { savePath } from "../lib/store.js";
import { Sparkles } from "lucide-react";
import { SKILLS, PY_MODULES } from "../data/catalog.js";
import { useStore, skillResult, streak } from "../lib/store.js";
import { useAuth } from "../lib/auth.js";
import { useLocks } from "../lib/useLocks.js";
import { TYPES, TIERS, tierStats, tierUnlocked, overallPractice } from "../practice/index.js";
import { TESTS, PASS } from "../assess/tests.js";
import { useProgram } from "./Program.jsx";
import LessonPhoto from "../components/visual/LessonPhoto.jsx";
import { matchTheme } from "../visual/themes.js";
import { photoUrl } from "../components/PageHero.jsx";
import { setKit } from "../lib/store.js";
import { BellRing, CalendarPlus } from "lucide-react";

// A daily recurring calendar event with an alert, so the phone's own calendar reminds the learner.
function studyIcs(time) {
  const [h, m] = time.split(":").map(Number);
  const d = new Date(); d.setHours(h, m, 0, 0); if (d < new Date()) d.setDate(d.getDate() + 1);
  const p = (n) => String(n).padStart(2, "0");
  const local = `${d.getFullYear()}${p(d.getMonth() + 1)}${p(d.getDate())}T${p(h)}${p(m)}00`;
  const end = `${d.getFullYear()}${p(d.getMonth() + 1)}${p(d.getDate())}T${p((h + (m + 30 >= 60 ? 1 : 0)) % 24)}${p((m + 30) % 60)}00`;
  const url = location.href.split("#")[0];
  return ["BEGIN:VCALENDAR", "VERSION:2.0", "PRODID:-//AI Talent Academy//Study reminder//EN", "BEGIN:VEVENT", `UID:study-${Date.now()}@ai-talent-academy`, `DTSTAMP:${new Date().toISOString().replace(/[-:]/g, "").slice(0, 15)}Z`, `DTSTART:${local}`, `DTEND:${end}`, "RRULE:FREQ=DAILY", "SUMMARY:AI Talent Academy: study time", `DESCRIPTION:30 minutes: your next lesson, practice session or test. ${url}`, `URL:${url}`, "BEGIN:VALARM", "ACTION:DISPLAY", "DESCRIPTION:Time to study", "TRIGGER:PT0M", "END:VALARM", "END:VEVENT", "END:VCALENDAR"].join("\r\n");
}

function Today({ st }) {
  const ymd = (t) => new Date(t).toISOString().slice(0, 10);
  const today = ymd(Date.now()), yest = ymd(Date.now() - 86400000);
  const days = st.days || [];
  const items = [];
  if (!days.includes(today) && days.includes(yest)) items.push([Flame, `Keep your ${streak(st.days)}-day streak: do one lesson or practice session today.`, "#/practice"]);
  const waiting = (st.kit?.tracker || []).filter((r) => (Date.now() - (r.edited || r.at)) / 86400000 > 14 && ["Applied", "Interview done", "Under review", "Assessment"].includes(r.status));
  if (waiting.length) items.push([BellRing, `${waiting.length} application${waiting.length > 1 ? "s have" : " has"} waited 2+ weeks: follow up politely.`, "#/setup/tracker"]);
  const lastLog = (st.kit?.worklog || [])[0];
  if (lastLog && (Date.now() - new Date(lastLog.date).getTime()) / 86400000 > 7) items.push([CalendarPlus, "No work logged for a week. Add your recent sessions while you remember them.", "#/setup/worklog"]);
  const [time, setTime] = useState(st.kit?.studyTime || "19:00");
  const addCal = () => { setKit("studyTime", time); const a = Object.assign(document.createElement("a"), { href: URL.createObjectURL(new Blob([studyIcs(time)], { type: "text/calendar" })), download: "ai-talent-study-reminder.ics" }); a.click(); };
  return (
    <section className="card">
      <div className="dash-head"><h2>Reminders</h2></div>
      {items.length ? items.map(([I, t, h]) => <a key={t} className="dash-rec" href={h}><span className="dash-stat-ico blue"><I size={16} /></span><span className="grow small">{t}</span><ArrowUpRight size={15} className="faint" /></a>)
        : <p className="small muted" style={{ margin: 0 }}>You're all caught up. Keep the habit going with a short practice session.</p>}
      <div className="dash-remind">
        <span className="small"><b>Daily reminder</b> in your phone's calendar</span>
        <div className="row" style={{ gap: 6 }}><input type="time" className="input" value={time} onChange={(e) => setTime(e.target.value)} aria-label="Reminder time" /><button className="btn sm" onClick={addCal}><CalendarPlus size={14} /> Add</button></div>
        {st.kit?.studyTime && <span className="small faint">Added for {st.kit.studyTime}. Open the downloaded file to save it.</span>}
      </div>
    </section>
  );
}
const DAY = 86400000;

function Stat({ icon: I, tone, label, value, trend }) {
  return (
    <div className="card dash-stat">
      <div className="row"><span className="dash-stat-label grow">{label}</span><span className={`dash-stat-ico ${tone}`}><I size={17} /></span></div>
      <div className="dash-stat-val">{value}</div>
      {trend && <div className={`dash-trend${/^↑/.test(trend) ? "" : " plain"}`}>{trend}</div>}
    </div>
  );
}

function PlanCard({ plan }) {
  if (!plan) return (
    <a className="card plan-card plan-empty" href="#/welcome">
      <span className="plan-ico"><Sparkles size={22} /></span>
      <span className="grow"><b>Get your personal plan (2 minutes)</b><span className="small muted">Pick your goal, take a 10-question level check, and we'll tell you exactly where to start.</span></span>
      <ArrowRight size={18} />
    </a>
  );
  const g = GOALS.find((x) => x[0] === plan.goal);
  return (
    <section className="card plan-card">
      <div className="row wrap" style={{ gap: 8 }}><span className="plan-ico"><Sparkles size={20} /></span><span className="grow"><span className="small muted">Your plan</span><b style={{ display: "block" }}>{g?.[1] || "AI trainer"} · {LEVELS[plan.level]?.[0]} · {plan.minutes} min/day</b></span><a className="btn sm ghost" href="#/welcome">Redo check</a></div>
      <ol className="wel-plan">{planSteps(plan).slice(0, 3).map(([h, t, I], i) => <li key={h + i}><a href={h}><span className="hired-n">{i + 1}</span><I size={18} /><span className="grow">{t}</span><ArrowRight size={16} /></a></li>)}</ol>
    </section>
  );
}

export default function Dashboard() {
  const st = useStore();
  const auth = useAuth();
  const locks = useLocks();
  const program = useProgram();
  const first = (auth.profile?.full_name || "").trim().split(/\s+/)[0];

  const lessons = [...SKILLS, ...PY_MODULES];
  const passed = lessons.filter((m) => skillResult(m, st).passed).length;
  const prac = overallPractice(st.practice);
  const points = totalXp(st);
  const lvl = levelFor(points);

  // Continue where you stopped: next lesson, next practice drill, next test
  const nextLesson = SKILLS.find((s) => !skillResult(s, st).passed && locks.lessonOpen(s));
  let drill = null;
  for (const t of TYPES) { for (const tier of TIERS) { if (!tierStats(st.practice, t.id, tier.id).passed && tierUnlocked(st.practice, t.id, tier.id)) { drill = { t, tier }; break; } } if (drill) break; }
  const nextTest = TESTS.find((t) => !t.optional && (st.path?.[`assess:${t.id}`]?.best ?? 0) < PASS);
  const cont = [
    nextLesson && { step: 1, kind: "Learn", icon: GraduationCap, title: nextLesson.title, sub: nextLesson.part.title, href: `#/skill/${nextLesson.id}`, pct: skillResult(nextLesson, st).score, meta: `${nextLesson.minutes || 5} min · ${nextLesson.tasks.length} tasks` },
    drill && { step: 2, kind: "Practice", icon: Target, title: `${drill.t.title} · ${drill.tier.name}`, sub: drill.t.blurb, href: `#/practice/${drill.t.id}/${drill.tier.id}`, pct: (() => { const x = tierStats(st.practice, drill.t.id, drill.tier.id); return x.total ? x.correct / x.total : 0; })(), meta: "10 tasks · pass 8/10" },
    nextTest && { step: 3, kind: "Test yourself", icon: ClipboardCheck, title: nextTest.title, sub: nextTest.blurb, href: "#/assessments", pct: st.path?.[`assess:${nextTest.id}`]?.best || 0, meta: `${nextTest.count} questions · ${nextTest.minutes} min` },
  ].filter(Boolean);

  // The 5-step journey with progress in each step
  const testsPassed = TESTS.filter((t) => (st.path?.[`assess:${t.id}`]?.best ?? 0) >= PASS).length;
  const ivDone = Object.keys(st.path || {}).filter((k) => /^(seen:interview-|mock:|iday:)/.test(k)).length;
  const pw = pathwayProgress(st);
  const journey = [
    { title: "Learn the skills", text: "Lessons by role, core skills and Python, with videos and pictures.", href: "#/classroom", icon: GraduationCap, pct: passed / lessons.length, meta: `${passed}/${lessons.length} lessons passed` },
    { title: "Practise the tasks", text: "Real task types with feedback, how-to guides and live timed tasks.", href: "#/practice", icon: Target, pct: Math.min(1, prac.correct / 60), meta: `${prac.correct} tasks mastered` },
    { title: "Test yourself", text: "Timed screening tests like the platforms give.", href: "#/assessments", icon: ClipboardCheck, pct: testsPassed / TESTS.length, meta: `${testsPassed}/${TESTS.length} tests passed` },
    { title: "Do the interview", text: "AI video interview built from your CV, graded answer by answer.", href: "#/interviews", icon: Mic, pct: Math.min(1, ivDone / 4), meta: `${ivDone} practised` },
    { title: "Get hired", text: "CV, LinkedIn, then apply to Mercor, micro1, Outlier and more.", href: "#/hired", icon: Briefcase, pct: pw.pct, meta: `${Math.round(pw.pct * 100)}% ready` },
  ];
  const nowStep = Math.max(0, journey.findIndex((j) => j.pct < 0.6));
  const journeyPct = journey.reduce((a, j) => a + j.pct, 0) / journey.length;
  const isNew = !passed && !Object.keys(st.practice?.answers || {}).length;
  // First visit: open the welcome + placement check once
  useEffect(() => { if (isNew && !st.kit?.plan && !st.path?.["seen:welcome"] && !Object.keys(st.path || {}).length) { savePath("seen:welcome", Date.now()); location.hash = "#/welcome"; } }, []); // eslint-disable-line react-hooks/exhaustive-deps

  const next = program.current;
  const N = journey[nowStep];
  return (
    <div className="dash">
      {/* 1. Where you are and the one next thing to do */}
      <section className="home-hero">
        <div>
          <div className="home-eyebrow">Step {nowStep + 1} of 5 · {N.title}</div>
          <h1>{first ? `Hi ${first}, welcome back` : "Welcome to AI Talent Academy"}</h1>
          <p>{next ? <>Your next step: <b>{next.title}</b></> : "You've finished the path. Keep practising and apply on more platforms."}</p>
          <div className="row wrap" style={{ gap: 8 }}>
            <a className="btn primary" href={next?.href || N.href}><Play size={15} /> {isNew ? "Start learning" : "Continue"}</a>
            {!st.kit?.plan && <a className="btn" href="#/welcome"><Sparkles size={15} /> Get my personal plan</a>}
          </div>
          <div className="home-badges">
            <span className="hb-phone"><CheckCircle2 size={14} /> {Math.round(journeyPct * 100)}% of the journey</span>
            <span><Flame size={14} /> {streak(st.days)}-day streak</span>
            <a href="#/leaderboard" className="hb-link"><Star size={14} /> {points.toLocaleString()} XP · Level {lvl.n} {lvl.name}</a>
          </div>
        </div>
        <div className="ring" style={{ "--p": Math.round(journeyPct * 100) }} role="img" aria-label={`Journey ${Math.round(journeyPct * 100)}% complete`}>
          <div><b>{Math.round(journeyPct * 100)}%</b><span>journey</span></div>
        </div>
      </section>

      {/* 2. The 5 steps, in order */}
      <div style={{ marginTop: 18 }}><MyCvCard /></div>
      <section className="section" aria-label="Your 5 steps">
        <div className="dash-head"><h2>Your 5 steps</h2><span className="small muted">Do them in order. Each step opens the next.</span></div>
        <ol className="journey">
          {journey.map((j, i) => (
            <li key={j.href}>
              <a href={j.href} className={`jstep s${i + 1}${i === nowStep ? " now" : ""}${j.pct >= 0.6 ? " done" : ""}`}>
                {i === nowStep && <span className="jstep-now">You are here</span>}
                {j.pct >= 0.6 && i !== nowStep && <span className="jstep-now ok"><CheckCircle2 size={12} /> Done</span>}
                <span className="jstep-ico"><j.icon size={22} /></span>
                <span className="jstep-n">Step {i + 1}</span>
                <b>{j.title}</b>
                <span className="small">{j.text}</span>
                <span className="jstep-bar" aria-hidden="true"><i style={{ width: `${Math.round(j.pct * 100)}%` }} /></span>
                <span className="small">{j.meta}</span>
              </a>
            </li>
          ))}
        </ol>
      </section>

      {/* 3. Continue where you stopped + reminders */}
      <div className="dash-grid">
        <section className="dash-main">
          <div className="dash-head"><h2>Continue where you stopped</h2></div>
          <div className="card dash-list">
            {cont.length ? cont.map((c) => (
              <a key={c.kind} href={c.href} className={`dash-row s${c.step}`}>
                <span className="dash-row-ico"><c.icon size={18} /></span>
                <span className="grow">
                  <span className="small faint">Step {c.step} · {c.kind} · {c.meta}</span>
                  <b>{c.title}</b>
                  <span className="dash-bar"><i style={{ width: `${Math.round((c.pct || 0) * 100)}%` }} /></span>
                </span>
                <ArrowRight size={17} className="faint" />
              </a>
            )) : <p className="small muted" style={{ margin: 0 }}>Everything in steps 1–3 is done. Go to <a href="#/interviews">Interview</a> or <a href="#/hired">Get hired</a>.</p>}
          </div>
          <div style={{ marginTop: 14 }}><ChallengeCard compact /></div>
        </section>
        <aside className="dash-side">
          {st.kit?.plan && <PlanCard plan={st.kit.plan} />}
          <Today st={st} />
        </aside>
      </div>

      <section className="card founder section">
        <div className="founder-mark" aria-hidden="true">JN</div>
        <div className="grow">
          <div className="eyebrow">Meet the founder</div>
          <h2 style={{ marginTop: 8 }}>Jabari Nenfot G</h2>
          <div className="founder-role">Founder, AI Talent Academy</div>
          <p>Jabari founded AI Talent Academy to open the door to AI-training work for anyone willing to learn, wherever they live. AI companies need people who read carefully, judge fairly and write clearly, and those skills can be taught.</p>
          <p>The academy brings everything into one clear path: learn the skills, practise them, test yourself, rehearse the interview, then apply on the platforms that hire.</p>
        </div>
      </section>
    </div>
  );
}
export { photoUrl };
