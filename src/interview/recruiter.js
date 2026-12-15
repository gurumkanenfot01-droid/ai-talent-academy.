// Recruiter mock interview: an in-character recruiter for a real job ad.
// Works offline (questions and follow-ups built from the job ad and the CV, scored with simple
// checks) and, when the AI is switched on, the AI plays the recruiter with the same rules.

export const LEVELS = ["junior", "mid-level", "senior"];

// The candidate's own prompt, filled in. They can copy it into any AI chat app.
export function recruiterPrompt({ company, title, level, jd, cv }) {
  return `Who you are
You are a recruiter at ${company || "[Company name]"}, interviewing me for ${title || "[Job title]"}, a ${level || "[level, for example: junior, mid-level or senior]"} role. This is a full mock interview, not coaching. Stay in character until I end it, and never tell me what a good answer would be.

Rules
- Ask one question at a time and wait for my answer.
- Ask follow-ups on what I actually say, the way a real recruiter would.
- Cover my introduction, why this company and role, my experience against the job, 2 to 3 situations specific to this job, and the practical questions a recruiter asks.
- Keep it to 6 to 8 main questions, then let me ask you questions.
- Apply realistic pressure for this level. Don't go easy on me.
- Don't invent details about my background. Use only my CV and what I tell you.
- I'll answer out loud, so keep each question short.

The debrief
When I say "End the interview", step out of character and debrief me:
1. A score from 1 to 5 for clarity, evidence, relevance to the role and overall fit, with one line on each.
2. For each question: what you were listening for, and whether I gave it to you.
3. My weakest answer, and what was missing from it.
4. Would you move me to the next round? Yes or no, and why.

My material
Job description: ${jd?.trim() || "[paste the full job ad, not a summary]"}
My CV: ${cv?.trim() ? `\n${cv.trim()}` : "attached. [If you couldn't attach it, paste it here]"}`;
}

