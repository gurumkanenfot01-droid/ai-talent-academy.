// Extra practice built from each full lesson (about 9 tasks): key words, method order, fixing mistakes,
// weak vs strong, scoring the worked example and writing its justification.
// These are separate from the graded module tasks, so pass marks don't change.
function rng(seed) { let h = 2166136261; for (const c of seed) { h ^= c.charCodeAt(0); h = Math.imul(h, 16777619); } return () => ((h = Math.imul(h ^ (h >>> 15), 2246822507) ^ Math.imul(h ^ (h >>> 13), 3266489909)) >>> 0) / 4294967296; }
function shuffle(arr, r) { const a = [...arr]; for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; }
// options with the right one placed randomly; returns [options, answerIndex]
function opts(right, wrong, r) { const all = shuffle([right, ...wrong], r); return [all, all.indexOf(right)]; }
const cut = (s, n = 220) => (s.length > n ? s.slice(0, n).replace(/\s+\S*$/, "") + "…" : s);

export function extraPractice(id, L) {
  const r = rng(id);
  const tasks = [];
  // 1–3: key words
  const terms = L.terms || [];
  shuffle(terms, r).slice(0, 3).forEach(([t, d], k) => {
    const others = shuffle(terms.filter((x) => x[0] !== t), r).slice(0, 3).map((x) => x[1]);
    if (others.length < 2) return;
    const [o, a] = opts(d, others, r);
    tasks.push({ id: `${id}-x-term${k}`, type: "choice", label: "Key word", q: `What does **${t}** mean?`, options: o, answer: a, why: `**${t}**: ${d}` });
  });
  // 4: put the method in order
  if (L.steps?.length >= 4) {
    const steps = L.steps.slice(0, Math.min(6, L.steps.length));
    // shuffle the steps, then letter them A, B, C… in the shown order so the letters give nothing away
    let shown = shuffle(steps.map((_, i) => i), r);
    if (shown.every((v, i) => v === i)) shown = [...shown.slice(1), shown[0]];
    const letterOf = {}; shown.forEach((stepIdx, pos) => { letterOf[stepIdx] = String.fromCharCode(65 + pos); });
    const items = Object.fromEntries(shown.map((stepIdx) => [letterOf[stepIdx], steps[stepIdx][0]]));
    tasks.push({ id: `${id}-x-order`, type: "rank", label: "Order the steps", q: "Put the steps of the method in the right order.", hint: "Use the arrows: the **first** step goes at the top.", items, order: steps.map((_, i) => letterOf[i]), why: steps.map(([t], i) => `${i + 1}. ${t}`).join(" → ") });
  }
  // 5–6: pick the fix for a mistake
  const mistakes = L.mistakes || [];
  shuffle(mistakes, r).slice(0, 2).forEach(([m, f], k) => {
    const others = shuffle(mistakes.filter((x) => x[0] !== m).map((x) => x[1]), r).slice(0, 2);
    const [o, a] = opts(f, [...others, "Work faster and check everything at the end of the week."], r);
    tasks.push({ id: `${id}-x-fix${k}`, type: "choice", label: "Fix the mistake", q: `A trainer keeps making this mistake: **${m}** What's the best fix?`, options: o, answer: a, why: `The fix: ${f}` });
  });
  // 7: weak vs strong
  if (L.compare) {
    const [o, a] = opts(L.compare.strong, [L.compare.weak], r);
    tasks.push({ id: `${id}-x-compare`, type: "choice", label: "Weak vs strong", q: `${L.compare.title ? `**${L.compare.title}.** ` : ""}Which version is stronger?`, options: o, answer: a, why: L.compare.why || "The stronger version is specific and follows the method." });
  }
  // 8: score the worked example like an expert (its weakest dimension)
  const ex = L.example;
  const ctx = ex ? ex.parts.slice(0, 2).map(([l, x]) => `${l}: ${x}`).join("\n\n") : "";
  if (ex?.scores?.length && !/correct|expert|fix|improved|better|after|result|check|review|findings/i.test(ex.parts[1]?.[0] || "")) {
    const [dim, s, why] = [...ex.scores].sort((x, y) => x[1] - y[1])[0];
    tasks.push({ id: `${id}-x-rate`, type: "rate", label: "Score like an expert", q: `Score this for **${dim.replace(/^[AB]: /, "")}** (1–5), as an expert would.`, ok: [s, s], context: ctx, why, scale: "1 = very poor · 5 = excellent" });
  }
  // 9: write the justification / review
  if (ex?.explain) {
    const points = (ex.scores || []).filter(([, s]) => s <= 3).map(([d, , w]) => `Mentioned ${d.replace(/^[AB]: /, "").toLowerCase()}: ${cut(w, 90)}`).slice(0, 3);
    tasks.push({ id: `${id}-x-write`, type: "written", label: "Write it", q: `Write the ${ex.explainLabel ? ex.explainLabel.toLowerCase() : "justification"} for this example in 2–4 sentences.`, context: ex.parts.map(([l, x]) => `${l}: ${x}`).join("\n\n"), model: ex.explain, points: [...points, "Gave a clear overall verdict", "Used specific evidence, not vague words"].slice(0, 4) });
  }
  return tasks;
}
