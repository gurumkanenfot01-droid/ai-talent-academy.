// Turn a CV report (from the CV Lab analyser) into an interview plan:
// selling points, stories to prepare, and the questions for the mock interview.
import { roleById } from "./roles.js";

const clean = (s) => String(s || "").replace(/\s+/g, " ").trim();
const short = (s, n = 140) => { s = clean(s); return s.length > n ? `${s.slice(0, n - 1).trim()}…` : s; };

export function jobTitles(report) {
  const out = [];
  for (const d of report?.domains || []) {
    const m = /Roles?:\s*(.+?)\.?$/.exec(d.detail || "");
    if (m) m[1].split(/;\s*/).forEach((r) => r && out.push(clean(r).replace(/^([^,]+),\s*/, "$1 at ")));
  }
  return [...new Set(out)].slice(0, 4);
}

export function buildPlan(report, roleId, count = 6) {
  const role = roleById[roleId];
  const titles = jobTitles(report);
  const domain = report?.domains?.[0];
  const quotes = [
    ...(report?.aiSkills || []).map((s) => ({ skill: s.name, quote: s.quote })),
    ...(report?.transferable || []).map((s) => ({ skill: s.name, quote: s.quote })),
  ].filter((x) => x.quote && clean(x.quote).split(" ").length >= 5 && (clean(x.quote).match(/,/g) || []).length < 3); // skip skill lists
  const seen = new Set();
  const stories = quotes.filter((x) => { const k = clean(x.quote).toLowerCase(); if (seen.has(k)) return false; seen.add(k); return true; }).slice(0, 3)
    .map((x) => ({ ...x, quote: short(x.quote, 160) }));

  const selling = [
    ...(domain ? [{ title: `${domain.name} (${domain.years})`, text: domain.detail }] : []),
    ...(report?.strengths || []).slice(0, 3).map((s) => ({ title: s.name, text: short(s.text, 160) })),
    ...((report?.aiSkills || []).length ? [{ title: "AI-relevant skills", text: report.aiSkills.slice(0, 5).map((s) => s.name).join(", ") }] : []),
    ...((report?.technical || []).length ? [{ title: "Tools", text: report.technical.slice(0, 6).map((s) => s.name).join(", ") }] : []),
  ];
  const gaps = [...new Set((report?.alignment || []).flatMap((a) => a.gaps || []))].slice(0, 2);
  const noNumbers = /Adding measurable results/i.test(report?.overview || "");

  // Questions built from this CV
  const mine = [];
  if (titles[0]) mine.push({ kind: "story", cv: true, text: `Walk me through your role as ${titles[0]}. What did you do day to day, and what are you most proud of?`, tip: "Pick one real achievement from that job: what the situation was, what YOU did, and the result (with a number if you can).", checks: [{ label: "What you did yourself", any: ["/\\bI (led|built|checked|reviewed|wrote|trained|managed|handled|organi[sz]ed|created|improved|taught)/i"] }, { label: "A result", any: ["result", "improved", "reduced", "increased", "saved", "/\\d/"] }] });
  if (stories[0]) mine.push({ kind: "story", cv: true, quote: stories[0].quote, text: `Your CV says: "${stories[0].quote}" Tell me more: what exactly did you do, and what was the result?`, tip: "Expand this line into a short story: situation → your actions → result → what it shows about you.", checks: [{ label: "More detail than the CV line", any: ["/\\b(when|because|so that|which meant|for example)\\b/i"] }, { label: "A result", any: ["result", "improved", "reduced", "saved", "/\\d/", "led to"] }] });
  if (domain) mine.push({ kind: "knowledge", cv: true, text: `Your CV shows ${domain.months >= 18 ? `about ${Math.round(domain.months / 12)} years` : "experience"} in ${domain.name.toLowerCase()}. How would that experience help you judge AI answers in this field?`, tip: "Name 2–3 things you'd check that a non-expert would miss (safety, exact facts, local rules, units), with a quick example.", checks: [{ label: "Something an expert would check", any: ["safe", "accura", "correct", "exact", "risk", "rule", "standard", "dose", "law", "regulation"] }, { label: "A concrete example", any: ["for example", "e.g", "such as", "like", "once"] }] });
  if (gaps[0]) mine.push({ kind: "scenario", cv: true, text: `Your CV doesn't show ${/[A-Z]{2}/.test(gaps[0]) ? gaps[0] : gaps[0].toLowerCase()} yet. How would you handle a task that needs it?`, tip: "Be honest: say what you'd do to learn it fast (guidelines, examples, practice tasks), and connect it to a similar skill you do have.", checks: [{ label: "Honest and positive", any: ["learn", "practis", "practic", "training", "course"] }, { label: "Uses the guidelines/examples", any: ["guideline", "example", "instruction", "rubric"] }, { label: "Links to a skill you have", any: ["similar", "like when", "already", "experience", "background"] }] });
  if (noNumbers) mine.push({ kind: "story", cv: true, text: "Give me one number that shows the impact of your work.", tip: "Any honest number works: people helped per day, reports written, error rate reduced, money saved, grades achieved.", checks: [{ label: "A number", any: ["/\\d/"] }, { label: "What it means", any: ["which", "meant", "result", "so", "because"] }] });

  // Mix: intro first, then alternate CV questions and role questions
  const [intro, ...rest] = role.pool;
  const qs = [intro];
  let a = 0, b = 0;
  while (qs.length < count && (a < mine.length || b < rest.length)) {
    if (a < mine.length && (qs.length % 2 === 1 || b >= rest.length)) qs.push(mine[a++]);
    else if (b < rest.length) qs.push(rest[b++]);
  }
  return { role, titles, domain, selling, stories, gaps, noNumbers, questions: qs.slice(0, count) };
}
