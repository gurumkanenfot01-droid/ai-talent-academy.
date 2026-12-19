// Builds the full "learn this line" lesson for any CV line: words with examples, a breakdown of
// what each part of the line tells a recruiter, a try-it, mistakes, and a quick check made from
// the line itself, with every option explained.
import { TERMS } from "./lineTeacher.js";

export const TERM_EG = {
  "RLHF": "You compare two AI answers to “Explain gravity” and pick the clearer, correct one. Thousands of such choices teach the model what people prefer.",
  "AI evaluation": "Reading an AI's answer to a maths question and scoring it 2/5 because step 2 is wrong.",
  "Model responses": "The paragraph ChatGPT writes back when you ask it a question.",
  "LLM": "ChatGPT, Claude and Gemini are LLMs.",
  "Preference labelling": "Answer A vs Answer B → you choose B and say why.",
  "Ranking": "Putting 4 AI answers in order from best to worst.",
  "Rubric": "Accuracy /2, follows instructions /2, safe /1 — score each answer on these.",
  "Guidelines": "A 20-page rule book saying exactly how to rate or label each item.",
  "Prompt": "“Summarise this article in 3 bullet points.”",
  "Fine-tuning": "Extra training on medical examples so a general AI gets better at health questions.",
  "Training data": "10,000 labelled photos the AI learns from.",
  "Hallucination": "The AI invents a book title the author never wrote.",
  "Fact-checking": "Checking the AI's “Nigeria has 40 states” → official sources say 36.",
  "Annotation / labelling": "Tagging each review as Positive, Negative or Mixed.",
  "Agreement rate": "You and another annotator give the same label on 92 of 100 items = 92%.",
  "Edge case": "A review that's half praise, half complaint — the rules don't clearly cover it.",
  "Red-teaming": "Trying (safely, on purpose) to get the AI to give harmful advice, to find and fix weak spots.",
  "SFT": "Writing perfect example answers that the AI is then trained to copy.",
  "QA": "Checking 50 of a team's 500 tasks and finding 3 errors.",
  "KPI": "“95% accuracy” or “100 tasks per day” as the target number.",
  "SOP": "A step-by-step document: “How to escalate an unsafe answer”.",
  "SQL": "SELECT name FROM patients WHERE age > 60;",
  "Python": "A short script that counts errors in a spreadsheet automatically.",
  "API": "A weather app asking a weather service for today's forecast.",
  "CRM": "Salesforce or HubSpot, where every customer conversation is recorded.",
  "Stakeholder": "Your manager, the client and the team who use your work.",
  "Streamlined": "Cutting a 10-step process to 6 steps so it takes half the time.",
  "Optimised": "Changing a report so it runs in 2 minutes instead of 20.",
  "Taxonomy": "Categories like Animal → Dog → Puppy used to label images.",
  "Pivot table": "Turning 1,000 rows into a small table: tasks per person.",
  "Dashboard": "One page of charts showing this week's accuracy and volume.",
  "Agile / Scrum": "Two-week work cycles with a short daily team meeting.",
  "Git / GitHub": "Saving each change to code with a note, and sharing it online for review.",
  "Machine learning": "A spam filter that learns from emails people marked as spam.",
  "NLP": "An AI that reads customer reviews and tells if they're positive or negative.",
  "Computer vision": "A phone camera recognising faces.",
  "Bounding box": "A tight rectangle drawn around each car in a photo.",
  "Segmentation": "Colouring every pixel of a road in an image, not just drawing a box.",
  "Sentiment": "“I love it” = positive; “Terrible service” = negative.",
  "Transcription": "Typing out exactly what is said in a 5-minute audio clip.",
};

const firstSentence = (s) => ((s || "").match(/^.*?[.!?](?=\s|$)/) || [s])[0];

// stable pick of other terms as wrong options
function otherTerms(name, n, seed) {
  const pool = TERMS.filter((t) => t.name !== name);
  const out = []; let i = seed % pool.length;
  while (out.length < n) { const t = pool[i % pool.length]; if (!out.includes(t)) out.push(t); i += 7; }
  return out;
}
const hash = (s) => [...s].reduce((a, c) => (a * 31 + c.charCodeAt(0)) >>> 0, 7);
const shuffle = (opts, seed) => { const k = seed % opts.length; return [...opts.slice(k), ...opts.slice(0, k)]; };

