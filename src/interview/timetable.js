// "My timetable": a plan of at most 7 days, made from the CV the moment it's read (no AI needed).
// Phases, in order:
//   1 Study your CV       — your story, each job, every line
//   2 Learn your skills   — every skill on the CV
//   3 Practise the skills — hands-on practice for those skills
//   4 Roles that fit you  — the AI-training roles your CV matches
//   5 Interview prep      — answer practice, domain/platform interviews, full mock interview
//   6 Assessments         — the screening tests for those roles
//   7 Apply               — your platform pathway
// Only unfinished tasks are scheduled, starting today, so the plan stays up to date.
import { ALL_TRACKS } from "../data/roleTracks.js";

export const PHASES = [
  { id: "cv", name: "Study your CV", color: "#7C3AED" },
  { id: "skills", name: "Learn your skills", color: "#0891B2" },
  { id: "practice", name: "Practise the skills", color: "#EA580C" },
  { id: "roles", name: "Roles that fit you", color: "#2563EB" },
  { id: "interview", name: "Prepare for the interview", color: "#DB2777" },
  { id: "assess", name: "Assessments", color: "#CA8A04" },
  { id: "apply", name: "Apply", color: "#059669" },
];
export const phaseById = Object.fromEntries(PHASES.map((p) => [p.id, p]));
export const MAX_DAYS = 7;

const ok = (notes, k) => !!notes?.[`study:${k}`];
const chunk = (a, n) => { const out = []; for (let i = 0; i < a.length; i += n) out.push(a.slice(i, i + n)); return out; };
export const dayKey = (d) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
const addDays = (d, n) => { const x = new Date(d); x.setDate(x.getDate() + n); return x; };

// hands-on practice for the skills on the CV
const PRACTICE = [
  [/Ranking|RLHF|AI response|Rubric|Fact|hallucination|Bias|Prompt|Writing|Editing|Medical|Legal|Finance|STEM|Critical/, "preference", "Preference rating: compare and rate AI answers", "#/practice/preference"],
  [/annotation|guidelines|Quality assurance|Data quality|Attention|Summar|Translation|Transcription/, "text-labelling", "Text labelling", "#/practice/text-labelling"],
  [/annotation/, "image-labelling", "Image labelling", "#/practice/image-labelling"],
  [/Python|Coding|Debugging|Git|SQL|RAG/, "code", "Coding exercises", "#/practice"],
  [/Spreadsheets|Statistics|Data analysis/, "data", "Data & spreadsheet practice (core skills 21–22)", "#/core/21"],
];
// screening tests that match the roles
const TESTS = [
  [() => true, "foundations", "Foundations screening (12 min)"],
  [(t) => ["evaluator", "generalist", "expert"].includes(t), "evaluation", "AI response evaluation test (15 min)"],
  [(t) => t === "annotator", "annotation", "Data annotation & labelling test (10 min)"],
  [(t) => ["writer", "prompt", "generalist"].includes(t), "writing", "Writing & grammar test (10 min)"],
  [(t) => t === "expert", "expert", "Subject-matter expert test (12 min)"],
  [(t) => ["coder", "aidev"].includes(t), "coding", "Python & code evaluation test (15 min)"],
  [(t) => t === "quality", "data", "Data, spreadsheets & SQL test (12 min)"],
];
const FIELD = [[/Medical/, "dom-medicine", "Medicine & health"], [/Legal/, "dom-law", "Law & policy"], [/Finance/, "dom-finance", "Finance & accounting"], [/STEM/, "dom-stem", "Maths, science & engineering"], [/Translation/, "dom-languages", "Languages & translation"], [/Writing|Editing/, "dom-writing", "Writing & creative"], [/Teaching/, "dom-education", "Education & tutoring"], [/Data analysis|Statistics|Spreadsheets/, "dom-data", "Data & analytics"]];

