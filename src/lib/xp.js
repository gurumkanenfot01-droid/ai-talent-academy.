// XP, levels and the weekly challenge.
import { overallPractice } from "../practice/index.js";
import { missionsProgress } from "../bootcamp/missions.js";
import { TESTS, PASS } from "../assess/tests.js";

export const LEVELS = [[0, "Beginner"], [300, "Explorer"], [1000, "Practitioner"], [2500, "Specialist"], [5000, "Pro"], [10000, "Expert"]];
export function levelFor(xp) {
  let i = 0;
  while (i + 1 < LEVELS.length && xp >= LEVELS[i + 1][0]) i++;
  const [from, name] = LEVELS[i];
  const next = LEVELS[i + 1];
  return { n: i + 1, name, from, next: next?.[0] ?? null, nextName: next?.[1] ?? null, pct: next ? (xp - from) / (next[0] - from) : 1 };
}

// One XP rule everywhere (Home, missions, leaderboard):
// lesson task right +10, practice task right +10, extra lesson practice +5, mission = its own XP (up to ~200),
// core-skill check passed +20, screening test passed +50, weekly challenge claimed +100.
export function xpSince(st, since = 0) {
  const path = st.path || {};
  const t = (v) => (typeof v === "number" ? v : v?.at || 0);
  const ok = (cond, when) => cond && t(when) >= since;
  const tasks = Object.values(st.tasks || {}).filter((x) => ok((x.score ?? 0) >= 0.7, x)).length;
  const prac = Object.values(st.practice?.answers || {}).filter((a) => ok(a.ok, since ? a : 1)).length;
  const extra = Object.entries(path).filter(([k, v]) => k.startsWith("xp:") && ok((v?.best ?? 0) >= 0.7, since ? v : 1)).length;
  const core = Object.entries(path).filter(([k, v]) => /^core-\d+$/.test(k) && ok((v?.best ?? 0) >= 1, since ? v : 1)).length;
  const tests = TESTS.filter((x) => ok((path[`assess:${x.id}`]?.best ?? 0) >= PASS, since ? path[`assess:${x.id}`] : 1)).length;
  const missions = missionsProgress(st, "all").days.reduce((a, d, i) => a + (since && t(path[`boot:${i + 1}:hw0`]) < since ? 0 : d.xp), 0);
  const challenges = Object.entries(st.kit?.challenges || {}).filter(([id, v]) => v && (!since || id === weekId())).length;
  return (tasks + prac) * 10 + extra * 5 + missions + core * 20 + tests * 50 + challenges * 100;
}
export const totalXp = (st) => xpSince(st, 0);

// Weeks start on Monday 00:00 (local time)
export function weekStart(d = new Date()) { const x = new Date(d); x.setHours(0, 0, 0, 0); x.setDate(x.getDate() - ((x.getDay() + 6) % 7)); return x.getTime(); }
export function weekId(d = new Date()) { const t = new Date(weekStart(d)); const jan = new Date(t.getFullYear(), 0, 1); return `${t.getFullYear()}-W${String(Math.ceil(((t - jan) / 864e5 + 1) / 7)).padStart(2, "0")}`; }
const at = (v) => (typeof v === "number" ? v : v?.at || 0);

// Things done since a time
export function doneSince(st, since) {
  const path = st.path || {};
  return {
    missions: Array.from({ length: 14 }, (_, i) => i + 1).filter((n) => at(path[`boot:${n}:hw0`]) >= since).length,
    practice: Object.values(st.practice?.answers || {}).filter((a) => a.ok && a.at >= since).length,
    lessons: Object.values(st.tasks || {}).filter((t) => (t.score ?? 0) >= 0.7 && t.at >= since).length,
    extra: Object.entries(path).filter(([k, v]) => k.startsWith("xp:") && (v?.best ?? 0) >= 0.7 && at(v) >= since).length,
    tests: TESTS.filter((t) => (path[`assess:${t.id}`]?.best ?? 0) >= PASS && at(path[`assess:${t.id}`]) >= since).length,
    core: Object.entries(path).filter(([k, v]) => /^core-\d+$/.test(k) && (v?.best ?? 0) >= 1 && at(v) >= since).length,
  };
}
export const weekXp = (st, since = weekStart()) => xpSince(st, since);

// One challenge per week, rotating
export const CHALLENGES = [
  { id: "warmup15", title: "Practice warm-up", text: "Get 15 practice tasks right this week.", key: "practice", target: 15, href: "#/practice" },
  { id: "practice25", title: "Practice sprint", text: "Get 25 practice tasks right this week.", key: "practice", target: 25, href: "#/practice" },
  { id: "extra15", title: "Deep learner", text: "Score 70%+ on 15 'More practice' tasks in lessons this week.", key: "extra", target: 15, href: "#/classroom" },
  { id: "tests2", title: "Test week", text: "Pass 2 screening tests this week.", key: "tests", target: 2, href: "#/assessments" },
  { id: "core5", title: "Core builder", text: "Pass 5 core-skill quick checks this week.", key: "core", target: 5, href: "#/core" },
  { id: "lessons12", title: "Lesson marathon", text: "Get 12 lesson tasks right (70%+) this week.", key: "lessons", target: 12, href: "#/classroom" },
];
export function currentChallenge(d = new Date()) {
  const n = Math.floor(weekStart(d) / (7 * 864e5));
  return CHALLENGES[n % CHALLENGES.length];
}
export function challengeState(st, d = new Date()) {
  const c = currentChallenge(d);
  const done = doneSince(st, weekStart(d))[c.key];
  const id = weekId(d);
  return { c, id, done: Math.min(done, c.target), complete: done >= c.target, claimed: !!st.kit?.challenges?.[id], daysLeft: Math.max(0, Math.ceil((weekStart(d) + 7 * 864e5 - d.getTime()) / 864e5)) };
}
