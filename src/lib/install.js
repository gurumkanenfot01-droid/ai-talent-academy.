// "Install as an app": keeps the browser's install prompt so a button can show it later.
import { useSyncExternalStore } from "react";

let prompt = null;
const subs = new Set();
const emit = () => subs.forEach((f) => f());
if (typeof window !== "undefined") {
  window.addEventListener("beforeinstallprompt", (e) => { e.preventDefault(); prompt = e; emit(); });
  window.addEventListener("appinstalled", () => { prompt = null; emit(); });
  window.addEventListener("online", emit); window.addEventListener("offline", emit);
}
const installed = () => typeof window !== "undefined" && (window.matchMedia?.("(display-mode: standalone)").matches || window.navigator.standalone === true);
const ios = () => typeof navigator !== "undefined" && /iphone|ipad|ipod/i.test(navigator.userAgent);
const snap = () => `${!!prompt}|${installed()}|${typeof navigator === "undefined" || navigator.onLine}`;

export function useInstall() {
  const s = useSyncExternalStore((f) => { subs.add(f); return () => subs.delete(f); }, snap, () => "false|false|true");
  const [can, inst, online] = s.split("|").map((x) => x === "true");
  return {
    canPrompt: can, installed: inst, ios: ios(), online,
    show: !inst && (can || ios()),
    async install() { if (!prompt) return false; prompt.prompt(); const r = await prompt.userChoice.catch(() => null); prompt = null; emit(); return r?.outcome === "accepted"; },
  };
}
