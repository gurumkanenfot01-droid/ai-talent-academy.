// Live AI video interview: question plan, spoken follow-ups and the final report (offline engine).
// With the site's AI switched on, follow-ups and the report come from Claude instead (see LiveInterview.jsx).
import { scoreAnswer } from "./score.js";

export const INTERVIEWER = "Nova";
const lc = (s) => String(s || "").toLowerCase();
const words = (s) => (String(s || "").trim() ? String(s).trim().split(/\s+/).length : 0);

export function planQuestions(role, n, cvTitle) {
  const pool = role.pool.slice();
  const intro = pool.find((q) => q.kind === "intro") || pool[0];
  const rest = pool.filter((q) => q !== intro);
  const qs = [intro, ...rest].slice(0, n);
  if (cvTitle && qs.length >= 3) qs.splice(1, 0, { kind: "story", text: `I see you worked as ${cvTitle}. Walk me through one piece of work there you're proud of, and what you did yourself.`, tip: "Situation, your own actions, the result with a number.", checks: [{ label: "Your own actions", any: ["i "] }, { label: "A result", any: ["result", "improv", "reduc", "increas", "%"] }] });
  return qs.slice(0, n);
}

export const iv = (role) => (/interview$/i.test(role) ? role : `${role} interview`);
export const greeting = (name, role, n, mins) =>
  `Hi${name ? ` ${name}` : ""}, I'm ${INTERVIEWER}, your AI interviewer for the ${iv(role)}. We'll go through ${n} questions, about ${mins} minutes in total. Answer out loud as you would in a real interview, with specific examples from your own experience. Take your time; when you finish an answer, just pause and I'll continue, or press Done. Let's begin.`;

const ACKS = ["Thank you.", "Okay.", "Thanks for that.", "Understood.", "Alright.", "Got it."];
export const ack = (i) => ACKS[i % ACKS.length];