// the AI-training roles this CV fits best
export function fittingRoles(study) {
  const lessons = new Set(study.skills.map((s) => s.guide?.lesson).filter(Boolean));
  const names = study.skills.map((s) => s.name).join(" | ");
  const domain = /Medical|Legal|Finance|STEM/.test(names);
  const scored = ALL_TRACKS.map((t) => {
    const hits = t.skillIds.filter((id) => lessons.has(id)).length + (t.id === "expert" && domain ? 3 : 0) + (t.id === "generalist" ? 0.5 : 0);
    return { t, hits };
  }).filter((x) => x.hits >= 1).sort((a, b) => b.hits - a.hits);
  const top = scored.slice(0, 3).map((x) => x.t);
  return top.length ? top : ALL_TRACKS.filter((t) => t.id === "generalist");
}

// Work done elsewhere on the site ticks timetable tasks automatically (st = the main progress store).
export function autoDone(id, st = {}, iv = {}) {
  const path = st.path || {};
  const best = (k) => { const v = path[k]; return v && typeof v === "object" ? (v.best ?? v.score ?? 0) : 0; };
  const m = id.match(/^prac-(preference|text-labelling|image-labelling)$/);
  if (m) return (st.practice?.sessions || []).some((x) => x.type === m[1]);
  if (id === "prac-code") return Object.keys(st.tasks || {}).some((k) => k.startsWith("py-"));
  if (id === "prac-data") return best("core-21") >= 0.7 || best("core-22") >= 0.7;
  if (id === "prac-quiz") { const q = Object.keys(iv.notes || {}).filter((k) => k.startsWith("quiz:")).length; return q >= 5; }
  if (id.startsWith("track-")) return !!path[`seen:role-${id.slice(6)}`];
  if (id.startsWith("iv-dom-")) return !!path[`seen:interview-${id.slice(3)}`];
  if (id === "iv-platform") return Object.keys(path).some((k) => k.startsWith("seen:interview-") && !k.includes("dom-"));
  if (id === "test-generalist") return Object.keys(path).some((k) => k.startsWith("assess:gen-"));
  if (id.startsWith("test-")) return best(`assess:${id.slice(5)}`) >= 0.7;
  if (id === "apply") return (st.kit?.tracker || []).length > 0;
  return false;
}

