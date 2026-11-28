// Optimiser: applies every safe automatic fix, re-scans after each, and returns what's left
// that only the learner can supply (real numbers, links, certificates…).
import { scanCv } from "./scan.js";
import { runFixes, writeSummary, skillsSection, RECOMMENDED } from "./fix.js";

export const shortRole = (r) => (r || "").replace(/\s*\(.*\)$/, "");

export function roleFor(report, target) {
  const a = report.alignment?.find((x) => x.name === target) || report.alignment?.[0];
  if (a && (!target || a.name === target)) return a;
  return { name: target || "AI Response Evaluator (LLM Rater)", demonstrate: report.aiSkills.slice(0, 3).map((s) => s.name) };
}

// One automatic action, by the id a scan check names.
export function autoAction(text, id, target) {
  const s = scanCv(text, target);
  const r = s.report;
  if (id === "headline") return runFixes(text, ["tailor"], { report: r, role: roleFor(r, s.role) });
  if (id === "summary" || id === "shorten" && s.failing.some((f) => f.id === "summary")) return writeSummary(text, r, shortRole(s.role));
  if (id === "skillsSection") return skillsSection(text, r);
  return runFixes(text, [id], { report: r, role: roleFor(r, s.role) });
}

export function optimise(text, target) {
  let t = text, s = scanCv(t, target);
  const changes = [];
  const step = (res) => { if (res.changes.length && res.text.trim() !== t.trim()) { t = res.text; changes.push(...res.changes); s = scanCv(t, target); } };
  step(runFixes(t, RECOMMENDED, { report: s.report }));
  const failing = (id) => s.failing.some((f) => f.id === id);
  if (failing("summary")) step(writeSummary(t, s.report, shortRole(s.role)));
  if (failing("skills")) step(skillsSection(t, s.report));
  if (failing("headline") || failing("target")) step(runFixes(t, ["tailor"], { report: s.report, role: roleFor(s.report, s.role) }));
  if (failing("words") && s.report.stats.words > 900) step(runFixes(t, ["shorten"], { report: s.report }));
  if (failing("verbs") || failing("weak") || failing("first")) step(runFixes(t, ["verbs"], { report: s.report }));
  return { text: t, changes, scan: s };
}

// Add a real detail (number, scale, result) to the end of one bullet.
export function appendToBullet(text, bullet, phrase) {
  const p = phrase.trim().replace(/^[,;]\s*/, "").replace(/\.$/, "");
  if (!p) return { text, changes: [] };
  const line = text.split("\n").find((l) => l.includes(bullet.slice(0, 50)));
  if (!line) return { text, changes: [] };
  const joiner = /^(across|for|with|at|by|in|using|to|from|over|reaching|keeping|while|which|and|resulting|leading)\b/i.test(p) ? " " : ", ";
  const next = line.replace(/\.?\s*$/, `${joiner}${p}.`);
  return { text: text.replace(line, next), changes: [`Added “${p}” to: ${bullet.slice(0, 60)}…`] };
}
