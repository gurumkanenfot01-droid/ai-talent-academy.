// Built-in plain-English glossary. Used for "Words to know" in line-by-line explanations
// (always, even without AI) and by the offline guide search.
// [term, simple meaning, other spellings that should match]
const G = [
  // AI training work
  ["AI", "Artificial intelligence: computer programs that learn from examples to do tasks like writing, answering questions or recognising pictures."],
  ["AI model", "The 'brain' of an AI tool: a program trained on lots of examples. ChatGPT and Claude are models.", ["model", "models", "language model", "LLM", "LLMs", "large language model"]],
  ["AI trainer", "A person who teaches an AI by writing examples, rating its answers and correcting it.", ["AI trainers", "AI tutor", "AI tutors"]],
  ["AI evaluator", "A person who checks AI answers and scores how good they are.", ["evaluator", "evaluators", "AI evaluators"]],
  ["annotation", "Adding helpful notes or tags to data, like drawing a box around a car in a photo.", ["annotate", "annotating", "annotations", "data annotation"]],
  ["annotator", "A person who adds tags or notes to data so an AI can learn from it.", ["annotators", "data annotator", "data annotators"]],
  ["label", "A tag that says what something is, for example 'cat', 'spam' or 'positive'.", ["labels", "labelling", "labeling", "labelled", "data labelling"]],
  ["dataset", "A collection of examples (text, pictures, sounds) used to train or test an AI.", ["datasets", "data set"]],
  ["training data", "The examples an AI learns from."],
  ["prompt", "The message or question you give to an AI.", ["prompts", "prompting"]],
  ["prompt engineering", "Writing prompts carefully so the AI gives the answer you want."],
  ["response", "The AI's answer to a prompt.", ["responses"]],
  ["RLHF", "Reinforcement Learning from Human Feedback: people compare or rate AI answers, and the AI learns to give the kind of answers people prefer.", ["reinforcement learning from human feedback", "human feedback"]],
  ["preference", "Which of two answers you like better, and how strongly.", ["preferences", "prefer", "preferred"]],
  ["side-by-side", "Looking at two answers next to each other and choosing the better one.", ["SxS", "side by side", "head-to-head", "h2h"]],
  ["justification", "Your written reason for a choice: which is better, why, and an example.", ["justify", "justifications", "open feedback", "rationale"]],
  ["rubric", "A checklist of what a good answer must include. Each item is either met or not met.", ["rubrics", "rubric-based"]],
  ["guidelines", "The project's rules for how to do the work. Always read them first.", ["guideline", "style guide", "instructions"]],
  ["hallucination", "When an AI says something false or made-up as if it were true, like a fake fact or a citation that doesn't exist.", ["hallucinations", "hallucinate", "hallucinated"]],
  ["bias", "When an answer unfairly favours or harms a group of people.", ["biased", "fairness"]],
  ["instruction following", "Whether the answer did exactly what the prompt asked: right format, length and rules."],
  ["truthfulness", "Whether every fact, number and calculation in an answer is correct.", ["accuracy", "accurate", "factual", "factually"]],
  ["harmlessness", "Whether an answer is safe, respectful and appropriate.", ["harmful", "harm", "safety", "safe"]],
  ["helpfulness", "How well an answer actually helps the user with what they need.", ["helpful"]],
  ["writing quality", "How clear, well organised and error-free the writing is."],
  ["ideal response", "The best possible answer to a prompt, written by a person to teach the AI.", ["ideal responses", "rewrite", "rewrites"]],
  ["red teaming", "Trying to make an AI fail or say something unsafe, so the problems can be fixed.", ["red-teaming", "jailbreak", "jailbreaks"]],
  ["edge case", "An unusual input that can break things, like an empty list or a negative number.", ["edge cases"]],
  ["fact-checking", "Checking each claim against reliable sources.", ["fact-check", "verify", "verifying", "verification"]],
  ["source", "Where information comes from, like an official website, a book or a research paper.", ["sources", "primary source"]],
  ["citation", "A reference that shows where a fact comes from.", ["citations", "cite"]],
  ["PII", "Personally identifiable information: details that can identify a person, like a name with a phone number or an address."],
  ["toxicity", "Rude, hateful or abusive language.", ["toxic"]],
  ["sentiment", "The feeling in a text: positive, negative or neutral."],
  ["intent", "What the person writing a message wants to do, for example 'ask for a refund'."],
  ["classification", "Putting something into the right group or category.", ["classify", "category", "categories"]],
  ["bounding box", "A rectangle drawn around an object in a picture to show where it is.", ["bounding boxes"]],
  ["caption", "A short sentence describing a picture.", ["captions", "captioning", "image-to-text"]],
  ["text-to-image", "AI that creates a picture from a written description."],
  ["multimodal", "Using more than one kind of data, like text and pictures together."],
  ["transcription", "Writing down exactly what is said in an audio recording.", ["transcribe"]],
  ["translation", "Changing text from one language to another.", ["translate", "localisation", "localization", "linguist", "linguistic"]],
  ["search relevance", "Judging how well search results match what someone searched for."],
  ["benchmark", "A standard test used to compare how good different AIs are.", ["benchmarks"]],
  ["fine-tuning", "Extra training that makes an AI better at one kind of task.", ["fine-tune", "fine tuned"]],
  ["token", "A small piece of text (part of a word) that an AI reads and writes.", ["tokens"]],
  ["RAG", "Retrieval-augmented generation: the AI first looks up relevant documents, then answers using them.", ["retrieval-augmented generation"]],
  ["embedding", "A list of numbers that represents the meaning of a text, so a computer can find similar texts.", ["embeddings", "vector", "vectors"]],
  ["vector database", "A database that finds texts with similar meanings using embeddings.", ["vector databases"]],
  ["API", "A way for one program to talk to another program, like a menu of requests it can make.", ["APIs"]],
  // platforms and jobs
  ["platform", "A website or company that gives you AI training work.", ["platforms"]],
  ["project", "A group of tasks for one client or goal, with its own guidelines.", ["projects"]],
  ["task", "One piece of work, like comparing two answers.", ["tasks"]],
  ["task type", "The kind of task, for example 'text-to-image compare'. You may only work on certified types.", ["task types"]],
  ["certified", "Approved for you to work on after you pass the training or test.", ["certification", "approved list"]],
  ["onboarding", "The training and setup you complete before starting work on a project."],
  ["assessment", "A test that checks your skills before you're given work.", ["assessments", "screening", "qualification"]],
  ["AI interview", "A job interview where an AI asks the questions and records your answers."],
  ["STAR", "A way to answer interview questions: Situation, Task, Action, Result.", ["STAR method"]],
  ["reviewer", "A more experienced worker who checks your tasks and scores them.", ["reviewers", "quality score", "QA"]],
  ["subject-matter expert", "Someone with deep knowledge of a field, like a nurse, lawyer or engineer.", ["SME", "SMEs", "domain expert", "domain experts", "expert"]],
  ["domain", "A field of knowledge, such as medicine, law or finance.", ["domains"]],
  ["contract", "An agreement for paid work, usually for a set time or project.", ["contractor", "freelance", "freelancer"]],
  ["hourly", "Paid for each hour you work."],
  ["timer", "A clock that tracks how long you work on a task. Many projects pay by tracked time."],
  ["time limit", "The longest time you're allowed to spend on one task."],
  ["confidential", "Secret: you must not share it with anyone outside the project.", ["confidentiality", "NDA"]],
  ["CV", "A document listing your experience, skills and education. Also called a resume.", ["resume", "résumé", "CVs"]],
  ["portfolio", "A collection of your best work to show employers."],
  ["identity verification", "Proving who you are, usually with an ID document and a selfie.", ["verify your identity", "ID"]],
  ["queue", "The list of tasks waiting to be done. An 'empty queue' means no tasks right now.", ["empty queue", "EQ"]],
  ["workflow", "The steps you follow, in order, to do a task."],
  ["readiness", "Being prepared enough to move on or apply."],
  ["shortlist", "A short list of the best options you've picked."],
  // scales and maths
  ["scale", "A range of choices, like 1 to 5, used to rate something.", ["Likert scale", "5-point scale"]],
  ["tie", "When two answers are equally good (or equally bad)."],
  ["percentage", "A number out of 100. 70% means 70 out of 100.", ["percent", "%"]],
  ["average", "Add the numbers, then divide by how many there are.", ["mean"]],
  ["margin", "The share of money left as profit, shown as a percentage of revenue.", ["gross margin"]],
  ["revenue", "All the money a business receives from sales."],
  ["profit", "Money left after paying costs.", ["gross profit", "operating profit"]],
  // coding
  ["Python", "A popular, beginner-friendly programming language."],
  ["code", "Instructions written for a computer.", ["coding", "programming", "program"]],
  ["variable", "A named box that stores a value, like age = 25.", ["variables"]],
  ["function", "A named set of instructions you can run again and again.", ["functions", "def"]],
  ["loop", "Code that repeats steps, like 'for each item in the list'.", ["loops", "for loop", "while loop"]],
  ["list", "An ordered collection of items, like [1, 2, 3]. Lists can change.", ["lists"]],
  ["tuple", "Like a list, but it can't be changed after it's made, like (1, 2).", ["tuples"]],
  ["dictionary", "A collection of key–value pairs, like {'name': 'Ada'}.", ["dict", "dictionaries"]],
  ["string", "Text in code, written in quotes, like 'hello'.", ["strings"]],
  ["integer", "A whole number, like 7 or -3.", ["int", "integers"]],
  ["boolean", "A value that is either True or False.", ["True", "False"]],
  ["syntax", "The grammar rules of a programming language."],
  ["bug", "A mistake in code that makes it do the wrong thing.", ["bugs", "debug", "debugging"]],
  ["error", "A message telling you something went wrong.", ["errors", "exception", "traceback"]],
  ["modulo", "The remainder after dividing. 7 % 2 is 1.", ["remainder", "%"]],
  ["library", "Ready-made code you can use in your program.", ["libraries", "module", "modules", "package"]],
  ["SQL", "A language for asking questions of a database.", ["query", "queries"]],
  ["database", "An organised store of data, usually in tables.", ["databases", "table", "tables"]],
  ["Git", "A tool that saves versions of your code so you can track changes.", ["GitHub", "repository", "repo", "commit", "branch", "pull request"]],
  ["CSV", "A simple spreadsheet file where values are separated by commas."],
  ["JSON", "A text format for structured data, like {\"name\": \"Ada\"}."],
  ["spreadsheet", "A table of rows and columns, like Excel or Google Sheets.", ["spreadsheets"]],
  // site
  ["pathway", "This site's step-by-step route from beginner to applying for AI platform work."],
  ["live task", "A realistic, timed practice task with full feedback.", ["live tasks"]],
  ["level", "Your member level (1–9). It grows as you earn points.", ["levels", "points"]],
];

