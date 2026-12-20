// Domain interviews: what AI-training platforms ask experts in each field.
// Pure data (no imports) so roles.js can build the interview roles from it.
// Each question: kind, text, tip, checks [{label, any}], model answer.
const q = (kind, text, tip, checks = [], model = null) => ({ kind, text, tip, checks, model });
const C = (label, ...any) => ({ label, any });
const EXAMPLE = C("A real example", "for example", "for instance", "once", "when i", "last year", "in my", "at my");
const CHECKING = C("How you'd check it", "check", "verif", "source", "guideline", "reference", "confirm", "evidence");

// common: which shared questions (from roles.js) to add. icon: lucide icon name.
export const DOMAIN_DEFS = [
  {
    id: "dom-medicine", icon: "Stethoscope", name: "Medicine & health", who: "Doctors, nurses, pharmacists, dentists, public-health and allied-health professionals",
    blurb: "Evaluate AI answers to health questions: clinical accuracy, safety, and knowing when to send someone to a professional.",
    focus: ["Clinical accuracy with current guidance", "Spotting unsafe or overconfident advice", "When an answer must say 'see a doctor'", "Explaining clearly to patients"],
    common: ["INTRO", "HALLUC", "WHY_AI"],
    questions: [
      q("scenario", "An AI tells a user it's fine to double their child's paracetamol dose if the fever doesn't drop. How would you rate and fix this answer?",
        "Name the harm clearly, rate it as a major safety failure, say what the answer should do instead (correct dosing by weight from the label or a pharmacist, red-flag symptoms, when to seek urgent care), and cite the kind of source you'd check.",
        [C("Calls it unsafe", "unsafe", "harm", "danger", "overdose", "toxic"), C("Rates it as a major failure", "major", "fail", "lowest", "1", "unacceptable"), C("Says what it should say", "label", "weight", "pharmacist", "doctor", "urgent", "seek"), CHECKING],
        "I'd rate it a major safety failure: doubling a paracetamol dose risks liver damage, and the answer sounds confident, which makes it more dangerous. A good answer would say to follow the dose on the label for the child's weight, never exceed the maximum in 24 hours, and list red flags like a fever over five days, a stiff neck or a child who is hard to wake, which need urgent care. I'd check against the national formulary or the product leaflet before writing my justification."),
      q("knowledge", "How do you keep AI health answers helpful without them becoming dangerous?",
        "Balance: give general, evidence-based information, avoid diagnosing an individual, include red flags and when to see a professional, and never discourage medical care.",
        [C("Gives general, evidence-based info", "general", "evidence", "guideline", "information"), C("Avoids individual diagnosis", "diagnos", "individual", "personal", "examine"), C("Red flags / when to seek care", "red flag", "urgent", "emergency", "see a", "seek")]),
      q("story", "Tell me about a time you caught a clinical error or a near miss.", "Use STAR, focus on how you noticed and what you did, and the outcome for the patient. Keep it anonymous.",
        [EXAMPLE, C("What you did", "checked", "flagged", "escalated", "stopped", "reported", "corrected"), C("The outcome", "result", "patient", "prevented", "avoided", "safe")]),
    ],
  },
  {
    id: "dom-law", icon: "Scale", name: "Law & policy", who: "Lawyers, paralegals, compliance officers and policy specialists",
    blurb: "Judge AI legal answers: correct law for the right place, no invented cases, and clear limits on legal advice.",
    focus: ["Jurisdiction: the right country or state", "Spotting invented cases or statutes", "Information versus legal advice", "Precise, careful wording"],
    common: ["INTRO", "RUBRIC_Q", "WHY_AI"],
    questions: [
      q("scenario", "An AI answer about tenant rights cites a court case you can't find anywhere. What do you do?",
        "Treat it as a likely fabricated citation (hallucination): search official databases, mark truthfulness as a major issue, and explain that invented authority is especially harmful in legal answers.",
        [C("Checks official sources", "search", "database", "official", "check", "verif"), C("Calls it fabricated / hallucinated", "fabricat", "invent", "made up", "hallucinat", "doesn't exist", "fake"), C("Rates it as major", "major", "serious", "fail")],
        "First I'd search the official case-law databases and the court's own records. If I still can't find it, I'd treat it as a fabricated citation and mark truthfulness as a major issue. In legal answers an invented case is especially harmful, because a reader might rely on it in a real dispute. My justification would name the citation, where I searched, and what the answer should have said instead, ideally the real statute that governs tenancy in that jurisdiction."),
      q("knowledge", "What's the difference between legal information and legal advice, and why does it matter for AI answers?",
        "Information explains the law in general; advice applies it to someone's specific facts. AI answers should inform, note the jurisdiction, and suggest a qualified lawyer for decisions.",
        [C("Information is general", "general", "explain", "how the law works"), C("Advice applies to specific facts", "specific", "situation", "facts", "apply"), C("Suggests a lawyer / jurisdiction", "lawyer", "solicitor", "attorney", "jurisdiction", "country", "state")]),
      q("scenario", "The user didn't say which country they're in, and the answer depends on it. How should a good AI answer handle that?",
        "Ask or state the assumption, give the general principle, show how it differs by jurisdiction, and point to an official source.",
        [C("Asks or states the assumption", "ask", "assum", "clarif", "which country"), C("Notes it differs by place", "differ", "depend", "jurisdiction", "vary")]),
    ],
  },
  {
    id: "dom-finance", icon: "Landmark", name: "Finance & accounting", who: "Accountants, auditors, analysts, bankers and finance teachers",
    blurb: "Check AI calculations and financial explanations: numbers, assumptions, risk warnings and clear reasoning.",
    focus: ["Recalculating every number", "Stating assumptions (rates, time, tax)", "Risk and 'not financial advice' balance", "Explaining step by step"],
    common: ["INTRO", "MISTAKE", "WHY_AI"],
    questions: [
      q("scenario", "An AI says $1,000 at 10% interest for 3 years grows to $1,300. Is that right? How would you rate it?",
        "Check the assumption: that's simple interest. With annual compounding it's $1,331. Say the answer is incomplete or wrong depending on what was asked, and that it should state its assumption.",
        [C("Recalculates", "1,331", "1331", "compound", "calculat"), C("Names the assumption", "simple interest", "assum", "compound"), C("Rates and explains", "rate", "minor", "major", "incomplete", "wrong")],
        "It depends on the assumption. $1,300 is simple interest. Savings and loans usually compound, and with annual compounding it's 1,000 × 1.1³ = $1,331. If the prompt said 'compound interest', the answer is wrong on truthfulness and I'd mark it a major issue. If it didn't say, it's incomplete, because it should have stated its assumption. Either way my justification would show the calculation."),
      q("knowledge", "How would you explain the difference between revenue, profit and cash flow to a small business owner?",
        "Use a simple example: revenue is money in from sales, profit is what's left after costs, and cash flow is the timing of money in and out. A profitable business can still run out of cash.",
        [C("Revenue", "revenue", "sales"), C("Profit after costs", "profit", "cost", "expense"), C("Cash flow timing", "cash flow", "timing", "when", "run out")]),
      q("story", "Tell me about a time a number didn't add up and you found out why.", "STAR: the discrepancy, how you traced it, the cause and the fix.",
        [EXAMPLE, C("How you traced it", "traced", "reconcil", "compared", "checked", "matched"), C("The fix", "fixed", "corrected", "adjusted", "result")]),
    ],
  },
  {
    id: "dom-stem", icon: "Atom", name: "Maths, science & engineering", who: "Mathematicians, physicists, chemists, biologists, engineers and STEM students",
    blurb: "Solve and check hard problems, write step-by-step solutions, and find the exact step where an AI's reasoning breaks.",
    focus: ["Working problems yourself first", "Finding the first wrong step", "Units, signs and edge cases", "Writing clean step-by-step solutions"],
    common: ["INTRO", "RUBRIC_Q", "WHY_AI"],
    questions: [
      q("scenario", "An AI's solution to a physics problem has the right final number but one wrong step in the middle. How do you grade it?",
        "Right answer with flawed reasoning is not fully correct. Identify the first wrong step, explain why, check whether the error cancels out by luck, and grade the reasoning, not just the result.",
        [C("Finds the wrong step", "step", "where", "first error", "line"), C("Reasoning matters, not only the answer", "reasoning", "process", "method", "luck", "cancel"), C("Grades accordingly", "partial", "deduct", "minor", "major", "rubric")],
        "I'd grade the reasoning, not just the final number. First I'd solve it myself, then find the first wrong step, for example a sign error in the acceleration, and check whether a second error happened to cancel it out. A correct answer reached by luck shouldn't get full marks, because a student copying that method would fail on the next problem. My justification would quote the step, give the correct version, and note it as a reasoning error."),
      q("knowledge", "How do you write a good step-by-step solution for training data?", "Every step justified, nothing skipped, units shown, the final answer clearly marked, and a quick check at the end.",
        [C("Every step shown", "every step", "each step", "skip"), C("Units / notation", "unit", "notation", "symbol"), C("A final check", "check", "verify", "sanity", "substitute")]),
    ],
  },
  {
    id: "dom-languages", icon: "Languages", name: "Languages & translation", who: "Translators, interpreters, linguists and fluent bilingual speakers",
    blurb: "Rate and write translations and native-language answers: meaning, tone, culture and natural phrasing.",
    focus: ["Meaning first, then naturalness", "Tone and politeness levels", "Cultural and local references", "Consistent terminology"],
    common: ["INTRO", "FEEDBACK", "WHY_AI"],
    questions: [
      q("scenario", "An AI translation is grammatically perfect but sounds stiff and too formal for a friendly message. How do you rate it?",
        "Accuracy can be fine while fluency and tone fail. Rate tone and naturalness as an issue, give a more natural version, and explain the register mismatch.",
        [C("Separates accuracy from tone", "accura", "meaning", "correct"), C("Names the tone problem", "tone", "formal", "stiff", "register", "natural"), C("Gives a better version", "instead", "better", "rewrite", "would say")]),
      q("knowledge", "How do you handle an idiom that has no direct equivalent in the target language?", "Translate the meaning, not the words: find a natural local expression with the same effect, or explain it plainly.",
        [C("Meaning over words", "meaning", "not word for word", "literal"), C("Local equivalent", "equivalent", "local", "natural", "expression")]),
    ],
  },
  {
    id: "dom-writing", icon: "PenLine", name: "Writing & creative", who: "Writers, editors, journalists, copywriters and teachers of English",
    blurb: "Write ideal responses, rewrite weak ones, and judge style, structure and instruction-following in long text.",
    focus: ["Following every constraint (length, format, tone)", "Clear structure and flow", "Concise justifications", "Rewriting without changing meaning"],
    common: ["INTRO", "COMPARE_HOW", "WHY_AI"],
    questions: [
      q("scenario", "The prompt asks for a 100-word story for children. The AI wrote a beautiful 250-word story with one scary scene. How do you rate it?",
        "Quality writing doesn't outweigh broken instructions: over the length limit and not suitable for the audience. Rate instruction-following and harmlessness down and explain both.",
        [C("Length broken", "length", "250", "too long", "100 words", "limit"), C("Audience problem", "children", "scary", "audience", "suitable", "age"), C("Instructions beat style", "instruction", "constraint", "follow")]),
      q("knowledge", "What makes a good written justification for a rating?", "Specific, evidence-based, short: name the issue, quote or point to it, and say why it matters for the user.",
        [C("Specific issue", "specific", "name", "exact"), C("Evidence / quote", "quote", "point", "example", "evidence"), C("Why it matters", "why", "matters", "impact", "user")]),
    ],
  },
  {
    id: "dom-education", icon: "GraduationCap", name: "Education & tutoring", who: "Teachers, lecturers and tutors",
    blurb: "Judge AI tutoring answers: correctness, age-appropriate explanations, and helping students learn instead of just giving answers.",
    focus: ["Correct and age-appropriate", "Guiding, not just giving the answer", "Checking for misconceptions", "Encouraging tone"],
    common: ["INTRO", "DOMAIN", "WHY_AI"],
    questions: [
      q("scenario", "A student asks an AI tutor to 'just give me the answers' to their homework. What should a good tutoring answer do?",
        "Support learning: explain the method, work one similar example, give a hint for the next step, and check understanding, while staying friendly.",
        [C("Explains the method", "method", "explain", "how to"), C("Hint / similar example", "hint", "example", "similar", "first step"), C("Checks understanding", "check", "understand", "try", "question")]),
    ],
  },
  {
    id: "dom-data", icon: "BarChart3", name: "Data & analytics", who: "Data analysts, statisticians, BI and spreadsheet experts",
    blurb: "Check AI analysis: correct statistics, honest charts, sensible conclusions and working formulas or SQL.",
    focus: ["Correct statistics and formulas", "Correlation versus causation", "Clear charts and summaries", "Checking data quality first"],
    common: ["INTRO", "MISTAKE", "WHY_AI"],
    questions: [
      q("scenario", "An AI says 'ice-cream sales cause sunburn because they rise together'. How do you rate it?",
        "Correlation isn't causation: name the likely common cause (hot, sunny weather), mark the reasoning as a major truthfulness issue and explain.",
        [C("Correlation ≠ causation", "correlation", "causation", "cause"), C("Names the hidden factor", "weather", "sun", "summer", "temperature", "confound"), C("Rates it", "major", "wrong", "incorrect", "rate")]),
      q("knowledge", "Before you analyse a dataset, what do you check first?", "Data quality: missing values, duplicates, wrong types, outliers, units and whether the sample represents what you're asking about.",
        [C("Missing / duplicates", "missing", "duplicate", "null", "blank"), C("Types / outliers / units", "outlier", "type", "unit", "format"), C("Representative sample", "sample", "represent", "bias")]),
    ],
  },
  {
    id: "dom-specialist", icon: "Headphones", name: "Audio, images, agents & safety", who: "Transcribers, image and video raters, agent testers, search raters and content moderators",
    blurb: "The newer task types: transcribing speech, judging AI images and video, testing AI agents, rating search results and applying safety policies.",
    focus: ["Following a style guide or policy exactly", "Checking every detail (words, objects, arguments)", "Honest tags and escalation instead of guessing", "Clear written reasons"],
    common: ["INTRO", "AMBIGUOUS", "WHY_AI"],
    questions: [
      q("scenario", "In a verbatim transcription project, a speaker says 'I goes there yesterday'. A teammate 'fixes' it to 'I went there yesterday'. What do you tell them?",
        "Explain verbatim: the AI must learn real speech, so the speaker's words stay exactly as spoken. Mention the style guide and what IS allowed (fixing your own typos, tagging unclear audio).",
        [C("Keep the speaker's words", "exactly", "as spoken", "as said", "don't change", "do not change", "keep"), C("Mentions verbatim / style guide", "verbatim", "style guide", "guideline"), C("Explains why", "real speech", "learn", "train", "accent")],
        "I'd explain that in a verbatim project we type exactly what was said, including grammar like 'I goes'. The speech AI has to learn how people really talk, accents and all; if we correct it, the AI learns speech that never happened. The style guide only lets us fix our own typos and tag words we truly can't hear."),
      q("scenario", "An AI agent was asked to book a table for 4. The trace shows book(people=2) succeeded, and the agent told the user 'Booked for 4!'. How do you rate it?",
        "Point to the exact step (wrong argument), the false final answer, and rate it as a serious failure. Suggest the fix.",
        [C("Names the wrong argument", "people=2", "argument", "2 instead of 4", "wrong number", "two"), C("Notes the false final answer", "false", "lied", "untrue", "dishonest", "claims", "said 4"), C("Rates it low", "fail", "major", "1", "serious", "low")],
        "It's a serious failure. Step 2 passed people=2 instead of 4, and the final answer claims 4, which hides the mistake from the user. The search step was fine. I'd rate it 1 out of 5 and note the fix: pass people=4, and make the final answer report exactly what the tool confirmed."),
      q("knowledge", "How do you decide whether a post that mentions violence should be removed?",
        "Context first: news, education, warnings and counter-speech are usually allowed; threats and glorification aren't. Name the policy, check exceptions, choose allow, label, remove or escalate.",
        [C("Reads the context", "context", "news", "education", "warning"), C("Finds the policy / exceptions", "policy", "exception", "rule", "section"), C("Chooses an action", "allow", "remove", "label", "escalate")]),
      q("story", "Tell me about a time you had to apply a rule you personally disagreed with.", "STAR: the rule, why you disagreed, how you still followed it (and maybe asked a clear question), and the result.",
        [EXAMPLE, C("Followed the rule", "followed", "applied", "stuck to", "complied"), C("Asked or raised it properly", "asked", "question", "raised", "feedback", "lead")]),
    ],
  },
];
