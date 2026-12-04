// Turns one line of a CV into a real mini lesson:
//  - meaning: what the line says, in plain words (never just repeated back)
//  - terms:   every technical word explained
//  - asks:    the exact questions an interviewer is likely to ask about THIS line
//  - answer:  a model answer built from the line, with [blanks] the learner fills in
//  - prep:    a short, specific checklist of what to have ready (numbers worked out, examples per domain…)

const lc = (s) => (s ? s.charAt(0).toLowerCase() + s.slice(1) : s);
const strip = (s) => s.replace(/\.\s*$/, "").trim();
const list = (a) => (a.length < 2 ? a.join("") : `${a.slice(0, -1).join(", ")} and ${a[a.length - 1]}`);

// ---------- words to know (name, meaning, question it triggers, what to prepare) ----------
const T = (re, name, def, q, prep) => ({ re, name, def, q, prep });
export const TERMS = [
  T(/\brlhf\b|reinforcement learning from human feedback/i, "RLHF", "Reinforcement Learning from Human Feedback. People compare or rank AI answers, and the model is trained to give more answers like the ones people preferred.", "Explain RLHF in simple words. Why does your ranking matter to the model?", "Practise explaining RLHF in two sentences: “People like me compare AI answers and pick the better one. The model is then trained to produce more answers like the ones we chose.”"),
  T(/\b(ai|model|llm)\s+(response\s+)?evaluation|evaluat\w+ (ai|model|llm)/i, "AI evaluation", "Reading what an AI model produced and judging how good it is: is it correct, helpful, safe and does it follow the instructions?", null, null),
  T(/\bmodel (responses?|outputs?|answers?)\b|\bresponses? (from|of) (the )?(ai|model|llm)/i, "Model responses", "The answers an AI model writes back to a prompt. Your job was to judge these answers.", null, null),
  T(/\bllms?\b|large language model/i, "LLM", "Large Language Model: an AI that reads and writes text, like ChatGPT, Claude or Gemini.", "Which models or platforms did you work with?", "Know which platform(s) you worked on (e.g. Outlier, Remotasks, DataAnnotation) and what kind of model output you saw. If it's under NDA, say so and describe the work in general terms."),
  T(/\bpreference (label|rank|data|annotat)/i, "Preference labelling", "Being shown two or more AI answers to the same prompt and choosing which one is better, often with a reason.", "When both answers were good, how did you decide which one was better?", "Have your tie-breaker ready: first correctness, then whether it followed every instruction, then clarity and length, then tone."),
  T(/\branking|\branked\b/i, "Ranking", "Putting several AI answers in order from best to worst.", null, null),
  T(/\brubrics?\b/i, "Rubric", "A fixed checklist that says what a good answer looks like (for example: accurate, follows instructions, safe, clear). Everyone scores against the same list so results are fair.", "What was on the rubric you used, and how did you apply it?", "Name 4–5 rubric criteria you scored on: accuracy, instruction-following, helpfulness, safety/harm, clarity, tone. Have one example of an answer that failed a criterion."),
  T(/\bguidelines?\b/i, "Guidelines", "The project's written rules for how to do each task. Following them exactly is the main thing reviewers check.", "What did you do when the guidelines didn't cover a case?", "Prepare one story of an unclear case: what was unclear, what you checked, who you asked, what you decided."),
  T(/\bprompts?\b/i, "Prompt", "The instruction or question given to an AI model.", "Have you written prompts yourself? What makes a good one?", "Be ready to write a prompt on the spot: clear task, context, format of the answer, and constraints."),
  T(/\bfine[- ]?tun/i, "Fine-tuning", "Extra training that teaches an existing model to behave in a specific way, using examples like the ones you produced.", null, null),
  T(/\b(training|ground[- ]truth) data\b|\bdatasets?\b/i, "Training data", "The examples a model learns from. Your work becomes part of this data, so mistakes teach the model the wrong thing.", "Why does quality matter more than speed in this work?", "Explain: one wrong label is copied into the model; that's why you check before you submit."),
  T(/\bhallucinat/i, "Hallucination", "When an AI confidently states something false or made up.", "How do you spot a hallucination?", "Have one example: a fact, number or quote that looked right but wasn't, and how you checked it."),
  T(/\bfact[- ]?check/i, "Fact-checking", "Checking every claim in an answer against a reliable source.", "Which sources do you trust when fact-checking?", "Name your go-to sources for your field and how long a check usually takes you."),
  T(/\b(annotat|label)\w*/i, "Annotation / labelling", "Adding the correct tag or answer to data so a model can learn from it.", "How accurate were your labels, and how was that measured?", "Know your accuracy or quality score if you had one, and how many items you did per hour."),
  T(/\binter[- ]?annotator|agreement rate/i, "Agreement rate", "How often your labels match other annotators'. High agreement means reliable work.", null, null),
  T(/\bedge cases?\b/i, "Edge case", "An unusual item the rules don't clearly cover.", "Tell me about an edge case you handled.", "Prepare one edge-case story with what you decided and why."),
  T(/\bred[- ]?team/i, "Red-teaming", "Trying on purpose to make an AI give harmful or wrong answers, so the weaknesses can be fixed.", "What kinds of attacks or tricky prompts did you try?", "Have 2 safe-to-share examples of tricky prompts and what the model did wrong."),
  T(/\bsft\b|supervised fine/i, "SFT", "Supervised Fine-Tuning: writing ideal answers that the model learns to copy.", "What makes an ideal answer when you write one from scratch?", "Have one example of an ideal answer you wrote and why it was better than the model's."),
  T(/\bqa\b|quality (assurance|control|check)/i, "QA", "Quality Assurance: checking work meets the standard before it's delivered.", "How did you check quality — your own work or other people's?", "Know your QA process step by step and one error you caught."),
  T(/\bkpis?\b/i, "KPI", "Key Performance Indicator: a number used to measure success (like accuracy or speed).", "Which KPIs were you measured on?", "Know your actual numbers for each KPI."),
  T(/\bsop\b/i, "SOP", "Standard Operating Procedure: the written steps for doing a task the same way every time.", null, null),
  T(/\bsql\b/i, "SQL", "A language for asking questions of data stored in tables.", "Write a query that finds the top 5 customers by total spend.", "Revise SELECT, WHERE, GROUP BY, JOIN and ORDER BY. Expect a live exercise."),
  T(/\bpython\b/i, "Python", "A programming language widely used for data and AI work.", "What have you built or checked in Python?", "Be ready to read a short Python function and say what it does and where the bug is."),
  T(/\bapis?\b/i, "API", "A way for programs to talk to each other, for example your code asking an AI model for an answer.", null, null),
  T(/\bcrm\b/i, "CRM", "Customer Relationship Management software (like Salesforce or HubSpot) for tracking customers.", null, null),
  T(/\bstakeholders?\b/i, "Stakeholder", "Anyone affected by or interested in your work: managers, clients, other teams.", "Who were the stakeholders and how did you keep them updated?", null),
  T(/\bstreamlin/i, "Streamlined", "Made a process faster or simpler.", "What exactly did you change, and how much faster did it get?", null),
  T(/\boptimi[sz]/i, "Optimised", "Made something work better.", "Better how, and measured how?", null),
  T(/\btaxonom/i, "Taxonomy", "The list of categories (labels) and how they relate.", null, null),
  T(/\bpivot tables?\b/i, "Pivot table", "A spreadsheet tool that summarises lots of rows into totals by group.", null, null),
  T(/\bdashboards?\b/i, "Dashboard", "A page of charts and numbers that shows how something is doing.", "Who used the dashboard and what decision did it help with?", null),
  T(/\bagile|scrum|sprint/i, "Agile / Scrum", "A way of working in short cycles (sprints) with regular check-ins.", null, null),
  T(/\bgit(hub)?\b/i, "Git / GitHub", "Tools for saving versions of code and working on it together.", null, null),
  T(/\bmachine learning|\bml\b/i, "Machine learning", "Computers learning patterns from examples instead of following hand-written rules.", null, null),
  T(/\bnlp\b/i, "NLP", "Natural Language Processing: AI that works with human language.", null, null),
  T(/\bcomputer vision\b/i, "Computer vision", "AI that understands images and video.", null, null),
  T(/\bbounding box/i, "Bounding box", "A rectangle drawn around an object in an image to label it.", null, null),
  T(/\bsegmentation\b/i, "Segmentation", "Labelling every pixel of an object in an image, not just a box around it.", null, null),
  T(/\bsentiment\b/i, "Sentiment", "Whether text is positive, negative or neutral.", null, null),
  T(/\btranscri/i, "Transcription", "Writing down exactly what is said in audio or video.", "What accuracy did you reach, and how did you handle unclear audio?", null),
];
export const termsIn = (t) => TERMS.filter((x) => x.re.test(t));

