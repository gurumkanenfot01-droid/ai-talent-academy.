// CV-based interview (like an AI recruiter interview): every question comes from the candidate's CV —
// their roles, the claims and numbers in their bullets, the tools they list, their field and the target
// role — and every answer is graded point by point with the reason it's right or wrong.
import { analyseCv } from "../cvlab/analyse.js";
import { parseCv } from "../cvlab/fix.js";
import { roleById } from "./roles.js";
import { scoreAnswer } from "./score.js";

const P = (label, any, ok, miss) => ({ label, any, ok, miss });
const OWN = P("What you did yourself", [" i ", " i'", " my "], "You described your own actions (“I…”), not just the team's.", "You didn't say what YOU did. Interviewers score your personal contribution, so use “I…”.");
const HOW = P("How you did it (method/steps)", ["first", "then", "by ", "using", "step", "process", "so i", "i used", "i set up", "i built", "i created", "i checked"], "You explained the method, not just the outcome.", "You gave the outcome but not HOW you did it. Walk through the steps or the method.");
const RESULT = P("The result", ["result", "led to", "which meant", "improv", "reduc", "increas", "saved", "so that", "outcome", "in the end", "%"], "You closed with a result.", "No clear result. Always finish with what changed because of your work.");
const MEASURE = P("How it was measured", ["measur", "track", "dashboard", "metric", "kappa", "score", "accuracy", "rate", "compared", "baseline", "before", "after"], "You explained how the result was measured, which makes the claim credible.", "You didn't say how the result was measured. Name the metric and how you tracked it (before vs after).");

