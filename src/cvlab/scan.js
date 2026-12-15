// Strict CV scan: 100 points from concrete checks, each with why it matters and how to fix it,
// plus a line-by-line scan of every bullet. 90+ means "ready to send"; nothing here can be gamed
// by stuffing words, because most points need evidence, numbers and clean writing.
import { analyseCv, ACTION, SENSITIVE, isDateLine, TOOLS } from "./analyse.js";

export const READY = 90;

// What reviewers look for, per AI-training role (only ever add one if it's true for you).
export const ROLE_KEYWORDS = {
  "AI Response Evaluator (LLM Rater)": ["LLM", "rubric", "instruction following", "factual accuracy", "safety", "helpfulness", "guidelines", "rationale", "side-by-side", "rating", "hallucination", "quality"],
  "Preference Ranking Specialist (RLHF)": ["RLHF", "preference", "ranking", "pairwise", "side-by-side", "rubric", "rationale", "calibration", "guidelines", "LLM"],
  "Data Annotator": ["annotation", "labelling", "bounding box", "classification", "taxonomy", "guidelines", "accuracy", "edge cases", "Label Studio", "CVAT", "quality"],
  "Data Quality Analyst": ["QA", "audit", "sampling", "error taxonomy", "inter-annotator agreement", "Cohen's kappa", "SQL", "Excel", "dashboard", "root cause", "accuracy"],
  "Audio Annotator / Transcriber": ["transcription", "audio", "timestamps", "speaker", "accent", "guidelines", "accuracy", "native"],
  "AI Coding Evaluator": ["Python", "code review", "debugging", "unit tests", "SQL", "Git", "LLM", "correctness", "efficiency"],
  "Prompt Writer / Engineer": ["prompt", "LLM", "red teaming", "adversarial", "rubric", "evaluation", "edge cases", "instructions"],
  "Content Moderator (Trust & Safety)": ["moderation", "policy", "trust and safety", "escalation", "harmful content", "guidelines", "decision"],
  "Translator / Multilingual AI Trainer": ["translation", "localisation", "native", "fluency", "cultural", "bilingual", "terminology"],
  "Research Analyst": ["research", "literature", "data analysis", "statistics", "sources", "fact-check", "report"],
};
const SME_KEYWORDS = ["subject-matter", "expert", "fact-check", "rubric", "evaluation", "accuracy", "rationale"];
export const keywordsFor = (role) => ROLE_KEYWORDS[role] || (/Subject-Matter/.test(role || "") ? SME_KEYWORDS : ROLE_KEYWORDS["AI Response Evaluator (LLM Rater)"]);
const kwRe = (k) => new RegExp(`\\b${k.replace(/[.*+?^${}()|[\]\\]/g, "\\$&").replace(/ll/g, "ll?").replace(/is(e|ation)/g, "i[sz]$1").replace(/'/g, "['’]?").replace(/\s+/g, "[\\s-]+")}`, "i");

const WEAK_OPEN = /^(responsible for|duties (included|include)|worked on|helped( to)?|assisted (with|in)|involved in|was involved|tasked with|in charge of|participated in)\b/i;
const FIRST_PERSON = /(^|\s)(i|my|me|myself)\b(?!\s*\.)/i;
const VAGUE = /\b(hard[- ]?working|team player|go[- ]getter|self[- ]starter|dynamic|synergy|results[- ]driven|passionate|think outside the box|detail[- ]oriented|various|etc\.?|several|many tasks|responsible person)\b/i;
const NUMBER = /\d/;
const PLACEHOLDER = /\[[^\]]{2,80}\]/;
const RESULT = /\b(from\s+\d[\d.,]*%?\s+to\s+\d[\d.,]*%?|\d+(\.\d+)?\s?%|increas\w*|reduc\w*|improv\w*|raised|cut|saved|grew|boost\w*|lower\w*)\b/i;
const words = (s) => s.split(/\s+/).filter(Boolean).length;

function linesOf(text) {
  const out = []; let section = "top";
  const HEAD = /^[A-Z][A-Z &/]{2,40}$/;
  for (const raw of text.replace(/\r/g, "").split("\n")) {
    const l = raw.trim(); if (!l) continue;
    if (HEAD.test(l) || /^(professional |work |key |core )?(summary|profile|experience|skills|education|certifications?|languages|projects?|achievements|availability|employment history)\s*:?$/i.test(l)) { section = l.toLowerCase(); out.push({ text: l, section, head: true }); continue; }
    const bullet = /^[•●▪◦*–·-]\s+/.test(l);
    out.push({ text: l.replace(/^[•●▪◦*–·-]\s+/, ""), bullet, section, date: isDateLine(l) });
  }
  return out;
}
const sectionIs = (l, re) => re.test(l.section);

