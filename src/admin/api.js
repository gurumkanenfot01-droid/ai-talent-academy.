// Data for the Teacher / Admin page: students, class list, notes, settings and lecture videos.
// With Supabase it uses the tables from supabase/admin.sql; without it (local preview) a demo copy
// is kept on this device so every control can be tried.
import { useEffect, useState } from "react";
import { supa } from "../lib/supa.js";
import { getAuth } from "../lib/auth.js";

export const DEMO = !supa;
const check = ({ data, error }) => { if (error) throw new Error(error.message); return data; };
const now = () => new Date().toISOString();
const uid = () => (crypto.randomUUID ? crypto.randomUUID() : Math.random().toString(36).slice(2) + Date.now().toString(36));

// ---------- change events (so pages refresh after a save)
const subs = new Set();
const changed = () => subs.forEach((f) => f());
export function useAdminData(load, deps = []) {
  const [state, setState] = useState({ data: null, error: null, loading: true });
  const [tick, setTick] = useState(0);
  useEffect(() => { const f = () => setTick((t) => t + 1); subs.add(f); return () => subs.delete(f); }, []);
  useEffect(() => {
    let live = true;
    load().then((data) => live && setState({ data, error: null, loading: false }), (e) => live && setState({ data: null, error: e.message, loading: false }));
    return () => { live = false; };
  }, [...deps, tick]); // eslint-disable-line react-hooks/exhaustive-deps
  return state;
}

// ---------- demo store
const KEY = "ata-admin-demo";
let demo = null;
function seedProgress(i) {
  const path = {};
  const days = [3, 7, 1, 5, 0, 2, 6][i % 7];
  for (let d = 1; d <= days; d++) { path[`boot:${d}:read`] = Date.now(); for (let q = 0; q < 40; q++) path[`boot:${d}:q${q}`] = (q + i + d) % 5 === 0 ? 0 : 1; }
  if (days < 7) { path[`boot:${days + 1}:read`] = Date.now(); for (let q = 0; q < 6; q++) path[`boot:${days + 1}:q${q}`] = q % 2; }
  return { path };
}
function seed() {
  const names = [["Amara Okafor", "amara@example.com", "January 2027"], ["Kofi Mensah", "kofi@example.com", "January 2027"], ["Priya Sharma", "priya@example.com", "January 2027"],
    ["Mateo Ruiz", "mateo@example.com", "February 2027"], ["Lin Wei", "lin@example.com", "February 2027"], ["David Adeyemi", "david@example.com", ""], ["Grace Bello", "grace@example.com", "February 2027"]];
  const students = names.map(([full_name, email, cohort], i) => ({ id: `demo-${i}`, full_name, email, cohort, role: "student", status: i === 5 ? "suspended" : "active",
    created_at: new Date(Date.now() - (60 - i * 8) * 864e5).toISOString(), data: seedProgress(i), updated_at: new Date(Date.now() - i * 1.7 * 864e5).toISOString() }));
  return { v: 1, students, roster: [{ email: "tunde@example.com", full_name: "Tunde Bakare", cohort: "February 2027", created_at: now() }], notes: {}, settings: { invite_only: false, announcement: { text: "", on: false } }, videos: [] };
}
function db() {
  if (demo) return demo;
  try { demo = JSON.parse(localStorage.getItem(KEY)); } catch { demo = null; }
  if (!demo?.v) demo = seed();
  return demo;
}
function save() { try { localStorage.setItem(KEY, JSON.stringify(demo)); } catch { throw new Error("This device's storage is full."); } changed(); }
export function resetAdminDemo() { demo = seed(); save(); }

// ---------- admin server functions (invite emails, full delete)
let statusCache = null;
export async function serverStatus() {
  if (DEMO) return { enabled: false };
  if (statusCache) return statusCache;
  try { const r = await fetch("/api/admin"); statusCache = r.ok ? await r.json() : { enabled: false }; } catch { statusCache = { enabled: false }; }
  return statusCache;
}
async function server(body) {
  const token = getAuth().session?.access_token;
  const r = await fetch("/api/admin", { method: "POST", headers: { "Content-Type": "application/json", ...(token ? { Authorization: `Bearer ${token}` } : {}) }, body: JSON.stringify(body) });
  const j = await r.json().catch(() => ({}));
  if (!r.ok || j.error) throw new Error(j.error || "The admin server is not available.");
  return j;
}

