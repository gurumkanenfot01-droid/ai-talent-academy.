// Reports code lines the explainer can only describe generically, so rules can be improved.
import { SKILLS, PY_MODULES } from "../src/data/catalog.js";
import { explainLines } from "../src/lib/explain.js";
let total = 0, generic = 0;
const samples = new Map();
for (const s of [...SKILLS, ...PY_MODULES]) for (const b of s.blocks) if (b.t === "code") {
  const lang = b.lang === "sql" ? "sql" : "auto";
  for (const { line, text } of explainLines(b.x, lang)) {
    if (!text) continue;
    total++;
    if (/^Python runs this instruction|^SQL instruction|^Type this in the terminal: `[^`]*`\.$|^A plain-English step/.test(text)) { generic++; samples.set(line.trim(), s.id); }
  }
}
console.log(`${total} lines explained, ${generic} generic (${Math.round(generic / total * 100)}%)`);
if (process.env.SHOW) for (const [l, id] of [...samples].slice(0, +process.env.SHOW)) console.log(" ", id, "|", l);
