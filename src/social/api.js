// Data for verified certificates, public profiles, study groups, the study-buddy board and Ask a teacher.
// Uses the tables from supabase/features.sql; without Supabase (local preview) a demo copy lives on this device.
import { supa } from "../lib/supa.js";
import { getAuth } from "../lib/auth.js";
import { getState } from "../lib/store.js";

export const DEMO = !supa;
const check = ({ data, error }) => { if (error) throw new Error(friendly(error.message)); return data; };
const friendly = (m) => /relation .* does not exist|schema cache/i.test(m) ? "This feature needs a one-time database update (run supabase/features.sql in Supabase)." : m;
const now = () => new Date().toISOString();
const uid = () => (crypto.randomUUID ? crypto.randomUUID() : Math.random().toString(36).slice(2) + Date.now().toString(36));
export const myId = () => (DEMO ? "me" : getAuth().session?.user?.id || null);
export const myName = () => (getState().cv?.name || getAuth().profile?.full_name || "You").trim();
const needUser = () => { if (!DEMO && !getAuth().session) throw new Error("Please sign in first."); };

// ---------- change events
const subs = new Set();
export const onSocial = (f) => { subs.add(f); return () => subs.delete(f); };
const changed = () => subs.forEach((f) => f());

// ---------- demo store
const KEY = "ata-social-demo";
let demo = null;
const seedDemo = () => ({
  v: 1, certificates: [], profiles: [],
  groups: [{ id: "g1", name: "Generalist raters club", description: "Daily practice and accountability for generalist AI trainers.", goal: "generalist", created_by: "m-amara", created_at: now() },
    { id: "g2", name: "Python & code reviewers", description: "We review AI-written code together twice a week.", goal: "coder", created_by: "m-kofi", created_at: now() }],
  members: [{ group_id: "g1", user_id: "m-amara" }, { group_id: "g1", user_id: "m-priya" }, { group_id: "g2", user_id: "m-kofi" }],
  messages: [{ id: "x1", group_id: "g1", author_id: "m-amara", body: "Welcome! Post your daily practice score here 💪", created_at: now() }],
  buddies: [{ user_id: "m-mateo", goal: "annotator", note: "Evenings after 7pm, West Africa time. Happy to quiz each other.", contact: "", created_at: now() }],
  questions: [{ id: "q1", author_id: "m-lin", title: "How long does the Mercor AI interview take?", body: "", topic: "interviews", answered: true, created_at: now() }],
  answers: [{ id: "a1", question_id: "q1", author_id: "m-team", body: "Usually about 20 minutes. Prepare 3 short stories from your CV and test your camera first.", created_at: now() }],
});
function db() { if (demo) return demo; try { demo = JSON.parse(localStorage.getItem(KEY)); } catch { demo = null; } if (!demo?.v) demo = seedDemo(); return demo; }
function save() { try { localStorage.setItem(KEY, JSON.stringify(demo)); } catch { /* full */ } changed(); }
const DEMO_NAMES = { "m-team": ["Academy Team", "teacher"], "m-amara": ["Amara O.", "student"], "m-kofi": ["Kofi M.", "student"], "m-priya": ["Priya S.", "student"], "m-mateo": ["Mateo R.", "student"], "m-lin": ["Lin W.", "student"], me: ["You", "teacher"] };

// names and roles of members (public members view)
async function people(ids) {
  const list = [...new Set(ids.filter(Boolean))];
  if (DEMO) return Object.fromEntries(list.map((id) => [id, { full_name: id === "me" ? myName() : DEMO_NAMES[id]?.[0] || "Member", role: DEMO_NAMES[id]?.[1] || "student" }]));
  if (!list.length) return {};
  const { data } = await supa.from("members").select("id, full_name, role").in("id", list);
  return Object.fromEntries((data || []).map((m) => [m.id, m]));
}

