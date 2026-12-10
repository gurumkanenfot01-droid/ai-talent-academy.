// "My timetable": turns a CV study pack into a day-by-day plan the moment the CV is read (no AI needed).
// Order: your story → each job (newest first) with the skills it proves and its lines → remaining skills →
// remaining lines → answer practice → mock interview → explore new skills in Learn.
// Only unfinished tasks are scheduled, starting today, so the plan is always up to date.

const ok = (notes, k) => !!notes?.[`study:${k}`];
const chunk = (a, n) => { const out = []; for (let i = 0; i < a.length; i += n) out.push(a.slice(i, i + n)); return out; };
export const dayKey = (d) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
const addDays = (d, n) => { const x = new Date(d); x.setDate(x.getDate() + n); return x; };

export function buildTasks(study, iv) {
  const notes = iv.notes || {};
  const tasks = [];
  const used = new Set();
  const lineSecs = study.lines.filter((s) => s.lines.length);
  const exp = lineSecs.find((s) => s.key === "experience");
  const drills = Object.entries(notes).filter(([k, v]) => k.startsWith("drill:") && v === "good").length;

  tasks.push({ id: "story", kind: "story", label: "Learn your “Tell me about yourself” answer", sub: "The first question in every interview. Read it, hear it, then say it out loud 3 times.", mins: 15, done: ok(notes, "story"), go: { tab: "roles" } });
  study.roles.forEach((r, i) => {
    tasks.push({ id: r.key, kind: "role", label: `Study your job: ${r.roleName}${r.org ? ` at ${r.org}` : ""}`, sub: "What the job is, your story, the questions you'll get and your answers.", mins: 20, done: ok(notes, r.key), go: { tab: "roles", role: i } });
    for (const name of r.skills) {
      const s = study.skills.find((x) => x.name === name);
      if (!s || used.has(s.key)) continue;
      used.add(s.key);
      tasks.push({ id: s.key, kind: "skill", label: `Learn the skill: ${s.name}`, sub: s.evidence.length ? `Proven on your CV — learn to explain it.` : "On your CV without an example — learn it properly.", mins: s.evidence.length ? 10 : 15, done: ok(notes, s.key), go: { tab: "skills", skill: s.name } });
    }
  });
  for (const s of study.skills) {
    if (used.has(s.key)) continue;
    tasks.push({ id: s.key, kind: "skill", label: `Learn the skill: ${s.name}`, sub: s.evidence.length ? "Proven on your CV — learn to explain it." : "Listed without an example — learn it and prepare one.", mins: s.evidence.length ? 10 : 15, done: ok(notes, s.key), go: { tab: "skills", skill: s.name } });
  }
  // every line, in small groups (experience first, then the rest of the CV)
  for (const sec of [exp, ...lineSecs.filter((s) => s !== exp)].filter(Boolean)) {
    chunk(sec.lines, 6).forEach((ls, k, all) => tasks.push({
      id: `lines-${sec.key}-${k}`, kind: "lines", label: `Every line: ${sec.title}${all.length > 1 ? ` (part ${k + 1} of ${all.length})` : ""}`,
      sub: `${ls.length} line${ls.length > 1 ? "s" : ""}: what each means and what they'll ask.`, mins: Math.max(5, ls.length * 3), done: ls.every((l) => ok(notes, l.key)), go: { tab: "lines" },
    }));
  }
  const nQ = 1 + study.roles.length * 3 + Math.min(8, study.skills.filter((s) => s.deep).length);
  chunk(Array.from({ length: nQ }), 5).forEach((q, k) => tasks.push({
    id: `drill-${k}`, kind: "practise", label: `Practise answering: questions ${k * 5 + 1}–${k * 5 + q.length}`, sub: "Answer out loud or type, check it, and try again until it's strong.", mins: 15, done: drills >= k * 5 + q.length, go: { tab: "practise" },
  }));
  tasks.push({ id: "mock", kind: "mock", label: "Full mock interview from your CV", sub: "A timed practice interview with a score and a report.", mins: 30, done: (iv.attempts || []).length > 0, go: { href: "#/interview" } });
  tasks.push({ id: "explore", kind: "explore", label: "Explore new skills in Learn", sub: "Now you know your CV, build the skills the jobs you want ask for.", mins: 20, done: ok(notes, "explore"), go: { href: "#/classroom" } });
  return tasks;
}

// Pack unfinished tasks into days from today. With an interview date, the daily time grows to fit.
export function buildTimetable(study, iv, plan = {}) {
  const tasks = buildTasks(study, iv);
  const todo = tasks.filter((t) => !t.done);
  const left = todo.reduce((a, t) => a + t.mins, 0);
  const today = new Date(); today.setHours(0, 0, 0, 0);
  let mins = plan.mins || 45, squeezed = false, daysToDate = null;
  if (plan.by) {
    const by = new Date(`${plan.by}T00:00:00`);
    daysToDate = Math.round((by - today) / 864e5); // the interview day itself is not a study day
    if (daysToDate >= 1 && Math.ceil(left / daysToDate) > mins) { mins = Math.ceil(left / daysToDate / 5) * 5; squeezed = true; }
  }
  const pack = (m) => {
    const out = []; let cur = null;
    for (const t of todo) {
      if (!cur || (cur.mins + t.mins > m && cur.tasks.length)) { cur = { date: addDays(today, out.length), tasks: [], mins: 0 }; out.push(cur); }
      cur.tasks.push(t); cur.mins += t.mins;
    }
    return out;
  };
  let days = pack(mins);
  // tasks don't split, so make sure the plan really ends before the interview day
  while (daysToDate >= 1 && days.length > daysToDate && mins < 600) { mins += 5; squeezed = true; days = pack(mins); }
  return { tasks, days, mins, squeezed, daysToDate, left, done: tasks.filter((t) => t.done).length, total: tasks.length, finish: days.length ? days[days.length - 1].date : today };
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
    `SUMMARY:${esc(`Study my CV — day ${i + 1} (${d.mins} min)`)}`,
    `DESCRIPTION:${esc(`${d.tasks.map((t) => `• ${t.label}`).join("\n")}\n\nOpen: https://ai-talent-academy.vercel.app/#/mycv`)}`,
    "BEGIN:VALARM", "TRIGGER:-PT10M", "ACTION:DISPLAY", "DESCRIPTION:Study my CV", "END:VALARM", "END:VEVENT",
  ].join("\r\n"));
  return ["BEGIN:VCALENDAR", "VERSION:2.0", "PRODID:-//AI Talent Academy//Study my CV//EN", "CALSCALE:GREGORIAN", ...ev, "END:VCALENDAR"].join("\r\n");
}