export const GLOSSARY = G.map(([term, meaning, alts = []]) => ({ term, meaning, alts }));

const esc = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
const ENTRIES = GLOSSARY.flatMap((g) => [g.term, ...g.alts].map((form) => ({ form, g })))
  .sort((a, b) => b.form.length - a.form.length);

// Find glossary words in a line (longest forms first, each meaning once).
export function findTerms(text, limit = 6) {
  const seen = new Set();
  const out = [];
  let rest = ` ${text} `;
  for (const { form, g } of ENTRIES) {
    if (seen.has(g.term) || form.length < 2) continue;
    const short = form.length <= 3;
    const re = new RegExp(`(^|[^\\w])${esc(form)}(?=[^\\w]|$)`, short ? "" : "i");
    if (re.test(rest)) {
      seen.add(g.term);
      out.push({ word: form, meaning: g.meaning });
      rest = rest.replace(re, "$1 ");
      if (out.length >= limit) break;
    }
  }
  return out;
}

// Everyday swaps for harder words, used for the built-in "simpler words" version.
const SIMPLE = {
  utilise: "use", utilize: "use", utilised: "used", utilized: "used", demonstrate: "show", demonstrates: "shows", demonstrated: "showed",
  obtain: "get", obtained: "got", purchase: "buy", require: "need", requires: "needs", required: "needed", requirement: "rule", requirements: "rules",
  sufficient: "enough", approximately: "about", additional: "extra", assist: "help", assistance: "help", commence: "start", terminate: "end",
  subsequently: "later", prior: "before", numerous: "many", various: "different", individuals: "people", individual: "person",
  evaluate: "check and score", evaluating: "checking and scoring", evaluation: "checking and scoring", assess: "check", assessing: "checking",
  determine: "decide", ensure: "make sure", ensures: "makes sure", facilitate: "help", identify: "find", identifies: "finds", identified: "found",
  modify: "change", modified: "changed", indicate: "show", indicates: "shows", consequently: "so", therefore: "so", however: "but",
  furthermore: "also", moreover: "also", nevertheless: "still", regarding: "about", concerning: "about", initial: "first", initially: "at first",
  objective: "goal", objectives: "goals", component: "part", components: "parts", criteria: "rules for judging", criterion: "rule for judging",
  comprehensive: "full", accurate: "correct", inaccurate: "wrong", incorrect: "wrong", explicit: "clearly stated", explicitly: "clearly",
  implicit: "not said directly", consistent: "the same each time", inconsistent: "not matching", appropriate: "suitable", inappropriate: "not suitable",
  constraint: "rule", constraints: "rules", concise: "short and clear", verbose: "too wordy", ambiguous: "unclear", relevant: "related", irrelevant: "unrelated",
  significant: "important", significantly: "a lot", essential: "needed", crucial: "very important", optimal: "best", primary: "main",
  specify: "say exactly", specified: "said exactly", specific: "exact", proficiency: "skill level", proficient: "skilled", expertise: "expert knowledge",
  compensation: "pay", remuneration: "pay", eligible: "allowed", submit: "send in", submission: "work you send in", affiliated: "connected",
  accordingly: "in the right way", adhere: "follow", comply: "follow the rules", compliance: "following the rules", mitigate: "reduce",
  enhance: "improve", enhances: "improves", leverage: "use", optimize: "improve", optimise: "improve", sophisticated: "advanced",
};
export function simplerWords(line) {
  let changed = false;
  const out = line.replace(/[A-Za-z]+/g, (w) => {
    const s = SIMPLE[w.toLowerCase()];
    if (!s) return w;
    changed = true;
    return w[0] === w[0].toUpperCase() && w[0] !== w[0].toLowerCase() ? s[0].toUpperCase() + s.slice(1) : s;
  });
  return changed ? out : null;
}

// Split text into lines to explain: real line breaks first, then sentences. A sentence ends
// at . ! or ? followed by a space and a capital letter or number, so "e.g. this" and "8.5%"
// stay whole. (No look-behind regex: older iPhones can't parse it.)
export function splitLines(text, max = 40) {
  const lines = [];
  for (const raw of text.split(/\n+/)) {
    const t = raw.replace(/\s+/g, " ").trim();
    if (!t) continue;
    const bits = t.split(/([.!?]+["')\]]*)\s+(?=[A-Z0-9"'(\u2022])/);
    const sentences = [];
    for (let i = 0; i < bits.length; i += 2) sentences.push((bits[i] + (bits[i + 1] || "")).trim());
    let buf = "";
    for (const p of sentences.filter(Boolean)) {
      buf = buf ? `${buf} ${p}` : p;
      if (buf.length >= 20) { lines.push(buf); buf = ""; }
    }
    if (buf) { if (lines.length && buf.length < 20) lines[lines.length - 1] += ` ${buf}`; else lines.push(buf); }
  }
  return lines.slice(0, max);
}