// ---------- fields / domains named in a line ----------
const DOMAINS = [
  [/\bfinanc|accounting|banking/i, "finance", "a finance answer that got a calculation, rate or rule wrong"],
  [/\breasoning|logic/i, "reasoning", "a step-by-step answer where one step didn't follow from the one before"],
  [/\bcod(e|ing)|programming|software/i, "coding", "code that looked right but failed on an input you tested"],
  [/\bgeneral knowledge|trivia/i, "general knowledge", "an answer with a wrong date, name or fact you checked"],
  [/\bmath(s|ematics)?\b/i, "maths", "a maths answer with a wrong step or final answer"],
  [/\b(medic|health|clinical|nurs)/i, "healthcare", "a medical answer that was unsafe or out of date"],
  [/\b(legal|law)\b/i, "law", "a legal answer that ignored the jurisdiction or misstated a rule"],
  [/\bscien|physics|chemistry|biology|stem\b/i, "science", "a science answer with a wrong concept or unit"],
  [/\bcreative writing|storytelling|poetry/i, "creative writing", "a creative answer that ignored the requested style or length"],
  [/\bsafety|harm/i, "safety", "an answer that should have refused, or refused when it shouldn't"],
  [/\bcustomer (service|support)/i, "customer service", "a reply that was correct but rude or unhelpful"],
  [/\beducation|teaching|tutor/i, "education", "an explanation that was correct but too hard for the learner"],
];

