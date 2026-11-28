// Interview prep data stays ONLY on this device (it contains your CV and your answers).
import { useSyncExternalStore } from "react";

const KEY = "ata-interview-v1";
const blank = () => ({ cv: null, role: null, length: 6, notes: {}, attempts: [] });
let state = (() => { try { return { ...blank(), ...JSON.parse(localStorage.getItem(KEY) || "{}") }; } catch { return blank(); } })();
const subs = new Set();
export const useInterview = () => useSyncExternalStore((f) => { subs.add(f); return () => subs.delete(f); }, () => state);
export function setInterview(patch) {
  state = { ...state, ...patch };
  try { localStorage.setItem(KEY, JSON.stringify(state)); } catch { /* storage full or private mode */ }
  subs.forEach((f) => f());
}
export const saveNote = (k, v) => setInterview({ notes: { ...state.notes, [k]: v } });
export const addAttempt = (a) => setInterview({ attempts: [...state.attempts, a].slice(-15) });