// question with options [{t, ok, ex}] → {q, opts, ans, ex}
function mk(q, items, seed) {
  const s = shuffle(items, seed);
  return { q, opts: s.map((x) => x.t), ans: s.findIndex((x) => x.ok), ex: s.map((x) => (x.ok ? `Right. ${x.ex}` : x.ex)) };
}

const VERB_HELP = [
  [/^(led|managed|supervised|oversaw|coordinated|headed|directed)\b/i, "shows you were in charge"],
  [/^(evaluated|reviewed|rated|ranked|assessed|audited|graded|checked|verified|validated|tested|compared)\b/i, "shows you judged work against a standard"],
  [/^(labell?ed|annotated|classified|tagged|transcribed|categori[sz]ed)\b/i, "shows you labelled data for AI"],
  [/^(built|developed|created|designed|launched|implemented|automated|engineered)\b/i, "shows you made something new"],
  [/^(improved|increased|reduced|optimi[sz]ed|streamlined|raised|cut|boosted|saved)\b/i, "shows you changed a result for the better"],
  [/^(wrote|drafted|authored|edited|proofread|translated|summari[sz]ed|documented|rewrote)\b/i, "shows you produced or improved writing"],
  [/^(trained|taught|mentored|tutored|coached|onboarded)\b/i, "shows you helped others learn"],
  [/^(analy[sz]ed|researched|investigated|identified|flagged|detected|spotted)\b/i, "shows you investigated and found something"],
  [/^(supported|assisted|helped|contributed|worked|participated|collaborated)\b/i, "is weak: it doesn't say what YOUR part was"],
];