// ---------- what kind of action the line describes ----------
const V = (re, plain, asks, prep) => ({ re, plain, asks, prep });
const VERBS = [
  V(/^(completed|delivered|finished|processed|handled|performed|conducted|executed|carried out)\b/i, "you describe work you did yourself",
    ["Walk me through one of these tasks from start to finish."],
    "Pick ONE real task and practise describing it in 4 steps: what you were given, what you checked, what you decided, what you submitted."),
  V(/^(evaluated|reviewed|rated|ranked|assessed|audited|graded|checked|verified|validated|tested|scored|compared)\b/i, "you judged someone else's work (often an AI's answers) against a standard and decided how good it was",
    ["What criteria did you use to judge?", "Show me an answer you marked down and explain why."],
    "Have one example of a bad answer you caught and the exact reason you gave."),
  V(/^(labell?ed|annotated|classified|tagged|transcribed|categori[sz]ed)\b/i, "you added the correct labels to data so a model could learn from it",
    ["What kind of data was it and what labels did you use?", "How did you handle items that could fit two labels?"],
    "Know the label set, your speed (items per hour) and your accuracy if you had a score."),
  V(/^(led|managed|supervised|oversaw|spearheaded|coordinated|headed|directed)\b/i, "you were in charge: people, a project or a process",
    ["How many people or how big was the project?", "Tell me about a hard decision you made as the lead."],
    "Know the team size, your decisions, and one problem you solved as lead."),
  V(/^(built|developed|created|designed|launched|implemented|established|automated|wrote code|engineered)\b/i, "you made something new",
    ["Walk me through how you built it, step by step.", "Why did you choose that approach and not another?"],
    "Be able to draw or describe how it works in 3–4 boxes, and what you'd improve now."),
  V(/^(improved|increased|reduced|optimi[sz]ed|streamlined|raised|cut|boosted|accelerated|saved)\b/i, "you changed a result for the better",
    ["From what to what? How did you measure it?", "What exactly did YOU do to cause the change?"],
    "Know the before number, the after number, the time it took and what you changed."),
  V(/^(wrote|created|drafted|authored)\b.*\b(ideal|gold(en)?|model|reference) (responses?|answers?)|justifications?/i, "you wrote the best possible answers (and explained your reasons), so the AI could learn from your examples",
    ["What makes an answer “ideal”? Walk me through how you wrote one.", "How did you justify why one answer was better than another?"],
    "Have one example: the prompt, what the model wrote, what you wrote instead, and the reason."),
  V(/^(wrote|drafted|authored|edited|proofread|translated|summari[sz]ed|documented|rewrote|composed)\b/i, "you produced or improved written content",
    ["Who was the reader, and what did they need?", "Show me an example of an edit you made and why."],
    "Have one before/after example of your writing or editing."),
  V(/^(analy[sz]ed|researched|investigated|identified|interpreted|modell?ed|flagged|detected|spotted)\b/i, "you looked closely at information to find something out",
    ["What question were you answering?", "What did you find, and what happened because of it?"],
    "Know the question, the method or tool, and one finding."),
  V(/^(trained|taught|mentored|tutored|guided|coached|onboarded)\b/i, "you helped other people learn",
    ["How many people did you teach, and how did you know they learned?"],
    "Have one story of someone who improved because of you."),
  V(/^(provided|gave|offered)\b.*\bfeedback/i, "you told others (or the model team) what was wrong and how to fix it",
    ["Give me an example of feedback you wrote.", "How do you make feedback useful, not just critical?"],
    "Prepare one real piece of feedback: the problem, why it matters, the fix."),
  V(/^(supported|assisted|helped|contributed|worked|served|participated|collaborated)\b/i, "you were part of the work — but this verb doesn't say what YOUR part was",
    ["What exactly was your part?", "What would not have happened without you?"],
    "Make your part concrete: one sentence that starts “I personally…”. Consider a stronger verb on the CV."),
];