// ====================================================================== certificates
export function verifyUrl(code) { return `${location.origin}${location.pathname}#/verify/${code}`; }
export async function registerCertificates(certs) {
  if (!certs.length) return;
  if (DEMO) { const d = db(); for (const c of certs) if (!d.certificates.some((x) => x.code === c.code)) d.certificates.push({ ...c, user_id: "me", revoked: false, created_at: now() }); return save(); }
  if (!getAuth().session) return;
  const rows = certs.map((c) => ({ code: c.code, holder_name: c.holder_name, title: c.title, subtitle: c.subtitle || "", score: Math.max(0, Math.min(1, c.score || 0)), issued_at: c.issued_at }));
  // insert new ones; existing codes keep their original issue date (update only the name/score)
  const { data: have } = await supa.from("certificates").select("code").in("code", rows.map((r) => r.code));
  const known = new Set((have || []).map((r) => r.code));
  const fresh = rows.filter((r) => !known.has(r.code));
  if (fresh.length) check(await supa.from("certificates").insert(fresh));
  for (const r of rows.filter((r) => known.has(r.code))) await supa.from("certificates").update({ holder_name: r.holder_name, score: r.score }).eq("code", r.code);
}
export async function getCertificate(code) {
  if (DEMO) return db().certificates.find((c) => c.code === code) || null;
  const { data, error } = await supa.from("certificates").select("code, holder_name, title, subtitle, score, issued_at, revoked").eq("code", code).maybeSingle();
  if (error) throw new Error(friendly(error.message));
  return data;
}
export async function certificatesOf(userId) {
  if (DEMO) return db().certificates.filter((c) => c.user_id === userId);
  const { data, error } = await supa.from("certificates").select("*").eq("user_id", userId).order("issued_at");
  if (error) return [];
  return data;
}
export async function setRevoked(code, revoked) {
  if (DEMO) { const c = db().certificates.find((x) => x.code === code); if (c) c.revoked = revoked; return save(); }
  check(await supa.from("certificates").update({ revoked }).eq("code", code));
  changed();
}
export function linkedInAddUrl(cert) {
  const d = new Date(cert.issued_at || Date.now());
  const p = new URLSearchParams({ startTask: "CERTIFICATION_NAME", name: cert.title, organizationName: "AI Talent Academy", issueYear: String(d.getFullYear()), issueMonth: String(d.getMonth() + 1), certUrl: verifyUrl(cert.code), certId: cert.code });
  return `https://www.linkedin.com/profile/add?${p}`;
}

// ====================================================================== public profile
export const slugify = (s) => s.toLowerCase().normalize("NFKD").replace(/[̀-ͯ]/g, "").replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "").slice(0, 40);
export async function getMyProfile() {
  if (DEMO) return db().profiles.find((p) => p.user_id === "me") || null;
  if (!getAuth().session) return null;
  const { data, error } = await supa.from("public_profiles").select("*").eq("user_id", myId()).maybeSingle();
  if (error) throw new Error(friendly(error.message));
  return data;
}
export async function saveMyProfile({ slug, published, data }) {
  needUser();
  slug = slugify(slug);
  if (slug.length < 3) throw new Error("Choose a link name of at least 3 letters or numbers.");
  const row = { user_id: myId(), slug, published: !!published, data, updated_at: now() };
  if (DEMO) { const d = db(); if (d.profiles.some((p) => p.slug === slug && p.user_id !== "me")) throw new Error("That link name is taken."); d.profiles = [...d.profiles.filter((p) => p.user_id !== "me"), row]; return save(); }
  const { error } = await supa.from("public_profiles").upsert(row);
  if (error) throw new Error(/duplicate|unique/i.test(error.message) ? "That link name is taken. Try another." : friendly(error.message));
  changed();
}
export async function getProfileBySlug(slug) {
  if (DEMO) return db().profiles.find((p) => p.slug === slug && (p.published || p.user_id === "me")) || null;
  const { data, error } = await supa.from("public_profiles").select("slug, published, data, updated_at").eq("slug", slug).maybeSingle();
  if (error) throw new Error(friendly(error.message));
  return data;
}
export const profileUrl = (slug) => `${location.origin}${location.pathname}#/p/${slug}`;

