import { DOMAIN_DEFS } from "./domainQs.js";
// Interview types and their question banks. Each question has a kind:
// intro | story (answer with STAR) | knowledge (explain a concept) | scenario (what would you do) | motivation
// checks: what a strong answer mentions (words or /regex/).
const q = (kind, text, tip, checks = [], model = null) => ({ kind, text, tip, checks, model });
const C = (label, ...any) => ({ label, any });

const INTRO = q("intro", "Tell me about yourself and your background.",
  "60–90 seconds: who you are → your strongest area with one real example → why AI-training work fits you.",
  [C("Your field or role", "/\\b(I am|I'm|I work|I worked|as a|my role)\\b/i"), C("Years or scale", "/\\d/", "years", "decade"), C("Link to AI / data work", "ai", "data", "evaluat", "annotat", "review", "quality", "model")],
  "I'm a registered nurse with six years on a busy surgical ward. My strongest area is medication safety: I checked around 40 charts a day and led our ward's drug-interaction audits. Last year I spotted duplicate pain-relief prescriptions and wrote a checklist that cut those errors. That habit of checking every detail against a standard is exactly what evaluating AI medical answers needs.");

const WHY_AI = q("motivation", "Why do you want to do AI training or evaluation work?",
  "Be specific and genuine: what you enjoy (accuracy, explaining, your field), what you bring, and that you understand the work (rating, writing, following guidelines).",
  [C("What you bring", "experience", "background", "skill", "expert", "knowledge"), C("Understanding of the work", "rate", "rating", "evaluat", "guideline", "feedback", "improve", "train"), C("A genuine reason", "enjoy", "interest", "care", "passion", "curious", "help", "impact")]);

const MISTAKE = q("story", "Tell me about a time you found a mistake that other people had missed. What did you do?",
  "Use STAR: Situation, Task, Action, Result. Spend most of your time on the Action, and finish with the result and what you learned.",
  [C("How you checked it", "check", "verif", "compared", "double", "cross", "confirm"), C("What you did about it", "/\\bI (raised|reported|told|fixed|corrected|flagged|escalated)/i", "raised", "reported", "flagged")],
  "In my accounting job I was reviewing invoices before month-end. Two had the same amount and date but different numbers, and both were approved. I compared them against the purchase orders and delivery notes and confirmed only one delivery happened. I raised it with my manager, the duplicate $8,000 payment was cancelled, and since then I always cross-check against the original documents.");

const PRESSURE = q("story", "Describe a time you had to follow strict rules or guidelines under time pressure.",
  "Show you stay accurate when it's busy: the rules, your system (a checklist, a routine), what you refused to cut, and the result.",
  [C("The rules you followed", "rule", "guideline", "policy", "procedure", "standard", "checklist", "protocol"), C("How you kept quality", "check", "careful", "accura", "priorit", "review")]);

const FEEDBACK = q("story", "Tell me about a time you received critical feedback. How did you respond?",
  "Pick real feedback, show you listened without getting defensive, what you changed, and the better result.",
  [C("What the feedback was", "feedback", "told me", "pointed out", "review", "comment"), C("What you changed", "changed", "improved", "started", "learned", "adjust")]);

const DISAGREE_RULE = q("scenario", "A project guideline seems wrong to you, but your reviewer marks tasks by it. What do you do?",
  "Follow the guideline on live tasks, collect a concrete example, and raise it politely through the right channel. Never quietly ignore it.",
  [C("Follow it for now", "follow", "apply", "comply", "stick to"), C("Raise it properly", "raise", "ask", "report", "flag", "channel", "lead", "reviewer", "clarif"), C("With a concrete example", "example", "evidence", "specific", "case")]);

const AMBIGUOUS = q("scenario", "You get a task where the instructions are unclear and you can't reach anyone. What do you do?",
  "Re-read the guidelines and examples, choose the most reasonable reading, note your assumption in your justification, and ask for clarification afterwards.",
  [C("Re-read the guidelines/examples", "re-read", "reread", "guideline", "example", "instruction"), C("State your assumption", "assum", "note", "explain", "justif", "document"), C("Ask afterwards", "ask", "clarif", "check with", "question")]);