// Technical questions, picked from the tools and methods on the CV. Each point has the reason it matters.
const TECH = [
  { id: "sql", re: /\bsql\b|mysql|postgres/i, topic: "SQL", text: "Your CV lists SQL. How would you find duplicate records in a table, and how would you check for missing values?",
    points: [P("GROUP BY with HAVING COUNT > 1", ["group by", "having", "count"], "Correct: GROUP BY the identifying columns with HAVING COUNT(*) > 1 returns the duplicates.", "Missing the standard method: GROUP BY the key columns, then HAVING COUNT(*) > 1."), P("IS NULL for missing values", ["is null", "null", "coalesce", "count(*) - count"], "Correct: WHERE column IS NULL (or COUNT(*) − COUNT(column)) finds missing values.", "You didn't mention IS NULL. In SQL, missing values are NULL and need IS NULL (= NULL never matches)."), P("Checking before deleting", ["check", "review", "sample", "verify", "before delet", "confirm"], "Good practice: you'd review the results before changing data.", "Say you'd review a sample before deleting or fixing anything: some ‘duplicates’ are legitimate.")],
    model: "I'd find duplicates with GROUP BY on the columns that identify a record, for example user_id and date, with HAVING COUNT(*) > 1. For missing values I'd use WHERE column IS NULL, or compare COUNT(*) with COUNT(column) for each column. Before deleting anything I'd review a sample, because some apparent duplicates are real repeat events." },
  { id: "python", re: /\bpython\b|pandas/i, topic: "Python", text: "You mention Python. How would you load a CSV of model responses and find the rows where the label is missing?",
    points: [P("Load with pandas", ["pandas", "read_csv", "pd."], "Correct: pandas.read_csv loads the file into a DataFrame.", "Name the tool: pandas, with pd.read_csv('file.csv')."), P("Find missing with isna / isnull", ["isna", "isnull", "notna", "dropna", "none", "nan"], "Correct: df[df['label'].isna()] selects rows with a missing label.", "Use df['label'].isna() (or isnull()) to select missing labels; checking == '' misses NaN."), P("Also empty strings / next step", ["empty", "strip", "''", "\"\"", "count", "len", "export", "fix", "report"], "Good: you thought about empty strings or what you'd do next.", "Mention empty strings too (they aren't NaN) and what you'd do with the rows: count, report or fix them.")],
    model: "I'd load it with pandas: df = pd.read_csv('responses.csv'). Then missing = df[df['label'].isna() | (df['label'].astype(str).str.strip() == '')] catches both NaN and empty strings. I'd print len(missing), check a few rows to understand why, and export them for relabelling." },
  { id: "sheets", re: /\bexcel\b|google sheets|spreadsheet/i, topic: "Excel / Sheets", text: "You use spreadsheets. How would you flag duplicate entries and impossible values in a large sheet?",
    points: [P("Duplicates: COUNTIF or Remove duplicates", ["countif", "conditional format", "remove duplicates", "unique", "duplicate"], "Correct: COUNTIF(range, cell) > 1 or conditional formatting flags duplicates.", "Name the method: =COUNTIF(A:A, A2) > 1, conditional formatting, or Data → Remove duplicates (after checking)."), P("Rules for impossible values", ["if(", "if ", "data validation", "filter", "rule", "between", "< 0", "greater", "range"], "Correct: IF rules, filters or data validation catch impossible values (e.g. age < 0).", "Define what ‘impossible’ means (age < 0, dates in the future) and flag it with IF, filters or data validation."), P("Review before fixing", ["check", "review", "verify", "flag", "column", "highlight"], "Good: you'd flag first, then review.", "Flag in a helper column first, then review, rather than deleting straight away.")],
    model: "For duplicates I'd add a helper column with =COUNTIF($A:$A, A2) > 1 or use conditional formatting, then review before removing. For impossible values I'd write the rules down first, for example age between 0 and 120 and no future dates, flag them with an IF formula or a filter, and add data validation so new entries can't break the rules." },
  { id: "kappa", re: /kappa|inter-?annotator|agreement/i, topic: "Inter-annotator agreement", text: "Your CV mentions agreement between annotators. Explain Cohen's kappa to a new rater. Why not just use percent agreement?",
    points: [P("Corrects for chance agreement", ["chance", "random", "by luck", "expected agreement"], "Correct: kappa removes the agreement you'd expect by chance, which percent agreement ignores.", "The key point is missing: kappa corrects for agreement that would happen by chance."), P("What the values mean", ["0 ", "1 ", "zero", "one", "-1", "0.6", "0.8", "perfect", "moderate", "substantial", "scale"], "Correct: you explained the scale (1 = perfect, 0 = chance level).", "Explain the scale: 1 is perfect agreement, 0 is no better than chance (above ~0.6 is usually good)."), P("Why it matters in practice", ["guideline", "calibrat", "unclear", "train", "improve", "disagree"], "Good: you linked low agreement to unclear guidelines or calibration.", "Say what you do with it: low kappa usually means unclear guidelines, so you calibrate raters and fix the guide.")],
    model: "Percent agreement can look high just by luck: if 90% of items are ‘positive’, two raters agree a lot even when guessing. Cohen's kappa removes the agreement you'd expect by chance: 1 is perfect, 0 is chance level, and above about 0.6 is usually good. When it's low I look for the labels people disagree on, fix the guideline examples and run a calibration session." },
  { id: "eval", re: /rubric|response evaluat|llm|chatbot|ai[- ]generated|model (output|response)/i, topic: "AI response evaluation", text: "You've evaluated AI responses. How would you rate a fluent, well-written answer that contains one wrong fact?",
    points: [P("Accuracy outweighs fluency", ["accura", "wrong fact", "factual", "incorrect", "error", "outweigh", "more important"], "Correct: a factual error outweighs good writing; fluency can make errors more harmful.", "The key principle is missing: accuracy matters more than fluency, and a confident wrong fact can mislead users."), P("Verify with a source", ["source", "check", "verify", "look up", "reference", "search"], "Correct: you'd verify the fact before marking it.", "Say you'd verify the fact against a reliable source before penalising it."), P("Severity and written justification", ["severity", "minor", "major", "harm", "justif", "explain", "rationale", "comment"], "Good: you'd weigh severity and justify the rating in writing.", "Mention severity (how harmful is the error?) and that you'd justify the rating in writing.")],
    model: "I'd rate it down despite the good writing, because accuracy comes before fluency, and a confident wrong fact is more misleading. First I'd verify the fact with a reliable source. Then I'd judge severity: a wrong date in trivia is a moderate issue, a wrong drug dose is a major failure. I'd write a short justification quoting the wrong sentence and the correct fact." },
  { id: "rank", re: /\brank|preference|pairwise|side[- ]by[- ]side|rlhf|compar\w+ (model|response)/i, topic: "Preference ranking", text: "When you compare two AI responses that are both partly wrong, how do you decide which is better?",
    points: [P("A clear order of criteria", ["safety", "harm", "accura", "instruction", "helpful", "first", "priorit"], "Correct: you used an order of criteria (safety, accuracy, instructions, helpfulness).", "Give your order of criteria: safety first, then accuracy, then following instructions, then helpfulness and style."), P("Weigh the severity of each error", ["severity", "worse", "minor", "major", "serious", "impact"], "Correct: you compared how serious each error is, not just how many.", "Compare the severity of the errors, not just the number of them."), P("Justify the choice", ["justif", "explain", "rationale", "because", "write", "tie", "equal", "same"], "Good: you'd explain your choice (or call a tie when truly equal).", "Say you'd write a short rationale, and that a tie is fine when they're genuinely equal.")],
    model: "I go through the criteria in order: safety, then factual accuracy, then whether it followed the instructions, then helpfulness and style. If both are partly wrong, I compare how serious each error is: one harmful error is worse than two cosmetic ones. I pick the better one, note the strength of the preference, and write a short rationale; if they're genuinely equal I call it about the same." },
  { id: "annotation", re: /label studio|cvat|labelbox|bounding box|annotat|labell?ing/i, topic: "Annotation quality", text: "How do you keep your labels consistent across a large annotation batch, especially on edge cases?",
    points: [P("Follow the guidelines", ["guideline", "instruction", "rule", "definition"], "Correct: you anchor every decision to the guidelines.", "Mention the guidelines: consistency comes from applying the same written rules every time."), P("Handle edge cases (log / escalate)", ["edge", "unclear", "escalat", "ask", "log", "note", "flag", "ambig"], "Correct: you log or escalate unclear cases instead of guessing.", "Say what you do with unclear items: log them and escalate, never guess."), P("Quality checks", ["review", "qa", "check", "sample", "calibrat", "gold", "audit"], "Good: you review your own work or use gold/calibration items.", "Add a quality step: spot-check samples, use gold items or calibration with other raters.")],
    model: "I re-read the guidelines before each batch and keep a short note of decisions on unclear cases, so I apply them the same way every time. When something truly isn't covered, I flag it and ask instead of guessing. I spot-check a sample of my own labels at the end and compare with gold items or the team's calibration examples." },
  { id: "audio", re: /transcri|audio/i, topic: "Transcription", text: "How do you handle a part of an audio clip you can't hear clearly?",
    points: [P("Mark it, don't guess", ["inaudible", "unclear", "tag", "mark", "not guess", "don't guess", "never guess"], "Correct: you mark unclear audio with the required tag instead of guessing.", "The key rule: never guess. Mark it with the project's tag (e.g. [inaudible])."), P("Replay or slow down first", ["replay", "listen again", "slow", "headphone", "volume", "rewind"], "Good: you'd try replaying or slowing it first.", "Say you'd replay it, slow it down or use headphones before marking it."), P("Follow the project rules / timestamps", ["guideline", "timestamp", "rule", "format"], "Good: you'd follow the project's format, including timestamps.", "Mention the project's guidelines and timestamps for the unclear part.")],
    model: "I replay the section, slow it down and use headphones. If I still can't make it out, I don't guess: I mark it with the project's tag, like [inaudible], with a timestamp if the guidelines ask for one, so a reviewer can check it." },
  { id: "sampling", re: /sampling|statistic|regression|hypothesis|quantitative/i, topic: "Sampling", text: "Your background includes statistics. Explain random versus risk-based sampling for quality checks, and when you'd use each.",
    points: [P("Random gives an unbiased estimate", ["random", "unbiased", "representative", "estimate", "overall"], "Correct: random sampling gives a fair estimate of overall quality.", "Explain that random sampling gives an unbiased estimate of overall quality."), P("Risk-based targets likely errors", ["risk", "high-risk", "target", "new rater", "difficult", "likely"], "Correct: risk-based sampling focuses on where errors are most likely or most costly.", "Explain that risk-based sampling targets where errors are likely or costly (new raters, hard items)."), P("Use both / sample size", ["both", "combine", "size", "percent", "%", "enough"], "Good: you'd combine them and think about sample size.", "Say you'd often combine both, and choose a sample size big enough to trust.")],
    model: "Random sampling picks items by chance, so it gives an unbiased estimate of the overall error rate. Risk-based sampling deliberately checks where errors are likely or costly: new raters, difficult categories or high-impact items. I'd use random sampling to report quality and risk-based sampling to find problems, usually both together, with a sample big enough to trust." },
  { id: "dash", re: /looker|power ?bi|tableau|dashboard/i, topic: "Quality dashboards", text: "You've built dashboards. What would you put on a weekly quality dashboard for an annotation team, and why?",
    points: [P("Accuracy / error rate", ["accura", "error rate", "quality score", "agreement"], "Correct: the core metric (accuracy or error rate) is there.", "Start with the core metric: accuracy or error rate (or agreement)."), P("Breakdown by error type and person", ["type", "categor", "per rater", "per annotator", "by person", "breakdown"], "Good: a breakdown shows WHERE problems are.", "Add a breakdown by error type and by rater so you know where to act."), P("Trend and action", ["trend", "week", "over time", "action", "follow", "decision"], "Good: trends and actions make it useful, not just pretty.", "Show the trend over weeks and the action taken, otherwise nobody uses it.")],
    model: "The headline is accuracy or error rate against the target, with the trend over the last weeks. Below it, errors broken down by type and by rater, so we know where to act, and throughput so quality isn't traded for speed. Each week I'd note the actions taken, like guideline fixes or coaching." },
  { id: "code", re: /javascript|typescript|react|node\.?js|\bjava\b|c\+\+|software|developer|programm/i, topic: "Code review", text: "How do you review code that an AI wrote before you trust it?",
    points: [P("Run it / test it", ["run", "test", "execute", "unit test"], "Correct: you'd actually run and test the code.", "Say you'd run it and write or run tests. Reading alone isn't enough."), P("Edge cases", ["edge", "empty", "null", "large", "invalid", "corner"], "Correct: you'd check edge cases.", "Mention edge cases: empty input, invalid values, very large data."), P("Logic, security and requirements", ["logic", "secur", "requirement", "spec", "read", "readab", "efficien"], "Good: you'd check the logic and that it meets the requirement.", "Check the logic against the requirement, plus security and efficiency.")],
    model: "I read it against the requirement first, then run it with normal inputs and edge cases like empty lists, invalid values and very large inputs. I add a few unit tests, look for security issues such as unvalidated input, and check it's reasonably efficient. I only trust it once the tests pass and I understand every line." },
  { id: "translate", re: /translat|locali[sz]/i, topic: "Translation quality", text: "How do you judge whether an AI translation is good?",
    points: [P("Meaning is accurate", ["meaning", "accura", "source", "same", "faithful"], "Correct: meaning accuracy against the source comes first.", "Start with meaning: does it say exactly what the source says?"), P("Natural and fluent", ["natural", "fluen", "native", "read"], "Correct: it should read naturally to a native speaker.", "Check that it reads naturally to a native speaker, not word-for-word."), P("Terms, tone and culture", ["term", "tone", "cultur", "formal", "idiom", "context"], "Good: you'd check terminology, tone and cultural fit.", "Mention terminology, tone/formality and cultural references.")],
    model: "First I compare it with the source sentence by sentence to make sure the meaning is exactly the same, with nothing added or lost. Then I read it as a native speaker would: does it sound natural? Finally I check terminology, tone and formality, and idioms or cultural references that need adapting rather than translating literally." },
];

