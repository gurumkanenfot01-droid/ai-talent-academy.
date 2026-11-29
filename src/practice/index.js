import { TYPES, TIERS, SESSION_SIZE, PASS_SCORE, UNLOCK_DISTINCT } from "./types.js";
import { PREFERENCE } from "./preference.js";
import { LABELLING } from "./labelling.js";
import { IMAGE_LABELLING, IMAGE_TO_TEXT } from "./images.js";

export const ALL = [...PREFERENCE, ...LABELLING, ...IMAGE_LABELLING, ...IMAGE_TO_TEXT];
export const taskById = Object.fromEntries(ALL.map((t) => [t.id, t]));
export const pool = (type, tier) => ALL.filter((t) => t.type === type && t.tier === tier);

export function tierStats(practice, type, tier) {
  const tasks = pool(type, tier);
  const correct = tasks.filter((t) => practice.answers[t.id]?.ok).length;
  const sessions = practice.sessions.filter((s) => s.type === type && s.tier === tier);
  const best = sessions.reduce((m, s) => Math.max(m, s.score / s.total), 0);
  const passed = best >= PASS_SCORE;
  return { total: tasks.length, correct, best, passed, sessions: sessions.length };
}

export function tierUnlocked() { return true; } // every level is open
export function tierUnlockedOld(practice, type, tier) {
  const i = TIERS.findIndex((t) => t.id === tier);
  if (i === 0) return true;
  const below = TIERS[i - 1].id;
  const st = tierStats(practice, type, below);
  return st.passed || st.correct >= UNLOCK_DISTINCT[tier];
}

// Pick a session: unseen tasks first, then ones answered wrongly, then the rest.
export function pickSession(practice, type, tier) {
  const tasks = pool(type, tier);
  const rank = (t) => { const a = practice.answers[t.id]; return !a ? 0 : !a.ok ? 1 : 2; };
  const shuffled = tasks.map((t) => ({ t, r: rank(t) + Math.random() * 0.9 })).sort((a, b) => a.r - b.r);
  const ids = shuffled.slice(0, SESSION_SIZE).map((x) => x.t.id);
  // For preference tasks, randomly show the responses in swapped order to avoid position bias.
  // The explanations are remapped to match what the learner sees.
  const swap = Object.fromEntries(ids.map((id) => [id, Math.random() < 0.5]));
  return { type, tier, ids, i: 0, results: {}, swap, started: Date.now() };
}

export function overallPractice(practice) {
  const ans = Object.values(practice.answers);
  const tries = practice.sessions.reduce((a, s) => a + s.total, 0);
  const right = practice.sessions.reduce((a, s) => a + s.score, 0);
  return { completed: ans.length, correct: ans.filter((a) => a.ok).length, accuracy: tries ? right / tries : null, sessions: practice.sessions.length };
}

export { TYPES, TIERS, SESSION_SIZE, PASS_SCORE, UNLOCK_DISTINCT };
