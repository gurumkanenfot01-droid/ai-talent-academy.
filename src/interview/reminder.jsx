// Daily study reminder: at the learner's study time, a notification lists today's CV
// timetable tasks. Works while the app (or an installed app window/tab) is open; on open
// after the study time it reminds once if today's tasks aren't finished. No push server.
import { useEffect, useMemo } from "react";
import { useInterview, setInterview } from "./storage.js";
import { buildStudy } from "./cvStudy.js";
import { buildTimetable, dayKey } from "./timetable.js";
import { useStore } from "../lib/store.js";

export const canNotify = () => typeof window !== "undefined" && "Notification" in window;
export async function enableReminder(plan, time) {
  if (!canNotify()) return "unsupported";
  let perm = Notification.permission;
  if (perm === "default") perm = await Notification.requestPermission();
  if (perm !== "granted") { setInterview({ plan: { ...plan, remind: false } }); return perm; }
  setInterview({ plan: { ...plan, time, remind: true } });
  return "granted";
}
export const disableReminder = (plan) => setInterview({ plan: { ...plan, remind: false } });

const LAST = "ata-remind-last";
async function show(day) {
  const body = day.tasks.slice(0, 4).map((t) => `• ${t.label}`).join("\n") + (day.tasks.length > 4 ? `\n+${day.tasks.length - 4} more` : "");
  const title = `Study time: ${day.tasks.length} task${day.tasks.length > 1 ? "s" : ""} · ${day.mins} min`;
  const opts = { body, icon: "icons/icon-192.png", badge: "icons/icon-192.png", tag: "ata-study", data: { url: "#/mycv" } };
  try { localStorage.setItem(LAST, dayKey(new Date())); localStorage.setItem("ata-cvstudy-tab", "plan"); } catch { /* ignore */ }
  try {
    const reg = await navigator.serviceWorker?.getRegistration();
    if (reg) return reg.showNotification(title, opts);
  } catch { /* fall back */ }
  const n = new Notification(title, opts); n.onclick = () => { window.focus(); location.hash = "#/mycv"; n.close(); };
}

export function StudyReminder() {
  const iv = useInterview();
  const st = useStore();
  const on = !!iv.plan?.remind && !!iv.cv && canNotify() && Notification.permission === "granted";
  const time = iv.plan?.time || "18:00";
  const day = useMemo(() => {
    if (!on) return null;
    try { const s = buildStudy(iv.cv); return s ? buildTimetable(s, iv, iv.plan || {}, st).days[0] : null; } catch { return null; }
  }, [on, iv, st]);
  const has = !!day && dayKey(day.date) === dayKey(new Date()) && day.tasks.length > 0;
  useEffect(() => {
    if (!on || !has) return;
    const [h, m] = time.split(":").map(Number);
    const at = new Date(); at.setHours(h, m || 0, 0, 0);
    const done = () => { try { return localStorage.getItem(LAST) === dayKey(new Date()); } catch { return false; } };
    if (Date.now() >= at.getTime()) { if (!done()) show(day); return; }
    const id = setTimeout(() => { if (!done()) show(day); }, at.getTime() - Date.now());
    return () => clearTimeout(id);
  }, [on, has, time, day]);
  return null;
}
