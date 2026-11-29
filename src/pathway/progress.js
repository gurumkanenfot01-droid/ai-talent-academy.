// Where a learner is on the Pathway. A step is "ready" when its practise items are
// passed and at least 80% of its live tasks score 70% or more.
import { STEPS } from "./steps.js";
import { LIVE } from "./index.js";
import { PASS } from "./grade.js";
import { skillById } from "../data/catalog.js";
import { skillResult } from "../lib/store.js";
import { tierStats } from "../practice/index.js";
import { typeById } from "../practice/types.js";
import { CORE, coreById } from "../core/index.js";

export const LIVE_SHARE = 0.8;

export function itemStatus(item, st) {
  if (item.kind === "core") {
    const s = coreById[`core-${item.n}`];
    const ok = (st.path?.[s.id]?.best ?? 0) >= 1;
    return { label: `Core skill ${s.n}: ${s.title}`, href: `#/core/${s.n}`, done: ok, detail: ok ? "Quick check passed" : "Learn it line by line, then pass the quick check" };
  }
  if (item.kind === "skill") {
    const s = skillById[item.id];
    const r = skillResult(s, st);
    return { label: s.title, href: `#/skill/${s.id}`, done: r.passed, detail: r.passed ? "Passed" : r.attempted ? `${r.attempted}/${r.total} tasks tried` : "Not started" };
  }
  if (item.kind === "practice") {
    const r = tierStats(st.practice, item.type, item.tier);
    const t = typeById[item.type];
    return { label: `Practice: ${t?.title || t?.name || item.type} (${item.tier})`, href: `#/practice/${item.type}/${item.tier}`, done: r.passed, detail: r.passed ? `Passed (best ${Math.round(r.best * 100)}%)` : `Best session ${Math.round(r.best * 100)}%, pass a session with 80%` };
  }
  const subs = item.items.map((x) => itemStatus(x, st));
  const hit = subs.find((x) => x.done);
  return { label: item.label, any: subs, done: !!hit, detail: hit ? `Passed: ${hit.label}` : "Pass any one of these" };
}

export function stepProgress(step, st) {
  const core = CORE.filter((c) => c.step === step.id).map((c) => ({ kind: "core", n: c.n }));
  const items = [...core, ...step.practise].map((x) => itemStatus(x, st));
  const live = LIVE[step.id] || [];
  const liveDone = live.filter((t) => (st.path?.[t.id]?.best ?? 0) >= PASS).length;
  const liveNeed = Math.ceil(live.length * LIVE_SHARE);
  const checklist = step.checklist || [];
  const picks = Object.keys(st.path || {}).filter((k) => k.startsWith("pick:") && st.path[k]).length;
  const checkDone = ([id]) => (id === "shortlist" ? picks >= 3 : !!st.path?.[`check:${step.id}:${id}`]);
  const checks = checklist.filter(checkDone).length;
  const itemsDone = items.filter((x) => x.done).length;
  const ready = itemsDone === items.length && liveDone >= liveNeed && checks === checklist.length;
  const total = items.length + liveNeed + checklist.length;
  const pct = total ? (itemsDone + Math.min(liveDone, liveNeed) + checks) / total : 1;
  return { items, itemsDone, live, liveDone, liveNeed, checks, checkDone, picks, ready, pct };
}

export function pathwayProgress(st) {
  let unlocked = true;
  const steps = STEPS.map((s) => {
    const p = stepProgress(s, st);
    const row = { step: s, ...p, unlocked };
    // every step is open; `ready` still tracks completion
    return row;
  });
  const current = steps.find((s) => s.unlocked && !s.ready) || steps[steps.length - 1];
  return { steps, current, pct: steps.reduce((a, s) => a + s.pct, 0) / steps.length };
}

// Is a learner ready for a platform's track?
export function trackReady(track, st, steps) {
  const ok = track.steps.every((id) => steps.find((s) => s.step.id === id)?.ready);
  const skills = (track.skills || []).map((id) => itemStatus({ kind: "skill", id }, st));
  return { ok: ok && skills.every((x) => x.done), skills };
}