export function buildTasks(study, iv, st = {}) {
  const notes = iv.notes || {};
  const tasks = [];
  const T = (phase, id, label, sub, mins, done, go) => tasks.push({ phase, id, kind: phase, label, sub, mins, done: done || autoDone(id, st, iv), go });
  const drills = Object.entries(notes).filter(([k, v]) => k.startsWith("drill:") && v === "good").length;

  // 1 · Study everything on the CV
  T("cv", "story", "Your “Tell me about yourself” answer", "The first question in every interview. Read it, hear it, say it out loud 3 times.", 15, ok(notes, "story"), { tab: "roles" });
  study.roles.forEach((r, i) => T("cv", r.key, `Your job: ${r.roleName}${r.org ? ` at ${r.org}` : ""}`, "What the job is, your story, the questions you'll get and your answers.", 20, ok(notes, r.key), { tab: "roles", role: i }));
  const lineSecs = study.lines.filter((s) => s.lines.length);
  const exp = lineSecs.find((s) => s.key === "experience");
  for (const sec of [exp, ...lineSecs.filter((s) => s !== exp)].filter(Boolean)) {
    chunk(sec.lines, 6).forEach((ls, k, all) => T("cv", `lines-${sec.key}-${k}`, `Every line: ${sec.title}${all.length > 1 ? ` (part ${k + 1} of ${all.length})` : ""}`,
      `${ls.length} line${ls.length > 1 ? "s" : ""}: what each means, what they'll ask, your answer.`, Math.max(5, ls.length * 2), ls.every((l) => ok(notes, l.key)), { tab: "lines" }));
  }
  // 2 · Learn all the skills on the CV (proven first, then the ones without an example)
  [...study.skills].sort((a, b) => !!b.evidence.length - !!a.evidence.length).forEach((s) =>
    T("skills", s.key, `Skill: ${s.name}`, s.evidence.length ? "Proven on your CV — learn it and how to explain it." : "On your CV without an example — learn it properly and prepare one.", s.evidence.length ? 8 : 12, ok(notes, s.key), { tab: "skills", skill: s.name }));
  const gaps = study.skills.filter((s) => !s.evidence.length);
  if (gaps.length) T("skills", "fixcv", `Fix my CV: add proof for ${gaps.length} skill${gaps.length > 1 ? "s" : ""}`, `${gaps.slice(0, 3).map((s) => s.name).join(", ")}${gaps.length > 3 ? "…" : ""} — add a bullet for each, then save the better CV in the CV Lab.`, 15, ok(notes, "fixcv"), { tab: "skills", anchor: "fix-cv" });
  // 3 · Practise the skills
  const names = study.skills.map((s) => s.name);
  const cvText = study.roles.map((r) => r.bullets.map((b) => b.text).join(" ")).join(" ");
  for (const [re, id, label, href] of PRACTICE) {
    const uses = names.filter((n) => re.test(n));
    if (!uses.length || (id === "image-labelling" && !/image|bounding|vision|video/i.test(cvText))) continue;
    T("practice", `prac-${id}`, `Practise: ${label}`, `Uses your skills: ${uses.slice(0, 4).join(", ")}${uses.length > 4 ? "…" : ""}. Do at least one full round.`, 20, ok(notes, `prac-${id}`), { href });
  }
  T("practice", "prac-quiz", "Quick checks for all your CV skills", "Answer the 2-question check at the end of each skill lesson. Retry any you miss.", 10, ok(notes, "prac-quiz"), { tab: "skills" });
  // 4 · Roles that fit the CV
  const roles = fittingRoles(study);
  roles.forEach((t) => {
    const match = t.skillIds.filter((id) => study.skills.some((s) => s.guide?.lesson === id)).length;
    T("roles", `track-${t.id}`, `Role that fits you: ${t.name}`, `${match ? `Matches ${match} skill${match > 1 ? "s" : ""} on your CV. ` : ""}${t.blurb}`, 10, ok(notes, `track-${t.id}`), { href: `#/classroom/role/${t.id}` });
  });
  // 5 · Prepare for the interview
  const nQ = 1 + study.roles.length * 3 + Math.min(8, study.skills.filter((s) => s.deep).length);
  chunk(Array.from({ length: nQ }), 6).forEach((q, k) => T("interview", `drill-${k}`, `Answer practice: your CV questions ${k * 6 + 1}–${k * 6 + q.length}`, "Say or type your answer, check it, improve it until it's strong.", 15, drills >= k * 6 + q.length, { tab: "practise" }));
  const field = FIELD.find(([re]) => re.test(names.join(" | ")));
  if (field) T("interview", `iv-${field[1]}`, `Interview questions: ${field[2]}`, "The expert questions platforms ask people from your field.", 20, ok(notes, `iv-${field[1]}`), { href: `#/interviews/${field[1]}` });
  const platIv = roles.flatMap((t) => t.links).find(([l, h]) => /Interview/.test(l) && /#\/interviews\/./.test(h) && !/dom-/.test(h));
  if (platIv) T("interview", "iv-platform", platIv[0].replace(/^Interview: /, "Platform interview: "), "Practise the style of interview the platforms for your role use.", 20, ok(notes, "iv-platform"), { href: platIv[1] });
  T("interview", "mock", "Full mock interview from your CV", "A timed practice interview with a score and a report.", 30, (iv.attempts || []).length > 0, { href: "#/interview" });
  // 6 · Assessments
  const ids = new Set(roles.map((t) => t.id));
  TESTS.filter(([fit]) => [...ids].some((t) => fit(t))).forEach(([, id, label]) => T("assess", `test-${id}`, `Test: ${label}`, "Timed screening test like the platforms use. Ticks itself when you score 70%+.", 15, ok(notes, `test-${id}`), { href: "#/assessments" }));
  if (ids.has("generalist") || ids.has("evaluator")) T("assess", "test-generalist", "Test: Mercor-style generalist assessment", "A realistic generalist screening with written answers.", 25, ok(notes, "test-generalist"), { href: "#/assessments/generalist" });
  T("assess", "test-full", "Test: Full mock platform assessment (30 min)", "Do this last: a long mixed test like a real screening.", 30, ok(notes, "test-full"), { href: "#/assessments" });
  // 7 · Apply
  T("apply", "apply", "Apply to the platforms that fit you", "Open “Where to apply” on your timetable, apply to 2–3 platforms and tap “I've applied” (ticks itself).", 20, ok(notes, "apply"), { tab: "plan", anchor: "where-to-apply" });
  T("apply", "explore", "Keep growing: explore new skills in Learn", "Now you know your CV, add the skills the roles you want ask for.", 15, ok(notes, "explore"), { href: "#/classroom" });
  return tasks;
}

// Pack unfinished tasks, in phase order, into at most 7 days (fewer if the interview is sooner).
export function buildTimetable(study, iv, plan = {}, st = {}) {
  const tasks = buildTasks(study, iv, st);
  const todo = tasks.filter((t) => !t.done);
  const left = todo.reduce((a, t) => a + t.mins, 0);
  const today = new Date(); today.setHours(0, 0, 0, 0);
  let daysToDate = null;
  let maxDays = Math.min(MAX_DAYS, plan.days || MAX_DAYS);
  if (plan.by) {
    daysToDate = Math.round((new Date(`${plan.by}T00:00:00`) - today) / 864e5); // the interview day itself is not a study day
    if (daysToDate >= 1) maxDays = Math.min(maxDays, daysToDate);
  }
  const pack = (m) => {
    const out = []; let cur = null;
    for (const t of todo) {
      if (!cur || (cur.mins + t.mins > m && cur.tasks.length)) { cur = { date: addDays(today, out.length), tasks: [], mins: 0 }; out.push(cur); }
      cur.tasks.push(t); cur.mins += t.mins;
    }
    return out;
  };
  let mins = Math.max(30, Math.ceil(left / maxDays / 5) * 5);
  let days = pack(mins);
  while (days.length > maxDays && mins < 900) { mins += 5; days = pack(mins); }
  days.forEach((d) => { d.phases = [...new Set(d.tasks.map((t) => t.phase))]; });
  const phases = PHASES.map((p) => { const ts = tasks.filter((t) => t.phase === p.id); return { ...p, total: ts.length, done: ts.filter((t) => t.done).length }; }).filter((p) => p.total);
  return { tasks, days, mins: Math.max(...days.map((d) => d.mins), 0), maxDays, daysToDate, left, phases, done: tasks.filter((t) => t.done).length, total: tasks.length, finish: days.length ? days[days.length - 1].date : today, roles: fittingRoles(study) };
}

// A calendar file (.ics) with one reminder per study day.
export function timetableIcs(tt, time = "18:00") {
  const [hh, mm] = time.split(":").map(Number);
  const stamp = new Date().toISOString().replace(/[-:]/g, "").replace(/\.\d+/, "");
  const fmt = (d, addMin = 0) => { const x = new Date(d); x.setHours(hh, mm + addMin, 0, 0); return `${dayKey(x).replace(/-/g, "")}T${String(x.getHours()).padStart(2, "0")}${String(x.getMinutes()).padStart(2, "0")}00`; };
  const esc = (s) => s.replace(/[\\;,]/g, (c) => `\\${c}`).replace(/\n/g, "\\n");
  const ev = tt.days.map((d, i) => [
    "BEGIN:VEVENT", `UID:ata-cv-${dayKey(d.date)}-${i}@ai-talent-academy`, `DTSTAMP:${stamp}`,
    `DTSTART:${fmt(d.date)}`, `DTEND:${fmt(d.date, d.mins)}`,
    `SUMMARY:${esc(`Day ${i + 1}: ${d.phases.map((p) => phaseById[p].name).join(" + ")} (${d.mins} min)`)}`,
    `DESCRIPTION:${esc(`${d.tasks.map((t) => `• ${t.label}`).join("\n")}\n\nOpen: https://ai-talent-academy.vercel.app/#/mycv`)}`,
    "BEGIN:VALARM", "TRIGGER:-PT10M", "ACTION:DISPLAY", "DESCRIPTION:Study my CV", "END:VALARM", "END:VEVENT",
  ].join("\r\n"));
  return ["BEGIN:VCALENDAR", "VERSION:2.0", "PRODID:-//AI Talent Academy//Study my CV//EN", "CALSCALE:GREGORIAN", ...ev, "END:VCALENDAR"].join("\r\n");
}
