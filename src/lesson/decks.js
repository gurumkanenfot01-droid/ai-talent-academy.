import { rankWhyFor, rankSummaryFor } from "../data/rankWhy.js";
import { whyEachFor } from "../data/choiceWhy.js";
// Turn lessons into card-by-card "decks": short content cards, quick checks in between,
// and a final quiz. Used by the focused lesson player.
import { matchTheme } from "../visual/themes.js";
import { splitLines } from "../ai/glossary.js";
import { explainItem } from "../data/labelNotes.js";

const plain = (s) => String(s || "").replace(/\*\*([^*]+)\*\*/g, "$1").replace(/\*([^*]+)\*/g, "$1");
const words = (s) => plain(s).split(/\s+/).filter(Boolean).length;

// Questions a lesson can ask in the player (choice tasks, each labelling item, best-of-ranking).
export function lessonQuestions(skill) {
  const out = [];
  for (const t of skill.tasks) {
    if (t.type === "choice") out.push({ id: t.id, save: { task: t.id }, q: t.q, context: t.context, options: t.options, answer: t.answer, why: t.why, whyEach: whyEachFor(t) || undefined });
    else if (t.type === "label") t.items.forEach((it, k) => {
      const ex = explainItem(t, k);
      const notMap = Object.fromEntries(ex.not);
      const whyEach = t.labels.map((l) => (l === it.answer ? (ex.why ? `Why ${l}: ${ex.why}` : `The right label is "${l}".`) : notMap[l] ? `Why not ${l}: ${notMap[l]}` : `Not ${l}.`));
      out.push({
        id: `${t.id}~${k}`, save: { label: t.id, item: k, of: t.items.length }, q: `${plain(t.q)}`, context: it.text, options: t.labels, answer: t.labels.indexOf(it.answer),
        whyEach, why: ex.why || `The right label for this one is "${it.answer}".`,
      });
    });
    else if (t.type === "rank" && t.order?.length) {
      const ids = Object.keys(t.items);
      out.push({ id: `${t.id}~best`, q: `${plain(t.q)} Which one is best?`, context: t.context, options: ids.map((k) => `${k}: ${t.items[k]}`), answer: ids.indexOf(t.order[0]), why: rankSummaryFor(t), whyEach: rankWhyFor(t) ? ids.map((k) => rankWhyFor(t)[k]) : undefined });
    }
  }
  return out.filter((q) => q.answer >= 0 && q.options?.length >= 2);
}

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

// Content cards for one section: about 60 words per card.
function sectionCards(sec, fallbackTitle) {
  const theme = matchTheme(sec.title || fallbackTitle, sec.blocks.map((b) => (Array.isArray(b.x) ? b.x.join(" ") : typeof b.x === "string" ? b.x : "")).join(" "));
  const cards = [];
  let cur = null;
  const fresh = () => { cur = { kind: "content", title: sec.title || fallbackTitle, theme, parts: [], w: 0, first: !cards.length }; cards.push(cur); };
  for (const b of sec.blocks) {
    if (b.t === "p") {
      for (const line of splitLines(plain(b.x), 12)) {
        if (!cur || cur.w + words(line) > 70) fresh();
        cur.parts.push({ t: "p", x: line }); cur.w += words(line);
      }
    } else if (b.t === "list") {
      if (!cur || cur.w + words(b.x.join(" ")) > 90) fresh();
      cur.parts.push({ t: "list", x: b.x.map(plain) }); cur.w += words(b.x.join(" "));
    } else if (b.t === "tip" || b.t === "warn") {
      cards.push({ kind: b.t, title: b.t === "tip" ? "Pip's tip" : "Watch out", theme, parts: [{ t: "p", x: plain(b.x) }] }); cur = null;
    } else if (b.t === "code" && typeof b.x === "string") {
      cards.push({ kind: "code", title: sec.title || fallbackTitle, theme, code: b.x, lang: b.lang }); cur = null;
    } else if (b.t === "illus") {
      cards.push({ kind: "illus", title: sec.title || fallbackTitle, theme, illus: b }); cur = null;
    } else if (b.t === "flow") {
      cards.push({ kind: "flow", title: b.title || sec.title || fallbackTitle, theme, flow: b }); cur = null;
    }
  }
  return cards;
}

