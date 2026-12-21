// Turn a lesson's own content into slides for the narrated video lesson.
import { matchTheme } from "./themes.js";
import { splitLines } from "../ai/glossary.js";
import { explainLines } from "../lib/explain.js";

const plain = (s) => String(s || "").replace(/\*\*([^*]+)\*\*/g, "$1").replace(/`([^`]+)`/g, "$1").replace(/\*([^*]+)\*/g, "$1");
const MOODS = ["happy", "point", "think", "wow"];

// sections: [{ title, blocks: [{t, x, ...}] }]
function sectionsFromBlocks(blocks) {
  const out = [];
  let cur = { title: null, blocks: [] };
  for (const b of blocks) {
    if (b.t === "h") { if (cur.blocks.length || cur.title) out.push(cur); cur = { title: b.x, blocks: [] }; }
    else cur.blocks.push(b);
  }
  if (cur.blocks.length || cur.title) out.push(cur);
  return out;
}

export function lessonSlides({ title, summary, blocks = [], sections = null, example = null }) {
  const secs = sections || sectionsFromBlocks(blocks);
  const allText = secs.map((s) => [s.title, ...s.blocks.map((b) => (Array.isArray(b.x) ? b.x.join(" ") : b.x))].join(" ")).join(" ");
  const main = matchTheme(title, allText);
  const slides = [{ kind: "title", title, points: summary ? [plain(summary)] : [], theme: main, pip: "happy" }];
  const examples = [];
  secs.forEach((sec, si) => {
    const text = sec.blocks.map((b) => (Array.isArray(b.x) ? b.x.join(" ") : typeof b.x === "string" ? b.x : "")).join(" ");
    let theme = matchTheme(sec.title || title, text);
    if (theme.id === "default") theme = main;
    if (theme.example && !examples.find((e) => e.id === theme.id)) examples.push(theme);
    const head = sec.title || (si === 0 ? "Let's begin" : title);
    let points = [];
    const flush = (more = false) => {
      if (!points.length) return;
      slides.push({ kind: "points", title: more ? `${head} (continued)` : head, points, theme, pip: MOODS[slides.length % MOODS.length] });
      points = [];
    };
    let continued = false;
    for (const b of sec.blocks) {
      if (b.t === "p") for (const l of splitLines(plain(b.x), 6)) { points.push(l); if (points.length === 3) { flush(continued); continued = true; } }
      else if (b.t === "list") for (const l of b.x.slice(0, 6)) { points.push(plain(l)); if (points.length === 4) { flush(continued); continued = true; } }
      else if (b.t === "tip" || b.t === "warn") { flush(continued); continued = true; slides.push({ kind: b.t, title: b.t === "tip" ? "Pip's tip" : "Watch out!", points: splitLines(plain(b.x), 3), theme, pip: b.t === "tip" ? "point" : "oops" }); }
      else if (b.t === "code" && typeof b.x === "string") {
        flush(continued); continued = true;
        const lines = b.x.split("\n").slice(0, 10);
        const said = explainLines(lines.join("\n"), b.lang || "auto").filter((r) => r.text).slice(0, 4).map((r) => plain(r.text));
        slides.push({ kind: "code", title: `${head}: in code`, code: lines.join("\n"), points: said.length ? said : ["Here is how it looks in code."], theme, pip: "think" });
      }
    }
    flush(continued);
  });
  const ex = example ? { ...main, example } : examples[0];
  if (ex?.example) slides.push({ kind: "example", title: "A simple example", points: splitLines(plain(ex.example), 4), theme: ex, pip: "wow" });
  const heads = secs.map((s) => s.title).filter(Boolean).slice(0, 6);
  if (heads.length > 1) slides.push({ kind: "recap", title: "Let's recap", points: heads.map((h) => `✓ ${h}`), theme: main, pip: "happy" });
  return slides.slice(0, 30);
}

// Narrated video slides built from a full lesson (src/data/deep): meaning, why, method, worked example,
// mistakes, a pro tip and the cheat sheet, so the video teaches the same thing as the notes.
export function deepSlides(title, summary, L) {
  const cut = (s, n = 160) => (s.length > n ? s.slice(0, n).replace(/\s+\S*$/, "") + "…" : s);
  const sections = [
    { title: "In plain English", blocks: [{ t: "p", x: L.what }] },
    L.why?.length && { title: "Why platforms pay for this", blocks: [{ t: "list", x: L.why.map((w) => cut(w)) }] },
    L.steps?.length && { title: "The method", blocks: [{ t: "list", x: L.steps.slice(0, 4).map(([t, d]) => `${t}: ${cut(d, 110)}`) }] },
    L.steps?.length > 4 && { title: "The method", blocks: [{ t: "list", x: L.steps.slice(4).map(([t, d], i) => `${i + 5}. ${t}: ${cut(d, 110)}`) }] },
    L.example && { title: `Worked example: ${L.example.title}`, blocks: [
      { t: "list", x: L.example.parts.slice(0, 2).map(([l, x]) => `${l}: ${cut(x.replace(/\n/g, " "), 150)}`) },
      ...(L.example.scores?.length ? [{ t: "list", x: L.example.scores.slice(0, 4).map(([d, s, w]) => `${d} ${s}/5: ${cut(w, 90)}`) }] : []),
      ...(L.example.verdict ? [{ t: "tip", x: L.example.verdict }] : []),
    ] },
    L.mistakes?.length && { title: "Common mistakes", blocks: [{ t: "list", x: L.mistakes.slice(0, 4).map(([m, f]) => `${cut(m, 70)} → ${cut(f, 80)}`) }, ...(L.tips?.[0] ? [{ t: "tip", x: L.tips[0][1] }] : [])] },
    L.cheat?.length && { title: "Cheat sheet", blocks: [{ t: "list", x: L.cheat.slice(0, 6) }] },
  ].filter(Boolean);
  return lessonSlides({ title, summary, sections });
}

// ---- A TAUGHT video lesson from a deep lesson: a teacher's script (what Pip says) separate from what the
// board shows. Hook → big idea → why → key words → method → worked example (scored live) → quick check →
// mistakes → tip → recap. `say` lines line up one-to-one with the board items they reveal.
const ORD = ["one", "two", "three", "four", "five", "six", "seven", "eight"];
const sentences = (t) => String(t || "").replace(/\s+/g, " ").replace(/([.!?])\s+(?=[A-Z"'(])/g, "$1\u0001").split("\u0001").filter(Boolean);
const short = (s, n = 140) => (s.length > n ? s.slice(0, n).replace(/\s+\S*$/, "") + "…" : s);
export function teachSlides(title, summary, L, o = {}) {
  const main = matchTheme(title, summary);
  const T = (k) => matchTheme(`${title} ${k}`, summary) || main;
  const S = [];
  S.push({ kind: "hook", title, theme: main, pip: "happy", sayTitle: `Hi, I'm Pip, and this is your lesson on ${title}.`,
    points: o.plan ? [summary, ...o.plan] : [summary, "What it is, in plain English", "How professionals do it, step by step", "A worked example, a quick check, and the mistakes to avoid"],
    say: o.plan ? [summary, ...o.plan.map((x, i) => `${i === 0 ? "Here's what we'll cover. " : i === o.plan.length - 1 ? "And " : ""}${x}.`)] : [summary, "Here's what we'll cover. First, what it is, in plain English.", "Then how professionals actually do it, step by step.", "And finally a worked example, a quick check, and the mistakes that cost people their projects. Let's go!"] });
  const big = sentences(L.what).slice(0, 3);
  if (big.length) S.push({ kind: "points", title: "The big idea", theme: T("idea"), pip: "point", sayTitle: "Let's start with the big idea.", points: big, say: big });
  if (L.easy) {
    const pts = [...(L.like ? [L.like] : []), ...(L.story || []).map(([e, c]) => `${e} ${c}`)];
    S.push({ kind: "points", title: "The easy version", theme: T("idea"), pip: "happy", sayTitle: "Now let me say that again, the easy way.", points: pts.length ? pts : [L.easy], say: pts.length ? [...(L.like ? [`${L.easy} Think of it like this. ${L.like}`] : []), ...(L.story || []).map(([, c], i) => (!L.like && i === 0 ? `${L.easy} ${c}` : c))] : [L.easy] });
  }
  if (L.why?.length) S.push({ kind: "why", title: "Why platforms pay for this", theme: T("why"), pip: "wow", sayTitle: "So why would a company pay you to do this?", points: L.why.slice(0, 3).map((w) => short(w)), say: L.why.slice(0, 3).map((w, i) => `${i === 0 ? "" : i === 1 ? "Also, " : "And "}${w}`) });
  if (L.terms?.length) { const t = L.terms.slice(0, 6); S.push({ kind: "terms", title: "Words you'll see on projects", theme: T("terms"), pip: "think", sayTitle: "Before we go further, let's learn the words you'll meet on real projects.", points: t.map(([a]) => a), items: t, say: t.map(([a, d]) => `${a}. ${d}`) }); }
  if (L.steps?.length) {
    const st = L.steps.slice(0, 7);
    S.push(o.sections
      ? { kind: "steps", title: o.sectionsTitle || "Step by step", theme: T("method"), pip: "point", sayTitle: o.sectionsSay || "Let's go through it, one part at a time.", points: st.map(([t, d], i) => `${i + 1}. ${t}: ${short(d, 110)}`), say: st.map(([t, d]) => `${t}. ${d}`) }
      : { kind: "steps", title: "The method, step by step", theme: T("method"), pip: "point", sayTitle: "Now, here's exactly how a professional does it.", points: st.map(([t, d], i) => `${i + 1}. ${t}: ${short(d, 110)}`), say: st.map(([t, d], i) => `Step ${ORD[i] || i + 1}: ${t}. ${d}`) });
  }
  if (L.example?.parts?.length) {
    const ex = L.example, parts = ex.parts.slice(0, 3), sc = (ex.scores || []).slice(0, 4);
    const items = [...parts.map(([l, x]) => ({ t: "part", l, x: short(x.replace(/\n/g, " · "), 220) })), ...sc.map(([d, n, w]) => ({ t: "score", l: d, n, x: w })), ...(ex.verdict ? [{ t: "verdict", x: ex.verdict }] : [])];
    S.push({ kind: "demo", title: `Let's do one together: ${ex.title}`, theme: T("example"), pip: "wow", sayTitle: `Now let's do one together. ${ex.task ? `Here's the task: ${ex.task}` : ""}`, items, points: items.map((x) => x.x),
      say: items.map((x, i) => x.t === "part" ? `${i === 0 ? "First, read the" : "Now the"} ${x.l.toLowerCase()}. ${x.x}` : x.t === "score" ? `${i === parts.length ? "Here's how an expert scores it. " : ""}${x.l}: ${x.n} out of 5. ${x.x}` : `The verdict: ${x.x}`) });
  }
  if (L.compare?.weak && L.compare?.strong) {
    const c = L.compare;
    S.push({ kind: "quiz", title: c.title || "Quick check: which is better?", theme: T("compare"), pip: "think", sayTitle: "Quick check. I'll show you two versions. Decide which one a reviewer would accept.",
      items: [{ l: "A", x: c.weak }, { l: "B", x: c.strong }, { l: "Answer", x: `B. ${c.why || ""}` }], points: [c.weak, c.strong, `B. ${c.why || ""}`],
      say: [`Here's A. ${c.weak}`, `And here's B. ${c.strong} Which one is better? Pause the video and think about it.`, `It's B. ${c.why || "It names the exact reason, with evidence."}`] });
  }
  if (L.more?.length) {
    const x = L.more[0];
    S.push({ kind: "quiz", title: `One more example: ${x.t}`, theme: T("example"), pip: "think", sayTitle: `Here's one more example. ${x.s}`,
      items: [{ l: "Weak", x: short(x.weak, 200) }, { l: "Strong", x: short(x.strong, 200) }, { l: "Why", x: x.why }], points: [x.weak, x.strong, x.why],
      say: [`A weak answer would be: ${x.weak}`, `A strong answer is: ${x.strong}`, `Why? ${x.why}`] });
  }
  if (L.mistakes?.length) { const m = L.mistakes.slice(0, 4); S.push({ kind: "points", title: "Common mistakes", theme: T("mistakes"), pip: "oops", sayTitle: "Now, the mistakes that get people removed from projects.", points: m.map(([a, f]) => `${short(a, 80)} → ${short(f, 90)}`), say: m.map(([a, f], i) => `${i === 0 ? "Mistake number one" : `Mistake ${ORD[i]}`}: ${a} Instead, ${f.charAt(0).toLowerCase()}${f.slice(1)}`) }); }
  if (L.tips?.length) S.push({ kind: "tip", title: "Pro tip", theme: T("tip"), pip: "point", sayTitle: "Here's a pro tip from people who do this every day.", points: L.tips.slice(0, 2).map(([, t]) => t), say: L.tips.slice(0, 2).map(([, t], i) => `${i ? "And one more: " : ""}${t}`) });
  const rec = (L.recap?.length ? L.recap : L.cheat || []).slice(0, 5);
  if (rec.length) S.push({ kind: "recap", title: "Let's recap", theme: main, pip: "happy", sayTitle: "Let's recap what you learned.", points: rec.map((r) => `✓ ${r}`), say: [...rec.slice(0, -1), `${rec[rec.length - 1]} Great work! Next, open Read the lesson for the full notes, then try the practice tasks.`] });
  return S;
}
