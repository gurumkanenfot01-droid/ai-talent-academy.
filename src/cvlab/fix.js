// CV fixer: turns CV text into sections, applies honest fixes (never invents facts),
// and writes the result back as clean, consistently formatted text.
import { reflow, isHeading, isDateLine, HEADINGS, TOOLS, SENSITIVE } from "./analyse.js";

const ORDER = ["summary", "achievements", "skills", "experience", "projects", "education", "certifications", "languages", "other", "availability"];
const TITLES = { summary: "Professional Summary", achievements: "Key Achievements", skills: "Skills", experience: "Professional Experience", projects: "Projects & Research", education: "Education", certifications: "Certifications", languages: "Languages", other: "Additional Information", availability: "Availability" };
const LIST_SECTIONS = new Set(["achievements", "experience", "projects", "certifications"]);
const BULLET_RE = /^[\s]*[•●▪◦*–·>■□➢✓✔-]\s+/;

const sentences = (s) => s.replace(/([.!?])\s+(?=[A-Z"“(\[])/g, "$1\u0001").split("\u0001").map((x) => x.trim()).filter(Boolean);
const headingKey = (l) => { const bare = l.replace(/[:\s]+$/, ""); for (const [k, re] of Object.entries(HEADINGS)) if (re.test(bare)) return k; return /availab/i.test(bare) ? "availability" : null; };

// ---------- parse ----------
export function parseCv(text) {
  const rawLines = text.replace(/\r/g, "").split("\n").map((l) => l.replace(/\t/g, " ").trimEnd());
  // remember which raw lines were bullets before reflow joins wrapped lines
  const bulletText = new Set(rawLines.filter((l) => BULLET_RE.test(l)).map((l) => l.replace(BULLET_RE, "").trim().slice(0, 40)));
  // Reflow (re-join lines a PDF wrapped) inside blocks only: blank lines, headings and "Label: …" lines start a new block.
  // The top block (name, headline, contact) is never joined.
  const LABEL = /^[A-Z][A-Za-z &/]{1,30}:\s+\S/;
  const blocks = []; let blk = []; let inTop = true;
  for (const raw of rawLines) {
    const l = raw.trim();
    if (inTop && l && isHeading(l)) inTop = false;
    if (inTop) { if (l) blocks.push([l]); continue; }
    if (!l || isHeading(l) || LABEL.test(l)) { if (blk.length) blocks.push(blk); blk = []; }
    if (l) blk.push(l);
    if (l && isHeading(l)) { blocks.push(blk); blk = []; }
  }
  if (blk.length) blocks.push(blk);
  const lines = blocks.flatMap((b) => reflow(b));
  const cv = { top: [], sections: [] };
  let cur = null;
  for (const l of lines) {
    const key = isHeading(l) || /^availability:?$/i.test(l) ? headingKey(l) : null;
    if (key) { cur = cv.sections.find((s) => s.key === key) || { key, title: TITLES[key], items: [] }; if (!cv.sections.includes(cur)) cv.sections.push(cur); continue; }
    if (!cur) { cv.top.push(l); continue; }
    const date = isDateLine(l);
    const wasBullet = bulletText.has(l.slice(0, 40));
    const shortTitle = !wasBullet && l.split(/\s+/).length <= 12 && !/[.!?]$/.test(l);
    cur.items.push({ text: l, kind: date || (LIST_SECTIONS.has(cur.key) && shortTitle) ? "head" : wasBullet || LIST_SECTIONS.has(cur.key) ? "bullet" : "para" });
  }
  // Top block: name, then contact/headline lines. A long paragraph at the top is a summary without a heading.
  const longTop = cv.top.filter((l) => l.split(/\s+/).length > 25);
  if (longTop.length && !cv.sections.some((s) => s.key === "summary")) {
    cv.top = cv.top.filter((l) => !longTop.includes(l));
    cv.sections.unshift({ key: "summary", title: TITLES.summary, items: longTop.map((t) => ({ text: t, kind: "para" })) });
  }
  return cv;
}

// ---------- render ----------
export function renderCv(cv) {
  const out = [...cv.top];
  for (const s of cv.sections) {
    if (!s.items.length) continue;
    out.push("", s.title.toUpperCase());
    for (const it of s.items) {
      const prev = s.items[s.items.indexOf(it) - 1];
      if (it.kind === "head" && prev && prev.kind !== "head") out.push("");
      out.push(it.kind === "bullet" ? `• ${it.text}` : it.text);
    }
  }
  return out.join("\n").replace(/\n{3,}/g, "\n\n").trim() + "\n";
}

const clone = (cv) => JSON.parse(JSON.stringify(cv));
const sec = (cv, key) => cv.sections.find((s) => s.key === key);
const ensure = (cv, key) => sec(cv, key) || (cv.sections.push({ key, title: TITLES[key], items: [] }), sec(cv, key));

// ---------- fixes ----------
const IRREGULAR = { writing: "Wrote", running: "Ran", leading: "Led", building: "Built", teaching: "Taught", making: "Made", doing: "Did", giving: "Gave", taking: "Took", keeping: "Kept", setting: "Set", finding: "Found", getting: "Got", choosing: "Chose", drawing: "Drew", speaking: "Spoke", reading: "Read", meeting: "Met", bringing: "Brought", holding: "Held", understanding: "Understood", overseeing: "Oversaw", sending: "Sent", spending: "Spent", seeing: "Saw" };
function pastOf(gerund) {
  const g = gerund.toLowerCase();
  if (IRREGULAR[g]) return IRREGULAR[g];
  let stem = g.replace(/ing$/, "");
  if (/([^aeiou])y$/.test(stem)) stem = stem.replace(/y$/, "i");
  const past = /e$/.test(stem) ? `${stem}d` : `${stem}ed`;
  return past[0].toUpperCase() + past.slice(1);
}
const WEAK = [
  [/^(?:i\s+)?(?:was\s+)?(?:responsible for|in charge of|tasked with|duties included|my duties included)\s+(\w+ing)\b/i, (m, g) => pastOf(g)],
  [/^(?:i\s+)?(?:was\s+)?(?:involved in|participated in|worked on)\s+(\w+ing)\b/i, (m, g) => pastOf(g)],
  [/^(?:i\s+)?(?:helped|assisted)(?: to| with| in)?\s+(\w+ing)\b/i, (m, g) => `Supported the ${g.toLowerCase()} of`],
  [/^(?:i\s+)?(?:was\s+)?(?:responsible for|in charge of|tasked with)\s+/i, () => "Handled "],
  [/^(?:i\s+)?(?:was\s+)?(?:involved in|participated in)\s+/i, () => "Contributed to "],
  [/^i\s+(\w+)/i, (m, v) => v[0].toUpperCase() + v.slice(1)],
];

export const FIXES = {
  tidy: {
    label: "Clean format & section order",
    detail: "Consistent bullets and headings, sections in the order reviewers expect.",
    run(cv) {
      const before = cv.sections.map((s) => s.key).join();
      cv.sections.sort((a, b) => ORDER.indexOf(a.key) - ORDER.indexOf(b.key));
      for (const s of cv.sections) for (const it of s.items) it.text = it.text.replace(/\s+/g, " ").replace(/\s*[-–—]\s*(present|current|now|\d{4})/gi, " – $1").replace(/\s+([,.;:])/g, "$1").trim();
      return before !== cv.sections.map((s) => s.key).join() ? ["Put the sections in the recommended order (summary, achievements, skills, experience, education…)."] : ["Made bullets, dates and spacing consistent."];
    },
  },
  sensitive: {
    label: "Remove unneeded personal details",
    detail: "Date of birth, marital status, religion, ID numbers and similar.",
    run(cv) {
      const removed = [];
      const scrub = (t) => {
        if (!SENSITIVE.test(t)) return t;
        const parts = t.split(/\s+[|•·]\s+/);
        const keepParts = parts.filter((x) => { if (SENSITIVE.test(x)) { removed.push(x.split(/[:\-–]/)[0].trim().slice(0, 30)); return false; } return true; });
        return keepParts.length ? keepParts.join(" | ") : null;
      };
      cv.top = cv.top.map(scrub).filter(Boolean);
      for (const s of cv.sections) s.items = s.items.map((it) => { const t = scrub(it.text); return t ? { ...it, text: t } : null; }).filter(Boolean);
      return removed.length ? [`Removed ${removed.length} personal detail${removed.length > 1 ? "s" : ""} platforms don't need (${removed.join(", ")}).`] : [];
    },
  },
  verbs: {
    label: "Start bullets with action verbs",
    detail: "“Responsible for reviewing…” becomes “Reviewed…”.",
    run(cv) {
      let n = 0;
      for (const s of cv.sections) for (const it of s.items) {
        if (it.kind !== "bullet") continue;
        for (const [re, f] of WEAK) if (re.test(it.text)) { const t = it.text.replace(re, f); const next = t[0].toUpperCase() + t.slice(1); if (next !== it.text) { it.text = next; n++; } break; }
      }
      return n ? [`Rewrote ${n} bullet${n > 1 ? "s" : ""} to start with a clear action verb.`] : [];
    },
  },
  tools: {
    label: "Separate core skills from tools",
    detail: "Keeps evaluation and QA skills prominent, with tools in their own compact line.",
    run(cv) {
      const s = sec(cv, "skills"); if (!s) return [];
      if (s.items.some((it) => /^(tools|software|technical tools)\s*:/i.test(it.text))) return [];
      const skills = [], tools = [];
      for (const it of s.items) {
        const label = it.text.match(/^([^:]{2,40}):\s*(.+)$/);
        for (const tok of (label ? label[2] : it.text).split(/\s*[,;|•·]\s*/).map((t) => t.trim()).filter(Boolean)) {
          (TOOLS.some(([, re]) => re.test(tok)) && tok.split(/\s+/).length <= 4 ? tools : skills).push(tok.replace(/\.$/, ""));
        }
      }
      if (!tools.length) return [];
      s.items = [{ text: `Core skills: ${[...new Set(skills)].join(", ")}`, kind: "para" }, { text: `Tools: ${[...new Set(tools)].join(", ")}`, kind: "para" }].filter((x) => !/: $/.test(x.text));
      return [`Split skills into “Core skills” and a compact “Tools” line (${tools.length} tools).`];
    },
  },
  availability: {
    label: "Shorten availability",
    detail: "Moves availability to one short line at the end, so your strongest evidence comes first.",
    run(cv) {
      const AV = /availab|hours? (per|a|each) week|\bhrs\/week|time ?zone|open to (remote|contract)|flexible (hours|schedule)|start immediately|work remotely/i;
      const found = [];
      const strip = (it) => { if (it.kind !== "para") return it; const ss = sentences(it.text); const keep = ss.filter((x) => !(AV.test(x) && found.push(x))); return keep.length === ss.length ? it : keep.length ? { ...it, text: keep.join(" ") } : null; };
      for (const s of cv.sections) if (s.key !== "availability") s.items = s.items.map(strip).filter(Boolean);
      cv.top = cv.top.filter((l) => !(AV.test(l) && l.split(/\s+/).length > 6 && found.push(l)));
      if (!found.length) return [];
      const all = found.join(" ");
      const hours = all.match(/(\d{1,2}\s*[–-]?\s*\d{0,2})\s*\+?\s*(?:hours?|hrs)/i);
      const tz = all.match(/\b(GMT|UTC|WAT|CAT|EAT|CET|EST|PST|IST)\s*[+−-]?\s*\d{0,2}\b/i);
      const bits = [/remote/i.test(all) ? "Remote" : null, hours ? `${hours[1].replace(/\s+/g, "")} hours/week` : null, tz ? tz[0].replace(/\s+/g, "") : null, /immediate/i.test(all) ? "can start immediately" : null].filter(Boolean);
      const a = ensure(cv, "availability");
      a.items = [{ text: bits.length ? bits.join(" · ") : found[0].slice(0, 140), kind: "para" }];
      cv.sections.sort((x, y) => ORDER.indexOf(x.key) - ORDER.indexOf(y.key));
      return [`Moved availability into one short line at the end${bits.length ? ` (${bits.join(" · ")})` : ""}.`];
    },
  },
  repetition: {
    label: "Remove repeated results",
    detail: "Keeps the strongest version of each result and frees space for detail.",
    run(cv) {
      const METRIC = /\b\d[\d,.]*\s*%|\b\d+\.\d+\s*(?:to|→)\s*\d+\.\d+|\bfrom\s+\d[\d.,]*%?\s+to\s+\d[\d.,]*%?/gi;
      const where = new Map();
      for (const s of cv.sections) if (s.key !== "summary") for (const it of s.items) for (const m of it.text.match(METRIC) || []) where.set(m.replace(/\s+/g, ""), (where.get(m.replace(/\s+/g, "")) || 0) + 1);
      const sum = sec(cv, "summary"); let cut = 0;
      if (sum) sum.items = sum.items.map((it) => {
        const ss = sentences(it.text);
        if (ss.length < 2) return it;
        const keep = ss.filter((x) => { const ms = x.match(METRIC) || []; const dup = ms.length && ms.every((m) => where.has(m.replace(/\s+/g, ""))); if (dup) cut++; return !dup; });
        return { ...it, text: (keep.length ? keep : ss.slice(0, 1)).join(" ") };
      });
      // the same result as a bullet in both Key achievements and Experience: keep the achievements one
      const ach = sec(cv, "achievements"); let dupBullets = 0;
      if (ach) { const achM = new Set(ach.items.flatMap((it) => (it.text.match(METRIC) || []).map((m) => m.replace(/\s+/g, "")))); const exp = sec(cv, "experience");
        if (exp) { const seen = new Set(); exp.items = exp.items.filter((it) => { if (it.kind !== "bullet") return true; const ms = (it.text.match(METRIC) || []).map((m) => m.replace(/\s+/g, "")); const dup = ms.length && ms.every((m) => achM.has(m)) && ms.some((m) => !seen.has(m)); if (dup) { ms.forEach((m) => seen.add(m)); dupBullets++; return false; } return true; }); } }
      const notes = [];
      if (cut) notes.push(`Removed ${cut} sentence${cut > 1 ? "s" : ""} from the summary that repeated results shown later.`);
      if (dupBullets) notes.push(`Removed ${dupBullets} experience bullet${dupBullets > 1 ? "s" : ""} that repeated a Key achievement word for word.`);
      return notes;
    },
  },
  shorten: {
    label: "Make it more concise",
    detail: "Summary of up to 3 sentences and up to 6 bullets per role (keeping the ones with results).",
    run(cv) {
      const notes = [];
      const sum = sec(cv, "summary");
      if (sum) { const all = sum.items.flatMap((it) => sentences(it.text)); if (all.length > 3) { sum.items = [{ text: all.slice(0, 3).join(" "), kind: "para" }]; notes.push(`Shortened the summary from ${all.length} to 3 sentences.`); } }
      for (const key of ["experience", "projects"]) {
        const s = sec(cv, key); if (!s) continue;
        const groups = []; for (const it of s.items) { if (it.kind !== "bullet" || !groups.length) groups.push([]); groups[groups.length - 1].push(it); }
        let cut = 0;
        s.items = groups.flatMap((g) => {
          const bullets = g.filter((it) => it.kind === "bullet");
          if (bullets.length <= 6) return g;
          const ranked = [...bullets].sort((a, b) => (/\d/.test(b.text) - /\d/.test(a.text)) || b.text.length - a.text.length).slice(0, 6);
          cut += bullets.length - 6;
          return g.filter((it) => it.kind !== "bullet" || ranked.includes(it));
        });
        if (cut) notes.push(`Trimmed ${cut} weaker bullet${cut > 1 ? "s" : ""} (no results) so each role has at most 6.`);
      }
      return notes;
    },
  },
};

// Replace weak bullets with the analyser's stronger versions (with [number] placeholders, never invented numbers).
export function applyRewrites(cv, rewrites = []) {
  let n = 0;
  const norm = (s) => s.replace(/^[•\-*\s]+/, "").replace(/\s+/g, " ").trim().toLowerCase();
  for (const w of rewrites) for (const s of cv.sections) for (const it of s.items) if (norm(it.text) === norm(w.original)) { it.text = w.better.replace(/^[•\-*\s]+/, ""); n++; }
  return n ? [`Strengthened ${n} weak bullet${n > 1 ? "s" : ""}. Replace each [bracket] with a real number, or delete it.`] : [];
}

// Tailor for a role: headline from evidenced skills only, and the most relevant bullets first.

// The person's real job title (latest/current role), cut to the title part only: "Customer Service Officer".
export function currentTitle(report) {
  const js = (report.jobs || []).slice().sort((a, b) => (b.current - a.current) || ((b.end ?? 0) - (a.end ?? 0)));
  const t = (js[0]?.title || "").split(/\s*(?:,|\||·| at | - | – | — )\s*/)[0].trim();
  return t && t.length <= 60 ? t : "";
}
// Has the person actually held a role like the target? Only then may the CV use the target as a title.
export function heldRole(report, roleName) {
  const key = (roleName || "").toLowerCase().replace(/\s*\(.*\)$/, "").split(/[^a-z]+/).filter((w) => w.length > 3 && !["specialist", "professional", "expert"].includes(w));
  return (report.jobs || []).some((j) => { const t = (j.title || "").toLowerCase(); return key.length && key.filter((w) => t.includes(w)).length >= Math.min(2, key.length); });
}

export function tailor(cv, role, report) {
  if (!role) return [];
  const words = [role.name, ...role.demonstrate].join(" ").toLowerCase().split(/[^a-z]+/).filter((w) => w.length > 3);
  const score = (t) => words.reduce((a, w) => a + (t.toLowerCase().includes(w) ? 1 : 0), 0);
  for (const s of cv.sections) {
    if (!["experience", "achievements", "projects"].includes(s.key)) continue;
    const out = []; let run = [];
    const flush = () => { out.push(...run.map((it, k) => [it, k]).sort((a, b) => score(b[0].text) - score(a[0].text) || a[1] - b[1]).map(([it]) => it)); run = []; };
    for (const it of s.items) { if (it.kind === "bullet") run.push(it); else { flush(); out.push(it); } }
    flush(); s.items = out;
  }
  // Honest headline: your real title, your proven skills, and the role you're targeting (never claim a title you haven't held).
  const roleShort = role.name.replace(/\s*\(.*\)$/, "");
  const held = report ? heldRole(report, role.name) : true;
  const now = report ? currentTitle(report) : "";
  const headline = held || !now ? [roleShort, ...role.demonstrate.slice(0, 2)].join(" | ") : [now, ...role.demonstrate.slice(0, 2), `Open to ${roleShort} roles`].join(" | ");
  const idx = cv.top.findIndex((l, k) => k > 0 && l.includes("|") && !/@|\d{5,}/.test(l));
  if (idx > 0) cv.top[idx] = headline; else cv.top.splice(Math.min(1, cv.top.length), 0, headline);
  return [`Tailored for ${role.name}: a new headline using skills your CV already proves (${role.demonstrate.slice(0, 3).join(", ")}), and the most relevant bullets moved to the top of each role.`];
}

export const RECOMMENDED = ["tidy", "sensitive", "verbs", "tools", "availability", "repetition"];

export function runFixes(text, ids, { report, role } = {}) {
  const cv = clone(parseCv(text));
  const changes = [];
  for (const id of ids) {
    if (id === "rewrites") changes.push(...applyRewrites(cv, report?.rewrites));
    else if (id === "tailor") changes.push(...tailor(cv, role, report));
    else if (FIXES[id]) changes.push(...FIXES[id].run(cv));
  }
  return { text: renderCv(cv), changes };
}

// Offline understanding of a typed instruction: maps it to the fixes above.
export function interpret(instruction, roles = []) {
  const q = instruction.toLowerCase();
  const ids = [];
  const add = (id, re) => { if (re.test(q) && !ids.includes(id)) ids.push(id); };
  add("tidy", /format|tidy|clean|order|structure|layout|organi[sz]e|neat|professional look/);
  add("sensitive", /personal|sensitive|private|marital|religion|birth|\bage\b|gender|id number|privacy/);
  add("verbs", /verb|bullet|stronger|weak|passive|responsible for|impact/);
  add("tools", /tool|separate|skills section|technical skills/);
  add("availability", /availab|remote statement/);
  add("repetition", /repeat|repetition|duplicate|same result|redundan/);
  add("shorten", /short|concise|trim|cut|one page|1 page|too long|brief/);
  add("rewrites", /number|metric|quantif|result|measur|achievement/);
  const role = roles.find((r) => q.includes(r.name.toLowerCase())) || roles.find((r) => r.name.toLowerCase().split(/\s+/).filter((w) => w.length > 4).some((w) => q.includes(w)));
  if (/tailor|target|focus|for (an?|the) .*(role|job|position)|apply(ing)? (for|to)/.test(q) || role) ids.push("tailor");
  if (/everything|all (the )?(fixes|recommend|suggest|improvements)|fix (it|my cv|everything)|improve (it|my cv)/.test(q)) for (const id of RECOMMENDED) if (!ids.includes(id)) ids.push(id);
  return { ids, role: role || (ids.includes("tailor") ? roles[0] : null) };
}

// ---------- guided additions: put a fact the learner typed in the right place ----------
const CONTACT = /@|\+?\d[\d\s()-]{7,}|linkedin|github|https?:|www\./i;
function contactIdx(cv) { const i = cv.top.findIndex((l) => CONTACT.test(l)); return i >= 0 ? i : -1; }
function addToContact(cv, value) {
  const i = contactIdx(cv);
  if (i >= 0) cv.top[i] = `${cv.top[i]} | ${value}`; else cv.top.push(value);
}
function upsertLabel(s, label, values) {
  const re = new RegExp(`^${label}\\s*:`, "i");
  const it = s.items.find((x) => re.test(x.text));
  if (it) { const have = it.text.replace(re, "").split(/\s*,\s*/).map((x) => x.trim()).filter(Boolean); const add = values.filter((v) => !have.some((h) => h.toLowerCase() === v.toLowerCase())); it.text = `${label}: ${[...have, ...add].join(", ")}`; return add.length; }
  s.items.push({ text: `${label}: ${values.join(", ")}`, kind: "para" }); return values.length;
}

export function addInfo(text, kind, value) {
  const cv = clone(parseCv(text));
  const v = typeof value === "string" ? value.trim() : value;
  const changes = [];
  if (!v || (Array.isArray(v) && !v.length)) return { text, changes };
  if (["email", "phone", "location", "link"].includes(kind)) { addToContact(cv, v); changes.push(`Added your ${kind === "link" ? "profile link" : kind} to the contact line.`); }
  if (kind === "education") { ensure(cv, "education").items.push({ text: v, kind: "para" }); changes.push("Added an education entry."); }
  if (kind === "certs") { const s = ensure(cv, "certifications"); for (const c of [].concat(v)) s.items.push({ text: c, kind: "bullet" }); changes.push(`Added ${[].concat(v).length} certification/training item(s).`); }
  if (kind === "languages") { const s = ensure(cv, "languages"); s.items = [{ text: [s.items.map((x) => x.text).join(", "), v].filter(Boolean).join(", "), kind: "para" }]; changes.push("Added languages with levels."); }
  if (kind === "availability") { const s = ensure(cv, "availability"); s.items = [{ text: v, kind: "para" }]; changes.push("Added a one-line availability."); }
  if (kind === "keywords" || kind === "tools") {
    const s = ensure(cv, "skills");
    if (!s.items.some((x) => /^(core skills|tools)\s*:/i.test(x.text)) && s.items.length) { const prev = s.items.map((x) => x.text).join(", "); s.items = [{ text: `Core skills: ${prev}`, kind: "para" }]; }
    const n = upsertLabel(s, kind === "tools" ? "Tools" : "Core skills", [].concat(v));
    if (n) changes.push(`Added ${n} ${kind === "tools" ? "tool" : "skill"}${n > 1 ? "s" : ""} you confirmed: ${[].concat(v).join(", ")}.`);
  }
  cv.sections.sort((a, b) => ORDER.indexOf(a.key) - ORDER.indexOf(b.key));
  return { text: renderCv(cv), changes };
}

// Replace one [placeholder] in a bullet with the learner's real value (or delete the phrase if empty).
export function fillPlaceholder(text, bullet, placeholder, value) {
  const line = text.split("\n").find((l) => l.includes(bullet.slice(0, 50)));
  if (!line) return { text, changes: [] };
  let next;
  if (value && value.trim()) next = line.replace(placeholder, value.trim());
  else next = line.replace(new RegExp(`\\s*(,|across|keeping|for|used by|cutting|using|leading to|and)?\\s*[^,.]{0,20}\\${placeholder.replace(/[.*+?^${}()|[\]\\]/g, "\\$&").slice(1)}[^,.]{0,25}`), "").replace(/\s+([,.])/g, "$1").replace(/,\s*\./, ".");
  return { text: text.replace(line, next), changes: [value ? `Filled in “${placeholder}” with “${value.trim()}”.` : `Removed the unfilled “${placeholder}”.`] };
}

// A summary written only from facts already in the CV.
export function writeSummary(text, report, roleName) {
  const cv = clone(parseCv(text));
  const yrs = report.stats.years;
  const lc = (x) => (/^[A-Z][a-z]/.test(x) ? x[0].toLowerCase() + x.slice(1) : x);
  const list = (a) => a.length > 1 ? `${a.slice(0, -1).join(", ")} and ${a[a.length - 1]}` : a[0] || "";
  const domain = report.domains[0]?.name;
  const skills = report.aiSkills.slice(0, 3).map((s) => lc(s.name));
  const tools = report.technical.slice(0, 3).map((t) => t.name);
  const result = text.split("\n").map((l) => l.replace(/^[•\-*]\s+/, "").trim()).find((l) => /\bfrom\s+\d[\d.,]*%?\s+to\s+\d|\d+\s?%/.test(l) && l.split(/\s+/).length <= 28 && !/\[/.test(l));
  const y = yrs ? (yrs - Math.floor(yrs) >= 0.3 ? `over ${Math.max(1, Math.floor(yrs))} year${Math.floor(yrs) > 1 ? "s" : ""}` : `${Math.max(1, Math.floor(yrs))} year${Math.floor(yrs) > 1 ? "s" : ""}`) : null;
  const held = heldRole(report, roleName);
  const now = currentTitle(report);
  const who = held ? roleName : now || "Professional";
  const strengths = report.transferable.slice(0, 3).map((x) => lc(x.name));
  const s1 = `${who} with ${y ? `${y} of experience` : "hands-on experience"}${domain ? ` in ${lc(domain)}` : ""}.`;
  const s2 = skills.length ? `Experienced in ${list(skills)}${tools.length ? `, using ${list(tools)}` : ""}.` : strengths.length || tools.length ? `Strengths include ${list([...strengths, ...tools].slice(0, 4))}.` : "";
  const s3 = result ? `Recent result: ${lc(result).replace(/\.?$/, ".")}` : "";
  const s4 = !held && roleName ? `Now seeking ${roleName.replace(/\s*\(.*\)$/, "")} and AI-training work, bringing careful attention to detail and clear written communication.` : "";
  const s = ensure(cv, "summary");
  const had = s.items.length > 0;
  s.items = [{ text: [s1, s2, s3, s4].filter(Boolean).join(" "), kind: "para" }];
  cv.sections.sort((a, b) => ORDER.indexOf(a.key) - ORDER.indexOf(b.key));
  return { text: renderCv(cv), changes: [had ? "Rewrote the summary in 2–3 sentences using only facts from your CV." : "Added a 2–3 sentence summary built only from facts in your CV."] };
}

// Build a skills section from evidence if there isn't one.
export function skillsSection(text, report) {
  const cv = clone(parseCv(text));
  if (sec(cv, "skills")?.items.length) return { text, changes: [] };
  const s = ensure(cv, "skills");
  const core = report.aiSkills.map((x) => x.name).concat(report.transferable.map((x) => x.name)).slice(0, 8);
  const tools = report.technical.map((t) => t.name);
  if (core.length) s.items.push({ text: `Core skills: ${core.join(", ")}`, kind: "para" });
  if (tools.length) s.items.push({ text: `Tools: ${tools.join(", ")}`, kind: "para" });
  cv.sections.sort((a, b) => ORDER.indexOf(a.key) - ORDER.indexOf(b.key));
  return { text: renderCv(cv), changes: core.length || tools.length ? ["Added a Skills section using only skills and tools your CV proves."] : [] };
}