// CV field → expert interview with field-specific scenario questions
const FIELD = [[/health|medic|nurs|pharm/i, "dom-medicine"], [/law|legal/i, "dom-law"], [/financ|account/i, "dom-finance"], [/biolog|chemist|physic|mathemat|engineer/i, "dom-stem"], [/language|translat/i, "dom-languages"], [/writing|editing/i, "dom-writing"], [/education|teach/i, "dom-education"], [/statistic|data quality/i, "dom-data"]];

const clean = (s) => s.replace(/^[•\-*\s]+/, "").replace(/\s+/g, " ").trim();
const nums = (s) => (s.match(/\d[\d,.]*%?/g) || []).map((n) => n.replace(/[.,]$/, ""));

// Experience entries: title/company/dates + bullets, from the parsed CV.
function jobsOf(cv) {
  const out = [];
  for (const sec of cv.sections.filter((s) => ["experience", "projects"].includes(s.key))) {
    let cur = null;
    for (const it of sec.items) {
      if (it.kind === "head") {
        const isDate = /\b(19|20)\d{2}\b|present|current/i.test(it.text) && it.text.split(/\s+/).length <= 8;
        if (!cur || cur.bullets.length) { cur = { title: "", company: "", dates: "", bullets: [] }; out.push(cur); }
        if (isDate) cur.dates = it.text; else if (!cur.title) { const [t, c] = it.text.split(/\s+[—–|@]\s+|\s+at\s+|,\s+/); cur.title = clean(t || ""); cur.company = clean((c || "").replace(/\(.*?\)/g, "")); }
      } else if (cur) cur.bullets.push(clean(it.text));
    }
  }
  return out.filter((j) => j.title || j.bullets.length);
}