// Every bullet, checked one by one.
export function scanLines(text) {
  const ls = linesOf(text);
  const WORK = /experience|achievement|project|employment|research|volunteer|internship|highlight/;
  const bullets = ls.filter((l) => !l.head && !l.date && (l.bullet ? !sectionIs(l, /certif|education|language|skill|availab|course|training|award/) : sectionIs(l, WORK) && words(l.text) >= 7 && /[.]$/.test(l.text)));
  const starts = {};
  for (const b of bullets) { const v = (b.text.split(/\s+/)[0] || "").toLowerCase(); starts[v] = (starts[v] || 0) + 1; }
  return bullets.map((b) => {
    const issues = [];
    const t = b.text;
    if (PLACEHOLDER.test(t)) issues.push({ id: "placeholder", label: "Fill in the [brackets]", tip: "Replace each bracket with a real number or detail, or delete it." });
    if (WEAK_OPEN.test(t)) issues.push({ id: "weak", label: "Starts with a duty phrase", tip: "Lead with what you did: Reviewed, Labelled, Audited, Trained…", fix: "verbs" });
    else if (!ACTION.test(t) && !PLACEHOLDER.test(t)) issues.push({ id: "verb", label: "No action verb at the start", tip: "Begin with a strong past-tense verb." });
    if (FIRST_PERSON.test(t)) issues.push({ id: "first", label: "Uses I / my", tip: "CV bullets leave out “I”. Start with the verb.", fix: "verbs" });
    if (!NUMBER.test(t)) issues.push({ id: "number", label: "No number", tip: "Add scale or result: how many, how often, what % or what changed.", ask: true });
    if (words(t) > 35) issues.push({ id: "long", label: `${words(t)} words: too long`, tip: "Keep bullets to 12–30 words; split it in two." });
    else if (words(t) < 6) issues.push({ id: "short", label: "Too short to show impact", tip: "Say what you did, for what, and the result." });
    if (VAGUE.test(t)) issues.push({ id: "vague", label: `Vague word: “${t.match(VAGUE)[0]}”`, tip: "Replace with a specific fact." });
    const v = (t.split(/\s+/)[0] || "").toLowerCase();
    if (starts[v] > 2 && ACTION.test(t)) issues.push({ id: "repeat", label: `“${t.split(/\s+/)[0]}” starts ${starts[v]} bullets`, tip: "Vary your verbs: Evaluated, Audited, Scored, Compared, Flagged…" });
    return { text: t, section: b.section, issues, ok: !issues.length };
  });
}