// Interleave: content, a quick check after every 2 sections; the rest become the final quiz (at least 3).
function assemble({ title, meta, learn, secs, questions, exampleOnce = true }) {
  const cards = [{ kind: "intro", title, meta, learn }];
  const qs = [...questions];
  const finalCount = Math.min(qs.length, 6, Math.max(3, Math.ceil(qs.length / 2)));
  const checks = qs.slice(0, qs.length - finalCount);
  const quiz = qs.slice(qs.length - finalCount);
  const usedExample = new Set();
  secs.forEach((sec, i) => {
    const sc = sectionCards(sec, title);
    cards.push(...sc);
    const th = sc[0]?.theme;
    if (exampleOnce && th?.example && !usedExample.has(th.id) && sc.length) { usedExample.add(th.id); cards.push({ kind: "example", title: "A simple example", theme: th, parts: [{ t: "p", x: th.example }] }); }
    if ((i + 1) % 2 === 0 && checks.length) cards.push({ kind: "check", question: checks.shift() });
  });
  while (checks.length && quiz.length < 6) quiz.unshift(checks.pop()); // unused questions join the quiz (max 6)
  checks.forEach((q) => cards.splice(cards.length, 0, { kind: "check", question: q }));
  if (quiz.length) {
    cards.push({ kind: "quiz-intro", title: "Quiz time", count: quiz.length, need: Math.ceil(quiz.length * 0.6) });
    quiz.forEach((q, k) => cards.push({ kind: "quiz", question: q, n: k + 1, of: quiz.length }));
  }
  cards.push({ kind: "result" });
  // Photos: the intro has one; a content card gets one when its topic changes.
  let last = cards.find((c) => c.theme)?.theme?.id;
  cards[0].theme = cards.find((c) => c.theme)?.theme;
  for (const c of cards) if (c.kind === "content" && c.first && c.theme?.id !== last) { c.photo = true; last = c.theme.id; }
  return { cards, quiz, need: Math.ceil(quiz.length * 0.6) };
}

export function lessonDeck(skill, index, total) {
  const secs = sections(skill.blocks);
  return assemble({
    title: skill.title,
    meta: `Lesson ${index + 1} of ${total} · About ${skill.minutes || 5} min`,
    learn: [plain(skill.summary), ...secs.map((s) => s.title).filter(Boolean).slice(0, 4)].filter(Boolean),
    secs,
    questions: lessonQuestions(skill),
  });
}

export function coreDeck(c) {
  return assemble({
    title: c.title,
    meta: `Core skill ${c.n} of 30 · About 4 min`,
    learn: ["What the skill means", "Line by line, in simple words", "What it looks like in a task", "Common mistakes"],
    secs: [
      { title: "What the skill means", blocks: [{ t: "p", x: c.def }] },
      { title: "In simple words", blocks: [{ t: "list", x: c.simple }] },
      { title: "In a real task", blocks: [{ t: "p", x: c.example }] },
      { title: "Common mistakes", blocks: [{ t: "list", x: c.mistakes }] },
    ],
    questions: c.quiz.map((q, k) => ({ id: `${c.id}#${k}`, q: q.q, options: q.options.map((o) => o[0]), answer: q.options.findIndex((o) => o[1]), whyEach: q.options.map((o) => o[2]) })),
    exampleOnce: false,
  });
}

export function stepDeck(step) {
  return assemble({
    title: `Step ${step.number}: ${step.name}`,
    meta: `${step.learn.length} short sections · About ${Math.max(3, step.learn.length * 2)} min`,
    learn: step.learn.map(([h]) => h),
    secs: step.learn.map(([h, t]) => ({ title: h, blocks: t.split("\n").some((l) => /^(•|\d+\.)\s/.test(l.trim()))
      ? [{ t: "p", x: t.split("\n").filter((l) => !/^(•|\d+\.)\s/.test(l.trim())).join(" ") }, { t: "list", x: t.split("\n").filter((l) => /^(•|\d+\.)\s/.test(l.trim())).map((l) => l.trim().replace(/^(•|\d+\.)\s*/, "")) }].filter((b) => (Array.isArray(b.x) ? b.x.length : b.x.trim()))
      : [{ t: "p", x: t }] })),
    questions: [],
  });
}

// Final check for a whole part: up to 10 questions across its lessons, pass with 60%.
export function finalDeck(part) {
  // Spread the picks across lessons: one question per lesson per round.
  const lists = part.skills.map((s) => lessonQuestions(s).map((q) => ({ ...q, save: undefined })));
  const picked = [];
  for (let r = 0; picked.length < 10 && lists.some((l) => l[r]); r++) for (const l of lists) if (l[r] && picked.length < 10) picked.push(l[r]);
  const need = Math.ceil(picked.length * 0.6);
  const cards = [
    { kind: "intro", title: `Final check: ${part.title}`, meta: `${picked.length} questions · pass with ${need}`, learn: part.skills.map((s) => s.title).slice(0, 6) },
    { kind: "quiz-intro", title: "Final check", count: picked.length, need },
    ...picked.map((q, k) => ({ kind: "quiz", question: q, n: k + 1, of: picked.length })),
    { kind: "result" },
  ];
  return { cards, quiz: picked, need };
}
