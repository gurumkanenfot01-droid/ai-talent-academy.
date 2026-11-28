// Tiny shared state for Explain mode and the assistant, so any screen can open them.
import { useSyncExternalStore } from "react";

let state = { explainOn: false, explain: null, assistant: false, ask: null };
try { state.explainOn = localStorage.getItem("ata-explain-on") === "1"; } catch { /* ignore */ }
const subs = new Set();
const set = (patch) => { state = { ...state, ...patch }; subs.forEach((f) => f()); };
export const useAi = () => useSyncExternalStore((f) => { subs.add(f); return () => subs.delete(f); }, () => state);

export function setExplainOn(on) {
  set({ explainOn: on });
  try { localStorage.setItem("ata-explain-on", on ? "1" : "0"); } catch { /* ignore */ }
}
export const openExplain = (text, opts = {}) => text && text.trim() && set({ explain: { text: text.trim(), code: !!opts.code, at: Date.now() } });
export const closeExplain = () => set({ explain: null });
export const openAssistant = (ask = null) => set({ assistant: true, ask: ask ? { text: ask, at: Date.now() } : null });
export const closeAssistant = () => set({ assistant: false, ask: null });
