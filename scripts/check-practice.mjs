// Validates every practice task (hand-written and generated).
import { PREFERENCE } from "../src/practice/preference.js";
import { LABELLING } from "../src/practice/labelling.js";
import { IMAGE_LABELLING, IMAGE_TO_TEXT } from "../src/practice/images.js";
const bad = [];
const ids = new Set();
for (const t of [...PREFERENCE, ...LABELLING, ...IMAGE_LABELLING, ...IMAGE_TO_TEXT]) {
  if (ids.has(t.id)) bad.push("duplicate " + t.id); ids.add(t.id);
}
for (const t of PREFERENCE) {
  if (!["A", "B", "tie"].includes(t.answer)) bad.push(t.id + " answer");
  for (const c of t.checks) if (c.length !== 3 || !/^[✓✗~=]/.test(c[1]) || !/^[✓✗~=]/.test(c[2])) bad.push(t.id + " check format: " + c[0]);
}
for (const t of LABELLING) {
  if (!t.labels.includes(t.answer)) bad.push(t.id + " answer");
  for (const k of Object.keys(t.not)) if (!t.labels.includes(k) || k === t.answer) bad.push(t.id + " not:" + k);
}
for (const t of IMAGE_LABELLING) {
  const labels = t.options.map((o) => o.label);
  if (new Set(labels).size !== labels.length) bad.push(t.id + " duplicate labels " + labels);
  if (!t.options.some((o) => o.correct)) bad.push(t.id + " no correct label");
  if (!t.options.some((o) => !o.correct)) bad.push(t.id + " no wrong label");
  if (t.options.some((o) => !o.note || o.note.includes("undefined"))) bad.push(t.id + " note");
}
for (const t of IMAGE_TO_TEXT) {
  if (t.options.filter((o) => o.correct).length !== 1) bad.push(t.id + " correct count " + t.options.filter((o) => o.correct).length);
  const texts = t.options.map((o) => o.text);
  if (new Set(texts).size !== texts.length) bad.push(t.id + " duplicate captions");
  for (const o of t.options) if (o.kind !== "correct" && o.kind !== "none" && o.pieces.every((p) => p[1])) bad.push(t.id + " flawed caption has no flagged piece: " + o.text);
  if (JSON.stringify(t).includes("undefined")) bad.push(t.id + " undefined text");
}
const tiers = (arr) => arr.reduce((c, t) => ((c[t.tier] = (c[t.tier] || 0) + 1), c), {});
console.log("preference", tiers(PREFERENCE), "labelling", tiers(LABELLING), "image-labelling", tiers(IMAGE_LABELLING), "image-to-text", tiers(IMAGE_TO_TEXT));
console.log("none-correct caption tasks:", IMAGE_TO_TEXT.filter((t) => t.options.at(-1).correct).length);
bad.forEach((b) => console.log("✗", b));
console.log(bad.length ? `${bad.length} problem(s)` : "all good");
process.exit(bad.length ? 1 : 0);
