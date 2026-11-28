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