// ---------- class
export async function loadClass() {
  if (DEMO) {
    const d = db();
    return { students: d.students.map((s) => ({ ...s, note: d.notes[s.id] || "" })), roster: d.roster, settings: d.settings };
  }
  const [profiles, progress, roster, notes, settings] = await Promise.all([
    supa.from("profiles").select("*").order("created_at"),
    supa.from("progress").select("*"),
    supa.from("roster").select("*").order("created_at", { ascending: false }),
    supa.from("student_notes").select("*"),
    supa.from("site_settings").select("*"),
  ]);
  const prof = check(profiles);
  const byUser = Object.fromEntries(check(progress).map((p) => [p.user_id, p]));
  const noteBy = Object.fromEntries((notes.error ? [] : notes.data).map((n) => [n.student_id, n.note]));
  return {
    students: prof.map((p) => ({ status: "active", cohort: "", ...p, data: byUser[p.id]?.data || {}, updated_at: byUser[p.id]?.updated_at || null, note: noteBy[p.id] || "" })),
    roster: roster.error ? [] : roster.data,
    settings: Object.fromEntries((settings.error ? [] : settings.data).map((s) => [s.key, s.value])),
    setupNeeded: !!(roster.error || settings.error),
  };
}

export async function updateStudents(ids, patch) {
  const fields = {};
  for (const k of ["full_name", "cohort", "status", "role"]) if (patch[k] !== undefined) fields[k] = typeof patch[k] === "string" ? patch[k].trim() : patch[k];
  if (DEMO) { for (const s of db().students) if (ids.includes(s.id)) Object.assign(s, fields); return save(); }
  check(await supa.from("profiles").update(fields).in("id", ids));
  changed();
}
export async function resetProgress(ids) {
  if (DEMO) { for (const s of db().students) if (ids.includes(s.id)) { s.data = {}; s.updated_at = now(); } return save(); }
  check(await supa.from("progress").update({ data: {}, updated_at: now() }).in("user_id", ids));
  changed();
}
// Delete for good when the admin server is set up; otherwise mark as removed (they can no longer use their account).
export async function removeStudents(ids) {
  if (DEMO) { db().students = db().students.filter((s) => !ids.includes(s.id)); return save(), "deleted"; }
  if ((await serverStatus()).enabled) { for (const id of ids) await server({ action: "delete", userId: id }); changed(); return "deleted"; }
  await updateStudents(ids, { status: "removed" });
  return "removed";
}
export async function saveNote(id, note) {
  if (DEMO) { db().notes[id] = note; return save(); }
  check(await supa.from("student_notes").upsert({ student_id: id, note, updated_at: now() }));
  changed();
}

// ---------- class list (roster)
const cleanPerson = (p) => ({ email: String(p.email || "").trim().toLowerCase(), full_name: String(p.full_name || "").trim(), cohort: String(p.cohort || "").trim() });
export const isEmail = (e) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(e);
// "Name, email, cohort" per line (any order of name/email; cohort optional)
export function parsePeople(text, cohort = "") {
  return text.split(/\n+/).map((line) => {
    const parts = line.split(/[,;\t]/).map((x) => x.trim()).filter(Boolean);
    const email = parts.find((x) => isEmail(x)) || "";
    const rest = parts.filter((x) => x !== email);
    return cleanPerson({ email, full_name: rest[0] || "", cohort: rest[1] || cohort });
  }).filter((p) => p.email || p.full_name);
}
export async function addToRoster(people) {
  const rows = people.map(cleanPerson).filter((p) => isEmail(p.email));
  if (!rows.length) throw new Error("Add at least one valid email.");
  if (DEMO) {
    const d = db();
    for (const r of rows) { const old = d.roster.find((x) => x.email === r.email); if (old) Object.assign(old, r); else d.roster.unshift({ ...r, created_at: now() }); }
    save(); return rows;
  }
  check(await supa.from("roster").upsert(rows));
  changed(); return rows;
}
export async function removeFromRoster(email) {
  if (DEMO) { db().roster = db().roster.filter((r) => r.email !== email); return save(); }
  check(await supa.from("roster").delete().eq("email", email));
  changed();
}
export async function sendInvites(people) {
  if (DEMO) throw new Error("Invite emails work on the live site once SUPABASE_SERVICE_ROLE_KEY is set.");
  const j = await server({ action: "invite", people, redirectTo: location.origin + "/#/account" });
  return j.results;
}

