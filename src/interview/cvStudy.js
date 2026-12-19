// "Study your CV": turns a CV into lessons, so a learner can explain every line, every role and every skill
// on it before the interview, and only then move on to new skills.
// Works fully offline (rules + guides below); the "Explain with AI" buttons add a deeper AI explanation.
import { analyseCv } from "../cvlab/analyse.js";
import { termsIn, teachExperienceLine } from "./lineTeacher.js";
import { TEACH } from "./skillTeach.js";
import { SKILL_DEEP } from "./skillDeep.js";
const nm = (s) => (/[A-Z]{2}|^(Python|Git)/.test(s) ? s : s.toLowerCase());
const lc = (s) => (s ? s.charAt(0).toLowerCase() + s.slice(1) : s);
const strip = (s) => s.replace(/\.\s*$/, "").trim();
const list = (a) => (a.length < 2 ? a.join("") : `${a.slice(0, -1).join(", ")} and ${a[a.length - 1]}`);

// ---------- role guides: what a role is, what interviewers expect, what they ask ----------
const R = (re, name, what, day, asks, prove) => ({ re, name, what, day, asks, prove });
const ROLE_GUIDES = [
  R(/annotat|label+(er|ing)|tagg/i, "Data annotation", "You added labels to data (text, images, audio or video) so an AI model can learn from it.", ["Read the project guidelines", "Label items one by one with the right category or box", "Handle unclear 'edge cases' and flag them", "Hit accuracy and speed targets checked by reviewers"],
    ["What kind of data did you label, and what were the categories?", "How did you handle an item the guidelines didn't cover?", "What accuracy or quality score did you keep?"], "Know your accuracy/agreement rate, items per hour, and one tricky edge case you solved."),
  R(/rater|evaluat|rlhf|ai (trainer|tutor)|response|preference|llm|model train/i, "AI response evaluation / AI training", "You judged answers written by AI models (rating, ranking or rewriting them) so the model learns what a good answer looks like.", ["Read the prompt and the AI's answer(s)", "Check facts, instructions, safety and tone", "Rate or rank against a rubric", "Write a short justification for your rating"],
    ["Walk me through how you rated one AI response.", "How do you decide between two answers that are both good?", "Give an example of a hallucination you caught."], "Have one real example of a rating with your reason, and know the rubric dimensions you used."),
  R(/prompt/i, "Prompt writing", "You wrote instructions (prompts) for AI models, often tricky ones that test where the model fails.", ["Write prompts for a target skill", "Run them and judge the output", "Improve the prompt or record the failure"], ["Show me a prompt you wrote and why it was hard for the model.", "How do you make a prompt clear and testable?"], "Keep 2–3 of your best prompts ready to describe."),
  R(/content moderat|trust (and|&) safety|moderator/i, "Content moderation", "You reviewed user content against policy and removed or flagged what broke the rules.", ["Read the policy", "Review items quickly and consistently", "Escalate unclear or harmful cases"], ["How did you stay consistent with the policy?", "Tell me about a borderline case."], "Know your volume and accuracy, and how you looked after your wellbeing."),
  R(/transcri/i, "Transcription", "You turned speech (audio or video) into accurate written text, following a style guide.", ["Listen and type exactly what is said", "Mark speakers, noise and unclear words", "Proofread against the audio"], ["How do you handle words you can't hear clearly?", "What style rules did you follow?"], "Know your accuracy and turnaround time."),
  R(/translat|locali[sz]/i, "Translation / localisation", "You moved meaning between languages so it reads naturally to local readers.", ["Translate the meaning, not word for word", "Adapt names, dates, culture", "Check terminology and tone"], ["Give an example of a phrase that can't be translated literally.", "How do you check your translation?"], "Name your language pair and level honestly."),
  R(/data (analyst|scientist)|analyt|business intelligence|\bbi\b/i, "Data analysis", "You turned raw data into answers: cleaning it, analysing it and reporting what it means.", ["Collect and clean data", "Analyse with Excel, SQL or Python", "Make charts and explain findings to decision makers"], ["Walk me through one analysis from question to decision.", "How do you check your data is correct?", "Which tools did you use and for what?"], "Have one project with the question, the method, and the result in numbers."),
  R(/quality|\bqa\b|auditor|reviewer/i, "Quality assurance", "You checked other people's (or AI's) work against standards and caught errors before they went out.", ["Sample and review work", "Measure error rates and agreement", "Give feedback and update guidelines"], ["How did you decide what to check?", "Tell me about an error you caught and what changed after."], "Know the error rate before and after your checks."),
  R(/research/i, "Research", "You found, checked and summarised information from reliable sources.", ["Search and read sources", "Verify facts across sources", "Write clear summaries or reports"], ["How do you judge if a source is reliable?", "Describe one research project and its result."], "Be ready to name sources you trust and why."),
  R(/software|developer|engineer|programmer|coder|full[- ]?stack|back[- ]?end|front[- ]?end/i, "Software development", "You wrote, tested and maintained code that solves real problems.", ["Write and review code", "Fix bugs and test", "Work with Git and a team"], ["Walk me through something you built: the problem, your design, the result.", "Describe a hard bug and how you found it.", "How do you test your code?"], "Have one project you can explain end to end, with a link (GitHub)."),
  R(/teach|tutor|lectur|instructor|educat|trainer/i, "Teaching / tutoring", "You explained ideas so others could learn them, and checked their understanding.", ["Plan lessons", "Explain step by step", "Assess and give feedback"], ["How do you explain a hard idea simply?", "How do you know a learner understood?"], "This maps well to AI tutoring and grading roles: say so."),
  R(/nurse|doctor|medical|clinic|health|pharmac|physician|midwife/i, "Healthcare", "You worked with patients or clinical information where accuracy and safety matter.", ["Follow clinical protocols", "Record information accurately", "Spot risk and escalate"], ["How would you check if an AI's medical advice is safe?", "Tell me about a time accuracy really mattered."], "Medical experts are paid more to evaluate AI health answers: link your experience to that."),
  R(/law|legal|attorney|solicitor|paralegal|barrister/i, "Legal", "You worked with laws, contracts or cases where exact wording matters.", ["Research law and cases", "Draft and review documents", "Spot risk"], ["How would you check an AI's legal answer?", "Give an example of careful legal reading."], "Link precise reading to AI evaluation."),
  R(/account|financ|audit|bank|tax|bookkeep/i, "Finance / accounting", "You handled money, numbers and records that must be correct.", ["Prepare and check records", "Reconcile numbers", "Report and explain"], ["Tell me about an error you found in the numbers.", "How would you check an AI's financial calculation?"], "Know the size of what you handled (amounts, accounts)."),
  R(/writ|editor|content|copy|journalis|proofread/i, "Writing / editing", "You produced clear written content and improved other people's writing.", ["Write for a reader and purpose", "Edit for clarity, grammar and tone", "Meet a style guide and deadlines"], ["How do you make writing clearer?", "Show me how you would rewrite a weak AI answer."], "Have one before/after example ready."),
  R(/customer|support|service|call cent|help ?desk|client/i, "Customer support", "You helped people solve problems, clearly and politely, often under time pressure.", ["Understand the issue", "Find the answer in policy or tools", "Reply clearly and record it"], ["Tell me about a difficult customer and how you handled it.", "How do you stay accurate when you're busy?"], "Know your volume, satisfaction score or resolution time."),
  R(/manag|lead|supervis|coordinat|head of|director/i, "Leadership / management", "You were responsible for people, projects or results, not just your own tasks.", ["Plan work and set priorities", "Guide and support a team", "Report results"], ["How big was your team, and what did you achieve together?", "Tell me about a decision you had to make."], "Know team size, budget or the result you delivered."),
  R(/intern|volunteer|assistant|trainee|graduate/i, "Early-career role", "You supported a team while learning on the job.", ["Help with daily tasks", "Learn tools and processes", "Deliver small pieces of work"], ["What did you learn there that you still use?", "What was the most useful thing you did?"], "Pick one concrete result, even if small."),
];
const GENERIC_ROLE = R(/./, "Your role", "This is work you did. Interviewers will want to know what you did, how you did it, and what changed because of you.", ["Your main daily tasks", "The tools you used", "Who you worked with"], ["What did a normal day look like?", "What are you most proud of in this role?", "What would your manager say you did best?"], "Prepare one story with a number in it.");
export const roleGuide = (title = "") => ROLE_GUIDES.find((g) => g.re.test(title)) || GENERIC_ROLE;