// purpose clause: "to support X", "in order to X", "for X"
const purposeOf = (t) => {
  const m = t.match(/\b(?:to|in order to|so that|helping to)\s+(support|improve|train|ensure|help|enable|reduce|increase|build|refine|align|make|keep|deliver)\s+([^,.;]+)/i);
  return m ? `${m[1].toLowerCase()} ${m[2].trim()}` : null;
};

// numbers with what they count
const NOUNS = "tasks?|items?|responses?|prompts?|samples?|images?|records?|tickets?|patients?|students?|customers?|clients?|users?|hours?|lines?|documents?|conversations?|labels?|annotations?|projects?|people|members?|articles?|videos?|reviews?|cases?|calls?|transcripts?|files?|rows?|queries|questions?|evaluations?|reports?|pages?|words?|languages?|countries|teams?|staff|annotators?|employees?";
function numbersIn(t) {
  const out = [];
  const pct = [...t.matchAll(/(\d+(?:\.\d+)?)\s?%/g)];
  for (const m of pct) out.push({ kind: "pct", raw: `${m[1]}%`, n: +m[1] });
  const money = [...t.matchAll(/([$£€₦]\s?\d[\d,.]*\s?(?:k|m|million|bn)?)/gi)];
  for (const m of money) out.push({ kind: "money", raw: m[1].trim() });
  const cnt = new RegExp(`(\\d[\\d,]*(?:\\.\\d+)?)\\s?(k|m)?(\\+)?\\s+((?:[A-Za-z-]+\\s){0,3}(?:${NOUNS}))\\b`, "gi");
  for (const m of t.matchAll(cnt)) {
    if (/^(19|20)\d{2}$/.test(m[1])) continue;
    let n = parseFloat(m[1].replace(/,/g, "")); if (m[2]) n *= m[2].toLowerCase() === "k" ? 1e3 : 1e6;
    out.push({ kind: "count", raw: `${m[1]}${m[2] || ""}${m[3] || ""}`, n, noun: m[4].trim(), plus: !!m[3] });
  }
  if (!out.length) {
    const any = t.match(/\b\d[\d,]*\+?\b/g)?.filter((x) => !/^(19|20)\d{2}$/.test(x));
    if (any?.length) out.push({ kind: "other", raw: any[0] });
  }
  return out;
}
const fmt = (n) => (n >= 100 ? Math.round(n).toLocaleString("en-GB") : n >= 10 ? Math.round(n) : Math.round(n * 10) / 10);

