// The 30 core skills from "Core Skills for AI & Data Work Platforms".
import A from "./skills-a.js";
import B from "./skills-b.js";
import C from "./skills-c.js";
import { EXTRA_QS } from "./extra.js";

export const GROUPS = [
  { id: "A", title: "Core skills for most roles", blurb: "The foundation every platform tests: reading, writing, detail, thinking, rules, research, time, quality, adaptability and professionalism.", skills: A },
  { id: "B", title: "AI training, evaluation, and data skills", blurb: "The day-to-day work of AI training: evaluating, prompting, rubrics, fact-checking, safety, labelling, data and comparisons.", skills: B },
  { id: "C", title: "Technical and specialist skills that widen opportunities", blurb: "Skills that open better-paid and specialist work: spreadsheets, statistics, Python, coding, SQL, expertise, audio, images and tools.", skills: C },
];
export const CORE = [...A, ...B, ...C].map((s) => ({ ...s, quiz: EXTRA_QS[s.n] ? [...s.quiz, EXTRA_QS[s.n]] : s.quiz, id: `core-${s.n}`, group: s.n <= 10 ? "A" : s.n <= 20 ? "B" : "C" }));
export const coreById = Object.fromEntries(CORE.map((s) => [s.id, s]));

export const INTRO = {
  title: "Core skills for AI & data work platforms",
  sub: "A practical skills checklist for common task, annotation, evaluation, and specialist roles",
  text: "This guide covers 30 transferable skills that are useful across many roles advertised on platforms such as Outlier AI, Scale AI, Remotasks, DataAnnotation.tech, Alignerr, Labelbox, Mindrift, Mercor, Micro1, Braintrust, Turing, Handshake AI, Invisible Technologies, Surge AI, Appen, TELUS Digital, Clickworker, OneForma, and similar AI, data, and remote-work platforms.",
  important: "No single role requires all 30 skills. Requirements vary by project. Generalist tasks often emphasize language, accuracy, research, and following instructions; technical and specialist tasks may require coding, domain expertise, or professional experience.",
  howTo: "Use the list to assess your current abilities and plan your learning. For each skill, mark whether you are a beginner, developing, or confident. Then compare the job description and assessment instructions for each platform or project before applying. Do not claim a skill or professional qualification you cannot demonstrate.",
};

export const ORDER = [
  ["Build the foundation first", "reading comprehension, writing, attention to detail, instruction-following, research, and time management.", [1, 2, 3, 5, 6, 7], "foundations"],
  ["Practise AI work", "prompt writing, response evaluation, rubric scoring, fact-checking, annotation, and quality control.", [12, 11, 13, 14, 16, 8], "mercor"],
  ["Strengthen digital skills", "spreadsheets, structured formatting, data cleaning, and basic statistics.", [21, 19, 18, 22], "more"],
  ["Choose a specialisation", "Python and SQL for technical tasks, or a professional subject area such as healthcare, finance, law, or science.", [23, 25, 26], "micro1"],
  ["Practise with sample tasks", "compare your work with the guidelines, and use feedback to improve consistency.", [20, 30], "handshake"],
];

export const RATINGS = [["beginner", "Beginner"], ["developing", "Developing"], ["confident", "Confident"]];
export const CHECK_PASS = 1; // every quick-check question right