export function scanCv(text, target) {
  const r = analyseCv(text);
  const ls = linesOf(text);
  const lines = scanLines(text);
  const bullets = lines.length || 1;
  const share = (f) => lines.filter(f).length / bullets;
  const has = (re) => ls.some((l) => l.head && re.test(l.text));
  const role = target || r.alignment?.[0]?.name || "AI Response Evaluator (LLM Rater)";
  const kws = keywordsFor(role);
  const kwHit = kws.filter((k) => kwRe(k).test(text));
  const kwMiss = kws.filter((k) => !kwHit.includes(k));
  const top = ls.slice(0, Math.max(3, ls.findIndex((l) => l.head)));
  const topText = top.map((l) => l.text).join(" | ");
  const summary = ls.filter((l) => sectionIs(l, /summary|profile/) && !l.head).map((l) => l.text).join(" ");
  const sumSent = summary ? summary.replace(/([.!?])\s+(?=[A-Z])/g, "$1\u0001").split("\u0001").length : 0;
  const totalWords = words(text);
  const placeholders = (text.match(/\[[^\]]{2,80}\]/g) || []).length;
  const sensitive = SENSITIVE.test(text);
  const toolCount = TOOLS.filter(([, re]) => re.test(text)).length;
  const results = lines.filter((l) => RESULT.test(l.text) && NUMBER.test(l.text)).length;
  const metricRepeats = (() => { const m = text.match(/\bfrom\s+\d[\d.,]*%?\s+to\s+\d[\d.,]*%?|\b\d+(\.\d+)?\s?%/gi) || []; const c = {}; m.forEach((x) => (c[x.replace(/\s+/g, "")] = (c[x.replace(/\s+/g, "")] || 0) + 1)); return Object.values(c).filter((n) => n >= 3).length; })();
  const certSection = has(/certif|training|course|project|research/i);
  const langLevels = r.stats.languages.filter((l) => l.level !== "level not stated").length;
  const availLine = ls.some((l) => /availab/i.test(l.text) && words(l.text) <= 20);
  const roleWords = role.split(/[\s(/)]+/).filter((w) => w.length > 3);
  const headlineHasRole = /\|/.test(topText) && (roleWords.some((w) => new RegExp(w, "i").test(topText)) || /evaluator|annotator|analyst|trainer|rater|specialist|expert|writer|engineer|translator|moderator/i.test(topText));

  const C = (id, label, pts, earned, why, fix) => ({ id, label, pts, earned: Math.max(0, Math.min(pts, Math.round(earned * 10) / 10)), ok: earned >= pts - 0.01, why, ...fix });
  const prop = (v, need) => Math.min(1, v / need);
  const categories = [
    { name: "Contact & essentials", checks: [
      C("name", "Name at the top", 2, r.person.name || top[0]?.text?.split(/\s+/).length <= 4 ? 2 : 0, "Reviewers need to know whose CV it is at a glance."),
      C("email", "Professional email", 3, r.person.email ? 3 : 0, "Platforms contact you by email.", { add: "email" }),
      C("phone", "Phone with country code", 2, /\+\d/.test(topText) ? 2 : r.person.phone ? 1 : 0, "Remote platforms hire across countries; the + code avoids confusion.", { add: "phone" }),
      C("location", "City and country", 2, r.person.location || /,\s*[A-Z][a-z]+/.test(topText) ? 2 : 0, "Many projects are limited to certain countries or time zones.", { add: "location" }),
      C("link", "LinkedIn or portfolio link", 2, r.person.linkedin || r.person.github || /https?:\/\/|www\.|\.(com|io|dev|me)\//i.test(topText) ? 2 : 0, "Reviewers check your profile; it also proves the CV is consistent.", { add: "link" }),
      C("headline", "Headline naming your target role", 1, headlineHasRole ? 1 : 0, "Tells the reviewer in 2 seconds what you're applying for.", { auto: "headline" }),
    ] },
    { name: "Structure & sections", checks: [
      C("summary", "Summary of 2–4 sentences", 4, !summary ? 0 : sumSent >= 2 && sumSent <= 4 && words(summary) <= 90 ? 4 : 2, "The summary is often the only part read before deciding.", { auto: summary ? "shorten" : "summary" }),
      C("skills", "Skills section", 3, has(/skill|competenc/i) ? 3 : 0, "Lets reviewers and filters find your skills fast.", { auto: "skillsSection" }),
      C("experience", "Every role has a title and dates", 4, r.stats.roles ? (r.checklist.find((c) => c.id === "experience")?.ok ? 4 : 2) : 0, "Undated roles look hidden or unclear."),
      C("education", "Education with institution and year", 3, r.checklist.find((c) => c.id === "education")?.ok ? 3 : r.stats.qualifications ? 1.5 : 0, "Many projects require a degree level or field.", { add: "education" }),
    ] },
    { name: "Impact & results", checks: [
      C("numbers", "40%+ of bullets have a number", 10, 10 * prop(share((l) => NUMBER.test(l.text)), 0.4), "Numbers prove scale and quality: tasks, accuracy, people, time saved.", { lines: "number" }),
      C("results", "3+ bullets show a measurable result", 5, 5 * prop(results, 3), "Results (raised, reduced, improved by x%) beat lists of duties.", { lines: "number" }),
      C("placeholders", "No unfilled [brackets]", 5, placeholders ? Math.max(0, 5 - placeholders * 1.5) : 5, "A bracket left in a sent CV looks careless.", { lines: "placeholder" }),
    ] },
    { name: "Writing & clarity", checks: [
      C("verbs", "80%+ of bullets start with an action verb", 6, 6 * prop(share((l) => ACTION.test(l.text) && !WEAK_OPEN.test(l.text)), 0.8), "Action verbs make each line about what you did.", { auto: "verbs" }),
      C("weak", "No duty phrases (“responsible for…”)", 3, lines.some((l) => WEAK_OPEN.test(l.text)) ? 0 : 3, "Duty phrases hide your actual contribution.", { auto: "verbs" }),
      C("first", "No “I / my” in bullets", 2, lines.some((l) => FIRST_PERSON.test(l.text)) ? 0 : 2, "CVs are written without pronouns.", { auto: "verbs" }),
      C("length", "Bullets 6–35 words", 3, 3 * (1 - share((l) => words(l.text) > 35 || words(l.text) < 6)), "Short, complete bullets are easy to scan.", { lines: "long" }),
      C("vague", "No vague filler words", 2, ls.some((l) => VAGUE.test(l.text)) ? 0 : 2, "“Hardworking, team player, various” say nothing a reviewer can check.", { lines: "vague" }),
      C("variety", "Varied verbs (none starts 3+ bullets)", 2, lines.some((l) => l.issues.some((i) => i.id === "repeat")) ? 1 : 2, "Variety reads better and shows a range of work."),
    ] },
    { name: `Fit for ${role.replace(/ \(.*\)$/, "")}`, checks: [
      C("target", "Headline or summary names the target role", 3, headlineHasRole || roleWords.some((w) => new RegExp(w, "i").test(summary)) ? 3 : 0, "Match the role you apply for.", { auto: "headline" }),
      C("aiskills", "5+ AI-training skills shown with evidence", 6, 6 * prop(r.aiSkills.length, 5), "Platforms hire for evidence of evaluation, annotation, ranking, rubrics, QA.", { add: "practice" }),
      C("keywords", `60%+ of key terms for this role (${kwHit.length}/${kws.length})`, 5, 5 * prop(kwHit.length / kws.length, 0.6), "Reviewers and filters look for these words. Add only those that are true for you.", { add: "keywords" }),
      C("tools", "3+ tools named", 2, 2 * prop(toolCount, 3), "Name the tools you have really used: Label Studio, Excel, SQL, Python…", { add: "tools" }),
    ] },
    { name: "Credibility & extras", checks: [
      C("certs", "Certifications, training or projects", 3, certSection ? 3 : 0, "Shows you're learning; this academy's certificates count.", { add: "certs" }),
      C("langs", "Languages with honest levels", 3, langLevels ? 3 : r.stats.languages.length ? 1.5 : 0, "Many AI projects need multilingual raters.", { add: "languages" }),
      C("dates", "Dates consistent and newest first", 2, (r.quality.bands.find((b) => b.name === "Consistency")?.score || 0) >= 86 ? 2 : 1, "Gaps or overlaps raise questions; explain part-time or contract work."),
      C("avail", "Availability in one short line", 2, availLine ? 2 : 0, "Hours per week and time zone help matching, but keep it short.", { add: "availability" }),
    ] },
    { name: "Format, length & privacy", checks: [
      C("words", "Length 1–2 pages (350–900 words)", 3, totalWords >= 350 && totalWords <= 900 ? 3 : totalWords >= 250 && totalWords <= 1200 ? 1.5 : 0, "Long enough for evidence, short enough to read fully.", { auto: totalWords > 900 ? "shorten" : undefined }),
      C("private", "No unneeded personal details", 4, sensitive ? 0 : 4, "Date of birth, marital status, religion or ID numbers aren't needed and can cause bias.", { auto: "sensitive" }),
      C("repeat", "No result repeated 3+ times", 2, metricRepeats ? 0 : 2, "Say each result once, where it's strongest.", { auto: "repetition" }),
      C("clean", "Clean formatting", 1, /\t|\s{4,}|[|]{2,}/.test(text) ? 0 : 1, "Tabs, tables and odd spacing break platform parsers.", { auto: "tidy" }),
    ] },
  ];
  for (const c of categories) { c.pts = c.checks.reduce((a, x) => a + x.pts, 0); c.earned = Math.round(c.checks.reduce((a, x) => a + x.earned, 0) * 10) / 10; c.score = Math.round((100 * c.earned) / c.pts); }
  const score = Math.round(categories.reduce((a, c) => a + c.earned, 0));
  const failing = categories.flatMap((c) => c.checks.filter((x) => !x.ok).map((x) => ({ ...x, category: c.name, gain: Math.round((x.pts - x.earned) * 10) / 10 }))).sort((a, b) => b.gain - a.gain);
  return { score, ready: score >= READY, toReady: Math.max(0, READY - score), categories, failing, lines, role, keywords: { hit: kwHit, miss: kwMiss }, report: r };
}

// The report the rest of the CV Lab shows, with the strict score as the overall.
export function analyseStrict(text, target) {
  const s = scanCv(text, target);
  const r = s.report;
  const verdict = s.score >= READY ? "Ready to send: it meets the standard platforms expect." : s.score >= 75 ? `Close: ${s.toReady} more points to reach ${READY}. Open "2 · Fix & download".` : `Not ready yet: ${s.toReady} points to ${READY}. Open "2 · Fix & download" to fix it step by step.`;
  r.quality = { overall: s.score, summary: verdict, bands: s.categories.map((c) => ({ name: c.name, score: c.score, note: c.checks.filter((x) => !x.ok).map((x) => x.label).join(" · ") || "All checks passed." })) };
  r.version = 3;
  r.target = s.role;
  return r;
}
