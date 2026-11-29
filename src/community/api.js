// Community data. Two backends with the same functions:
//  - Supabase (when the site has keys and you are signed in): shared with everyone.
//  - Demo (no Supabase keys): saved on this device only, you act as the teacher.
import { useCallback, useEffect, useState } from "react";
import { supa, cloudEnabled } from "../lib/supa.js";
import { getAuth } from "../lib/auth.js";
import { getState } from "../lib/store.js";
import { learningPoints } from "./levels.js";
import { seed } from "./demo.js";
import { shrinkImage, blobToDataUrl } from "./media.js";

export const DEMO = !cloudEnabled;
export const CATEGORIES = [
  ["general", "General"], ["announcements", "Announcements"], ["wins", "Wins"],
  ["questions", "Questions"], ["introductions", "Introductions"],
];
export const catName = (id) => CATEGORIES.find((c) => c[0] === id)?.[1] || id;

// ---------- change notifications so every screen refreshes after a change
const subs = new Set();
const changed = () => subs.forEach((f) => f());
export function useData(load, deps = []) {
  const [state, setState] = useState({ data: null, error: null, loading: true });
  // eslint-disable-next-line react-hooks/exhaustive-deps
  const run = useCallback(() => {
    let live = true;
    Promise.resolve().then(load).then(
      (data) => live && setState({ data, error: null, loading: false }),
      (e) => live && setState((s) => ({ data: s.data, error: e.message || String(e), loading: false })),
    );
    return () => { live = false; };
  }, deps);
  useEffect(() => {
    let cancel = run();
    const f = () => { cancel(); cancel = run(); };
    subs.add(f);
    return () => { cancel(); subs.delete(f); };
  }, [run]);
  return state;
}

// ---------- demo backend (localStorage)
const KEY = "ata-community-demo";
let demo = null;
function db() {
  if (demo) return demo;
  try { demo = JSON.parse(localStorage.getItem(KEY)); } catch { demo = null; }
  if (!demo?.v) demo = seed();
  return demo;
}
function save() {
  try { localStorage.setItem(KEY, JSON.stringify(demo)); }
  catch { throw new Error("This device's storage is full. Remove a picture or an old post and try again."); }
  changed();
}
const uid = () => (crypto.randomUUID ? crypto.randomUUID() : Math.random().toString(36).slice(2) + Date.now().toString(36));
const now = () => new Date().toISOString();
export function resetDemo() { demo = seed(); save(); }

function demoMe() {
  const cv = getState().cv || {};
  return { id: "me", full_name: (cv.name || "").trim() || "You", role: "teacher", bio: db().myBio || "" };
}
function demoPoints(id) {
  const d = db();
  const likes = d.likes.filter((l) => d.posts.find((p) => p.id === l.post_id)?.author_id === id).length;
  const base = id === "me" ? learningPoints(getState()) : (d.members.find((m) => m.id === id)?.base || 0);
  return base + 2 * likes;
}
function demoMembers() {
  const me = demoMe();
  return [{ ...me, created_at: db().joined }, ...db().members]
    .map((m) => ({ id: m.id, full_name: m.full_name, role: m.role, bio: m.bio, created_at: m.created_at, points: demoPoints(m.id) }));
}
const memberById = (id) => demoMembers().find((m) => m.id === id) || { full_name: "Former member", role: "student", points: 0 };

// ---------- shared helpers
function requireCloudUser() {
  const a = getAuth();
  if (!a.session) throw new Error("Please sign in first.");
  return a;
}
const check = ({ data, error }) => { if (error) throw new Error(error.message); return data; };

export function me() {
  if (DEMO) return demoMe();
  const a = getAuth();
  if (!a.session) return null;
  return { id: a.session.user.id, full_name: a.profile?.full_name || a.session.user.email, role: a.profile?.role || "student", bio: a.profile?.bio || "" };
}
export const isTeacher = () => me()?.role === "teacher";

// ---------- posts
export async function listPosts() {
  if (DEMO) {
    const d = db();
    return d.posts.map((p) => {
      const m = memberById(p.author_id);
      return { ...p, pinned: !!p.pinned, author_name: m.full_name, author_role: m.role, author_points: m.points,
        like_count: d.likes.filter((l) => l.post_id === p.id).length,
        comment_count: d.comments.filter((c) => c.post_id === p.id).length,
        liked: d.likes.some((l) => l.post_id === p.id && l.user_id === "me") };
    }).sort((a, b) => (Number(!!b.pinned) - Number(!!a.pinned)) || b.created_at.localeCompare(a.created_at));
  }
  requireCloudUser();
  return check(await supa.from("post_feed").select("*").order("pinned", { ascending: false }).order("created_at", { ascending: false }).limit(300));
}

