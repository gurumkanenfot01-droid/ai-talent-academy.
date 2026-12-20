// Timed screening tests in the style AI-training platforms use. Questions are drawn
// at random from the lessons and core-skill checks each time, so every attempt is fresh.
import { PARTS, PY_PARTS } from "../data/catalog.js";
import { CORE } from "../core/index.js";
import { lessonQuestions } from "../lesson/decks.js";

const partById = Object.fromEntries([...PARTS, ...PY_PARTS].map((p) => [p.id, p]));
const coreQs = (from, to) => CORE.filter((c) => c.n >= from && c.n <= to).map((c) => c.quiz.map((q, k) => ({
  id: `${c.id}#${k}`, q: q.q, options: q.options.map((o) => o[0]), answer: q.options.findIndex((o) => o[1]), whyEach: q.options.map((o) => o[2]),
})));
const partQs = (...ids) => ids.flatMap((id) => (partById[id]?.skills || []).map((s) => lessonQuestions(s).map((q) => ({ ...q, save: undefined }))));

// [id, title, icon, blurb, minutes, count, sources: () => list of question lists (one per lesson or skill)]
export const TESTS = [
  { id: "foundations", title: "Foundations screening", icon: "Star", level: "Entry", minutes: 12, count: 15, blurb: "Reading carefully, following instructions, attention to detail and quality: the basics every platform checks first.", src: () => [...coreQs(1, 10), ...partQs("annotation").slice(0, 2)] },
  { id: "evaluation", title: "AI response evaluation", icon: "Scale", level: "Core", minutes: 15, count: 15, blurb: "Compare and rate AI answers, spot hallucinations, grade with rubrics and judge safety.", src: () => [...partQs("evaluation"), ...coreQs(11, 15)] },
  { id: "annotation", title: "Data annotation & labelling", icon: "Tags", level: "Core", minutes: 10, count: 12, blurb: "Label text and images consistently, use taxonomies, and clean data.", src: () => [...partQs("annotation"), ...coreQs(16, 18)] },
  { id: "writing", title: "Writing & grammar", icon: "PenLine", level: "Core", minutes: 10, count: 12, blurb: "Clear, correct writing, ideal responses and written justifications.", src: () => [...partQs("writing"), ...coreQs(19, 20)] },
  { id: "coding", optional: true, title: "Python & code evaluation", icon: "Code2", level: "Technical (optional)", minutes: 15, count: 15, blurb: "Python basics, reading and testing code, and comparing two code answers.", src: () => [...partQs("coding"), ...partQs("py-ai-basics", "py-variables", "py-conditionals", "py-loops", "py-collections", "py-functions", "py-errors"), ...coreQs(23, 24)] },
  { id: "expert", title: "Subject-matter expert", icon: "GraduationCap", level: "Expert", minutes: 12, count: 12, blurb: "Expert judgement: checking facts in your field and grading answers with evidence.", src: () => [...partQs("expertise"), ...coreQs(26, 26), ...coreQs(14, 14)] },
  { id: "data", optional: true, title: "Data, spreadsheets & SQL", icon: "BarChart3", level: "Technical (optional)", minutes: 12, count: 12, blurb: "Spreadsheets, basic statistics, SQL and data quality.", src: () => [...partQs("data", "py-sql"), ...coreQs(21, 22), ...coreQs(25, 25)] },
  { id: "safety", title: "Safety, bias & professionalism", icon: "ShieldCheck", level: "Core", minutes: 10, count: 12, blurb: "Bias and safety awareness, privacy, honesty and how professionals work on platforms.", src: () => [...partQs("professional"), ...coreQs(15, 15), ...coreQs(10, 10), ...coreQs(30, 30)] },
  { id: "specialist", title: "Audio, images, agents & safety", icon: "Sparkles", level: "Specialist", minutes: 12, count: 12, blurb: "Transcription, AI image and video checks, agent traces, search relevance, moderation and conversation writing.", src: () => [...partQs("specialist"), ...coreQs(3, 4)] },
  { id: "full", title: "Full mock platform assessment", icon: "Trophy", level: "Final", minutes: 30, count: 30, blurb: "A long mixed test across every area, like a full platform screening. Do this last.", src: () => [...coreQs(1, 30), ...partQs("annotation", "evaluation", "writing", "expertise", "professional", "specialist")] },
];
export const testById = Object.fromEntries(TESTS.map((t) => [t.id, t]));
export const PASS = 0.7;

const shuffle = (a) => { const b = [...a]; for (let i = b.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [b[i], b[j]] = [b[j], b[i]]; } return b; };

// Pick `count` questions spread across lessons/skills (round-robin over shuffled groups).
export function makeTest(t) {
  const groups = shuffle(t.src().filter((g) => g.length).map(shuffle));
  const picked = [];
  for (let r = 0; picked.length < t.count && groups.some((g) => g[r]); r++) for (const g of groups) if (g[r] && picked.length < t.count) picked.push(g[r]);
  const qs = shuffle(picked);
  const need = Math.ceil(qs.length * PASS);
  return {
    exam: { minutes: t.minutes },
    quiz: qs,
    need,
    cards: [
      { kind: "intro", title: t.title, meta: `${qs.length} questions · ${t.minutes} minutes · pass with ${need}`, learn: ["Answer every question; you can skip and come back with Back", "The timer starts at the first question", "You'll see every answer, with explanations, at the end"] },
      { kind: "quiz-intro", count: qs.length, need },
      ...qs.map((q, k) => ({ kind: "quiz", question: q, n: k + 1, of: qs.length })),
      { kind: "result" },
    ],
  };
}