// At most one follow-up per question, on what they actually said.
export function liveFollowUp(q, answer, i) {
  const a = lc(answer), n = words(answer);
  if (n === 0) return null;
  if (n < 25) return "Could you expand on that with a specific example from your own experience?";
  const mine = (a.match(/\bi\b|\bmy\b|\bi'm\b|\bi've\b/g) || []).length, ours = (a.match(/\bwe\b|\bour\b|\bthe team\b/g) || []).length;
  if (["story", "intro"].includes(q.kind) && ours > mine + 1) return "You mentioned the team a lot. What did you personally do?";
  if (["story", "scenario"].includes(q.kind) && !/\b(result|so that|which meant|led to|improv|reduc|increas|saved|in the end|as a result|outcome)/.test(a)) return q.kind === "story" ? "And what was the result? How did it turn out?" : "What would the outcome be, and how would you know you got it right?";
  if (q.kind === "story" && !/\d/.test(a) && i % 2 === 0) return "Can you put a number on that? How many, how often, or how much?";
  if (["knowledge", "scenario"].includes(q.kind) && !/\b(because|so|therefore|which means|that's why|since)\b/.test(a)) return "Why would you do it that way? Talk me through your reasoning.";
  return null;
}

const NOTE = {
  "Critical thinking": ["Checked claims, weighed risks and edge cases before deciding.", "Some questioning of the problem, but limited checking of claims or risks.", "Accepted things at face value; little checking, comparison or risk awareness."],
  "Domain understanding": ["Accurate, relevant knowledge that matched what each question needed.", "Partly relevant knowledge; key points were missing in some answers.", "Few of the key points each question was looking for."],
  "Communication clarity": ["Clear, well-paced answers of a good length.", "Understandable, but answers were too short, too long or had filler words.", "Answers were hard to follow or too brief to judge."],
  "Reasoning quality": ["Explained the why, in clear steps.", "Some reasoning, but steps and reasons weren't always explained.", "Conclusions without reasons or steps."],
  "Evidence & examples": ["Backed answers with real examples, own actions and numbers.", "Some examples, but few results or numbers.", "Claims without examples, results or numbers."],
};
const level = (x) => Math.max(1, Math.min(5, Math.round(1 + 4 * x)));
const noteFor = (name, s) => NOTE[name][s >= 4 ? 0 : s >= 3 ? 1 : 2];

export function liveReport(turns, role, meta) {
  const items = turns.map((t) => {
    const text = t.answers.filter(Boolean).join(" ");
    const sa = text ? scoreAnswer(text, t.q) : { score: 0, words: 0, good: [], improve: ["No answer was given."], found: [] };
    return { q: t.q, text, sa, skipped: !text, follow: t.follow };
  });
  const answered = items.filter((x) => !x.skipped);
  const avg = (f) => items.length ? items.reduce((a, x) => a + (x.skipped ? 0 : f(x)), 0) / items.length : 0;
  const cover = (x) => x.sa.found.length ? x.sa.found.filter((f) => f.ok).length / x.sa.found.length : Math.min(1, x.sa.score / 80);
  const crit = avg((x) => Math.min(1, (/\b(check|verif|source|evidence|compar|risk|edge case|assum|wrong|error|flag|test)/i.test(x.text) ? 0.5 : 0) + 0.5 * cover(x)));
  const domain = avg(cover);
  const clarity = avg((x) => { const w = x.sa.words; const l = w < 25 ? 0.15 : w < 60 ? 0.6 : w <= 230 ? 1 : 0.7; const fill = (x.text.match(/\b(um+|uh+|erm|you know|kind of|sort of|basically)\b/gi) || []).length; return Math.max(0, l - Math.min(0.4, fill * 0.06)); });
  const reason = avg((x) => Math.min(1, (/\b(because|so that|therefore|which means|that's why|since)\b/i.test(x.text) ? 0.5 : 0) + (/\b(first|then|next|finally|step)\b/i.test(x.text) ? 0.3 : 0) + (x.sa.words >= 60 ? 0.2 : 0)));
  const evidence = avg((x) => Math.min(1, (/\d/.test(x.text) ? 0.4 : 0) + (/\b(for example|for instance|when i|at my|in my (last|previous|current)|once)\b/i.test(x.text) ? 0.3 : 0) + (/\b(result|improv|reduc|increas|saved|led to)\b/i.test(x.text) ? 0.3 : 0)));
  const competencies = [["Critical thinking", crit], ["Domain understanding", domain], ["Communication clarity", clarity], ["Reasoning quality", reason], ["Evidence & examples", evidence]]
    .map(([name, x]) => { const score = items.length && answered.length ? level(x) : 1; return { name, score, note: noteFor(name, score) }; });
  const overall = Math.round(items.length ? items.reduce((a, x) => a + x.sa.score, 0) / items.length : 0);
  const recommendation = answered.length < items.length * 0.6 ? "Not yet" : overall >= 75 ? "Advance" : overall >= 55 ? "Borderline" : "Not yet";
  const best = [...competencies].sort((a, b) => b.score - a.score)[0], worst = [...competencies].sort((a, b) => a.score - b.score)[0];
  const summary = !answered.length
    ? `The candidate did not answer any of the ${items.length} questions, so no competencies could be demonstrated. This interview would not advance.`
    : `The candidate answered ${answered.length} of ${items.length} questions for the ${iv(role.name)}${answered.length < items.length ? `, skipping ${items.length - answered.length}` : ""}. ${best.name} was the strongest area (${best.score}/5): ${best.note.charAt(0).toLowerCase() + best.note.slice(1)} The main weakness was ${worst.name.toLowerCase()} (${worst.score}/5): ${worst.note.charAt(0).toLowerCase() + worst.note.slice(1)} ${recommendation === "Advance" ? "On this showing, the candidate would likely advance to the next stage." : recommendation === "Borderline" ? "This is a borderline result; stronger evidence and fuller answers would make the case." : "The candidate is not yet ready for this role; practise the weakest answers below and try again."}`;
  return {
    overall, recommendation, competencies, summary, engine: "offline",
    items: items.map((x) => ({ q: x.q.text, kind: x.q.kind, answer: x.text, score: x.sa.score, good: x.sa.good.join(" "), improve: x.sa.improve.join(" "), better: x.q.model || "", follow: x.follow })),
    stats: { questions: items.length, responses: answered.length, minutes: Math.max(1, Math.round((meta.ms || 0) / 60000)) },
  };
}

export function transcriptText(log, roleName, meta) {
  const head = [`Live AI interview: ${roleName}`, `${new Date(meta.at).toLocaleString()} · ${Math.max(1, Math.round(meta.ms / 60000))} min`, ""];
  return head.concat(log.map((l) => `[${new Date(l.t - meta.at).toISOString().slice(14, 19)}] ${l.who === "ai" ? INTERVIEWER : "You"}: ${l.text}`)).join("\n");
}

// Plain-text report in the layout the PDF builder understands (name line, CAPS headings, bullets).
export function reportText(r, roleName, meta) {
  const out = [`Interview report: ${roleName}`, `${new Date(meta.at).toLocaleDateString()} · ${r.stats.questions} questions · ${r.stats.responses} responses · ${r.stats.minutes} min · overall ${r.overall}/100 · ${r.recommendation}`, "", "SUMMARY", r.summary, "", "COMPETENCIES"];
  for (const c of r.competencies) out.push(`• ${c.name}: ${c.score}/5. ${c.note}`);
  out.push("", "QUESTION BY QUESTION");
  r.items.forEach((x, k) => {
    out.push("", `Q${k + 1}. ${x.q} (${x.score}/100)`);
    out.push(`• Your answer: ${x.answer || "(no answer)"}`);
    if (x.good) out.push(`• Good: ${x.good}`);
    if (x.improve) out.push(`• Improve: ${x.improve}`);
    if (x.better) out.push(`• Stronger answer: ${x.better}`);
  });
  return out.join("\n");
}

// ---------- report for the CV-based interview: graded point by point ----------
import { gradeAnswer } from "./cvQuestions.js";
export function cvReport(turns, meta) {
  const items = turns.map((t) => {
    const answer = t.answers.filter(Boolean).join(" ");
    const g = gradeAnswer(answer, t.q);
    return { q: t.q.text, cat: t.q.cat, why: t.q.why, answer, follow: t.follow, model: t.q.model, ...g };
  });
  const avg = (list) => (list.length ? Math.round(list.reduce((a, x) => a + x.score, 0) / list.length) : null);
  const by = (cats) => items.filter((x) => cats.includes(x.cat));
  const comp = (name, list, note) => { const v = avg(list); return v == null ? null : { name, score: Math.max(1, Math.min(5, Math.round(1 + v / 25))), pct: v, note: note(v) }; };
  const consItems = items.filter((x) => x.consistency.length);
  const competencies = [
    comp("Experience depth", by(["Background", "Experience", "Education"]), (v) => v >= 75 ? "Explained real work in depth: own actions, method and results." : v >= 50 ? "Described the work, but method or results were thin in places." : "Answers about your own CV were vague. Prepare each claim with how and results."),
    comp("Technical knowledge", by(["Technical"]), (v) => v >= 75 ? "Correct, practical answers on the tools you list." : v >= 50 ? "Partly correct; key technical points were missing." : "Key technical points were wrong or missing for tools on your CV. Interviewers will test anything you list."),
    comp("Judgement in role scenarios", by(["Role scenario"]), (v) => v >= 75 ? "Sound judgement with clear priorities." : v >= 50 ? "Reasonable, but priorities or checks were incomplete." : "The scenario answer missed the main risks or steps."),
    comp("Communication", items, () => { const d = items.flatMap((x) => x.delivery); const bad = d.filter((x) => !x.ok).length; return bad === 0 ? "Clear answers of a good length." : `${bad} delivery issue(s): length or filler words. See each answer.`; }),
    consItems.length ? { name: "Consistency with your CV", score: Math.max(1, Math.round(1 + 4 * consItems.filter((x) => x.consistency[0].ok).length / consItems.length)), pct: Math.round(100 * consItems.filter((x) => x.consistency[0].ok).length / consItems.length), note: consItems.every((x) => x.consistency[0].ok) ? "Your answers backed up the claims on your CV." : "Some answers didn't back up (or contradicted) the numbers on your CV." } : null,
  ].filter(Boolean);
  const overall = avg(items) || 0;
  const answered = items.filter((x) => x.answer).length;
  const integ = meta.integrity || { switches: 0, awayMs: 0 };
  const recommendation = answered < items.length * 0.6 || integ.switches >= 4 ? "Not yet" : overall >= 75 ? "Advance" : overall >= 55 ? "Borderline" : "Not yet";
  const sorted = [...competencies].sort((a, b) => b.pct - a.pct);
  const summary = !answered ? `The candidate did not answer the questions, so none of the claims on the CV could be verified.`
    : `The candidate answered ${answered} of ${items.length} CV-based questions. Strongest area: ${sorted[0].name.toLowerCase()} (${sorted[0].score}/5). Weakest: ${sorted[sorted.length - 1].name.toLowerCase()} (${sorted[sorted.length - 1].score}/5): ${lower(sorted[sorted.length - 1].note)}${integ.switches ? ` The candidate left the interview tab ${integ.switches} time(s), which real AI interviews flag.` : ""} ${recommendation === "Advance" ? "Recommended to advance." : recommendation === "Borderline" ? "Borderline: strengthen the weak answers below before a real interview." : "Not ready yet: practise the answers marked ✗ below."}`;
  return { overall, recommendation, competencies, summary, items, integrity: integ, engine: "offline", stats: { questions: items.length, responses: answered, minutes: Math.max(1, Math.round((meta.ms || 0) / 60000)) } };
}
const lower = (s) => s.charAt(0).toLowerCase() + s.slice(1);

export function cvReportText(r, title, meta) {
  const out = [`Interview report: ${title}`, `${new Date(meta.at).toLocaleDateString()} · ${r.stats.questions} questions · ${r.stats.responses} answered · ${r.stats.minutes} min · ${r.overall}/100 · ${r.recommendation}`, "", "SUMMARY", r.summary, "", "COMPETENCIES"];
  for (const c of r.competencies) out.push(`• ${c.name}: ${c.score}/5. ${c.note}`);
  out.push("", "QUESTION BY QUESTION");
  r.items.forEach((x, k) => {
    out.push("", `Q${k + 1} (${x.cat}). ${x.q}`, `Score ${x.score}/100 · ${x.verdict}`);
    out.push(`• Your answer: ${x.answer || "(no answer)"}`);
    for (const p of x.points) out.push(`• ${p.ok ? "Right" : "Missing"} (${p.label}): ${p.why}`);
    for (const c of x.consistency) out.push(`• CV check: ${c.why}`);
    if (x.model) out.push(`• Strong answer: ${x.model}`);
  });
  return out.join("\n");
}
