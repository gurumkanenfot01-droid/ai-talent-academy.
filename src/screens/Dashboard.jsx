// Home dashboard: welcome, stats with weekly trends, continue learning, current step + next up,
// 7-day activity chart, recommended courses, and the founder section.
import { useMemo, useState } from "react";
import { BookOpen, Target, Flame, Star, ArrowRight, Play, ArrowUpRight, Lock, CheckCircle2, Mic, Terminal, FileSearch, ClipboardCheck, Route as RouteIcon, GraduationCap, Briefcase, Rocket } from "lucide-react";
import { pathwayProgress } from "../pathway/progress.js";
import { missionsProgress } from "../bootcamp/missions.js";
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
  return ["BEGIN:VCALENDAR", "VERSION:2.0", "PRODID:-//AI Talent Academy//Study reminder//EN", "BEGIN:VEVENT", `UID:study-${Date.now()}@ai-talent-academy`, `DTSTAMP:${new Date().toISOString().replace(/[-:]/g, "").slice(0, 15)}Z`, `DTSTART:${local}`, `DTEND:${end}`, "RRULE:FREQ=DAILY", "SUMMARY:AI Talent Academy: study time", `DESCRIPTION:30 minutes: your next Bootcamp day, a practice session or a lesson. ${url}`, `URL:${url}`, "BEGIN:VALARM", "ACTION:DISPLAY", "DESCRIPTION:Time to study", "TRIGGER:PT0M", "END:VALARM", "END:VEVENT", "END:VCALENDAR"].join("\r\n");
}