// ====================================================================== study groups
export async function listGroups() {
  if (DEMO) { const d = db(); return d.groups.map((g) => ({ ...g, members: d.members.filter((m) => m.group_id === g.id).map((m) => m.user_id) })); }
  if (!getAuth().session) return [];
  const [g, m] = await Promise.all([supa.from("study_groups").select("*").order("created_at", { ascending: false }), supa.from("group_members").select("group_id, user_id")]);
  const groups = check(g); const mem = check(m);
  return groups.map((x) => ({ ...x, members: mem.filter((r) => r.group_id === x.id).map((r) => r.user_id) }));
}
export async function createGroup({ name, description, goal }) {
  needUser();
  name = (name || "").trim();
  if (name.length < 2) throw new Error("Give the group a name.");
  if (DEMO) { const d = db(); const id = uid(); d.groups.unshift({ id, name, description, goal, created_by: "me", created_at: now() }); d.members.push({ group_id: id, user_id: "me" }); save(); return id; }
  const row = check(await supa.from("study_groups").insert({ name, description: description || "", goal: goal || "", created_by: myId() }).select("id").single());
  check(await supa.from("group_members").insert({ group_id: row.id, user_id: myId() }));
  changed(); return row.id;
}
export async function joinGroup(id) {
  needUser();
  if (DEMO) { const d = db(); if (!d.members.some((m) => m.group_id === id && m.user_id === "me")) d.members.push({ group_id: id, user_id: "me" }); return save(); }
  check(await supa.from("group_members").insert({ group_id: id, user_id: myId() })); changed();
}
export async function leaveGroup(id) {
  if (DEMO) { const d = db(); d.members = d.members.filter((m) => !(m.group_id === id && m.user_id === "me")); return save(); }
  check(await supa.from("group_members").delete().eq("group_id", id).eq("user_id", myId())); changed();
}
export async function deleteGroup(id) {
  if (DEMO) { const d = db(); d.groups = d.groups.filter((g) => g.id !== id); d.members = d.members.filter((m) => m.group_id !== id); d.messages = d.messages.filter((m) => m.group_id !== id); return save(); }
  check(await supa.from("study_groups").delete().eq("id", id)); changed();
}
export async function groupMessages(id) {
  const rows = DEMO ? db().messages.filter((m) => m.group_id === id) : check(await supa.from("group_messages").select("*").eq("group_id", id).order("created_at").limit(300));
  const who = await people(rows.map((r) => r.author_id));
  return rows.map((r) => ({ ...r, author: who[r.author_id] || { full_name: "Member" } }));
}
export async function groupMemberNames(ids) { return people(ids); }
export async function postMessage(id, body) {
  needUser();
  body = (body || "").trim(); if (!body) return;
  if (DEMO) { db().messages.push({ id: uid(), group_id: id, author_id: "me", body, created_at: now() }); return save(); }
  check(await supa.from("group_messages").insert({ group_id: id, body, author_id: myId() })); changed();
}
export async function deleteMessage(mid) {
  if (DEMO) { db().messages = db().messages.filter((m) => m.id !== mid); return save(); }
  check(await supa.from("group_messages").delete().eq("id", mid)); changed();
}

// ====================================================================== study buddies
export async function listBuddies() {
  const rows = DEMO ? db().buddies : (getAuth().session ? check(await supa.from("buddy_board").select("*").order("created_at", { ascending: false })) : []);
  const who = await people(rows.map((r) => r.user_id));
  return rows.map((r) => ({ ...r, person: who[r.user_id] || { full_name: "Member" }, mine: r.user_id === myId() }));
}
export async function saveBuddy({ goal, note, contact }) {
  needUser();
  const row = { user_id: myId(), goal: goal || "", note: (note || "").trim(), contact: (contact || "").trim(), created_at: now() };
  if (DEMO) { const d = db(); d.buddies = [row, ...d.buddies.filter((b) => b.user_id !== "me")]; return save(); }
  check(await supa.from("buddy_board").upsert(row)); changed();
}
export async function removeBuddy(userId = myId()) {
  if (DEMO) { db().buddies = db().buddies.filter((b) => b.user_id !== userId); return save(); }
  check(await supa.from("buddy_board").delete().eq("user_id", userId)); changed();
}