export function lineExtras(l, section = "experience") {
  const t = l.text || "";
  const seed = hash(t);
  const terms = (l.terms || []).map(([w, m]) => [w, m, TERM_EG[w] || null]);
  const isBullet = section === "experience" || section === "projects" || (!!l.answer && section !== "summary");
  const parts = [], mistakes = [], quiz = [];
  let tryit = null;

  if (isBullet && l.answer) {
    const verb = (t.match(/^[A-Za-z]+/) || [""])[0];
    const vh = VERB_HELP.find(([re]) => re.test(t));
    if (verb) parts.push(["The action word", `“${verb}”`, vh ? `It ${vh[1]}.` : "It says what you did."]);
    const rest = t.replace(/^[A-Za-z]+\s+/, "").split(/\s(?:in order to|so that|using|with|to (?=[a-z]+\b))\s|,\s|;\s/i)[0].trim();
    if (rest && rest.length > 3) parts.push(["What you worked on", `“${rest.replace(/[.,;]$/, "")}”`, "It names the work, so the reader can picture it."]);
    (l.nums || []).slice(0, 2).forEach((n) => parts.push(["The number", `“${n}”`, /%/.test(n) ? "A result or quality score — proof you did it well." : "The size of your work — proof of experience. Be ready to explain it."]));
    const why = t.match(/\b(?:to|so that|in order to|helping to)\s+(?:support|improve|train|ensure|help|enable|reduce|increase|build|refine|align|make|keep|deliver|meet|protect|prevent|speed)\b[^,.;]*/i);
    const how = t.match(/\b(?:using|with|via|in)\s+(?:a |an |the )?[^,.;]*(?:rubric|guideline|tool|excel|python|sql|labelbox|framework|process|checklist|box|boxe)s?\b/i);
    if (how) parts.push(["How you did it", `“${how[0].trim()}”`, "Shows your method — interviewers like to hear the process, not just the task."]);
    if (why) parts.push(["Why it mattered", `“${why[0].trim()}”`, "Shows you understand the goal behind the task."]);
    if (terms.length) parts.push(["Special words", terms.map(([w]) => w).join(", "), "Interviewers may ask you to explain these — learn them below."]);

    tryit = { task: `Answer out loud: “${l.asks?.[0] || "Tell me more about this line."}”`, answer: l.answer };

    if (vh && /weak/.test(vh[1])) mistakes.push(`“${verb}” hides your role. Say “I personally…” in the interview, and consider a stronger verb on the CV.`);
    mistakes.push("Saying “we did” all the time — say what YOU did.");
    if ((l.nums || []).length) mistakes.push(`Not being able to explain “${l.nums[0]}”: over what time, and how you measured it.`);
    else mistakes.push("Giving no number at all. Prepare an honest one: how many, how often, how accurate.");
    if (terms.length) mistakes.push(`Using “${terms[0][0]}” without being able to explain it simply.`);
    mistakes.push("Making it bigger than it was. Interviewers check, and platforms test you.");

    // Q: best answer
    const good = firstSentence(l.answer).replace(/\[([^\]]+)\]/g, "$1");
    quiz.push(mk(`An interviewer asks about this line: “${l.asks?.[0] || "Tell me more about this."}” Which answer is best?`, [
      { t: `“${good.length > 160 ? good.slice(0, 157) + "…" : good}” — then one real example and the result.`, ok: true, ex: "It's specific: what you did, in your own words, followed by a real example and a result. That's the STAR shape interviewers want." },
      { t: "“We did lots of these tasks and the team did really well.”", ok: false, ex: "Too vague, and “we” hides what you did. There's no example or number." },
      { t: "“I was the best on the whole project and never made a single mistake.”", ok: false, ex: "It's a boast you can't prove, and it sounds untrue. Interviewers trust specific, honest examples." },
    ], seed));
    // Q: number
    if ((l.nums || []).length) {
      const n = l.nums[0];
      quiz.push(mk(`Your line says “${n}”. What should you be ready to explain?`, [
        { t: "Over what time, how it was measured, and how you kept quality high", ok: true, ex: "Numbers make a CV strong only if you can explain them. Work out your pace and how quality was checked." },
        { t: "Nothing — the number speaks for itself", ok: false, ex: "Interviewers almost always ask about numbers. If you can't explain it, they'll doubt it." },
        { t: "Make it sound bigger if they ask", ok: false, ex: "Never exaggerate. Platforms check, and one doubtful number can cost you the job." },
      ], seed + 1));
    } else if (vh) {
      quiz.push(mk(`What does the action word “${verb}” tell the recruiter?`, [
        { t: vh[1].replace(/^shows /, "It shows ").replace(/^is weak/, "It's weak"), ok: true, ex: `The first word of a CV line sets the reader's picture: “${verb}” ${vh[1]}.` },
        { t: "Nothing — recruiters skip the first word", ok: false, ex: "The opposite: recruiters scan the first word of each line to see what you did." },
        { t: "Only how long the task took", ok: false, ex: "Time comes from numbers and dates, not the action word." },
      ], seed + 1));
    }
  } else {
    // headings, skills, education, summary, contact
    const S = {
      skills: { task: `Pick one skill from this line and finish: “I used ___ to ___, and the result was ___.”`, answer: "Example: “I used Excel to track 500 tasks a week, and spotted that most errors came from one category.” Short, specific, with a result.",
        mistakes: ["Listing skills you can't show an example of.", "Rating yourself “expert” without proof.", "Not learning the skills in the “Learn skills” tab before the interview."],
        q: ["An interviewer asks you to prove a skill on this line. Best answer?", "A short real example: what you used it for and the result", "“I'm very good at it, trust me.”", "“I listed it because the job advert asked for it.”", "An example with a result is proof; that's what they're asking for.", "A claim with no example proves nothing.", "This admits you can't back it up — remove skills you can't show."] },
      education: { task: "Say in 2 sentences: what you studied, and how it helps in this job.", answer: "Example: “I studied Nursing at UNILAG. It gave me the clinical knowledge to judge whether AI health answers are safe.”",
        mistakes: ["Only naming the degree without linking it to the job.", "Wrong dates or grades — they can be checked.", "Talking too long about school instead of your work."],
        q: ["How should you talk about this qualification?", "Name it briefly and link it to the job", "List every course you took", "Don't mention it", "Short and linked to the job shows why it matters.", "Too long — interviewers want relevance, not a transcript.", "Your qualification supports your story; mention it briefly."] },
      certifications: { task: "Say: the certificate, what you learned, and one time you used it.", answer: "Example: “I completed Google's Data Analytics certificate, and used its spreadsheet skills to clean data for our weekly report.”",
        mistakes: ["Listing certificates you can't talk about.", "Not saying how you used what you learned."],
        q: ["Why does a certificate help?", "It's proof you learned a specific skill — strongest if you can show you used it", "It replaces work experience completely", "Recruiters don't read them", "Proof plus use is the strongest combination.", "It supports experience but doesn't replace it.", "They do read them, especially for skill checks."] },
      summary: { task: "Turn this summary into a spoken 30-second “Tell me about yourself”.", answer: "Shape: who you are now → your strongest proof (with a number) → what you want next and why this job fits.",
        mistakes: ["Reading the summary word for word.", "Claims in the summary that the rest of the CV doesn't support.", "Going over 90 seconds."],
        q: ["How should you use your summary in an interview?", "As the outline for “Tell me about yourself”, in your own words", "Read it out exactly", "Ignore it", "Your summary and your spoken intro should match, but sound natural.", "Reading sounds robotic and rehearsed.", "It's your best preparation for the first question."] },
      top: { task: "Say your headline as a one-sentence introduction.", answer: "Example: “I'm a registered nurse working as an AI medical evaluator.”",
        mistakes: ["A title no role on your CV backs up.", "Different names or titles on different platforms."],
        q: ["Why does the top of your CV matter?", "It's the first thing recruiters read — it must match your experience", "It doesn't, recruiters skip it", "It should be as long as possible", "Recruiters decide in seconds; the headline sets the picture.", "It's usually read first.", "Short and clear works best."] },
      heading: { task: "Describe this employer and your role in one sentence each.", answer: "Example: “Remotasks is a platform where people label data for AI companies. I was a data annotator, labelling images for computer-vision projects.”",
        mistakes: ["Dates that don't match LinkedIn or your platform profile.", "Not knowing what the employer does.", "Badmouthing a past employer when asked why you left."],
        q: ["They ask: “Why did you leave this job?” Best answer?", "A short, honest, positive reason linked to what you want next", "“My manager was terrible.”", "“I don't remember.”", "Honest and forward-looking: e.g. “I wanted to move into AI evaluation, which uses my medical knowledge.”", "Criticising past employers worries interviewers — they wonder what you'll say about them.", "Sounds evasive. Prepare a simple, true reason."] },
      languages: { task: "Say one sentence about your work in that language.", answer: "If you can't do it comfortably, lower the level on your CV.",
        mistakes: ["Writing “fluent” when you'd fail a test.", "No level stated."],
        q: ["When can you write “fluent”?", "Only if you could pass a test or work in it today", "If you studied it once", "Whenever it helps", "Platforms test languages — claim only what you can show.", "Studying once isn't fluency.", "Wrong claims get found out quickly."] },
    };
    const heading = section === "experience" && /\b(19|20)\d{2}\b|present|current/i.test(t);
    const k = heading ? S.heading : S[section] || (/@|\d{6,}/.test(t) ? null : S.summary);
    if (k) {
      tryit = { task: k.task, answer: k.answer };
      mistakes.push(...k.mistakes);
      const [q, a, b, c, ea, eb, ec] = k.q;
      quiz.push(mk(q, [{ t: a, ok: true, ex: ea }, { t: b, ok: false, ex: eb }, { t: c, ok: false, ex: ec }], seed));
    } else {
      mistakes.push("A typo in an email or phone number means recruiters can't reach you.", "An unprofessional email address.");
    }
  }

  // Q: term meaning (any line with a special word)
  if (terms.length) {
    const [w, m] = terms[0];
    const others = otherTerms(w, 2, seed);
    quiz.push(mk(`Your line uses “${w}”. What does it mean?`, [
      { t: m, ok: true, ex: `That's “${w}”. ${TERM_EG[w] ? `Example: ${TERM_EG[w]}` : ""}`.trim() },
      ...others.map((o) => ({ t: o.def, ok: false, ex: `That's the meaning of “${o.name}”, a different term.` })),
    ], seed + 2));
  }
  return { terms, parts, tryit, mistakes: mistakes.slice(0, 4), quiz };
}