const STOP = new Set("a an and or the of to in on for with at by from as is are be will you your our we us this that it its their they who what which can have has into across about per using use able work working role team strong good great new more other within such any all also must should would including include etc against about years year experience ability abilities detailed weekly daily other which their there these those while could where being based through every under after before between during without people hiring looking responsibilities requirements join company opportunity apply candidate candidates ideal plus bonus preferred environment related level least ensure provide support projects project strong excellent comfortable basic good great high highly well need needs want help make making take part like just very really then than them what when your yours ours more most some time times keep kept".split(" "));
const lc = (s) => String(s || "").toLowerCase();
const wordsOf = (s) => lc(s).match(/[a-z][a-z+#.-]{2,}/g) || [];
const count = (s) => (String(s || "").trim().match(/\S+/g) || []).length;
const clean = (s) => s.replace(/^[\s•*·\-–—]+/, "").replace(/^\d{1,2}[.)]\s+/, "").replace(/\s+/g, " ").trim().replace(/[.;:]$/, "");

// Requirement lines from the job ad: bullets and "you will / you have / experience" lines.
export function requirements(jd) {
  const lines = String(jd || "").replace(/\.\s+(?=[A-Z])/g, ".\n").split("\n").map(clean).filter((l) => count(l) >= 3 && count(l) <= 30);
  const strong = lines.filter((l) => /experience|ability|able to|skill|knowledge|familiar|proficien|degree|you will|you'll|responsib|must|required|strong|excellent|proven|track record|comfortable/i.test(l));
  const pick = (strong.length ? strong : lines).slice(0, 12);
  return [...new Set(pick)];
}

// Important words in the job ad (for relevance and follow-ups).
export function keywords(jd) {
  const freq = {};
  for (const w of wordsOf(jd)) if (!STOP.has(w) && w.length > 3) freq[w] = (freq[w] || 0) + 1;
  return Object.entries(freq).sort((a, b) => b[1] - a[1]).slice(0, 30).map(([w]) => w);
}

const SITUATIONS = [
  [/deadline|fast-paced|pressure|volume|target|quota|throughput/i, "Tell me about a time you had a tight deadline and a lot of work. What did you do?", "a real deadline, how you prioritised, and the result"],
  [/quality|accura|detail|review|audit|qa\b|error/i, "Tell me about a mistake you caught, or one you made. What happened next?", "a specific mistake, what you did about it, and what changed after"],
  [/guideline|instruction|polic|process|procedure|complian|rubric/i, "Tell me about a time the instructions were unclear. How did you decide what to do?", "how you clarified the rules, who you asked, and the outcome"],
  [/customer|client|stakeholder|user|patient|student/i, "Tell me about a difficult customer or stakeholder. How did you handle them?", "the situation, what you said and did, and how it ended"],
  [/team|collaborat|cross-functional|colleague/i, "Tell me about a disagreement with a colleague. How did you resolve it?", "your own part in the disagreement, how you resolved it, and the result"],
  [/data|analy|spreadsheet|excel|sql|python|report|metric/i, "Walk me through a piece of analysis or data work you're proud of.", "the problem, the tools you used, and a measurable result"],
  [/learn|new tool|adapt|change|ambigu|startup/i, "Tell me about a time you had to learn something new quickly.", "what you had to learn, how you learned it, and how fast you were useful"],
  [/lead|manage|mentor|own|initiative|drive/i, "Tell me about something you led or owned from start to finish.", "what you owned, the decisions you made yourself, and the result"],
];

// 6-8 main questions: intro, why us, experience against the job, 2-3 job-specific situations,
// a CV or second-requirement question, and practical questions.
export function buildQuestions({ company, title, level, jd, cvTitles = [] }) {
  const reqs = requirements(jd);
  const co = company || "us";
  const qs = [
    { kind: "intro", text: "Let's start. Tell me about yourself, briefly, and why you applied for this role.", listen: `a short story of your background that leads to this ${title || "role"}` },
    { kind: "why", text: `Why ${company || "this company"}, and why this role right now?`, listen: `something specific about ${company || "the company"} and a clear reason for this move` },
  ];
  const req = reqs[0];
  qs.push(req
    ? { kind: "fit", text: `The ad asks for: "${req}". Where have you actually done that?`, listen: "a concrete place you did this, what you did yourself, and a result", req }
    : { kind: "fit", text: `What in your experience fits this ${title || "role"} best? Be specific.`, listen: "a concrete match between your experience and the job, with an example" });
  const used = new Set();
  for (const [re, text, listen] of SITUATIONS) {
    if (used.size >= 3) break;
    if (re.test(jd)) { qs.push({ kind: "situation", text, listen }); used.add(text); }
  }
  for (const [, text, listen] of SITUATIONS) { if (used.size >= 2) break; if (!used.has(text)) { qs.push({ kind: "situation", text, listen }); used.add(text); } }
  if (cvTitles[0]) qs.push({ kind: "cv", text: `On your CV you were ${cvTitles[0]}. What exactly were you responsible for there?`, listen: "your own responsibilities, the scale of the work and a result" });
  else if (reqs[1]) qs.push({ kind: "fit", text: `The ad also asks for: "${reqs[1]}". How strong are you there, honestly?`, listen: "an honest level with evidence, and how you'd close any gap", req: reqs[1] });
  qs.push(level === "senior"
    ? { kind: "practical", text: `If you joined ${co}, what would you focus on in your first 90 days?`, listen: "a realistic plan based on the job, not generic promises" }
    : level === "junior"
      ? { kind: "practical", text: "What do you do when you're stuck and don't know how to do something?", listen: "that you try first, ask well, and learn from it" }
      : { kind: "practical", text: "Where do you need the most support to do this job well?", listen: "self-awareness and a plan, without undermining yourself" });
  qs.push({ kind: "practical", text: "Practical questions: when could you start, and what pay are you expecting?", listen: "a clear start date and a researched pay range", practical: true });
  while (qs.length > 8) { const k = qs.map((q) => q.kind).lastIndexOf("situation"); qs.splice(k, 1); }
  return qs.map((q, n) => ({ ...q, n }));
}

const ACKS = ["Okay.", "Thanks.", "Right.", "Got it.", "Okay, noted.", "Mm-hm.", "Understood."];
export const ack = (i) => ACKS[i % ACKS.length];

const HAS_NUM = /\d|\b(one|two|three|four|five|six|seven|eight|nine|ten|hundred|thousand|percent|double|half)\b/i;
const EXAMPLE = /\b(when i|for example|for instance|one time|once|last (year|month|week)|at my|in my (last|previous|current)|i was (working|asked)|there was a)\b/i;
const RESULT = /\b(result|so that|which meant|led to|reduced|increased|improved|saved|finished|delivered|achieved|on time|feedback was|got|won|passed)\b/i;
const FILLER = /\b(um+|uh+|like|you know|kind of|sort of|basically|actually)\b/gi;
const IWE = (a) => [(lc(a).match(/\bi\b|\bmy\b|\bi'm\b|\bi've\b/g) || []).length, (lc(a).match(/\bwe\b|\bour\b|\bthe team\b/g) || []).length];

// One follow-up per main question, on what they actually said. Seniors get pushed harder.
export function followUp(q, answer, { level, jd }) {
  const n = count(answer), [i, we] = IWE(answer);
  const hard = level === "senior" ? 2 : level === "mid-level" ? 1 : 0;
  const shared = wordsOf(answer).filter((w) => !STOP.has(w) && w.length > 4 && keywords(jd).includes(w));
  if (n < 25) return q.kind === "why" ? `That's quite general. What specifically about ${q.company || "us"} made you apply?`
    : q.kind === "intro" ? "Give me a bit more. What have you done that's relevant to this job?"
    : q.practical ? "Can you be more specific? A date, and an actual pay range."
    : "That's quite short. Can you give me a specific example, and what you did yourself?";
  if (q.practical) {
    if (!HAS_NUM.test(answer)) return "Can you give me an actual number for pay, and a date you could start?";
    return null;
  }
  if (q.kind === "why" && q.company && !lc(answer).includes(lc(q.company))) return `What do you actually know about ${q.company}?`;
  if ((q.kind === "situation" || q.kind === "fit" || q.kind === "cv") && we > i) return "You said \"we\" a lot. What did you personally do?";
  if ((q.kind === "situation" || q.kind === "cv") && !RESULT.test(answer)) return "And what was the result? How did it end?";
  if (hard >= 1 && !HAS_NUM.test(answer) && q.kind !== "intro" && q.kind !== "why") return "Can you put a number on that? How many, how often, or how much?";
  const own = new Set(wordsOf(`${q.company || ""}`));
  const kw = shared.find((w) => !own.has(w));
  if (hard >= 1) {
    const probes = [
      kw && `You mentioned ${kw}. Walk me through exactly how you did that.`,
      "What was the hardest part of that, for you personally?",
      "How did you know it had worked? What did you measure?",
      "Looking back, what would you do differently?",
      kw && `How would that experience with ${kw} carry over to this job?`,
    ].filter(Boolean);
    return probes[(count(answer) + (q.n || 0)) % probes.length];
  }
  if (hard >= 2 && q.kind === "intro") return "If I called your last manager, what would they say you need to work on?";
  return null;
}

// Scoring each main question (0-1 per check) for the debrief.
function checks(q, text, ctx) {
  const n = count(text);
  const kw = keywords(ctx.jd);
  const hits = kw.filter((w) => lc(text).includes(w)).length;
  const c = [];
  const add = (ok, need) => c.push({ ok, need });
  if (q.kind === "intro") { add(n >= 40 && n <= 220, "a focused summary (about 40 to 200 words)"); add(hits >= 2 || lc(text).includes(lc(ctx.title)), "a link from your background to this job"); }
  else if (q.kind === "why") { add(!ctx.company || lc(text).includes(lc(ctx.company)) || /your (company|team|product|mission|clients)/i.test(text), `something specific about ${ctx.company || "the company"}`); add(/\b(because|so that|reason|want to|excited|looking for)\b/i.test(text), "a clear reason for this move"); }
  else if (q.practical) { add(HAS_NUM.test(text), "a concrete pay range and start date"); add(n <= 120, "a short, direct answer"); }
  else {
    add(EXAMPLE.test(text) || n >= 60, "a specific, real example");
    add(IWE(text)[0] >= IWE(text)[1], "what you did yourself (\"I\", not only \"we\")");
    add(RESULT.test(text), "a clear result or outcome");
    add(HAS_NUM.test(text), "a number (how many, how much, how fast)");
    if (q.req || q.kind === "fit") add(hits >= 1, "words that match the job ad");
  }
  return c;
}

const verdict = (r) => (r >= 0.99 ? "Yes" : r >= 0.5 ? "Partly" : "No");
const clamp5 = (x) => Math.max(1, Math.min(5, Math.round(x)));

export function debrief(turns, ctx) {
  // turns: [{ q, answers: [main answer, follow-up answer?] }]
  const items = turns.map((t) => {
    const text = t.answers.join(" ");
    const c = checks(t.q, text, ctx);
    const r = c.filter((x) => x.ok).length / Math.max(1, c.length);
    return { q: t.q.text, listen: t.q.listen, given: t.answers.length ? verdict(r) : "No", rate: t.answers.length ? r : 0, missing: c.filter((x) => !x.ok).map((x) => x.need), text };
  });
  const all = items.map((x) => x.text).join(" ");
  const avgWords = items.length ? items.reduce((a, x) => a + count(x.text), 0) / items.length : 0;
  const fillers = (all.match(FILLER) || []).length / Math.max(1, count(all) / 100);
  const story = items.filter((x, k) => !turns[k].q.practical && turns[k].q.kind !== "why");
  const withNum = story.filter((x) => HAS_NUM.test(x.text)).length / Math.max(1, story.length);
  const withEx = story.filter((x) => EXAMPLE.test(x.text) || RESULT.test(x.text)).length / Math.max(1, story.length);
  const kw = keywords(ctx.jd);
  const cover = kw.length ? kw.filter((w) => lc(all).includes(w)).length / Math.min(kw.length, 15) : 0.5;
  const cvFit = kw.length && ctx.cv ? kw.filter((w) => lc(ctx.cv).includes(w)).length / Math.min(kw.length, 15) : 0.5;

  const clarity = clamp5(5 - (avgWords < 35 ? 2 : avgWords > 230 ? 1.5 : 0) - Math.min(2, fillers / 3));
  const evidence = clamp5(1 + 2.2 * withNum + 1.8 * withEx);
  const relevance = clamp5(1 + 4 * Math.min(1, cover));
  const passRate = items.length ? items.reduce((a, x) => a + x.rate, 0) / items.length : 0;
  const fit = clamp5((clarity + evidence + relevance) / 3 * 0.6 + (1 + 4 * Math.min(1, cvFit)) * 0.2 + (1 + 4 * passRate) * 0.2);
  const line = {
    clarity: clarity >= 4 ? "Answers were a sensible length and easy to follow." : avgWords < 35 ? "Answers were too short to judge. Give more detail and an example each time." : avgWords > 230 ? "Answers ran long. Make your point in the first two sentences." : "Mostly clear, but cut filler words and get to the point sooner.",
    evidence: evidence >= 4 ? "You backed claims with real examples and numbers." : withNum < 0.4 ? "Too few numbers. Say how many, how much or how fast." : "Some examples, but several answers lacked a clear result.",
    relevance: relevance >= 4 ? "You kept tying your answers to what this job needs." : "You rarely used the language of the job ad. Link each answer to a requirement.",
    fit: fit >= 4 ? `On this showing you look like a credible ${ctx.level || ""} candidate for ${ctx.title || "the role"}.`.replace("  ", " ") : fit >= 3 ? "Possible fit, but the evidence was uneven across questions." : "Not yet convincing for this role and level.",
  };
  const weakest = items.length ? items.reduce((a, x) => (x.rate < a.rate ? x : a), items[0]) : null;
  const short = ctx.planned && items.length < Math.min(5, ctx.planned);
  const yes = !short && (fit >= 4 || (fit >= 3 && items.filter((x) => x.given === "No").length <= 1 && evidence >= 3));
  return {
    scores: { clarity, evidence, relevance, fit }, lines: line,
    items: items.map(({ q, listen, given, missing }) => ({ q, listen, given, missing })),
    weakest: weakest && { q: weakest.q, missing: weakest.missing.length ? weakest.missing : ["more depth and a specific example"] },
    nextRound: { yes, why: short ? `The interview ended after ${items.length} of ${ctx.planned} questions, so I haven't heard enough to put you forward. Go through all of them next time.` : yes ? `Your answers showed ${evidence >= 4 ? "solid evidence" : "enough evidence"} and fitted the role. Tighten "${weakest?.q.slice(0, 60)}…" before the next round.` : `I didn't hear enough ${evidence < 3 ? "evidence (examples, results, numbers)" : relevance < 3 ? "connection to this job's requirements" : "consistency across answers"} to put you forward at ${ctx.level || "this"} level yet.` },
    engine: "offline",
  };
}

// Offline replies to the candidate's own questions at the end.
export function answerCandidate(text, { company, title }) {
  const t = lc(text);
  if (/salary|pay|compens|rate/.test(t)) return "We'll confirm the exact range at offer stage, and it depends on experience. What else would you like to know?";
  if (/next step|process|hear back|timeline/.test(t)) return `Next would be a conversation with the hiring manager for the ${title ? `${title} role` : "role"}. We aim to come back to everyone within a week. Anything else?`;
  if (/team|manager|report/.test(t)) return "You'd join a small team and report to the hiring manager, who you'd meet in the next round. Anything else?";
  if (/success|first (90|month)|expect|measure/.test(t)) return "In the first months, success means learning our process fast and delivering consistent, accurate work. Any other questions?";
  if (/remote|office|hybrid|location|hours/.test(t)) return "Working arrangements are set out in the ad, and the hiring manager can go into detail. Anything else?";
  if (/culture|like working|enjoy/.test(t)) return `People at ${company || "the company"} tend to value ownership and clear communication. Anything else?`;
  return "Good question. The hiring manager can answer that in more depth in the next round. Anything else you'd like to ask?";
}