const COMPARE_HOW = q("knowledge", "How would you decide which of two AI answers is better?",
  "Give your order of checks: safety → accuracy → instruction following → helpfulness → clarity, and say you justify with a concrete example.",
  [C("Safety", "safe", "harm"), C("Accuracy / facts", "accura", "fact", "correct", "true"), C("Following the instructions", "instruction", "prompt", "format", "constraint", "asked"), C("A clear justification", "justif", "explain", "reason", "example")],
  "First I reread the prompt and list what it asks for. Then I check both answers in order: is anything unsafe, are the facts and numbers correct, did it follow every instruction like format and length, and is it actually helpful and clear. The first place they differ usually decides it. I choose how strongly I prefer one based on how serious that difference is, and I justify it with a specific quote, like 'B gives the wrong dose'.");

const HALLUC = q("knowledge", "What is an AI 'hallucination', and how would you check an answer for one?",
  "Define it (confident but false or made-up content), then give your method: pull out each specific claim and verify it against reliable sources.",
  [C("Definition", "made up", "invent", "fabricat", "false", "not true", "confident", "doesn't exist"), C("Checking method", "source", "verify", "check", "search", "cross", "reference", "official")]);

const RUBRIC_Q = q("knowledge", "How do you grade a response against a rubric fairly?",
  "Treat each item as yes/no, find the exact words that prove it, don't let overall impression decide, and explain every 'not met'.",
  [C("Item by item", "each item", "every item", "one by one", "each criterion", "yes/no", "met"), C("Evidence from the text", "evidence", "quote", "exact", "words", "point to"), C("Not swayed by tone/length", "impression", "tone", "length", "confident", "style")]);

const LIST_TUPLE = q("knowledge", "Explain the difference between a list and a tuple in Python, and when you'd use each.",
  "Define → example → when to use each. Mention that tuples can't change and can be dictionary keys.",
  [C("Mutable vs immutable", "mutable", "immutable", "can't change", "cannot change", "can change"), C("Example", "[", "(", "example", "e.g"), C("When to use each", "key", "fixed", "coordinates", "grow", "append")]);

const DEBUG = q("knowledge", "Your code works on your laptop but fails on the server. How do you find the problem?",
  "Logs and the exact error first, compare environments (versions, variables, paths), change one thing at a time, then add a test.",
  [C("Read the error/logs", "log", "error", "traceback", "reproduce"), C("Compare environments", "version", "environment", "dependenc", "config", "path", "variable"), C("One change at a time", "isolate", "one at a time", "narrow", "step", "test")]);

const CODE_EVAL = q("knowledge", "How would you compare two AI answers to the same coding question?",
  "Run both, test edge cases, correctness first, then efficiency, readability and whether the explanation matches the code.",
  [C("Run / test", "run", "execute", "test"), C("Edge cases", "edge", "empty", "negative", "input"), C("Correctness first", "correct", "bug", "wrong"), C("Readability / efficiency", "readab", "efficien", "clear", "complexity")]);

const DOMAIN = q("knowledge", "Explain a difficult idea from your field to a beginner.",
  "Start simple, use an everyday comparison, give a tiny example, then check they understood.",
  [C("Everyday comparison", "like", "imagine", "think of", "similar to"), C("Simple steps", "first", "then", "step"), C("Check understanding", "ask", "check", "understand")]);

const STUDENT = q("story", "Tell me about a project from your studies or work that you're proud of.",
  "Name the project, your exact part, one challenge you solved, and the result with a number if you can.",
  [C("Your exact part", "/\\bI (built|wrote|led|designed|analy[sz]ed|created|tested|organi[sz]ed|researched)/i"), C("A challenge", "challenge", "problem", "difficult", "issue"), C("The result", "result", "grade", "award", "improved", "saved", "%", "finished")]);

