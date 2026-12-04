// "Study your CV": turns a CV into lessons, so a learner can explain every line, every role and every skill
// on it before the interview, and only then move on to new skills.
// Works fully offline (rules + guides below); the "Explain with AI" buttons add a deeper AI explanation.
import { analyseCv } from "../cvlab/analyse.js";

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

// ---------- terms explained inside lines ----------
const TERMS = [
  [/\brlhf\b/i, "RLHF", "Reinforcement Learning from Human Feedback: people rank AI answers and the model learns from those choices."],
  [/\bllms?\b/i, "LLM", "Large Language Model: an AI like ChatGPT, Claude or Gemini that reads and writes text."],
  [/\bkpis?\b/i, "KPI", "Key Performance Indicator: a number used to measure success (like accuracy or speed)."],
  [/\bsop\b/i, "SOP", "Standard Operating Procedure: the written steps for doing a task the same way every time."],
  [/\bqa\b/i, "QA", "Quality Assurance: checking work meets the standard before it's delivered."],
  [/\bsql\b/i, "SQL", "A language for asking questions of data stored in tables."],
  [/\bapis?\b/i, "API", "A way for programs to talk to each other, for example your code asking an AI model for an answer."],
  [/\bcrm\b/i, "CRM", "Customer Relationship Management software (like Salesforce or HubSpot) for tracking customers."],
  [/\bstakeholders?\b/i, "Stakeholder", "Anyone affected by or interested in your work: managers, clients, other teams."],
  [/\bstreamlin/i, "Streamlined", "Made a process faster or simpler. Be ready to say how, and by how much."],
  [/\boptimi[sz]/i, "Optimised", "Made something work better. Interviewers will ask: better how, measured how?"],
  [/\binter[- ]?annotator|agreement\b/i, "Agreement rate", "How often your labels match other annotators'. High agreement = reliable work."],
  [/\bedge cases?\b/i, "Edge case", "An unusual item the rules don't clearly cover."],
  [/\bhallucinat/i, "Hallucination", "When AI confidently states something false or made up."],
  [/\brubrics?\b/i, "Rubric", "A fixed list of criteria used to score work fairly."],
  [/\btaxonom/i, "Taxonomy", "The list of categories (labels) and how they relate."],
  [/\bpivot tables?\b/i, "Pivot table", "A spreadsheet tool that summarises lots of rows into totals by group."],
  [/\bdashboards?\b/i, "Dashboard", "A page of charts and numbers that shows how something is doing."],
  [/\bagile|scrum|sprint/i, "Agile / Scrum", "A way of working in short cycles (sprints) with regular check-ins."],
  [/\bgit(hub)?\b/i, "Git / GitHub", "Tools for saving versions of code and working on it together."],
  [/\bmachine learning|\bml\b/i, "Machine learning", "Computers learning patterns from examples instead of following hand-written rules."],
  [/\bnlp\b/i, "NLP", "Natural Language Processing: AI that works with human language."],
  [/\bcomputer vision\b/i, "Computer vision", "AI that understands images and video."],
  [/\bbounding box/i, "Bounding box", "A rectangle drawn around an object in an image to label it."],
  [/\bsegmentation\b/i, "Segmentation", "Labelling every pixel of an object in an image, not just a box around it."],
  [/\bsentiment\b/i, "Sentiment", "Whether text is positive, negative or neutral."],
];
const termsIn = (t) => TERMS.filter(([re]) => re.test(t)).map(([, n, d]) => [n, d]);