const lower1 = (s) => (/^[A-Z][a-z]/.test(s) ? s[0].toLowerCase() + s.slice(1) : s);
// "Responsible for X" / "Reviewed X" / "I reviewed X" → a first-person clause: "I was responsible for X" / "I reviewed X"
const asI = (b) => { const t = b.replace(/\.$/, ""); if (/^i\s/i.test(t)) return `I ${t.slice(2)}`; if (/^(responsible|in charge|involved|tasked)/i.test(t)) return `I was ${lower1(t)}`; return `I ${lower1(t)}`; };

export function buildFromCv(text, target, n = 8) {
  const r = analyseCv(text);
  const cv = parseCv(text);
  const jobs = jobsOf(cv);
  const name = (r.person.name || "").split(/\s+/)[0] || "";
  const qs = [];
  const at = (j) => `${j.title}${j.company ? ` at ${j.company}` : ""}`;
  // "As Data Annotator at X" — or a safe wording when the CV line had no job title
  const lead = (j) => (j.title ? `As ${at(j)}` : j.company ? `In your role at ${j.company}` : "In a previous role");

  // 1. intro, anchored in their latest role
  const j0 = jobs[0];
  qs.push({ kind: "intro", cat: "Background", text: j0 ? `Let's start with your background. I see you're ${/present|current/i.test(j0.dates) ? "currently" : "most recently"} ${/^(an?|the)\s/i.test(j0.title) ? "" : /^[aeiou]/i.test(j0.title) ? "an " : "a "}${at(j0)}. Walk me through your career so far and what led you to apply for this ${target ? lower1(target.replace(/\s*\(.*\)$/, "")) : "AI training"} role.` : "Let's start with your background. Walk me through your experience and what led you to apply for this role.",
    why: j0 ? `Your CV's most recent role: “${at(j0)}${j0.dates ? `, ${j0.dates}` : ""}”.` : "Every interview starts with your background.",
    points: [P("A clear path through your career", ["then", "after", "before", "started", "moved", "since", "year"], "You told it as a clear path, in order.", "Give a short path in order: where you started, what you did next, where you are now."), P("Links to this role", ["ai", "evaluat", "annotat", "data", "quality", "training", "model", "this role", "because"], "You linked your experience to this role.", "Link your background to THIS role: which skills carry over and why you want it."), RESULT],
    model: j0 ? `I'm currently ${at(j0)}, where ${j0.bullets[0] ? asI(j0.bullets[0]) : "I [your main responsibility]"}. Before that, [previous role and what you learned]. Across these roles I've built [2 strongest skills], and I want this role because [specific reason linked to the work].` : "", cvFacts: [] });

  // 2. deep dives on the strongest claims (bullets with numbers first)
  const claims = jobs.flatMap((j) => j.bullets.map((b) => ({ j, b }))).filter((x) => x.b.split(/\s+/).length >= 6)
    .sort((a, b) => (/\d/.test(b.b) - /\d/.test(a.b)) || (/(from \d|%|increas|reduc|improv|raised)/i.test(b.b) - /(from \d|%|increas|reduc|improv|raised)/i.test(a.b)));
  // one claim per job first (variety), then the next strongest
  const picked = [];
  for (const j of jobs) { const c = claims.find((x) => x.j === j); if (c) picked.push(c); }
  for (const c of claims) if (!picked.includes(c)) picked.push(c);
  const QUAL = P("How quality was checked", ["quality", "accura", "review", "agreement", "audit", "check", "guideline", "error"], "You explained how quality was kept and checked, not just the volume.", "Volume alone isn't impressive. Explain how you kept quality high and how it was checked.");
  for (const { j, b } of picked.slice(0, 3)) {
    const improvement = /(from\s+\d|\d+\s?%|increas|reduc|improv|raised|cut|saved|grew|lower)/i.test(b);
    const volume = !improvement && /\d/.test(b);
    qs.push({ kind: "story", cat: "Experience", text: `${lead(j)}, your CV says: “${b.replace(/\.$/, "")}.” ${improvement ? "Walk me through exactly how you did that. How did you measure the result, and what did you personally change?" : volume ? "How did you manage that volume while keeping quality high, and how was your work checked?" : "Tell me about a specific time you did this. What was the situation, what did you do, and what was the result?"}`,
      why: `Your CV claims this${j.title ? ` as ${at(j)}` : j.company ? ` at ${j.company}` : ""}.`, points: improvement ? [OWN, HOW, MEASURE, RESULT] : volume ? [OWN, HOW, QUAL] : [OWN, HOW, RESULT], cvFacts: nums(b), claim: b,
      model: `${lead(j)}, ${asI(b)}. The situation was [what the problem was]. I [first step], then [second step]${improvement ? `, and I tracked it with [metric/tool]: ${nums(b).join(" → ") || "[before → after]"}` : volume ? `, and quality was checked by [review/audit/agreement score]` : ""}. The result was [what changed, with a number].` });
  }
  // 3. technical questions from tools/methods named on the CV
  const tech = TECH.filter((t) => t.re.test(text)).slice(0, n >= 10 ? 3 : 2);
  for (const t of tech) qs.push({ kind: "knowledge", cat: "Technical", text: t.text, why: `Your CV mentions ${t.topic}.`, points: t.points, model: t.model, cvFacts: [] });
  // 4. field / scenario for the target role
  const fieldId = FIELD.find(([re]) => r.domains.slice(0, 2).some((d) => re.test(d.name)))?.[1];
  const fieldRole = fieldId && roleById[fieldId];
  const scen = fieldRole?.pool.find((x) => x.kind === "scenario") || roleById.outlier.pool.find((x) => x.kind === "scenario") || roleById.outlier.pool[1];
  if (scen) qs.push({ kind: "scenario", cat: "Role scenario", text: scen.text, why: fieldRole ? `Your CV shows experience in ${fieldRole.name.toLowerCase()}.` : `Core situation for ${target || "AI training"} work.`, points: (scen.checks || []).map((c) => P(c.label, c.any, `You covered: ${c.label.toLowerCase()}.`, `Missing: ${c.label.toLowerCase()}.`)), model: scen.model || "", cvFacts: [] });
  // 5. education / project depth
  const edu = cv.sections.find((s) => s.key === "education")?.items[0]?.text;
  const proj = text.match(/[^.\n]*\b(dissertation|thesis|capstone|final[- ]year project|research project)\b[^.\n]*/i)?.[0];
  if (proj || edu) qs.push({ kind: "story", cat: "Education", text: proj ? `Your CV mentions: “${clean(proj).slice(0, 140)}.” What was the question, how did you approach it, and what did you find?` : `You studied ${clean(edu).split(",")[0]}. What from your studies do you use most in practice? Give a concrete example.`, why: `From your CV: “${clean(proj || edu).slice(0, 120)}”.`, points: [HOW, RESULT, P("A concrete example", ["for example", "for instance", "when", "once", "in my"], "You gave a concrete example.", "Give one concrete example instead of a general description.")], model: "", cvFacts: [] });
  // 6. closing: motivation and availability
  qs.push({ kind: "motivation", cat: "Motivation & logistics", text: "Last question. Why do you want to do AI training work, and how many hours a week can you commit?", why: "Every recruiter checks motivation and availability.",
    points: [P("A specific reason", ["because", "enjoy", "interest", "skill", "want", "fit"], "You gave a real reason.", "Give a specific reason linked to your skills, not just ‘it's flexible’."), P("Concrete hours", ["/\\d+/", "hours", "full-time", "part-time"], "You gave concrete availability.", "Give a number: hours per week and when you're available."), P("Quality and reliability", ["quality", "careful", "deadline", "reliab", "consistent", "accura"], "You mentioned quality and reliability.", "Mention how you keep quality high and meet deadlines.")], model: "I enjoy careful evaluation work, and my experience in [your strongest relevant skill] fits it directly. I can commit [number] hours a week, mostly [time of day/time zone], and I protect quality by working in focused blocks and re-checking guidelines before each batch.", cvFacts: [] });

  // keep intro + closing, trim the middle to n
  while (qs.length > n) { const k = qs.findIndex((q, i) => i > 0 && i < qs.length - 1 && q.cat === "Education") ; qs.splice(k > 0 ? k : qs.length - 2, 1); }
  const outline = qs.reduce((a, q) => ({ ...a, [q.cat]: (a[q.cat] || 0) + 1 }), {});
  return { name, report: r, jobs, questions: qs.map((q, i) => ({ ...q, i })), outline };
}

