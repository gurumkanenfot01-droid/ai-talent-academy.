// Learner progress + CV details. Saved in localStorage; when signed in it is
// merged with and synced to Supabase (table "progress").
import { useSyncExternalStore } from "react";
import { SKILLS, PASS_MARK } from "../data/catalog.js";
import { supa } from "./supa.js";

const KEY = "ata-progress-v1";
const blank = () => ({ tasks: {}, cv: { levels: {} }, days: [], practice: { answers: {}, sessions: [], current: null }, classroom: {}, path: {}, kit: {}, updated: 0 });
let state = load();
const subs = new Set();
let userId = null;
let pushTimer = null;

function load() {
  try {
    const raw = JSON.parse(localStorage.getItem(KEY) || "{}");
    const b = blank();
    return { ...b, ...raw, practice: { ...b.practice, ...(raw.practice || {}) }, classroom: raw.classroom || {}, path: raw.path || {}, kit: raw.kit || {} };
  } catch { return blank(); }
}
function emit() { subs.forEach((f) => f()); }
function persist() {
  try { localStorage.setItem(KEY, JSON.stringify(state)); } catch { /* private mode */ }
  emit();
  if (userId && supa) {
    clearTimeout(pushTimer);
    pushTimer = setTimeout(pushCloud, 1200);
  }
}
const today = () => new Date().toISOString().slice(0, 10);

export function useStore() {
  return useSyncExternalStore((f) => { subs.add(f); return () => subs.delete(f); }, () => state);
}
export const getState = () => state;
export const onStore = (f) => { subs.add(f); return () => subs.delete(f); };

export function saveTask(taskId, score, detail) {
  const prev = state.tasks[taskId];
  const best = Math.max(score, prev?.score ?? 0);
  const days = state.days.includes(today()) ? state.days : [...state.days, today()].slice(-400);
  state = { ...state, tasks: { ...state.tasks, [taskId]: { score: best, last: score, detail, at: Date.now() } }, days, updated: Date.now() };
  persist();
}
export function updateCv(patch) {
  state = { ...state, cv: { ...state.cv, ...patch }, updated: Date.now() };
  persist();
}
export function setLevel(skillId, level) {
  updateCv({ levels: { ...state.cv.levels, [skillId]: level } });
}
// ---- AI Training Practice ----
export function practiceAnswer(taskId, ok) {
  const p = state.practice;
  const prev = p.answers[taskId];
  const answers = { ...p.answers, [taskId]: { ok: ok || !!prev?.ok, last: ok, tries: (prev?.tries || 0) + 1, at: Date.now() } };
  const days = state.days.includes(today()) ? state.days : [...state.days, today()].slice(-400);
  state = { ...state, days, practice: { ...p, answers }, updated: Date.now() };
  persist();
}
export function setPracticeSession(current) {
  state = { ...state, practice: { ...state.practice, current }, updated: Date.now() };
  persist();
}
export function finishPracticeSession(summary) {
  const p = state.practice;
  state = { ...state, practice: { ...p, current: null, sessions: [...p.sessions, { ...summary, at: Date.now() }].slice(-300) }, updated: Date.now() };
  persist();
}

// ---- Classroom lessons and Pathway steps ----
export function markLesson(lessonId, done = true) {
  const classroom = { ...(state.classroom || {}) };
  if (done) classroom[lessonId] = Date.now(); else delete classroom[lessonId];
  state = { ...state, classroom, updated: Date.now() };
  persist();
}
// path: { [simTaskId]: { score, best, at, secs } , ["ready:"+stepId]: ts }
export function savePath(key, value) {
  const prev = (state.path || {})[key];
  const v = value && typeof value === "object" ? { ...value, best: Math.max(value.score ?? 0, prev?.best ?? 0), tries: (prev?.tries || 0) + 1 } : value;
  const days = state.days.includes(today()) ? state.days : [...state.days, today()].slice(-400);
  state = { ...state, days, path: { ...(state.path || {}), [key]: v }, updated: Date.now() };
  persist();
}

// Small synced collections (e.g. the application tracker).
export function setKit(key, value) {
  state = { ...state, kit: { ...(state.kit || {}), [key]: value }, updated: Date.now() };
  persist();
}

export function resetProgress() { state = blank(); persist(); }