// ---------- one line → a mini lesson ----------
const VERB_Q = [
  [/^(led|managed|supervised|oversaw|spearheaded|coordinated|headed)/i, "You led something. Expect: “How many people? What did you decide? What was the result?”"],
  [/^(built|developed|created|designed|launched|implemented|established|automated)/i, "You made something. Expect: “Walk me through how you built it, step by step, and why you chose that way.”"],
  [/^(improved|increased|reduced|optimi[sz]ed|streamlined|raised|cut|boosted)/i, "You changed a result. Expect: “From what to what? How did you measure it? What exactly did YOU do?”"],
  [/^(evaluated|reviewed|rated|ranked|assessed|audited|graded|checked|verified|validated|tested)/i, "You judged work. Expect: “What criteria did you use? Give an example of something you marked down.”"],
  [/^(labell?ed|annotated|classified|tagged|transcribed|categori[sz]ed)/i, "You labelled data. Expect: “What data, what labels, how accurate, how many per hour?”"],
  [/^(wrote|drafted|authored|edited|proofread|translated|summari[sz]ed|documented)/i, "You wrote or edited. Expect: “Who was the reader? Show me an example of your writing choices.”"],
  [/^(analy[sz]ed|researched|investigated|identified|interpreted|modell?ed)/i, "You analysed. Expect: “What question were you answering, what method, what did you find?”"],
  [/^(trained|taught|mentored|tutored|guided|coached)/i, "You taught others. Expect: “How did you know they learned? Give an example.”"],
  [/^(supported|assisted|helped|contributed|worked|served|handled|provided)/i, "This verb is soft. Expect: “What exactly was YOUR part?” Have a clear answer."],
];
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
export function teachLine(text, section) {
  const t = text.replace(/^[•●▪◦\-*–·>]\s*/, "");
  const nums = t.match(/\d+(?:[.,]\d+)?\s?%|\b\d{1,3}(?:,\d{3})+\b|\b\d+\s?(?:k|m)\b|\b\d{2,}\b(?!\s*[-–]\s*\d{4})/gi)?.filter((n) => !/^(19|20)\d{2}$/.test(n.trim())) || [];
  const contact = /@|\+?\d[\d\s()-]{8,}\d|linkedin|github\.com/i.test(t) && section === "top";
  const verb = VERB_Q.find(([re]) => re.test(t));
  const out = { text: t, terms: termsIn(t), nums };
  if (contact) { out.meaning = "Your contact details."; out.tip = "Check every character. A wrong email or phone number loses the job before the interview."; return out; }
  const DATEY = /\b(19|20)\d{2}\b.*(present|current|now|\b(19|20)\d{2}\b)|\b(present|current)\b/i;
  if (section === "top") {
    if (/\|/.test(t) || /trainer|annotator|analyst|engineer|nurse|teacher|writer|developer|specialist|evaluator|manager/i.test(t)) { out.meaning = "Your headline: the job titles you want to be seen as."; out.ask = "Expect: “Tell me about yourself.” Start from this headline."; out.tip = "Every title here must be backed up by a role or project further down."; }
    else { out.meaning = "Your name, as it should appear everywhere (LinkedIn, platform profiles, emails)."; out.tip = "Use the same name on every platform so your profile and CV match."; }
    return out;
  }
  if (section === "experience" && DATEY.test(t) && t.length < 140) {
    const [role, org] = t.replace(/\(?\b(jan|feb|mar|apr|may|jun|jul|aug|sep|oct|nov|dec)\w*\.?\s*/gi, "").split(/\s*[|·]\s*|,\s+/);
    out.meaning = `The job heading: your title (${role.trim()})${org && !/\d{4}/.test(org) ? `, the employer (${org.trim()})` : ""} and the dates.`;
    out.ask = `Expect: “What does ${org && !/\d{4}/.test(org) ? org.trim() : "that organisation"} do, and what was your role there?” and “Why did you leave?”`;
    out.tip = "Know the exact dates by heart: interviewers check them against LinkedIn.";
    return out;
  }
  if (section === "skills") { out.meaning = "A list of skills you claim. Each one can be tested."; out.tip = "For each skill, prepare one sentence: “I used X to do Y, and the result was Z.” Open the Skills tab to learn each one."; return out; }
  if (section === "education" || section === "certifications") { out.meaning = "A qualification you hold."; out.ask = "What did you study, and how does it help you in this job?"; out.tip = "Pick one course topic or project you can talk about for a minute."; return out; }
  if (section === "languages") { out.meaning = "A language you speak, with your level."; out.ask = "Could you answer the next question in that language?"; out.tip = "Only write “fluent” if you'd pass a test in it today."; return out; }
  out.meaning = verb ? `In plain words: you ${t.charAt(0).toLowerCase()}${t.slice(1).replace(/\.$/, "")}.` : section === "summary" ? `This tells the reader who you are: “${t.replace(/\.$/, "")}.”` : t.split(/\s+/).length <= 8 ? "A heading or job title line. Know the dates, the organisation and what it does." : `This line says: ${t.replace(/\.$/, "")}.`;
  out.ask = verb ? verb[1] : section === "summary" ? "Expect: “Tell me about yourself” and “Why this job?”" : t.split(/\s+/).length > 8 ? `Expect: “Tell me more about this. What exactly did you do, and what happened because of it?”` : null;
  out.tip = nums.length ? `Your proof is the number${nums.length > 1 ? "s" : ""} ${nums.slice(0, 3).join(", ")}. Know how ${nums.length > 1 ? "they were" : "it was"} measured, and what it was before you.` : t.split(/\s+/).length > 8 ? "There's no number here. Prepare one: how many, how often, how much faster, what % accuracy. Even an estimate (“about 200 items a day”) helps." : null;
  return out;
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
  const roles = st.jobs.map((j, k) => {
    const g0 = roleGuide(j.title.split(/\s*[·|]\s*|,\s+/)[0]);
    const g = g0 === GENERIC_ROLE ? roleGuide(`${j.title} ${j.bullets.join(" ")}`) : g0;
    const [roleName, org] = j.title.split(/\s*[·|]\s*|,\s+/);
    const usedSkills = SKILL_GUIDES.filter((sg) => sg.re.test(`${j.title} ${j.bullets.join(" ")}`)).slice(0, 6).map((sg) => sg.name);
    const best = j.bullets.find((b) => /\d/.test(b.replace(/\b(19|20)\d{2}\b/g, ""))) || j.bullets[0];
    const pitch = `In my role as ${roleName}${org ? ` at ${org}` : ""}, I ${g.day[0].charAt(0).toLowerCase() + g.day[0].slice(1)}${g.day[1] ? ` and ${g.day[1].charAt(0).toLowerCase() + g.day[1].slice(1)}` : ""}.${best ? ` For example: ${best.replace(/\.$/, "")}.` : ""} It taught me ${usedSkills.slice(0, 2).join(" and ") || "how to work carefully and reliably"}, which is exactly what this role needs.`;
    return {
      key: `role-${k}`, title: j.title, roleName, org, dates: `${monthName(j.start)}${j.start != null ? " – " : ""}${j.current ? "Present" : monthName(j.end)}`, months: j.months,
      guide: g, bullets: j.bullets.map((b) => teachLine(b, "experience")), skills: usedSkills, pitch,
      asks: [...g.asks, ...j.bullets.slice(0, 2).map((b) => `You wrote “${b.length > 90 ? `${b.slice(0, 87)}…` : b}”. Tell me more about that.`)],
    };
  });
  // skills on the CV: listed in the Skills section + found in the experience (with the line that proves it)
  const names = [...(st.skillItems || []), ...(report.aiSkills || []).map((s) => s.name), ...(report.technical || []).map((s) => s.name), ...(report.transferable || []).map((s) => s.name)];
  const seen = new Map();
  for (const n of names) {
    const g = skillGuide(n);
    const key = (g?.name || n).toLowerCase();
    if (seen.has(key)) continue;
    const proof = all.find((l) => (g ? g.re : new RegExp(n.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"), "i")).test(l));
    seen.set(key, { key: `skill-${key.replace(/\W+/g, "-")}`, name: g?.name || n, listedAs: n, guide: g, proof, listed: (st.skillItems || []).includes(n) });
  }
  const skills = [...seen.values()].sort((a, b) => (!!b.guide - !!a.guide) || (!!b.proof - !!a.proof));
  const lines = st.sections.map((s) => ({ key: s.key, title: s.title, note: SECTION_NOTES[s.key] || null, lines: s.lines.map((l, k) => ({ key: `line-${s.key}-${k}`, ...teachLine(l.text, s.key) })) }));
  return { name: report.person?.name, roles, skills, lines, education: st.education || [], languages: st.languages || [] };
}