function Today({ st, bday, bs }) {
  const ymd = (t) => new Date(t).toISOString().slice(0, 10);
  const today = ymd(Date.now()), yest = ymd(Date.now() - 86400000);
  const days = st.days || [];
  const items = [];
  if (!days.includes(today) && days.includes(yest)) items.push([Flame, `Keep your ${streak(st.days)}-day streak: do one lesson or practice session today.`, "#/practice"]);
  if (bday) items.push([BookOpen, `Bootcamp Day ${bday.n}: ${bday.title}${bs?.tried ? ` (${bs.right}/${bs.qa} right so far)` : ""}`, `#/bootcamp/${bday.n}`]);
  const waiting = (st.kit?.tracker || []).filter((r) => (Date.now() - (r.edited || r.at)) / 86400000 > 14 && ["Applied", "Interview done", "Under review", "Assessment"].includes(r.status));
  if (waiting.length) items.push([BellRing, `${waiting.length} application${waiting.length > 1 ? "s have" : " has"} waited 2+ weeks: follow up politely.`, "#/setup/tracker"]);
  const lastLog = (st.kit?.worklog || [])[0];
  if (lastLog && (Date.now() - new Date(lastLog.date).getTime()) / 86400000 > 7) items.push([CalendarPlus, "No work logged for a week. Add your recent sessions while you remember them.", "#/setup/worklog"]);
  const [time, setTime] = useState(st.kit?.studyTime || "19:00");
  const addCal = () => { setKit("studyTime", time); const a = Object.assign(document.createElement("a"), { href: URL.createObjectURL(new Blob([studyIcs(time)], { type: "text/calendar" })), download: "ai-talent-study-reminder.ics" }); a.click(); };
  return (
    <section className="card">
      <div className="dash-head"><h2>Today</h2></div>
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
import { bootcampProgress, dayStats } from "./Bootcamp.jsx";
import { DAYS } from "../bootcamp/days.js";

const DAY = 86400000;
const dayKey = (t) => new Date(t).toISOString().slice(0, 10);

function activity(st) {
  const times = [
    ...Object.values(st.tasks || {}).map((x) => x.at),
    ...Object.values(st.practice?.answers || {}).map((x) => x.at),
    ...Object.values(st.path || {}).map((x) => (x && typeof x === "object" ? x.at : typeof x === "number" ? x : null)),
  ].filter((t) => typeof t === "number" && t > 1e12);
  const days = Array.from({ length: 7 }, (_, k) => dayKey(Date.now() - (6 - k) * DAY));
  const counts = Object.fromEntries(days.map((d) => [d, 0]));
  for (const t of times) { const d = dayKey(t); if (d in counts) counts[d]++; }
  const prevWeek = times.filter((t) => t > Date.now() - 14 * DAY && t <= Date.now() - 7 * DAY).length;
  return { days, counts: days.map((d) => counts[d]), week: days.reduce((a, d) => a + counts[d], 0), prevWeek };
}

function Chart({ days, counts }) {
  const W = 640, H = 190, P = 28, max = Math.max(4, ...counts);
  const x = (k) => P + (k * (W - 2 * P)) / (counts.length - 1);
  const y = (v) => H - P - (v / max) * (H - 2 * P);
  const pts = counts.map((v, k) => [x(k), y(v)]);
  const d = pts.map(([px, py], k) => {
    if (!k) return `M${px},${py}`;
    const [qx, qy] = pts[k - 1], cx = (qx + px) / 2;
    return `C${cx},${qy} ${cx},${py} ${px},${py}`;
  }).join(" ");
  const label = (s) => new Date(s).toLocaleDateString(undefined, { weekday: "short" });
  return (
    <svg viewBox={`0 0 ${W} ${H}`} className="dash-chart" role="img" aria-label={`Activity over the last 7 days: ${counts.join(", ")}`}>
      <defs><linearGradient id="dashfill" x1="0" x2="0" y1="0" y2="1"><stop offset="0" stopColor="var(--brand)" stopOpacity=".22" /><stop offset="1" stopColor="var(--brand)" stopOpacity="0" /></linearGradient></defs>
      {[0, .5, 1].map((f) => <line key={f} x1={P} x2={W - P} y1={y(max * f)} y2={y(max * f)} stroke="var(--line)" strokeDasharray="4 6" />)}
      <path d={`${d} L${x(counts.length - 1)},${H - P} L${x(0)},${H - P} Z`} fill="url(#dashfill)" />
      <path d={d} fill="none" stroke="var(--brand)" strokeWidth="2.5" strokeLinecap="round" />
      {pts.map(([px, py], k) => <circle key={k} cx={px} cy={py} r="4" fill="var(--surface)" stroke="var(--brand)" strokeWidth="2" />)}
      {days.map((s, k) => <text key={s} x={x(k)} y={H - 6} textAnchor="middle" fontSize="12" fill="var(--faint)">{label(s)}</text>)}
    </svg>
  );
}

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
  const act = useMemo(() => activity(st), [st]);
  const first = (auth.profile?.full_name || "").trim().split(/\s+/)[0];

  const lessons = [...SKILLS, ...PY_MODULES];
  const passed = lessons.filter((m) => skillResult(m, st).passed).length;
  const prac = overallPractice(st.practice);
  const points = totalXp(st);
  const lvl = levelFor(points);
  const weekLessons = Object.values(st.tasks || {}).filter((t) => t.at > Date.now() - 7 * DAY).length;

  // Continue learning: next lesson, next practice drill, next test
  const nextLesson = SKILLS.find((s) => !skillResult(s, st).passed && locks.lessonOpen(s));
  let drill = null;
  for (const t of TYPES) { for (const tier of TIERS) { if (!tierStats(st.practice, t.id, tier.id).passed && tierUnlocked(st.practice, t.id, tier.id)) { drill = { t, tier }; break; } } if (drill) break; }
  const nextTest = TESTS.find((t) => !t.optional && (st.path?.[`assess:${t.id}`]?.best ?? 0) < PASS);
  const bc = bootcampProgress(st);
  const bday = DAYS.find((d, i) => !bc.days[i].done);
  const bs = bday && dayStats(st, bday.n);
  const cont = [
    bday && { kind: "Bootcamp", title: `Day ${bday.n}: ${bday.title}`, sub: bday.goal, href: `#/bootcamp/${bday.n}`, pct: bs.qa ? (bs.read ? 0.3 : 0) + 0.7 * (bs.right / bs.qa) : 0, theme: matchTheme(bday.title, bday.goal), meta: `~${bday.minutes} min · ${bs.qa} questions` },
    nextLesson && { kind: "Lesson", title: nextLesson.title, sub: nextLesson.part.title, href: `#/skill/${nextLesson.id}`, pct: skillResult(nextLesson, st).score, theme: matchTheme(nextLesson.title, nextLesson.summary), meta: `${nextLesson.minutes || 5} min · ${nextLesson.tasks.length} tasks` },
    drill && { kind: "Practice", title: `${drill.t.title} · ${drill.tier.name}`, sub: drill.t.blurb, href: `#/practice/${drill.t.id}/${drill.tier.id}`, pct: (() => { const s = tierStats(st.practice, drill.t.id, drill.tier.id); return s.total ? s.correct / s.total : 0; })(), theme: matchTheme(drill.t.title, drill.t.blurb), meta: "10 tasks · pass 8/10" },
    nextTest && { kind: "Test", title: nextTest.title, sub: nextTest.blurb, href: "#/assessments", pct: st.path?.[`assess:${nextTest.id}`]?.best || 0, theme: matchTheme("test evaluation quality", nextTest.blurb), meta: `${nextTest.count} questions · ${nextTest.minutes} min` },
  ].filter(Boolean);

  // The 5-step journey with progress in each step
  const testsPassed = TESTS.filter((t) => (st.path?.[`assess:${t.id}`]?.best ?? 0) >= PASS).length;
  const ivDone = Object.keys(st.path || {}).filter((k) => /^(seen:interview-|mock:|iday:)/.test(k)).length;
  const pw = pathwayProgress(st);
  const journey = [
    { title: "Learn the skills", text: "Lessons by role, core skills, Python", href: "#/classroom", icon: GraduationCap, pct: passed / lessons.length, meta: `${passed}/${lessons.length} lessons` },
    { title: "Practise the tasks", text: "Drills, guides and live timed tasks", href: "#/practice", icon: Target, pct: Math.min(1, prac.correct / 60), meta: `${prac.correct} tasks mastered` },
    { title: "Test yourself", text: "Screening tests like the platforms", href: "#/assessments", icon: ClipboardCheck, pct: testsPassed / TESTS.length, meta: `${testsPassed}/${TESTS.length} tests passed` },
    { title: "Do the interview", text: "AI video interview from your CV", href: "#/interviews", icon: Mic, pct: Math.min(1, ivDone / 4), meta: `${ivDone} practised` },
    { title: "Get hired", text: "CV, LinkedIn, apply to platforms", href: "#/hired", icon: Briefcase, pct: pw.pct, meta: `${Math.round(pw.pct * 100)}% ready` },
  ];
  const nowStep = Math.max(0, journey.findIndex((j) => j.pct < 0.6));
  const journeyPct = journey.reduce((a, j) => a + j.pct, 0) / journey.length;
  const isNew = !passed && !Object.keys(st.practice?.answers || {}).length;
  // First visit: open the welcome + placement check once
  useEffect(() => { if (isNew && !st.kit?.plan && !st.path?.["seen:welcome"] && !Object.keys(st.path || {}).length) { savePath("seen:welcome", Date.now()); location.hash = "#/welcome"; } }, []); // eslint-disable-line react-hooks/exhaustive-deps

  const steps = program.stages.flatMap((s) => s.steps.filter((x) => !x.optional).map((x) => ({ ...x, stage: s.title })));
  const curIdx = steps.findIndex((x) => x.id === program.current?.id);
  const upNext = curIdx >= 0 ? steps.slice(curIdx + 1, curIdx + 4) : [];
  const trendText = act.week ? `↑ ${act.week} this week${act.prevWeek ? ` (${act.prevWeek} last week)` : ""}` : "Start today to see your trend";

  const anyActivity = (act.counts || []).some((n) => n > 0);
  return (
    <div className="dash">
      <section className="home-hero">
        <div>
          <h1>{first ? `Hi ${first}, welcome back` : "Welcome to AI Talent Academy"}</h1>
          <p>{isNew ? "Start with today's 20-minute mission, then follow the 5 steps below." : <>Next: <b>{program.current?.title || "keep practising"}</b></>}</p>
          <div className="row wrap" style={{ gap: 8 }}>
            <a className="btn primary" href={isNew || bday ? `#/bootcamp${bday ? `/${bday.n}` : ""}` : program.current?.href || "#/program"}><Play size={15} /> {isNew ? "Start today's mission" : bday ? `Mission day ${bday.n}` : "Continue"}</a>
            <a className="btn" href="#/program">My path</a>
          </div>
          <div className="home-badges">
            <span><Flame size={14} /> {streak(st.days)}-day streak</span>
            <a href="#/leaderboard" className="hb-link"><Star size={14} /> {points.toLocaleString()} XP · Level {lvl.n} {lvl.name}</a>
            <span><Rocket size={14} /> {bc.done}/7 missions</span>
          </div>
        </div>
        <div className="ring" style={{ "--p": Math.round(journeyPct * 100) }} role="img" aria-label={`Journey ${Math.round(journeyPct * 100)}% complete`}>
          <div><b>{Math.round(journeyPct * 100)}%</b><span>journey</span></div>
        </div>
      </section>

      <PlanCard plan={st.kit?.plan} />
      <div style={{ marginTop: 14 }}><ChallengeCard compact /></div>

      <section className="section" aria-label="Your journey">
        <div className="dash-head"><h2>Your journey in 5 steps</h2><a href="#/about">How it works <ArrowRight size={14} /></a></div>
        <div className="journey">
          {journey.map((j, i) => (
            <a key={j.href} href={j.href} className={`jstep s${i + 1}${i === nowStep ? " now" : ""}`}>
              {i === nowStep && <span className="jstep-now">Now</span>}
              <span className="jstep-ico"><j.icon size={22} /></span>
              <span className="jstep-n">Step {i + 1}</span>
              <b>{j.title}</b>
              <span className="small">{j.text}</span>
              <span className="jstep-bar" aria-hidden="true"><i style={{ width: `${Math.round(j.pct * 100)}%` }} /></span>
              <span className="small">{j.meta}</span>
            </a>
          ))}
        </div>
      </section>

      <div className="dash-grid">
        <div className="dash-main">
          <section>
            <div className="dash-head"><h2>Continue learning <span className="faint">({cont.length})</span></h2><a href="#/classroom">View all <ArrowRight size={14} /></a></div>
            <div className="dash-cont">
              {cont.map((c) => (
                <a key={c.kind} href={c.href} className="card dash-course">
                  <div className="dash-course-img"><LessonPhoto theme={c.theme} seed={c.title} compact /><span className="dash-kind">{c.kind}</span></div>
                  <div className="dash-course-body">
                    <span className="small faint">{c.meta}</span>
                    <b>{c.title}</b>
                    <span className="small muted dash-clamp">{c.sub}</span>
                    <span className="dash-bar"><i style={{ width: `${Math.round((c.pct || 0) * 100)}%` }} /></span>
                  </div>
                </a>
              ))}
            </div>
          </section>
          {anyActivity && <section className="card dash-chart-card">
            <div className="dash-head"><h2>Learning activity</h2><span className="chip">Last 7 days</span></div>
            <Chart days={act.days} counts={act.counts} />
          </section>}
        </div>

        <aside className="dash-side">
          <Today st={st} bday={bday} bs={bs} />
          {program.current && <section className="card dash-current">
            <div className="small faint">Current step · {steps[curIdx]?.stage}</div>
            <b className="dash-current-title">{program.current.title}</b>
            <div className="row small" style={{ marginTop: 10 }}><span className="grow muted">Path progress</span><b>{Math.round(program.pct * 100)}%</b></div>
            <span className="dash-bar"><i style={{ width: `${program.pct * 100}%` }} /></span>
            <div className="small faint" style={{ marginTop: 6 }}>{program.current.meta}</div>
            <a className="btn primary dash-full" href={program.current.href}>Continue learning</a>
            {upNext.length > 0 && <>
              <div className="dash-sub">Next up</div>
              {upNext.map((s) => (
                <a key={s.id} className="dash-next" href={s.status === "locked" ? "#/program" : s.href}>
                  <span className="dash-next-ico">{s.status === "done" ? <CheckCircle2 size={15} /> : s.status === "locked" ? <Lock size={13} /> : <Play size={13} />}</span>
                  <span className="grow"><span className="dash-next-t">{s.title}</span><span className="small faint">{s.meta}</span></span>
                </a>
              ))}
            </>}
          </section>}
        </aside>
      </div>

      <section className="card founder section">
        <div className="founder-mark" aria-hidden="true">JN</div>
        <div className="grow">
          <div className="eyebrow">Meet the founder</div>
          <h2 style={{ marginTop: 8 }}>Jabari Nenfot G</h2>
          <div className="founder-role">Founder, AI Talent Academy</div>
          <p>Jabari founded AI Talent Academy to open the door to AI-training work for anyone willing to learn, wherever they live. AI companies need people who read carefully, judge fairly and write clearly, and those skills can be taught.</p>
          <p>The academy brings everything into one clear path: simple lessons with pictures, videos and line-by-line explanations; realistic practice with honest feedback; interview and CV preparation; and step-by-step guidance onto the platforms that hire.</p>
        </div>
      </section>
    </div>
  );
}
export { photoUrl };