// ---- derived values ----
export function skillResult(skill, st = state) {
  const scores = skill.tasks.map((t) => st.tasks[t.id]?.score);
  const attempted = scores.filter((s) => s !== undefined).length;
  const score = scores.reduce((a, s) => a + (s || 0), 0) / skill.tasks.length;
  const done = attempted === skill.tasks.length;
  return { attempted, total: skill.tasks.length, score, done, passed: done && score >= PASS_MARK };
}
export function partResult(part, st = state) {
  const rs = part.skills.map((s) => skillResult(s, st));
  return { passed: rs.filter((r) => r.passed).length, total: rs.length, complete: rs.every((r) => r.passed), score: rs.reduce((a, r) => a + r.score, 0) / rs.length };
}
export function overall(st = state, list = SKILLS) {
  const rs = list.map((s) => skillResult(s, st));
  return { passed: rs.filter((r) => r.passed).length, total: list.length, score: rs.reduce((a, r) => a + r.score, 0) / rs.length };
}
export function streak(days = state.days) {
  const set = new Set(days);
  const d = new Date();
  if (!set.has(today())) d.setDate(d.getDate() - 1);
  let n = 0;
  while (set.has(d.toISOString().slice(0, 10))) { n++; d.setDate(d.getDate() - 1); }
  return n;
}

// ---- cloud sync ----
function merge(a, b) {
  const tasks = { ...a.tasks };
  for (const [k, v] of Object.entries(b.tasks || {})) {
    if (!tasks[k] || (v.score ?? 0) > (tasks[k].score ?? 0)) tasks[k] = v;
  }
  const newer = (b.updated || 0) > (a.updated || 0) ? b : a;
  const older = newer === a ? b : a;
  const cv = { ...(older.cv || {}), ...(newer.cv || {}), levels: { ...(older.cv?.levels || {}), ...(newer.cv?.levels || {}) } };
  const days = [...new Set([...(a.days || []), ...(b.days || [])])].sort().slice(-400);
  const pa = a.practice || { answers: {}, sessions: [] }, pb = b.practice || { answers: {}, sessions: [] };
  const answers = { ...pa.answers };
  for (const [k, v] of Object.entries(pb.answers || {})) if (!answers[k] || (v.ok && !answers[k].ok) || (v.tries || 0) > (answers[k].tries || 0)) answers[k] = v;
  const seen = new Set();
  const sessions = [...(pa.sessions || []), ...(pb.sessions || [])].filter((x) => !seen.has(x.at) && seen.add(x.at)).sort((x, y) => x.at - y.at).slice(-300);
  const practice = { answers, sessions, current: (newer.practice || {}).current || null };
  const classroom = { ...(a.classroom || {}), ...(b.classroom || {}) };
  const path = { ...(older.path || {}), ...(newer.path || {}) };
  for (const k of Object.keys(path)) {
    const x = a.path?.[k], y = b.path?.[k];
    if (x && y && typeof x === "object" && typeof y === "object") path[k] = (x.best ?? x.score ?? 0) >= (y.best ?? y.score ?? 0) ? x : y;
  }
  // career kit (application tracker): union of rows by id, newest copy of each row wins
  const ta = a.kit?.tracker || [], tb = b.kit?.tracker || [];
  const rows = new Map();
  for (const r of [...ta, ...tb]) { const o = rows.get(r.id); if (!o || (r.edited || r.at || 0) >= (o.edited || o.at || 0)) rows.set(r.id, r); }
  const removed = new Set([...(a.kit?.removed || []), ...(b.kit?.removed || [])]);
  const kit = { ...(older.kit || {}), ...(newer.kit || {}), tracker: [...rows.values()].filter((r) => !removed.has(r.id)).sort((x, y) => y.at - x.at), removed: [...removed].slice(-500) };
  return { tasks, cv, days, practice, classroom, path, kit, updated: Math.max(a.updated || 0, b.updated || 0) };
}

async function pushCloud() {
  if (!userId || !supa) return;
  await supa.from("progress").upsert({ user_id: userId, data: state, updated_at: new Date().toISOString() });
}

export async function connectUser(id) {
  userId = id;
  if (!id || !supa) return;
  const { data } = await supa.from("progress").select("data").eq("user_id", id).maybeSingle();
  if (data?.data) state = merge(state, data.data);
  persist();
  await pushCloud();
}
export function disconnectUser() {
  userId = null;
  state = blank();
  try { localStorage.removeItem(KEY); } catch { /* ignore */ }
  emit();
}
