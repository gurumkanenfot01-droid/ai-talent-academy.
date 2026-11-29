// The learning path: everything on the site in ONE recommended order, stage by stage.
// Each step knows when it's done (from saved progress) and where to go. A step opens when every
// earlier required step is done; optional steps never block the path.
import { PARTS, PY_PARTS } from "../data/catalog.js";
import { partResult } from "../lib/store.js";
import { tierStats } from "../practice/index.js";
import { pathwayProgress } from "../pathway/progress.js";
import { START_HERE } from "../community/starthere.js";
import { QA } from "../bootcamp/qa.js";

const partById = Object.fromEntries([...PARTS, ...PY_PARTS].map((p) => [p.id, p]));
const partDone = (id) => ({ st }) => { const p = partById[id]; return !!p && partResult(p, st).complete; };
const partPct = (id) => ({ st }) => { const p = partById[id]; if (!p) return 0; const r = partResult(p, st); return r.passed / r.total; };
const coreDone = (a, b) => ({ st }) => { for (let n = a; n <= b; n++) if ((st.path?.[`core-${n}`]?.best ?? 0) < 1) return false; return true; };
const corePct = (a, b) => ({ st }) => { let k = 0; for (let n = a; n <= b; n++) if ((st.path?.[`core-${n}`]?.best ?? 0) >= 1) k++; return k / (b - a + 1); };
const test = (id, pass = 0.7) => ({ st }) => (st.path?.[`assess:${id}`]?.best ?? 0) >= pass;
const seen = (...keys) => ({ st }) => keys.every((k) => !!st.path?.[`seen:${k}`]);
const drill = (type) => ({ st }) => tierStats(st.practice, type, "easy").passed;
const stepReady = (i) => ({ st }) => !!pathwayProgress(st).steps[i]?.ready;
const bootDone = (st, n) => { const qa = QA[n] || []; return !!st.path?.[`boot:${n}:read`] && qa.length > 0 && qa.filter((_, i) => st.path?.[`boot:${n}:q${i}`] === 1).length / qa.length >= 0.7; };
const stepPct = (i) => ({ st }) => pathwayProgress(st).steps[i]?.pct || 0;