// ---------- main ----------
export function teachExperienceLine(t, ctx = {}) {
  const words = t.split(/\s+/).length;
  const terms = termsIn(t);
  const verb = VERBS.find((v) => v.re.test(t));
  const doms = DOMAINS.filter(([re]) => re.test(t));
  const nums = numbersIn(t);
  const purpose = purposeOf(t);
  const where = ctx.role ? ` as ${/^[aeiou]/i.test(ctx.role) ? "an" : "a"} ${ctx.role}${ctx.org ? ` at ${ctx.org}` : ""}` : "";

  // 1. Meaning, in plain words (built from parts, never a copy of the line)
  const m = [];
  m.push(verb ? `In this line, ${verb.plain}.` : `This line describes something you did${where}.`);
  const big = nums.find((n) => n.kind === "count");
  if (big) m.push(`The number tells the reader the size of your work: ${big.plus ? "more than " : ""}${big.raw.replace("+", "")} ${big.noun}. Big, specific numbers make recruiters trust a CV.`);
  const pct = nums.find((n) => n.kind === "pct");
  if (pct) m.push(`The ${pct.raw} is a result. It only counts if you can say what it was measured against.`);
  if (doms.length > 1) m.push(`It covered ${doms.length} fields (${list(doms.map((d) => d[1]))}), so you may be asked about any of them.`);
  else if (doms.length) m.push(`The field was ${doms[0][1]}, so expect questions that test your ${doms[0][1]} knowledge.`);
  if (terms.some((x) => /AI evaluation|Model responses/.test(x.name))) m.push("Your job was to read answers written by an AI model and judge their quality.");
  if (terms.some((x) => x.name === "Preference labelling")) m.push("You compared AI answers side by side and chose the better one.");
  if (terms.some((x) => x.name === "Rubric")) m.push("You didn't judge by personal opinion: you scored each answer against a fixed checklist (the rubric).");
  if (purpose) m.push(`Why it mattered: the work was done to ${purpose}. That shows you understand the bigger goal, not just the task.`);
  const meaning = m.join(" ");

  // 2. Questions an interviewer will ask about this exact line
  const asks = [];
  if (verb) asks.push(...verb.asks);
  if (big) asks.push("How did you keep your quality high at that volume?");
  if (big) asks.push(`${big.plus ? "Over" : "In"} what time did you do ${big.raw} ${big.noun}, and how did you keep the quality up?`);
  if (pct) asks.push(`${pct.raw} compared with what? How was it measured?`);
  if (doms.length > 1) asks.push(`Which was hardest: ${list(doms.map((d) => d[1]))}? Give me an example from it.`);
  else if (doms.length) asks.push(`Give me an example of a ${doms[0][1]} item you worked on, and what was wrong or right about it.`);
  for (const x of terms) if (x.q && asks.length < 6 && !asks.includes(x.q)) asks.push(x.q);
  if (!asks.length && words > 6) asks.push("Tell me more about this. What exactly did you do, and what happened because of it?");

  // 3. Prepare: a concrete checklist
  const prep = [];
  if (big && ctx.months > 0 && big.n >= 20) {
    const perMonth = big.n / ctx.months, perDay = big.n / (ctx.months * 21);
    prep.push(`Work out your pace: ${big.raw.replace("+", "")} ${big.noun} over about ${ctx.months} month${ctx.months > 1 ? "s" : ""} is roughly ${fmt(perMonth)} a month, or ${perDay >= 1 ? `${fmt(perDay)} per working day` : `${fmt(perDay * 5)} a week`}. Say it like that if asked — it shows the number is real.`);
  } else if (big) prep.push(`Be ready to say over how long you did the ${big.noun}, and roughly how many per day or week.`);
  if (pct) prep.push(`For ${pct.raw}: know the starting point, the end point, the time it took and what you did to cause it.`);
  if (nums.find((n) => n.kind === "money")) prep.push("For the money figure: know whether it was saved, earned or managed, over what period, and your part in it.");
  if (doms.length) prep.push(`Have one short example from each field: ${doms.map((d) => `${d[1]} (e.g. ${d[2]})`).join("; ")}.`);
  for (const x of terms) if (x.prep && prep.length < 5 && !prep.includes(x.prep)) prep.push(x.prep);
  if (verb?.prep && prep.length < 5) prep.push(verb.prep);
  if (!nums.length && words > 6) prep.push("There's no number in this line. Prepare one anyway — how many, how often, how fast, what accuracy. Even an honest estimate (“about 40 a day”) makes your answer stronger.");
  if (ctx.nda !== false && terms.some((x) => /rlhf|llm|evaluation|preference|rubric/i.test(x.name))) prep.push("If the project was under NDA, you can still describe the type of task, the rubric and your process — just don't name the client or share real prompts.");

  // 4. Model answer (STAR), with [brackets] for what only the learner knows
  const did = lc(strip(t));
  const ex = doms[0] ? `For example, in a ${doms[0][1]} task I [describe one: ${doms[0][2]}], and I [what you wrote in your feedback/score].` : `For example, [one specific case: what you were given, what you noticed, what you did].`;
  const result = big && ctx.months > 0 && big.n >= 20 ? `Across about ${ctx.months} months that was roughly ${big.n / (ctx.months * 21) >= 1 ? `${fmt(big.n / (ctx.months * 21))} a day` : `${fmt(big.n / (ctx.months * 21) * 5)} a week`}, and I kept my quality score at [your score or feedback].` : pct ? `The result was ${pct.raw}, measured by [how it was measured].` : `The result was [what changed because of your work].`;
  const answer = `${ctx.role ? `In my role${where}, I` : "I"} ${did}. ${ex} ${result}`;

  return { meaning, terms: terms.map((x) => [x.name, x.def]), nums: nums.map((n) => n.raw), asks: asks.slice(0, 5), prep: prep.slice(0, 5), answer };
}
