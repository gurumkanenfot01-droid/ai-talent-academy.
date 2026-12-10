// Interview prep data. Kept on this device; when signed in, the CV-study progress (ticks, timetable settings,
// summary) is also saved to the account so it follows the learner to other devices. The CV text itself is
// only saved to the account if the learner turns that on ("syncCv"), because teachers can read account data.
import { useSyncExternalStore } from "react";
import { getState, setKit, onStore } from "../lib/store.js";

const KEY = "ata-interview-v1";
const blank = () => ({ cv: null, role: null, length: 6, notes: {}, attempts: [] });
let state = (() => { try { return { ...blank(), ...JSON.parse(localStorage.getItem(KEY) || "{}") }; } catch { return blank(); } })();
const subs = new Set();
let hydrating = false;
export const useInterview = () => useSyncExternalStore((f) => { subs.add(f); return () => subs.delete(f); }, () => state);

function mirror() {
  if (hydrating) return;
  const cv = state.cv ? { name: state.cv.name, at: state.cv.at, ...(state.syncCv && state.cv.text ? { text: state.cv.text } : {}) } : null;
  setKit("cvstudy", { cv, notes: state.notes, plan: state.plan || null, studied: !!state.studied, syncCv: !!state.syncCv, summary: state.summary || null, attempts: (state.attempts || []).length, updated: state.updated || Date.now() });
}
export function setInterview(patch) {
  state = { ...state, ...patch, updated: Date.now() };
  try { localStorage.setItem(KEY, JSON.stringify(state)); } catch { /* storage full or private mode */ }
  subs.forEach((f) => f());
  mirror();
}
export const saveNote = (k, v) => setInterview({ notes: { ...state.notes, [k]: v } });
export const addAttempt = (a) => setInterview({ attempts: [...state.attempts, a].slice(-15) });

// When the account brings newer CV-study data (e.g. after signing in on another device), merge it in.
function hydrate() {
  const k = getState().kit?.cvstudy;
  if (!k || (k.updated || 0) <= (state.updated || 0)) return;
  const sameCv = !state.cv || !k.cv || state.cv.at === k.cv.at;
  const cv = state.cv?.text ? state.cv : k.cv?.text ? { ...k.cv } : state.cv || (k.cv ? { ...k.cv } : null);
  hydrating = true;
  state = { ...state, cv, notes: sameCv ? { ...(k.notes || {}), ...(state.notes || {}) } : state.notes, plan: k.plan || state.plan, studied: state.studied || k.studied, syncCv: k.syncCv, summary: k.summary || state.summary, updated: k.updated };
  try { localStorage.setItem(KEY, JSON.stringify(state)); } catch { /* ignore */ }
  hydrating = false;
  subs.forEach((f) => f());
}
onStore(hydrate);
hydrate();