// ---------- skill guides: definition, why AI-training platforms care, the question, the lesson ----------
const S = (re, name, what, why, ask, lesson, core) => ({ re, name, what, why, ask, lesson, core });
const SKILL_GUIDES = [
  S(/medic|clinic|nurs|patient|health/i, "Medical knowledge", "Professional health knowledge, used to judge AI health answers for accuracy and safety.", "Expert medical evaluators are among the best paid.", "How would you check an AI's advice about a medicine?", "medical-evaluation", 26),
  S(/legal|law|contract|compliance/i, "Legal knowledge", "Understanding laws, contracts and compliance.", "Legal AI evaluation projects need it.", "How would you spot a wrong legal claim in an AI answer?", "legal-knowledge", 26),
  S(/financ|account|bookkeep|budget|tax|audit/i, "Finance & accounting", "Working accurately with money, records and financial rules.", "Finance AI projects need experts.", "How would you check an AI's financial calculation?", "finance-knowledge", 26),
  S(/math|physics|chemist|biolog|engineer|stem|science/i, "STEM reasoning", "Step-by-step scientific and mathematical problem solving.", "STEM experts check AI reasoning step by step.", "Walk me through how you'd check a worked maths answer.", "stem-reasoning", 26),
  S(/annotat|label/i, "Data annotation & labelling", "Adding correct labels to data (text, images, audio) following written guidelines.", "It's the most common entry-level AI-training job.", "How do you stay consistent when labelling thousands of items?", "data-annotation", 16),
  S(/rlhf|rank|preference/i, "Ranking / RLHF", "Comparing AI answers and choosing which is better, with reasons. RLHF = Reinforcement Learning from Human Feedback.", "It's how chat models learn what people prefer.", "Two answers are both correct. How do you pick the better one?", "rlhf", 20),
  S(/evaluat|rating|rater|llm|ai (response|output)/i, "AI response evaluation", "Judging AI answers for accuracy, following instructions, safety and quality.", "Core of most AI-trainer roles (Outlier, Mercor generalist).", "What do you check first when you rate an AI answer?", "response-evaluation", 11),
  S(/prompt/i, "Prompt writing", "Writing clear instructions for AI models, including tricky ones that test them.", "Platforms pay for prompts that find model weaknesses.", "Write a prompt that would make a model fail, and explain why.", "prompt-engineering", 12),
  S(/rubric|grading|scor/i, "Rubric-based grading", "Scoring work against a fixed list of criteria instead of gut feeling.", "Most expert AI projects grade with rubrics.", "How do you grade fairly when an answer is half right?", "rubric-grading", 13),
  S(/fact[- ]?check|verif|hallucinat|unsafe advice|caught/i, "Fact-checking", "Checking claims against reliable sources before trusting them.", "AI often states false things confidently.", "How would you verify a statistic in an AI answer?", "fact-checking", 14),
  S(/hallucinat/i, "Spotting hallucinations", "Catching made-up facts, sources or numbers in AI answers.", "A top reason AI answers get marked down.", "Give an example of a hallucination and how you'd spot it.", "hallucination-detection", 14),
  S(/bias|fair|safety|harm|red[- ]?team/i, "Bias & safety", "Spotting unfair, unsafe or harmful content and following safety rules.", "Every platform screens for safety judgement.", "What would you do with an answer that's helpful but unsafe?", "bias-fairness", 15),
  S(/guideline|instruction|sop|polic/i, "Following guidelines", "Doing exactly what the written rules say, even when you'd do it differently.", "The #1 reason people lose AI-training projects is ignoring guidelines.", "Tell me about a time you followed a rule you disagreed with.", "guidelines", 5),
  S(/python/i, "Python", "A programming language used for data work, automation and AI.", "Opens coding-evaluation and data roles, which pay more.", "Explain a Python script you wrote, line by line.", "python", 23),
  S(/\bsql\b|database|mysql|postgres/i, "SQL & databases", "Asking questions of data stored in tables (SELECT, WHERE, JOIN, GROUP BY).", "Common in data-quality and analytics tasks.", "How would you find duplicate records in a table?", "sql", 25),
  S(/excel|spreadsheet|google sheets|vlookup|pivot/i, "Spreadsheets", "Organising and analysing data in Excel or Google Sheets (formulas, filters, pivot tables).", "Used everywhere for tracking and checking data.", "Which formulas do you use most, and for what?", "spreadsheets", 21),
  S(/statistic|spss|stata|regression|\br\b/i, "Statistics", "Using averages, spread, samples and tests to make sense of numbers.", "Needed to measure quality and agreement.", "Explain the difference between mean and median, with an example from your work.", "statistics", 22),
  S(/data analy|analytic|power bi|tableau|looker|visuali[sz]/i, "Data analysis", "Turning data into findings and decisions, often with charts.", "Data-quality and research roles test it.", "Tell me about an insight you found in data.", "data-analysis", 22),
  S(/data (quality|clean|entry|validat)|clean(ing|ed) data/i, "Data quality & cleaning", "Finding and fixing errors, duplicates and gaps in data.", "Bad data trains bad models.", "How do you find errors in a large dataset?", "data-quality", 18),
  S(/git|github|version control/i, "Git & GitHub", "Tracking code changes and working with others on code.", "Expected in every coding role.", "Explain what a commit, a branch and a pull request are.", "git-github", 24),
  S(/javascript|java\b|c\+\+|c#|typescript|react|node|html|css|php|coding|programming/i, "Coding", "Writing and reading code in a programming language.", "Coding evaluators review AI-written code.", "How do you check whether a piece of code is correct?", "code-evaluation", 24),
  S(/debug/i, "Debugging", "Finding and fixing what makes code (or a process) go wrong.", "AI code often has subtle bugs.", "Describe your steps when code doesn't work.", "debugging", 24),
  S(/\bqa\b|quality (assurance|control|check|review)|quality score/i, "Quality assurance", "Checking work against a standard and catching errors before they go out.", "Reviewer and QA-lead roles pay more than entry tasks.", "How do you decide what to check, and what do you do when you find an error?", "data-quality", 8),
  S(/research/i, "Research", "Finding, checking and summarising information from good sources.", "Needed for fact-checking and expert tasks.", "How do you decide which sources to trust?", "research", 6),
  S(/writ|wrote|copy|content|blog|report/i, "Writing", "Clear, correct, well-organised writing for a specific reader.", "You'll write justifications and ideal answers every day.", "How do you make a complicated idea easy to read?", "technical-writing", 2),
  S(/edit|proofread|grammar/i, "Editing & proofreading", "Improving text: grammar, clarity, tone and structure.", "AI answers often need rewriting.", "Show how you would improve a weak paragraph.", "editing", 2),
  S(/translat|bilingual|multilingual|locali/i, "Translation", "Moving meaning between languages accurately and naturally.", "Multilingual AI projects pay well.", "How do you translate an idiom?", "translation", 27),
  S(/summar/i, "Summarising", "Saying the key points in fewer words without changing the meaning.", "A common AI task to evaluate.", "Summarise your last job in two sentences.", "summarisation", 19),
  S(/transcri/i, "Transcription", "Writing down speech accurately, with a style guide.", "Audio AI projects need it.", "How do you handle unclear audio?", null, 27),
  S(/teach|tutor|mentor|coach|train(ing|ed) (\d+ )?(new )?(staff|students|others|nurses|colleagues|team|people|interns)/i, "Teaching & explaining", "Helping others understand, step by step.", "AI tutoring and grading projects want teachers.", "Explain something from your field as if to a 12-year-old.", "education", 26),
  S(/detail|accura|precis/i, "Attention to detail", "Noticing small errors others miss.", "Small mistakes fail AI-training quality checks.", "Tell me about a small error you caught that mattered.", null, 3),
  S(/communicat|present|stakeholder/i, "Communication", "Explaining clearly to different people, in writing and speaking.", "Remote AI work is almost all written.", "How do you explain a problem to someone non-technical?", null, 2),
  S(/time management|deadline|prioriti|organi[sz]/i, "Time management", "Planning work to hit deadlines without losing quality.", "Tasks are timed and paid per task or hour.", "How do you plan a week with several deadlines?", null, 7),
  S(/critical think|problem[- ]solv|analytical/i, "Critical thinking", "Questioning claims and reasoning carefully before deciding.", "The heart of evaluating AI.", "Tell me about a decision where you changed your mind after checking.", null, 4),
  S(/team|collaborat/i, "Teamwork & collaboration", "Working well with others, including remotely.", "You'll work with reviewers and project leads online.", "Tell me about a disagreement in a team and how you solved it.", null, 30),
  S(/remote|self[- ]?motivat|independen/i, "Remote work", "Working alone online: reliable, organised, responsive.", "All AI-training work is remote.", "How do you stay productive working from home?", "remote-work", 10),
  S(/rag|retrieval|embedding|vector/i, "RAG & embeddings", "Letting AI look up facts in documents before answering (retrieval-augmented generation).", "Used in AI-development roles.", "Explain RAG in simple words.", "rag", null),
  S(/api|openai|chatgpt|claude|gemini|llm|machine learning|\bml\b|\bai\b|artificial intelligence/i, "AI tools & models", "Using AI models and tools in your work.", "Platforms want people who understand how AI behaves.", "How have you used AI tools, and where did they go wrong?", "ai-model-training", 29),
  S(/customer|client service|help ?desk|call cent/i, "Customer service", "Helping people clearly, politely and accurately.", "Shows patience and clear writing.", "Tell me about a difficult customer.", null, 10),
  S(/\bled\b|\blead (a|the|my)\b|leadership|manag(ed|er|ing) (a |the )?(team|staff|people)|supervis/i, "Leadership", "Guiding people and taking responsibility for results.", "Useful for reviewer and QA-lead roles.", "Tell me about a time you led others to a result.", null, 10),
];
export const skillGuide = (name = "") => SKILL_GUIDES.find((g) => g.re.test(name));

const SECTION_NOTES = {
  top: "This is the first thing a recruiter reads. Your name, title and contact details must be correct and match LinkedIn.",
  summary: "Your summary is your 30-second pitch. Interviewers often start with “Tell me about yourself”: this is your answer, in more detail.",
  experience: "Every bullet here is a story the interviewer can ask about. Know the situation, what you did and the result.",
  education: "Be ready to say what you studied, when, and one thing from it that helps in this job.",
  skills: "Every skill listed can be tested. Only keep skills you can explain and show an example of.",
  certifications: "Be ready to say what you learned and how you've used it since.",
  languages: "They may test you in each language. Rate your level honestly.",
  projects: "Projects are great interview stories. Know the goal, your part, the tools and the result.",
  achievements: "Each achievement needs proof: the number, how it was measured, what you did.",
};
export function teachLine(text, section, ctx = {}) {
  const t = text.replace(/^[•●▪◦\-*–·>]\s*/, "");
  const terms = termsIn(t).map((x) => [x.name, x.def]);
  const out = { text: t, terms, asks: [], prep: [] };
  const contact = /@|\+?\d[\d\s()-]{8,}\d|linkedin|github\.com/i.test(t) && section === "top";
  if (contact) { out.meaning = "Your contact details: how a recruiter reaches you."; out.prep = ["Check every character. A wrong email or phone number loses the job before the interview.", "Use a professional email (your name, not a nickname) and make sure the LinkedIn link opens."]; return out; }
  const DATEY = /\b(19|20)\d{2}\b.*(present|current|now|\b(19|20)\d{2}\b)|\b(present|current)\b/i;
  if (section === "top") {
    if (/\|/.test(t) || /trainer|annotator|analyst|engineer|nurse|teacher|writer|developer|specialist|evaluator|manager/i.test(t)) {
      const titles = t.split(/\s*[|·,/]\s*/).filter(Boolean);
      out.meaning = `Your headline: the job title${titles.length > 1 ? "s" : ""} you want recruiters to see you as (${list(titles)}). It's the first thing they read.`;
      out.asks = ["Tell me about yourself.", titles.length > 1 ? `You call yourself ${list(titles)}. How do those fit together?` : "Why this title?"];
      out.prep = ["Every title here must be backed up by a role or project further down the CV.", "Prepare a 30-second answer that starts from this headline: who you are, what you've done, what you want next."];
    } else { out.meaning = "Your name, as it should appear everywhere (LinkedIn, platform profiles, emails)."; out.prep = ["Use exactly the same name on every platform and on your ID, so verification checks pass."]; }
    return out;
  }
  if (section === "experience" && DATEY.test(t) && t.length < 140) {
    const [role, org] = t.replace(/\(?\b(jan|feb|mar|apr|may|jun|jul|aug|sep|oct|nov|dec)\w*\.?\s*/gi, "").split(/\s*[|·]\s*|,\s+/);
    const o = org && !/\d{4}/.test(org) ? org.trim() : null;
    out.meaning = `The job heading: your title (${role.trim()})${o ? `, the employer (${o})` : ""} and the dates you worked there.`;
    out.asks = [`What does ${o || "that organisation"} do, and what was your role there?`, "Why did you leave (or why are you looking now)?"];
    out.prep = ["Know the exact start and end months: interviewers compare them with LinkedIn.", `Be able to describe ${o || "the employer"} in one sentence: what they do and who for.`];
    return out;
  }
  if (section === "skills") {
    const items = t.split(/\s*[,;|•·]\s*/).filter((x) => x.length > 1);
    out.meaning = items.length > 1 ? `A list of ${items.length} skills you claim: ${list(items.slice(0, 8))}${items.length > 8 ? "…" : ""}. Any of them can be tested.` : `A skill you claim: ${t}. It can be tested.`;
    out.asks = [`Give me an example of when you used ${items[0] || "this skill"}.`];
    out.prep = ["For each skill, prepare one sentence: “I used X to do Y, and the result was Z.”", "Open the “Your skills” tab to learn each one, then remove any you can't back up."];
    return out;
  }
  if (section === "education" || section === "certifications") {
    out.meaning = section === "education" ? "A qualification you hold: what you studied and where." : "A certificate you earned: proof you learned a specific skill.";
    out.asks = ["What did you study, and how does it help you in this job?", section === "certifications" ? "How have you used it since?" : "What was your favourite topic or project?"];
    out.prep = ["Pick one course topic or project you can talk about for a minute, and link it to this job."]; return out;
  }
  if (section === "languages") { out.meaning = "A language you speak, with your level."; out.asks = ["Could you answer the next question in that language?"]; out.prep = ["Only write “fluent” or “native” if you'd pass a test in it today. Platforms often test every language listed."]; return out; }
  if (section === "summary") {
    out.meaning = `Part of your summary: how you introduce yourself in writing. Here you say: “${strip(t)}.”`;
    out.asks = ["Tell me about yourself.", "Why do you want this job?"];
    out.prep = ["Your spoken answer to “Tell me about yourself” should follow your summary: who you are, your strongest proof, what you want next.", ...(termsIn(t).filter((x) => x.prep).slice(0, 2).map((x) => x.prep))];
    return out;
  }
  if (t.split(/\s+/).length <= 5) { out.meaning = "A short heading or title line."; out.prep = ["Know what it refers to and be ready to talk about it for a minute."]; return out; }
  return { text: t, ...teachExperienceLine(t, ctx) };
}

// ---------- the whole study pack ----------
const monthName = (m) => (m == null ? "" : `${["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"][m % 12]} ${Math.floor(m / 12)}`);
export function buildStudy(cv) {
  let report = cv?.report;
  if ((!report || !report.study) && cv?.text) { try { report = analyseCv(cv.text); } catch { /* fall through */ } }
  const st = report?.study;
  if (!st) return null;
  const DATED = /\b(19|20)\d{2}\b.*(present|current|\b(19|20)\d{2}\b)|\b(present|current)\b/i;
  // Proof lines: real sentences from experience, summary, projects or achievements (never the contact line, skills list or job headings)
  const num = (l) => /\d/.test(l.replace(/\b(19|20)\d{2}\b/g, ""));
  const all = st.sections.filter((x) => !["top", "skills", "languages", "education"].includes(x.key))
    .flatMap((x) => x.lines.map((l) => ({ t: l.text, exp: x.key !== "summary" })))
    .filter((l) => !(DATED.test(l.t) && l.t.length < 140) && l.t.split(/\s+/).length > 5)
    .sort((a, b) => (b.exp - a.exp) || (num(b.t) - num(a.t))).map((l) => l.t);
  const split = (title) => { const [r, o] = title.split(/\s*[·|]\s*|,\s+/); return [r?.trim(), o && !/\d{4}/.test(o) ? o.trim() : null]; };
  const sorted = [...st.jobs].sort((a, b) => (b.start ?? 0) - (a.start ?? 0));
  const roles = st.jobs.map((j, k) => {
    const g0 = roleGuide(j.title.split(/\s*[·|]\s*|,\s+/)[0]);
    const g = g0 === GENERIC_ROLE ? roleGuide(`${j.title} ${j.bullets.join(" ")}`) : g0;
    const [roleName, org] = split(j.title);
    const usedSkills = SKILL_GUIDES.filter((sg) => sg.re.test(`${j.title} ${j.bullets.join(" ")}`)).slice(0, 6).map((sg) => sg.name);
    const b = j.bullets.map((x) => strip(x.replace(/^[•●▪◦\-*–·>]\s*/, "")));
    const numeric = b.filter((x) => /\d/.test(x.replace(/\b(19|20)\d{2}\b/g, "")));
    const best = numeric[0] || b[0];
    const others = b.filter((x) => x !== best).slice(0, 2);
    const yrs = j.months >= 12 ? `about ${Math.round(j.months / 6) / 2} year${Math.round(j.months / 6) / 2 === 1 ? "" : "s"}` : j.months ? `${j.months} months` : null;
    const art = /^[aeiou]/i.test(roleName || "") ? "an" : "a";
    const pitch = [
      j.current ? `I've been ${art} ${roleName}${org ? ` at ${org}` : ""}${yrs ? ` for ${yrs}` : ""}.` : `I worked as ${art} ${roleName}${org ? ` at ${org}` : ""}${yrs ? ` for ${yrs}` : ""}.`,
      others.length ? `There, I ${others.map(lc).join(", and I ")}.` : `${g.what.replace(/^You /, "I ")}`,
      best ? `My strongest result: I ${lc(best)}.` : "",
      usedSkills.length ? `That's where I built my ${list(usedSkills.slice(0, 3).map(nm))} skills, which I'd bring to this job.` : "",
    ].join(" ").replace(/\s+/g, " ").trim();
    // Questions: the role's standard questions, plus the tricky ones this CV invites (gaps, changes, leaving, short stays)
    const asks = g.asks.map((q) => ({ q, how: g.prove }));
    for (const x of b.slice(0, 2)) asks.push({ q: `You wrote “${x.length > 90 ? `${x.slice(0, 87)}…` : x}”. Tell me more about that.`, how: "Answer in 4 parts: the situation, what YOU did, how you did it, and the result (with a number)." });
    const pos = sorted.indexOf(j); const prev = sorted[pos + 1]; const nextJob = sorted[pos - 1];
    if (j.current) asks.push({ q: "Why are you looking for a new role?", how: "Stay positive: what you want to grow into (more responsibility, a specialist project, stable hours). Never criticise your current employer." });
    else if (nextJob && roleGuide(split(nextJob.title)[0] || "") === g) asks.push({ q: `Why did you move from ${org || "this job"} to ${split(nextJob.title)[1] || "your next role"}?`, how: "Say what you were moving towards (new skills, a better fit), not what you were running from." });
    if (prev && prev.end != null && j.start != null && j.start - prev.end > 3) asks.push({ q: `There's a gap of about ${j.start - prev.end} months before this role. What were you doing?`, how: "Be honest and brief, then show you stayed active: courses, freelance work, caring responsibilities, job search. End on why you're ready now." });
    if (prev && roleGuide(prev.title) !== g && roleGuide(split(prev.title)[0] || "") !== g) asks.push({ q: `You moved from ${split(prev.title)[0]} to ${roleName}. Why the change?`, how: "Connect the two: what from your earlier work makes you better at this one (e.g. clinical knowledge → judging medical AI answers)." });
    if (j.months && j.months < 12 && !j.current) asks.push({ q: `You were there for ${j.months} months. Why so short?`, how: "Give the real reason simply (contract ended, project finished, relocation) and what you achieved in that time." });
    return {
      key: `role-${k}`, title: j.title, roleName, org, current: j.current, dates: `${monthName(j.start)}${j.start != null ? " – " : ""}${j.current ? "Present" : monthName(j.end)}`, months: j.months,
      guide: g, bullets: j.bullets.map((x) => teachLine(x, "experience", { role: roleName, org, months: j.months })), skills: usedSkills, pitch, asks,
      numbers: numeric.map((x) => x.match(/\d[\d,.]*\s?%?\+?(\s+[a-z-]+){0,2}/i)?.[0]).filter(Boolean),
    };
  });
  // skills on the CV: listed in the Skills section + found in the experience, with every line that proves it
  const evidence = st.jobs.flatMap((j) => j.bullets.map((x) => ({ text: strip(x.replace(/^[•●▪◦\-*–·>]\s*/, "")), role: split(j.title)[0], org: split(j.title)[1] })))
    .concat(all.filter((t) => !st.jobs.some((j) => j.bullets.some((x) => x.includes(t) || t.includes(strip(x))))).map((t) => ({ text: strip(t), role: null })));
  const names = [...(st.skillItems || []), ...(report.aiSkills || []).map((x) => x.name), ...(report.technical || []).map((x) => x.name), ...(report.transferable || []).map((x) => x.name)];
  const seen = new Map(); const usedProof = new Map();
  for (const n of names) {
    const g = skillGuide(n);
    const key = (g?.name || n).toLowerCase();
    if (seen.has(key)) continue;
    const re = g ? g.re : new RegExp(n.replace(/\s*\(.*\)/, "").replace(/[.*+?^${}()|[\]\\]/g, "\\$&"), "i");
    const ev = evidence.filter((e) => re.test(e.text));
    seen.set(key, { key: `skill-${key.replace(/\W+/g, "-")}`, name: g?.name || n.replace(/\s*\(.*\)/, ""), listedAs: n, level: (n.match(/\((basic|beginner|intermediate|advanced|expert)\)/i) || [])[1], guide: g, deep: g ? SKILL_DEEP[g.name] : null, teach: g ? TEACH[g.name] : null, evidence: ev, listed: (st.skillItems || []).includes(n) });
  }
  const CAT = { domain: /Medical|Legal|Finance|STEM/, ai: /annotation|RLHF|AI response|Prompt|Rubric|Fact|hallucination|Bias|guidelines|Quality assurance|Transcription|Translation|Summarising/, tech: /Python|SQL|Spreadsheets|Statistics|Data analysis|Data quality|Git|Coding|Debugging|RAG|AI tools/ };
  const skills = [...seen.values()].map((x) => ({ ...x, cat: Object.keys(CAT).find((c) => CAT[c].test(x.name)) || "work" }))
    .sort((a, b) => (!!b.evidence.length - !!a.evidence.length) || (!!b.deep - !!a.deep));
  // the main proof for each skill: prefer a line no other skill has used yet, so answers aren't all the same story
  for (const x of skills) {
    const pick = x.evidence.find((e) => !usedProof.has(e.text)) || x.evidence[0];
    x.proof = pick || null; if (pick) usedProof.set(pick.text, x.name);
    const latest = roles.find((r) => r.current) || roles[0];
    x.answer = pick && pick.role ? `As ${/^[aeiou]/i.test(pick.role) ? "an" : "a"} ${pick.role}${pick.org ? ` at ${pick.org}` : ""}, I ${lc(pick.text)}. That's where I used ${nm(x.name)}: I [say what you did, step by step]. The result was [the outcome, with the number if there is one].`
      : pick ? `My CV says: “${pick.text}.” A real example of ${nm(x.name)}: [one situation], where I [what you did], and [the result].`
      : x.cat === "work" && latest ? `In my work as ${/^[aeiou]/i.test(latest.roleName) ? "an" : "a"} ${latest.roleName}, I [describe one situation where ${nm(x.name)} mattered]. I [what you did]. The result was [what happened because of it].`
      : `I haven't used ${nm(x.name)} in a job yet, but I [a course, project or personal task where you used it]. For example, I [one specific thing you did] and [the result].`;
  }
  const clean = (x) => x.replace(/^[•●▪◦\-*–·>]\s*/, "").trim();
  const ctxOf = (text) => { const r = roles.find((x) => x.bullets.some((b) => b.text === clean(text))); return r ? { role: r.roleName?.trim(), org: r.org?.trim(), months: r.months } : {}; };
  const lines = st.sections.map((s) => ({ key: s.key, title: s.title, note: SECTION_NOTES[s.key] || null, lines: s.lines.map((l, k) => ({ key: `line-${s.key}-${k}`, ...teachLine(l.text, s.key, ctxOf(l.text)) })) }));
  return { name: report.person?.name, roles, skills, lines, education: st.education || [], languages: st.languages || [] };
}
