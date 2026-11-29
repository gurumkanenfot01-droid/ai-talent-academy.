// Offline guide search for the assistant: finds the most relevant parts of the site's
// own guides, glossary and FAQ for a question.
import { STEPS } from "../pathway/steps.js";
import { START_HERE } from "../community/starthere.js";
import { TYPES as PRACTICE } from "../practice/types.js";
import { SKILLS } from "../data/catalog.js";
import { PLATFORMS, TRACKS } from "../pathway/platforms.js";
import { GLOSSARY } from "./glossary.js";
import { CORE, INTRO, ORDER } from "../core/index.js";

const FAQ = [
  ["Do I have to finish a step first?", "No. Every step, lesson, practice level, interview and test is open, so you can start wherever you like. The recommended order is: learn, practise, live tasks, then the readiness check. The Readiness tab shows what's left for a step.", "#/pathway"],
  ["How do live tasks work?", "Press Start task, read Important and Notes, choose your assigned task type from the approved list (this starts the timer), do the task, write your justification, Submit, then Confirm time. Feedback shows what was right and wrong in both responses, a model answer and a line-by-line lesson.", "#/pathway/foundations/live"],
  ["How do I write a good justification?", "Use three parts: which response is better → the main reason → one concrete example quoted from the responses. Keep it short and specific. Mention every big mistake you found.", "#/practice/preference"],
  ["What does Strongly vs Slightly prefer mean?", "Strongly: one response has a major problem (wrong fact, unsafe, broke a clear rule) and the other doesn't. Slightly: both are close and one is a bit better. Tie: equally good or equally bad on what matters.", "#/practice/preference"],
  ["How do I get explanations for any text?", "Press the lightbulb (Explain) button at the top, then tap any sentence or paragraph. You'll get each line in simple words, words to know and read-aloud. You can also select words and press Explain.", null],
  ["How are points and levels earned?", "1 point per passed lesson task, 1 per correct practice task, 1 per passed live Pathway task, and 2 per like on your posts. Levels go from 1 to 9.", "#/members"],
  ["Is my CV private?", "Yes. The CV Lab analyses your CV on your own device. It's never uploaded and teachers can't see it.", "#/cvlab"],
  ["Is this site part of Mercor, Outlier or the other platforms?", "No. It's unofficial training and not affiliated with any platform. Always follow each platform's own website and instructions.", "#/pathway"],
  ["How do I avoid scams?", "Apply only on official websites. Real platforms never ask you to pay to join, to buy an account or to share your login. Never rent or sell accounts.", "#/pathway/apply"],
  ["How do I practise Python?", "Open Classroom → Python: Beginner to Advanced. Each lesson has runnable code, Watch it run, line-by-line explanations and graded tasks.", "#/python"],
];

function docs() {
  const out = [];
  for (const s of STEPS) for (const [h, t] of s.learn) out.push({ title: `Step ${s.number} ${s.name}: ${h}`, text: t, href: `#/pathway/${s.id}` });
  for (const l of START_HERE.lessons) out.push({ title: `Start Here: ${l.title}`, text: l.body, href: `#/classroom/start-here/${l.id}` });
  for (const t of PRACTICE) {
    out.push({ title: `Practice: ${t.title}`, text: `${t.blurb}\n${(t.discussion || []).map(([h, x]) => `${h}: ${x}`).join("\n")}`.replace(/\*\*/g, ""), href: `#/practice/${t.id}` });
  }
  for (const s of SKILLS) out.push({ title: `Lesson: ${s.title}`, text: s.summary, href: `#/skill/${s.id}` });
  for (const p of PLATFORMS) out.push({ title: `Platform: ${p.name}`, text: `${p.desc || "Not verified yet: research it carefully before applying."} Track: ${TRACKS[p.track].name}. ${TRACKS[p.track].blurb}${p.note ? " " + p.note : ""}`, href: p.step ? `#/pathway/${p.step}` : "#/pathway/more/platforms" });
  for (const c of CORE) out.push({ title: `Core skill ${c.n}: ${c.title}`, text: `${c.def}\n${c.simple.join(" ")}\nExample: ${c.example}`, href: `#/core/${c.n}` });
  out.push({ title: "The 30 core skills checklist", text: `${INTRO.important}\n${INTRO.howTo}`, href: "#/core", faq: true });
  out.push({ title: "Recommended learning order", text: ORDER.map(([h, t], i) => `${i + 1}. ${h}: ${t}`).join("\n"), href: "#/core", faq: true });
  for (const g of GLOSSARY) out.push({ title: `Word: ${g.term}`, text: g.meaning, href: null, word: [g.term, ...g.alts].map((x) => x.toLowerCase()) });
  for (const [q, a, href] of FAQ) out.push({ title: q, text: a, href, faq: true });
  return out;
}
let DOCS = null;

const STOP = new Set("a an the is are was were be to of and or in on for with how do i you my me what why when where which can does it this that there at by from as about your have has get".split(" "));
const words = (s) => s.toLowerCase().replace(/[^a-z0-9%+ -]/g, " ").split(/\s+/).filter((w) => w.length > 1 && !STOP.has(w));

export function searchGuides(question, n = 3) {
  DOCS ||= docs();
  const q = words(question);
  if (!q.length) return [];
  const qs = question.toLowerCase();
  return DOCS.map((d) => {
    const title = d.title.toLowerCase(), text = d.text.toLowerCase();
    let score = 0;
    for (const w of q) {
      const stem = w.length > 4 ? w.slice(0, -1) : w;
      if (title.includes(stem)) score += 3;
      if (text.includes(stem)) score += 1;
    }
    if (d.word?.some((x) => qs.includes(x))) score += 6;
    if (d.faq) score *= 1.3;
    return { ...d, score };
  }).filter((d) => d.score >= 3).sort((a, b) => b.score - a.score).slice(0, n);
}

export function suggestionsFor(page) {
  if (page.startsWith("#/pathway/") && page.includes("/task/")) return ["What should I check first in this task?", "How do I write a good justification?", "What does Strongly vs Slightly prefer mean?"];
  if (page.startsWith("#/pathway")) return ["Explain this step simply", "Do I have to finish a step first?", "Which platform fits my background?"];
  if (page.startsWith("#/practice")) return ["How do I decide which response is better?", "What is a hallucination?", "Give me a simple example"];
  if (page.startsWith("#/skill") || page.startsWith("#/python") || page.startsWith("#/modules")) return ["Explain this lesson simply", "Give me an easy example", "What should I practise next?"];
  if (page.startsWith("#/cvlab") || page.startsWith("#/cv")) return ["How can I make my CV better for AI jobs?", "Is my CV private?", "What skills do platforms look for?"];
  if (page.startsWith("#/community") || page.startsWith("#/calendar") || page.startsWith("#/members")) return ["How are points and levels earned?", "How do I introduce myself?", "When is the next live session?"];
  return ["Where should I start?", "What is RLHF?", "How do I avoid scams?"];
}