export async function savePost(post) {
  const fields = { title: post.title.trim(), body: (post.body || "").trim(), category: post.category, image_url: post.image_url || null };
  if (!fields.title) throw new Error("Please add a title.");
  if (fields.category === "announcements" && !isTeacher()) throw new Error("Only teachers can post announcements.");
  if (DEMO) {
    const d = db();
    if (post.id) Object.assign(d.posts.find((p) => p.id === post.id), fields, { updated_at: now() });
    else d.posts.push({ id: uid(), author_id: "me", pinned: false, created_at: now(), updated_at: now(), ...fields });
    return save();
  }
  requireCloudUser();
  if (post.id) check(await supa.from("posts").update(fields).eq("id", post.id));
  else check(await supa.from("posts").insert(fields));
  changed();
}

export async function deletePost(id) {
  if (DEMO) {
    const d = db();
    d.posts = d.posts.filter((p) => p.id !== id);
    d.comments = d.comments.filter((c) => c.post_id !== id);
    d.likes = d.likes.filter((l) => l.post_id !== id);
    return save();
  }
  check(await supa.from("posts").delete().eq("id", id));
  changed();
}

export async function setPinned(id, pinned) {
  if (DEMO) { db().posts.find((p) => p.id === id).pinned = pinned; return save(); }
  check(await supa.from("posts").update({ pinned }).eq("id", id));
  changed();
}

export async function toggleLike(post) {
  if (DEMO) {
    const d = db();
    if (post.liked) d.likes = d.likes.filter((l) => !(l.post_id === post.id && l.user_id === "me"));
    else d.likes.push({ post_id: post.id, user_id: "me" });
    return save();
  }
  const a = requireCloudUser();
  if (post.liked) check(await supa.from("post_likes").delete().eq("post_id", post.id).eq("user_id", a.session.user.id));
  else check(await supa.from("post_likes").insert({ post_id: post.id }));
  changed();
}

// ---------- comments
export async function listComments(postId) {
  if (DEMO) {
    return db().comments.filter((c) => c.post_id === postId)
      .map((c) => { const m = memberById(c.author_id); return { ...c, author_name: m.full_name, author_role: m.role, author_points: m.points }; })
      .sort((a, b) => a.created_at.localeCompare(b.created_at));
  }
  return check(await supa.from("comment_feed").select("*").eq("post_id", postId).order("created_at"));
}
export async function addComment(postId, body) {
  body = body.trim();
  if (!body) return;
  if (DEMO) { db().comments.push({ id: uid(), post_id: postId, author_id: "me", body, created_at: now() }); return save(); }
  check(await supa.from("comments").insert({ post_id: postId, body }));
  changed();
}
export async function deleteComment(id) {
  if (DEMO) { db().comments = db().comments.filter((c) => c.id !== id); return save(); }
  check(await supa.from("comments").delete().eq("id", id));
  changed();
}

// ---------- events
export async function listEvents() {
  if (DEMO) return [...db().events].sort((a, b) => a.starts_at.localeCompare(b.starts_at));
  requireCloudUser();
  return check(await supa.from("events").select("*").order("starts_at"));
}
export async function saveEvent(ev) {
  const fields = { title: ev.title.trim(), description: (ev.description || "").trim(), starts_at: new Date(ev.starts_at).toISOString(),
    duration_min: Number(ev.duration_min) || 60, link: (ev.link || "").trim() || null, repeat_weeks: Number(ev.repeat_weeks) || 0 };
  if (!fields.title) throw new Error("Please add a title.");
  if (DEMO) {
    const d = db();
    if (ev.id) Object.assign(d.events.find((e) => e.id === ev.id), fields);
    else d.events.push({ id: uid(), created_at: now(), ...fields });
    return save();
  }
  if (ev.id) check(await supa.from("events").update(fields).eq("id", ev.id));
  else check(await supa.from("events").insert(fields));
  changed();
}
export async function deleteEvent(id) {
  if (DEMO) { db().events = db().events.filter((e) => e.id !== id); return save(); }
  check(await supa.from("events").delete().eq("id", id));
  changed();
}