const has = (t, w) => { const re = /^\/(.+)\/([a-z]*)$/.exec(w); return re ? new RegExp(re[1], re[2] || "i").test(t) : t.includes(w); };

// Grade one answer: each point ✓/✗ with the reason, plus consistency with the CV and delivery.
export function gradeAnswer(answer, q) {
  const text = String(answer || "").trim();
  if (!text) return { score: 0, verdict: "No answer", points: q.points.map((p) => ({ label: p.label, ok: false, why: p.miss })), consistency: [], delivery: [], words: 0 };
  const t = ` ${text.toLowerCase()} `;
  const points = q.points.map((p) => { const ok = p.any.some((w) => has(t, w)); return { label: p.label, ok, why: ok ? p.ok : p.miss }; });
  const consistency = [];
  if (q.cvFacts?.length) {
    const said = nums(text);
    const match = q.cvFacts.filter((f) => said.some((s) => s.replace(/[,%]/g, "") === f.replace(/[,%]/g, "")));
    if (match.length) consistency.push({ ok: true, why: `You restated the figures from your CV (${match.join(", ")}). Consistent answers build trust.` });
    else if (said.length) consistency.push({ ok: false, why: `The numbers you gave (${said.slice(0, 4).join(", ")}) don't match your CV (${q.cvFacts.join(", ")}). Interviewers check this: make your answer and CV agree.` });
    else consistency.push({ ok: false, why: `Your CV claims ${q.cvFacts.join(" → ")}, but you didn't mention it. Restate the result and explain how you got it.` });
  }
  const sa = scoreAnswer(text, { kind: q.kind === "knowledge" ? "knowledge" : "story", checks: [] });
  const delivery = [];
  if (sa.words < 40) delivery.push({ ok: false, why: `Only ${sa.words} words. Spoken answers need about 60–200 words (30 seconds to 1.5 minutes) to show depth.` });
  else if (sa.words > 320) delivery.push({ ok: false, why: `${sa.words} words is long. Make your main point in the first two sentences.` });
  else delivery.push({ ok: true, why: `Good length (${sa.words} words).` });
  const fillers = (text.match(/\b(um+|uh+|erm|you know|kind of|sort of|basically)\b/gi) || []).length;
  if (fillers >= 3) delivery.push({ ok: false, why: `${fillers} filler words (um, you know, kind of…). Pause instead.` });
  const pts = points.length ? points.filter((p) => p.ok).length / points.length : 0.5;
  const cons = consistency.length ? (consistency[0].ok ? 1 : 0) : 1;
  const lenF = sa.words < 25 ? 0.2 : sa.words < 40 ? 0.5 : sa.words <= 320 ? 1 : 0.7;
  const score = Math.round(100 * (0.6 * pts + 0.15 * cons + 0.15 * lenF + 0.1 * Math.min(1, sa.score / 70)) - Math.min(8, fillers * 2));
  let s = Math.max(0, Math.min(100, score));
  // Relevance: an answer that shares none of the question's key words and hits few points didn't answer it.
  const STOP = /^(what|when|where|which|while|with|that|this|your|have|from|they|them|then|than|there|their|would|could|should|about|into|walk|through|tell|exactly|how|you|did|does|the|and|for|was|were|been|being|give|example|time|specific|personally|change|result|measure|said|says|role|work|lists|check|find|make|using|used|mention|mentions|would|know)$/;
  const keys = [...new Set(q.text.toLowerCase().replace(/“[^”]*”/g, " ").split(/[^a-z0-9+#]+/).filter((w) => w.length > 3 && !STOP.test(w)))];
  const overlap = keys.filter((w) => t.includes(w.replace(/s$/, ""))).length;
  const offTopic = keys.length >= 2 && overlap === 0 && pts < 0.5;
  if (offTopic) { s = Math.min(s, 25); delivery.unshift({ ok: false, why: `This answer doesn't address the question. It never mentions ${keys.slice(0, 3).map((k) => `“${k}”`).join(", ")}. Answer the exact question first, then add your example.` }); }
  return { score: s, verdict: offTopic ? "Off-topic" : s >= 80 ? "Strong" : s >= 60 ? "Acceptable" : s >= 35 ? "Weak" : "Poor", points, consistency, delivery, words: sa.words, offTopic };
}

// No CV yet? A general AI-training interview for the target role: the questions every platform asks.
export function genericInterview(target, n = 8) {
  const role = (target || "AI training").replace(/\s*\(.*\)$/, "");
  const scen = roleById.outlier?.pool.find((x) => x.kind === "scenario");
  const qs = [
    { kind: "intro", cat: "Background", text: `Let's start with you. Tell me about your background and why you're applying for this ${role} role.`, why: "Every interview starts with your background.",
      points: [P("A clear path", ["then", "after", "before", "started", "studied", "since", "year", "currently"], "You gave a clear path, in order.", "Give a short path in order: what you studied or did first, what you did next, where you are now."), P("Links to this role", ["ai", "detail", "writing", "evaluat", "label", "accura", "quality", "this role"], "You linked your background to this role.", "Say why your background fits AI-training work: careful reading, clear writing, your field."), RESULT],
      model: `I studied [your field] and worked as [your role], where I [main responsibility]. That taught me [2 skills: e.g. careful reading, clear writing]. I'm applying for ${role} work because [specific reason], and I've prepared by [courses, practice tasks, tests passed].` },
    { kind: "story", cat: "Experience", text: "Tell me about a time you had to follow detailed instructions or guidelines exactly. What happened?", why: "Following guidelines is the core of every AI-training task.", points: [OWN, HOW, RESULT],
      model: "At [where], I had to [task] following [the rules]. I first read the whole guideline and listed the parts I wasn't sure about, then I [checked an example / asked]. While doing it I [how you stayed consistent]. The result was [what went right, with a number if you can]." },
    { kind: "story", cat: "Experience", text: "Describe a time you caught a mistake that other people had missed.", why: "Attention to detail is what reviewers score first.", points: [OWN, HOW, RESULT],
      model: "At [where], I noticed [the mistake] while [doing what]. I checked it against [the source], confirmed it was wrong, and [fixed / reported it]. Because of that, [the result: money, time or errors saved]." },
    { kind: "knowledge", cat: "Technical", text: "You see two AI answers to the same question. How do you decide which one is better?", why: "Side-by-side comparison is the most common AI-training task.",
      points: [P("Instructions followed", ["instruction", "asked", "format", "length", "prompt"], "You check whether each answer did what was asked.", "Start with: did it do exactly what the prompt asked (format, length, constraints)?"), P("Accuracy / facts", ["accura", "fact", "correct", "true", "hallucin", "source"], "You check the facts.", "Mention checking facts against reliable sources; false facts are the biggest error."), P("Safety", ["safe", "harm", "bias"], "You consider safety and harm.", "Say you'd check for harmful or unsafe content."), P("A clear justification", ["justif", "reason", "explain", "because"], "You'd explain your choice.", "Say you'd write a short, specific reason for the choice.")],
      model: "First I check which answer follows the instructions: format, length and every constraint. Then I check the facts against reliable sources, because a false fact is the most serious error. I also check for anything unsafe or biased, then clarity and tone. I pick the better one, say how much better, and write a specific justification, for example 'B gives the wrong date (1963, not 1960)'." },
    { kind: "knowledge", cat: "Technical", text: "An AI answer says Nigeria gained independence in 1963. What do you do?", why: "Catching hallucinations is a core rater skill.",
      points: [P("Check a reliable source", ["check", "source", "verify", "look up", "search"], "You verify against a reliable source.", "Say you'd verify it against a reliable source before judging."), P("Know or find the correct fact", ["1960"], "You gave the correct date (1 October 1960).", "The correct date is 1 October 1960 (1963 is when Nigeria became a republic)."), P("Mark it as a truthfulness error", ["truth", "error", "wrong", "incorrect", "false", "hallucin"], "You'd mark it as a factual error.", "Say you'd mark it as a major truthfulness error and lower the rating."), P("Explain it in the justification", ["justif", "explain", "comment", "note", "reason"], "You'd explain it for the reviewer.", "Mention writing the error and the correct fact in your justification.")],
      model: "I'd verify it against a reliable source. Nigeria became independent on 1 October 1960; 1963 is when it became a republic. So I'd mark this as a major truthfulness error, lower the rating, and write in my justification: 'States independence was 1963; the correct date is 1 October 1960.'" },
    scen && { kind: "scenario", cat: "Role scenario", text: scen.text, why: `Core situation for ${role} work.`, points: (scen.checks || []).map((c) => P(c.label || c.l, c.any, `You covered: ${(c.label || c.l || "").toLowerCase()}.`, `Missing: ${(c.label || c.l || "").toLowerCase()}.`)), model: scen.model || scen.tip || "" },
    { kind: "story", cat: "Experience", text: "Tell me about a time you worked on your own to a deadline. How did you manage your time?", why: "Remote contract work needs self-management.", points: [OWN, HOW, RESULT],
      model: "At [where], I had [task] due in [time] with no one checking daily. I split it into [steps], set myself [daily targets], and [how you tracked progress]. I finished [on time / early] and [the result]." },
    { kind: "motivation", cat: "Motivation & logistics", text: "Last question. Why do you want to do AI-training work, and how many hours a week can you commit?", why: "Every recruiter checks motivation and availability.",
      points: [P("A specific reason", ["because", "enjoy", "interest", "skill", "want", "fit"], "You gave a real reason.", "Give a specific reason linked to your skills, not just ‘it's flexible’."), P("Concrete hours", ["/\\d+/", "hours", "full-time", "part-time"], "You gave concrete hours.", "Give a number: e.g. 20 hours a week, mostly evenings.")],
      model: "I enjoy careful, detailed work and writing clearly, and AI training uses exactly those skills. I can commit about [20] hours a week, mainly [evenings and weekends], and I'm available to start [date]." },
  ].filter(Boolean);
  while (qs.length > n) qs.splice(qs.length - 2, 1);
  return { name: "", questions: qs.map((q, i) => ({ ...q, cvFacts: [], i })), outline: qs.reduce((a, q) => ({ ...a, [q.cat]: (a[q.cat] || 0) + 1 }), {}) };
}