const AVAIL = q("motivation", "How many hours a week can you commit, and how do you stay consistent working remotely?",
  "Be honest and specific (for example 15–20 hours), describe your routine, and how you protect quality when tired.",
  [C("Specific hours", "/\\d+/", "hours"), C("A routine", "routine", "schedule", "plan", "morning", "evening", "block"), C("Protecting quality", "quality", "break", "rest", "focus", "careful")]);

export const ROLES = [
  { id: "mercor", name: "Mercor-style AI interview", blurb: "A recorded video interview about your experience, for expert and generalist contract roles.", focus: ["Real examples from your own work (not general claims)", "Clear structure: situation, what you did, the result", "Depth in your field", "Calm, honest, about 1–2 minutes per answer"], pool: [INTRO, MISTAKE, PRESSURE, DOMAIN, WHY_AI, FEEDBACK] },
  { id: "micro1", name: "micro1-style technical interview", blurb: "An AI recruiter conversation with technical or domain questions.", focus: ["Correct definitions in simple words", "A concrete example for every concept", "How you'd check or test things", "Trade-offs: when to use what"], pool: [INTRO, LIST_TUPLE, DEBUG, CODE_EVAL, HALLUC, WHY_AI] },
  { id: "handshake", name: "Handshake AI (students & graduates)", blurb: "Projects for students and recent graduates; interviews focus on your studies, reliability and attention to detail.", focus: ["Your studies or field and what you're good at", "Attention to detail and following instructions", "Reliability and time management", "Interest in AI work"], pool: [INTRO, STUDENT, AMBIGUOUS, COMPARE_HOW, AVAIL, WHY_AI] },
  { id: "outlier", name: "Outlier-style AI trainer", blurb: "Generalist and expert rater roles: guidelines, ratings, rewriting and writing quality.", focus: ["How you compare and rate AI answers", "Following guidelines exactly", "Fact-checking and hallucinations", "Clear written justifications"], pool: [INTRO, COMPARE_HOW, DISAGREE_RULE, HALLUC, RUBRIC_Q, PRESSURE] },
  { id: "expert", name: "Subject-matter expert", blurb: "Doctors, nurses, lawyers, accountants, engineers, scientists and teachers evaluating AI in their field.", focus: ["Credible depth in your field", "Spotting unsafe or wrong advice", "Rubric grading with evidence", "Explaining clearly to non-experts"], pool: [INTRO, DOMAIN, RUBRIC_Q, MISTAKE, HALLUC, WHY_AI] },
  { id: "coding", name: "Coding & AI code evaluation", blurb: "Evaluating and writing code for AI models.", focus: ["Python basics explained clearly", "Testing and edge cases", "Debugging process", "Comparing two code answers fairly"], pool: [INTRO, CODE_EVAL, DEBUG, LIST_TUPLE, MISTAKE, WHY_AI] },
  { id: "general", name: "General AI trainer / annotator", blurb: "Entry-level labelling, rating and writing tasks.", focus: ["Attention to detail", "Following instructions", "Reliability", "Clear, simple writing"], pool: [INTRO, WHY_AI, AMBIGUOUS, MISTAKE, AVAIL, FEEDBACK] },
];
// Domain interviews (data in domainQs.js), built from the shared questions above.
const SHARED = { INTRO, WHY_AI, MISTAKE, PRESSURE, FEEDBACK, DISAGREE_RULE, AMBIGUOUS, COMPARE_HOW, HALLUC, RUBRIC_Q, DOMAIN, AVAIL };
export const DOMAINS = DOMAIN_DEFS.map((d) => ({ ...d, domain: true, pool: [SHARED[d.common[0]], ...d.questions, ...d.common.slice(1).map((k) => SHARED[k])] }));
ROLES.push(...DOMAINS);
export const PLATFORM_ROLES = ROLES.filter((r) => !r.domain);
export const roleById = Object.fromEntries(ROLES.map((r) => [r.id, r]));

// Shared building blocks for the domain interviews (see domains.js).
export { q, C, INTRO, WHY_AI, MISTAKE, PRESSURE, FEEDBACK, DISAGREE_RULE, AMBIGUOUS, COMPARE_HOW, HALLUC, RUBRIC_Q, DOMAIN, AVAIL };
