// Daily missions: each Bootcamp day as a ~20-minute mission in 4 steps:
//   1 Learn (quick cards built from the day's notes) → 2 Practise (one real task) →
//   3 Quiz (5 questions from the day's task bank) → 4 Do it (one real-world action).
// Progress keys (store.path): m:N:seen (cards seen), m:N:practice, m:N:quiz {best}, boot:N:hw0 (the action),
// and the quiz answers reuse boot:N:qI so teacher stats and certificates keep working.
import { parseMarkup } from "../components/Markup.jsx";
import { DAYS } from "./days.js";
import { QA } from "./qa.js";
import { WEEK2, QA2 } from "./week2.js";

// Both weeks: day lookup and questions for days 1–14
export const WEEKS = [{ n: 1, title: "Week 1: Get started", days: DAYS }, { n: 2, title: "Week 2: Level up", days: WEEK2 }];
export const MDAY = Object.fromEntries([...DAYS, ...WEEK2].map((d) => [d.n, d]));
export const MQA = { ...QA, ...QA2 };
export const weekOf = (n) => (n > 7 ? 2 : 1);

export const BADGES = {
  1: ["AI Explorer", "Rocket"], 2: ["Skill Builder", "Brain"], 3: ["CV Pro", "FileText"], 4: ["Profile Star", "Star"],
  5: ["Ready & Set", "ShieldCheck"], 6: ["Account Ace", "KeyRound"], 7: ["Interview Hero", "Mic"],
  8: ["Sharp Rater", "Scale"], 9: ["Rubric Writer", "ClipboardList"], 10: ["Fact Hunter", "Search"], 11: ["Logic Checker", "Code2"],
  12: ["Safety Guardian", "ShieldAlert"], 13: ["Quality Pro", "Gauge"], 14: ["Rising Star", "TrendingUp"],
};
export const QUIZ_SIZE = 5;
export const QUIZ_PASS = 4; // out of 5

const clip = (s, n) => {
  if (!s || s.length <= n) return s;
  const cut = s.slice(0, n);
  const end = Math.max(cut.lastIndexOf(". "), cut.lastIndexOf("? "), cut.lastIndexOf("! "));
  return (end > n * 0.5 ? cut.slice(0, end + 1) : cut.replace(/\s+\S*$/, "")) + (end > n * 0.5 ? "" : "…");
};

// One quick card per section of the day's notes: the key idea, up to 4 points, an example or warning, a picture.
const cache = {};
export function missionCards(n) {
  if (cache[n]) return cache[n];
  const day = MDAY[n];
  const secs = [];
  for (const b of parseMarkup(day.body)) {
    if (b.t === "h") { secs.push({ title: b.text.replace(/^Part \d+\.\s*/, ""), blocks: [] }); continue; }
    if (!secs.length) secs.push({ title: day.title, blocks: [] });
    secs[secs.length - 1].blocks.push(b);
  }
  const cards = secs.map((s) => {
    const simple = s.blocks.find((b) => b.t === "call" && b.kind === "simple");
    const para = s.blocks.find((b) => b.t === "p");
    const list = s.blocks.find((b) => b.t === "ul" || b.t === "ol");
    const table = s.blocks.find((b) => b.t === "table");
    const example = s.blocks.find((b) => b.t === "call" && (b.kind === "example" || b.kind === "try"));
    const careful = s.blocks.find((b) => b.t === "call" && (b.kind === "careful" || b.kind === "myth"));
    const pic = s.blocks.find((b) => b.t === "pic");
    const points = list ? list.items.slice(0, 4) : table ? table.rows.slice(0, 4).map((r) => (r[1] ? `${r[0]}: ${r[1]}` : r[0])) : [];
    return {
      title: s.title,
      key: clip(simple?.text || para?.text || "", 240),
      points: points.map((p) => clip(p, 140)),
      example: example ? clip(example.text, 200) : null,
      careful: careful ? clip(careful.text, 180) : null,
      pic: pic ? { src: pic.src, text: pic.text } : null,
    };
  }).filter((c) => c.key || c.points.length);
  cache[n] = cards;
  return cards;
}

export function missionStats(st, n) {
  const p = st.path || {};
  const cards = missionCards(n).length;
  const seen = Math.min(cards, Number(p[`m:${n}:seen`]) || 0);
  const practice = !!p[`m:${n}:practice`];
  const quizBest = p[`m:${n}:quiz`]?.best ?? null;
  const quizOk = quizBest != null && quizBest * QUIZ_SIZE >= QUIZ_PASS - 0.01;
  const action = !!p[`boot:${n}:hw0`];
  const steps = [seen >= cards, practice, quizOk, action];
  const done = steps.every(Boolean);
  const xp = seen * 5 + (practice ? 20 : 0) + Math.round((quizBest || 0) * QUIZ_SIZE) * 10 + (action ? 20 : 0) + (done ? 50 : 0);
  return { cards, seen, practice, quizBest, quizOk, action, steps, stepsDone: steps.filter(Boolean).length, done, xp };
}
export const missionsProgress = (st, week = 1) => {
  const days = (week === 2 ? WEEK2 : week === "all" ? [...DAYS, ...WEEK2] : DAYS).map((d) => missionStats(st, d.n));
  return { days, done: days.filter((d) => d.done).length, xp: days.reduce((a, d) => a + d.xp, 0) };
};

// 5 questions for the quiz: ones not yet answered right first, in the task bank's order.
export function pickQuiz(st, n) {
  const qa = MQA[n] || [];
  const idx = qa.map((_, i) => i);
  const notRight = idx.filter((i) => st.path?.[`boot:${n}:q${i}`] !== 1);
  const rest = idx.filter((i) => st.path?.[`boot:${n}:q${i}`] === 1);
  return [...notRight, ...rest].slice(0, QUIZ_SIZE);
}