// ---------- settings
export async function setSetting(key, value) {
  if (DEMO) { db().settings[key] = value; return save(); }
  check(await supa.from("site_settings").upsert({ key, value, updated_at: now() }));
  changed();
}
export async function getSettings() {
  if (DEMO) return db().settings;
  const { data, error } = await supa.from("site_settings").select("*");
  if (error) return {};
  return Object.fromEntries(data.map((s) => [s.key, s.value]));
}

// ---------- lecture videos
export async function listVideos(key) {
  if (DEMO) return db().videos.filter((v) => !key || v.lecture_key === key).sort((a, b) => a.position - b.position);
  let q = supa.from("lecture_videos").select("*").order("position").order("created_at");
  if (key) q = q.eq("lecture_key", key);
  const { data, error } = await q;
  if (error) { if (key) return []; throw new Error(error.message); }
  return data;
}
export async function saveVideo(v) {
  const fields = { lecture_key: v.lecture_key, title: (v.title || "").trim(), url: (v.url || "").trim(), note: (v.note || "").trim(), position: Number(v.position) || 0 };
  if (!fields.title) throw new Error("Give the video a title.");
  if (!/^https?:\/\//i.test(fields.url)) throw new Error("Paste a full video link starting with https://, or upload a file.");
  if (DEMO) {
    const d = db();
    if (v.id) Object.assign(d.videos.find((x) => x.id === v.id), fields);
    else d.videos.push({ id: uid(), created_at: now(), ...fields, position: d.videos.filter((x) => x.lecture_key === fields.lecture_key).length });
    return save();
  }
  if (v.id) check(await supa.from("lecture_videos").update(fields).eq("id", v.id));
  else {
    const { count } = await supa.from("lecture_videos").select("id", { count: "exact", head: true }).eq("lecture_key", fields.lecture_key);
    check(await supa.from("lecture_videos").insert({ ...fields, position: count || 0 }));
  }
  changed();
}
export async function deleteVideo(id) {
  if (DEMO) { db().videos = db().videos.filter((v) => v.id !== id); return save(); }
  check(await supa.from("lecture_videos").delete().eq("id", id));
  changed();
}
export async function moveVideo(list, i, dir) {
  const j = i + dir;
  if (j < 0 || j >= list.length) return;
  const a = list[i], b = list[j];
  if (DEMO) { const d = db(); d.videos.find((x) => x.id === a.id).position = j; d.videos.find((x) => x.id === b.id).position = i; list.forEach((v, k) => { if (k !== i && k !== j) d.videos.find((x) => x.id === v.id).position = k; }); return save(); }
  await Promise.all(list.map((v, k) => supa.from("lecture_videos").update({ position: k === i ? j : k === j ? i : k }).eq("id", v.id)));
  changed();
}
export const MAX_UPLOAD_MB = 50;
export async function uploadVideo(file, onProgress = () => {}) {
  if (DEMO) throw new Error("Uploading video files works on the live site (with the database). Here, paste a YouTube or other video link.");
  if (!/^video\/|^audio\//.test(file.type) && !/\.(mp4|webm|mov|m4v|mp3|m4a)$/i.test(file.name)) throw new Error("Choose a video file (MP4, WebM or MOV) or an audio file.");
  if (file.size > MAX_UPLOAD_MB * 1024 * 1024) throw new Error(`This file is ${(file.size / 1048576).toFixed(0)} MB. Supabase's free plan accepts up to ${MAX_UPLOAD_MB} MB per file. For longer lectures upload to YouTube as "Unlisted" and paste the link.`);
  onProgress(0.1);
  const path = `${getAuth().session?.user?.id || "teacher"}/${Date.now()}-${file.name.replace(/[^\w.-]+/g, "_")}`;
  check(await supa.storage.from("lectures").upload(path, file, { contentType: file.type || "video/mp4", upsert: false }));
  onProgress(1);
  return supa.storage.from("lectures").getPublicUrl(path).data.publicUrl;
}