// ====================================================================== Ask a teacher
export async function listQuestions() {
  const d = DEMO ? db() : null;
  const qs = DEMO ? d.questions : (getAuth().session ? check(await supa.from("qa_questions").select("*").order("created_at", { ascending: false }).limit(200)) : []);
  const ans = DEMO ? d.answers : (qs.length ? check(await supa.from("qa_answers").select("*").in("question_id", qs.map((q) => q.id)).order("created_at")) : []);
  const who = await people([...qs.map((q) => q.author_id), ...ans.map((a) => a.author_id)]);
  return qs.map((q) => ({ ...q, author: who[q.author_id] || { full_name: "Member" }, mine: q.author_id === myId(),
    answers: ans.filter((a) => a.question_id === q.id).map((a) => ({ ...a, author: who[a.author_id] || { full_name: "Member" }, mine: a.author_id === myId() })) }));
}
export async function askQuestion({ title, body, topic }) {
  needUser();
  title = (title || "").trim();
  if (title.length < 3) throw new Error("Write your question in a few words.");
  if (DEMO) { db().questions.unshift({ id: uid(), author_id: "me", title, body: body || "", topic: topic || "general", answered: false, created_at: now() }); return save(); }
  check(await supa.from("qa_questions").insert({ title, body: body || "", topic: topic || "general", author_id: myId() })); changed();
}
export async function answerQuestion(qid, body, isTeacher) {
  needUser();
  body = (body || "").trim(); if (!body) return;
  if (DEMO) { const d = db(); d.answers.push({ id: uid(), question_id: qid, author_id: "me", body, created_at: now() }); if (isTeacher) d.questions.find((q) => q.id === qid).answered = true; return save(); }
  check(await supa.from("qa_answers").insert({ question_id: qid, body, author_id: myId() })); changed();
}
export async function setAnswered(qid, answered) {
  if (DEMO) { db().questions.find((q) => q.id === qid).answered = answered; return save(); }
  check(await supa.from("qa_questions").update({ answered }).eq("id", qid)); changed();
}
export async function deleteQuestion(qid) {
  if (DEMO) { const d = db(); d.questions = d.questions.filter((q) => q.id !== qid); d.answers = d.answers.filter((a) => a.question_id !== qid); return save(); }
  check(await supa.from("qa_questions").delete().eq("id", qid)); changed();
}

// ====================================================================== leaderboard
// Weekly and all-time XP for the class (supabase/leaderboard.sql). Falls back to member points if the view is missing.
export async function listLeaderboard(myXp) {
  if (DEMO) {
    const people = [["m-amara", "Amara O.", 820, 3400], ["m-kofi", "Kofi M.", 640, 2650], ["m-priya", "Priya S.", 410, 1980], ["m-mateo", "Mateo R.", 260, 900], ["m-lin", "Lin W.", 120, 420], ["m-david", "David A.", 40, 60]];
    return [...people.map(([id, full_name, week_xp, total_xp]) => ({ id, full_name, week_xp, total_xp })), { id: "me", full_name: myName(), week_xp: myXp.week, total_xp: myXp.total }];
  }
  if (!getAuth().session) return [];
  const { data, error } = await supa.from("leaderboard").select("*");
  if (!error) return data;
  const m = await supa.from("members").select("id, full_name, points, role");
  return (m.data || []).filter((x) => x.role !== "teacher").map((x) => ({ id: x.id, full_name: x.full_name, week_xp: null, total_xp: (x.points || 0) * 10 }));
}
