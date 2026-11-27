// CVs and their reports are kept ONLY on this device (never synced or shared),
// because a CV contains personal information.
import { useSyncExternalStore } from "react";

const KEY = "ata-cvlab-v1";
let state = load();
const subs = new Set();
function load() { try { return JSON.parse(localStorage.getItem(KEY) || '{"versions":[]}'); } catch { return { versions: [] }; } }
function save(next) {
  state = next;
  try { localStorage.setItem(KEY, JSON.stringify(state)); } catch { /* storage full or private mode */ }
  subs.forEach((f) => f());
}
export const useCvLab = () => useSyncExternalStore((f) => { subs.add(f); return () => subs.delete(f); }, () => state);

export function addVersion(v) {
  const versions = [...state.versions.map((x) => ({ ...x, primary: false })), { ...v, primary: true }];
  save({ versions });
}
export function updateVersion(id, patch) {
  save({ versions: state.versions.map((v) => (v.id === id ? { ...v, ...patch } : patch.primary ? { ...v, primary: false } : v)) });
}
export function deleteVersion(id) {
  let versions = state.versions.filter((v) => v.id !== id);
  if (versions.length && !versions.some((v) => v.primary)) versions = versions.map((v, i) => ({ ...v, primary: i === versions.length - 1 }));
  save({ versions });
}