export const STAGES = [
  {
    id: "start", title: "Get started", blurb: "How the academy works and the core skills every platform checks first.",
    steps: [
      { id: "bootcamp", title: "7-Day Bootcamp: the full introduction", meta: "7 days · notes + 185 practice questions", href: "#/bootcamp", done: ({ st }) => [1, 2, 3, 4, 5, 6, 7].every((n) => bootDone(st, n)), pct: ({ st }) => [1, 2, 3, 4, 5, 6, 7].filter((n) => bootDone(st, n)).length / 7 },
      { id: "start-here", title: "Start Here: how this academy works", meta: "6 short lessons · 15 min", href: `#/classroom/${START_HERE.id}`, done: ({ st }) => START_HERE.lessons.every((l) => st.classroom?.[l.id]) },
      { id: "core-a", title: "Core skills 1–10: the foundations", meta: "Reading, instructions, detail, quality · 40 min", href: "#/core", done: coreDone(1, 10), pct: corePct(1, 10) },
      { id: "guides-1", title: "How to do the 3 most common tasks", meta: "Side-by-side, rubric grading, text labelling", href: "#/practice/how-to/side-by-side", done: seen("guide-side-by-side", "guide-rubric-grading", "guide-text-labelling") },
      { id: "test-foundations", title: "Test: Foundations screening", meta: "15 questions · 12 min · pass 70%", href: "#/assessments", done: test("foundations") },
    ],
  },
  {
    id: "core-skills", title: "Learn the AI-training skills", blurb: "The main skills platforms pay for, one part at a time, with practice after each.",
    steps: [
      { id: "part-annotation", title: "AI Skills Part 1: Data annotation & labelling", meta: "Lessons + quizzes", href: "#/modules#annotation", done: partDone("annotation"), pct: partPct("annotation") },
      { id: "drill-labelling", title: "Practice: Text labelling (pass Easy)", meta: "10 tasks · pass 8/10", href: "#/practice/text-labelling/easy", done: drill("text-labelling") },
      { id: "part-evaluation", title: "AI Skills Part 2: AI evaluation & quality", meta: "Lessons + quizzes", href: "#/modules#evaluation", done: partDone("evaluation"), pct: partPct("evaluation") },
      { id: "drill-preference", title: "Practice: Preference rating (pass Easy)", meta: "10 tasks · pass 8/10", href: "#/practice/preference/easy", done: drill("preference") },
      { id: "part-writing", title: "AI Skills Part 3: Writing for AI", meta: "Lessons + quizzes", href: "#/modules#writing", done: partDone("writing"), pct: partPct("writing") },
      { id: "core-b", title: "Core skills 11–20: AI training & data", meta: "Evaluation, prompts, rubrics, fact-checking", href: "#/core", done: coreDone(11, 20), pct: corePct(11, 20) },
      { id: "drill-images", title: "Practice: Image labelling and image-to-text (pass Easy)", meta: "2 sessions", href: "#/practice/image-labelling/easy", done: ({ st }) => drill("image-labelling")({ st }) && drill("image-to-text")({ st }) },
      { id: "tests-core", title: "Tests: Evaluation, Annotation and Writing", meta: "3 timed screening tests", href: "#/assessments", done: ({ st }) => ["evaluation", "annotation", "writing"].every((t) => test(t)({ st })) },
      { id: "generalist", title: "Generalist assessment practice", meta: "Classification · rule following · prompt & rubric", href: "#/assessments/generalist", done: ({ st }) => test("gen-classify", 0.8)({ st }) && test("gen-rules", 0.8)({ st }) && (test("gen-rubric-stall", 0.8)({ st }) || test("gen-rubric-desk", 0.8)({ st })) },
    ],
  },
  {
    id: "specialise", title: "Specialise", blurb: "Your field, professional standards, and (optionally) the technical track.",
    steps: [
      { id: "part-expertise", title: "AI Skills Part 4: Subject-matter expertise", meta: "Lessons + quizzes", href: "#/modules#expertise", done: partDone("expertise"), pct: partPct("expertise") },
      { id: "part-professional", title: "AI Skills Part 8: Working professionally on platforms", meta: "Lessons + quizzes", href: "#/modules#professional", done: partDone("professional"), pct: partPct("professional") },
      { id: "core-c", title: "Core skills 21–30: technical & specialist", meta: "Spreadsheets, statistics, tools, languages", href: "#/core", done: coreDone(21, 30), pct: corePct(21, 30) },
      { id: "tests-spec", title: "Tests: Subject expert and Safety & professionalism", meta: "2 timed screening tests", href: "#/assessments", done: ({ st }) => test("expert")({ st }) && test("safety")({ st }) },
      { id: "python", title: "Technical track: AI Python Start Here + Basics", meta: "Optional · for coding and data roles", href: "#/python", optional: true, done: ({ st }) => partDone("py-ai-start")({ st }) && partDone("py-ai-basics")({ st }) },
      { id: "tech-parts", title: "Technical track: Coding, Data and AI-development skills", meta: "Optional · AI Skills Parts 5–7", href: "#/modules#coding", optional: true, done: ({ st }) => ["coding", "data", "ai-dev"].every((id) => partDone(id)({ st })) },
    ],
  },
  {
    id: "job-ready", title: "Get job-ready", blurb: "A strong CV, interview practice in your field, and a full mock assessment.",
    steps: [
      { id: "cv", title: "Analyse and fix your CV", meta: "CV Lab · aim for 75+", href: "#/cvlab", done: ({ lab }) => (lab?.versions || []).some((v) => (v.report?.quality?.overall ?? 0) >= 75) },
      { id: "iv-study", title: "Study the interview questions for your field", meta: "Interviews → your domain → question bank", href: "#/interviews", done: ({ st }) => Object.keys(st.path || {}).some((k) => k.startsWith("seen:interview-")) },
      { id: "iv-coached", title: "Coached mock interview", meta: "Answer out loud, feedback after every answer", href: "#/interview", done: ({ iv }) => (iv?.attempts || []).some((a) => a.score >= 60) },
      { id: "iv-recruiter", title: "Recruiter mock interview with a real job ad", meta: "In character, then a debrief", href: "#/interview/recruiter", done: ({ iv }) => (iv?.recruiter?.runs || []).length > 0 },
      { id: "test-full", title: "Test: Full mock platform assessment", meta: "30 questions · 30 min", href: "#/assessments", done: test("full") },
    ],
  },
  {
    id: "platforms", title: "Apply on the platforms", blurb: "One step per platform, in order: learn how it works, practise, do live tasks, then apply.",
    steps: [
      { id: "pw-0", title: "Pathway Step 0: Foundations", meta: "Learn · practise · live tasks · readiness", href: "#/pathway/foundations", done: stepReady(0), pct: stepPct(0) },
      { id: "pw-1", title: "Pathway Step 1: Mercor", meta: "AI interview, expert rubric grading", href: "#/pathway/mercor", done: stepReady(1), pct: stepPct(1) },
      { id: "pw-2", title: "Pathway Step 2: micro1", meta: "AI recruiter interview, code comparison", href: "#/pathway/micro1", done: stepReady(2), pct: stepPct(2) },
      { id: "pw-3", title: "Pathway Step 3: Handshake AI", meta: "Multimodal comparisons", href: "#/pathway/handshake", done: stepReady(3), pct: stepPct(3) },
      { id: "pw-4", title: "Pathway Step 4: Outlier", meta: "Dimension rating, ideal responses", href: "#/pathway/outlier", done: stepReady(4), pct: stepPct(4) },
      { id: "pw-5", title: "Pathway Step 5: 87 more platforms", meta: "Choose the platforms that fit your field", href: "#/pathway/more", done: stepReady(5), pct: stepPct(5) },
      { id: "pw-6", title: "Pathway Step 6: Apply with confidence", meta: "Final checks, then apply", href: "#/pathway/apply", done: stepReady(6), pct: stepPct(6) },
    ],
  },
];

// Progress through the whole path, with each step's status: done | current | open | locked.
export function programState(ctx, teacher = false) {
  let blocked = false, current = null, done = 0, total = 0;
  const stages = STAGES.map((stage) => {
    const steps = stage.steps.map((s) => {
      const isDone = !!s.done(ctx);
      const pct = isDone ? 1 : s.pct ? s.pct(ctx) : 0;
      let status = isDone ? "done" : "open";
      if (!isDone && !current && !s.optional && status === "open") { current = s; status = "current"; }
      if (!isDone && !s.optional) blocked = true;
      if (!s.optional) { total++; if (isDone) done++; }
      return { ...s, status, pct };
    });
    const req = steps.filter((x) => !x.optional);
    return { ...stage, steps, done: req.filter((x) => x.status === "done").length, total: req.length };
  });
  return { stages, current, done, total, pct: total ? done / total : 0 };
}