// ---------- classroom (teacher-made courses)
// A course can be shown on one Bootcamp day. The day is kept as a hidden tag at the end
// of the description, so no database change is needed.
const BOOT_TAG = /\s*\[\[bootcamp:(\d)\]\]\s*$/;
const decodeCourse = (c) => { const m = (c.description || "").match(BOOT_TAG); return { ...c, description: (c.description || "").replace(BOOT_TAG, ""), bootDay: m ? Number(m[1]) : 0 }; };
export async function listBootcampCourses(day) {
  return (await listCourses()).filter((c) => c.bootDay === Number(day) && (c.published || isTeacher()));
}
export async function listCourses() {
  if (DEMO) {
    const d = db();
    return [...d.courses].sort((a, b) => a.position - b.position).map(decodeCourse)
      .map((c) => ({ ...c, lessons: d.lessons.filter((l) => l.course_id === c.id).sort((a, b) => a.position - b.position) }));
  }
  if (!getAuth().session) return [];
  const courses = check(await supa.from("courses").select("*").order("position").order("created_at"));
  const lessons = check(await supa.from("lessons").select("*").order("position").order("created_at"));
  return courses.map(decodeCourse).map((c) => ({ ...c, lessons: lessons.filter((l) => l.course_id === c.id) }));
}
export async function saveCourse(c) {
  const fields = { title: c.title.trim(), description: (c.description || "").replace(BOOT_TAG, "").trim() + (Number(c.bootDay) ? ` [[bootcamp:${Number(c.bootDay)}]]` : ""), image_url: c.image_url || null,
    color: c.color || "teal", published: c.published !== false, position: Number(c.position) || 0 };
  if (!fields.title) throw new Error("Please add a title.");
  if (DEMO) {
    const d = db();
    let id = c.id;
    if (id) Object.assign(d.courses.find((x) => x.id === id), fields);
    else { id = uid(); d.courses.push({ id, created_at: now(), ...fields, position: d.courses.length }); }
    save();
    return id;
  }
  if (c.id) { check(await supa.from("courses").update(fields).eq("id", c.id)); changed(); return c.id; }
  const row = check(await supa.from("courses").insert(fields).select("id").single());
  changed();
  return row.id;
}
export async function deleteCourse(id) {
  if (DEMO) { const d = db(); d.courses = d.courses.filter((c) => c.id !== id); d.lessons = d.lessons.filter((l) => l.course_id !== id); return save(); }
  check(await supa.from("courses").delete().eq("id", id));
  changed();
}
export async function saveLesson(l) {
  const fields = { course_id: l.course_id, title: l.title.trim(), video_url: (l.video_url || "").trim() || null,
    body: (l.body || "").trim(), resources: (l.resources || "").trim(), position: Number(l.position) || 0 };
  if (!fields.title) throw new Error("Please add a title.");
  if (DEMO) {
    const d = db();
    let id = l.id;
    if (id) Object.assign(d.lessons.find((x) => x.id === id), fields);
    else { id = uid(); d.lessons.push({ id, created_at: now(), ...fields }); }
    save();
    return id;
  }
  if (l.id) { check(await supa.from("lessons").update(fields).eq("id", l.id)); changed(); return l.id; }
  const row = check(await supa.from("lessons").insert(fields).select("id").single());
  changed();
  return row.id;
}
export async function deleteLesson(id) {
  if (DEMO) { db().lessons = db().lessons.filter((l) => l.id !== id); return save(); }
  check(await supa.from("lessons").delete().eq("id", id));
  changed();
}

// ---------- members
export async function listMembers() {
  if (DEMO) return demoMembers().sort((a, b) => b.points - a.points);
  requireCloudUser();
  return check(await supa.from("members").select("*").order("points", { ascending: false }).limit(1000));
}
export async function saveBio(bio) {
  bio = bio.trim().slice(0, 300);
  if (DEMO) { db().myBio = bio; return save(); }
  const a = requireCloudUser();
  check(await supa.from("profiles").update({ bio }).eq("id", a.session.user.id));
  a.profile && (a.profile.bio = bio);
  changed();
}

// ---------- pictures
export async function uploadImage(file) {
  const blob = await shrinkImage(file);
  if (DEMO) return blobToDataUrl(blob);
  const a = requireCloudUser();
  const path = `${a.session.user.id}/${Date.now()}-${Math.random().toString(36).slice(2, 8)}.jpg`;
  check(await supa.storage.from("community").upload(path, blob, { contentType: "image/jpeg" }));
  return supa.storage.from("community").getPublicUrl(path).data.publicUrl;
}
