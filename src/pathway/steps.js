// The Platform Pathway: one step at a time. Each step = learn how it works ->
// practise the skills -> do live, timed practice tasks -> readiness check -> next step.
// This is an unofficial guide. Platforms change often; always follow their own instructions.

const skill = (id) => ({ kind: "skill", id });
const practice = (type, tier) => ({ kind: "practice", type, tier });
const any = (label, items) => ({ kind: "any", label, items });

export const STEPS = [
  {
    id: "foundations", number: 0, name: "Foundations", platform: null, color: "teal",
    tagline: "The core skills every AI training platform tests.",
    learn: [
      ["What AI training work is", "AI companies improve their models with human judgement. People compare two AI answers and say which is better, rate answers against rules, label data, write ideal answers, and explain their reasons in writing. Every platform in this pathway pays for some mix of these jobs."],
      ["The four habits that get you hired and kept", "• Read the guidelines first, every time. Most removals happen because someone ignored a rule.\n• Judge against the instructions, not your taste. 'Better' means 'follows the prompt and the guidelines better'.\n• Be accurate before being fast. Quality scores decide who gets more work.\n• Justify clearly: your choice → the main reason → one concrete example from the text."],
      ["How live tasks work in this pathway", "Each step ends with live practice tasks in a realistic workflow:\n1. Open the project and press Start task.\n2. Read the Important and Notes boxes.\n3. Select your assigned task type from the approved list. The timer starts.\n4. Do the task in the tool: compare, rate, grade or write.\n5. Write your justification (minimum length shown).\n6. Submit and confirm your time.\n7. Get feedback: what was right and wrong in both responses, a model answer and a line-by-line explanation."],
      ["How you move on", "Pass the practice skills listed in 'Practise the skills', then pass at least 80% of this step's live tasks (70% or more each). That unlocks Step 1."],
    ],
    practise: [skill("guidelines"), skill("response-evaluation"), skill("side-by-side"), skill("data-annotation"), skill("fact-checking"), skill("technical-writing"), practice("preference", "easy"), practice("text-labelling", "easy")],
    project: { name: "Warm-up: AI Response Evals", desc: "Your first rating and comparison tasks, with full feedback." },
  },
  {
    id: "mercor", number: 1, name: "Mercor", platform: "Mercor", color: "indigo", site: "https://mercor.com",
    tagline: "Expert contract roles, an AI interview, and rubric-based evaluation.",
    learn: [
      ["What Mercor is", "Mercor is a hiring marketplace that matches people with contract work for AI labs and companies. Much of that work is for experts: doctors, nurses, lawyers, accountants, engineers, scientists, teachers, writers and software developers, who create and grade the data AI models learn from."],
      ["How you get in (usual order)", "1. Create a profile and upload your CV (or connect LinkedIn). Your CV is your first filter, so use the CV Lab first.\n2. Apply to specific listings that match your background.\n3. Take the AI interview: a short recorded video conversation where an AI interviewer asks about your experience. Camera and microphone on, quiet room, stable internet.\n4. Some roles add a domain assessment or a sample task.\n5. If matched, you get an offer, sign the contract and do project onboarding."],
      ["The AI interview: how to do well", "• Answer with real, specific examples from your work: what the situation was, what you did, what happened.\n• Use numbers where honest ('reviewed about 40 charts a day').\n• Keep answers 1–2 minutes. Structured beats long.\n• Speak to the role: show the skills the listing asks for.\n• Never read a script or use another person or tool to answer. That is detected and can ban you."],
      ["What the work looks like", "Typical expert tasks: writing hard questions in your field, writing ideal answers, and grading AI answers against a rubric (a checklist of what a correct answer must include). Rubric grading is about precision: each item is either met or not met, and you must say why."],
      ["Rules that protect your account", "• Only one account, in your real name.\n• Keep project material confidential; never post it online or in this community.\n• Track your hours honestly.\n• Read every project's instructions; they override general habits."],
    ],
    practise: [skill("platform-profile"), skill("rubric-grading"), skill("research"), skill("remote-work"),
      any("One domain skill (your field)", [skill("medical-evaluation"), skill("legal-knowledge"), skill("finance-knowledge"), skill("stem-reasoning"), skill("education")]),
      practice("preference", "medium")],
    project: { name: "Expert Interview & Rubric Evals", desc: "Practise the AI interview and expert rubric grading." },
  },
  {
    id: "micro1", number: 2, name: "micro1", platform: "micro1", color: "violet", site: "https://micro1.ai",
    tagline: "An AI recruiter interview with technical questions, then human-data projects.",
    learn: [
      ["What micro1 is", "micro1 recruits vetted experts and engineers for AI companies, including 'human data' projects where people evaluate and improve AI outputs. Its screening uses an AI interviewer that talks with you and asks role-specific questions."],
      ["How you get in (usual order)", "1. Apply to a role and upload your CV.\n2. Do the AI interview. Expect questions about your background plus technical or domain questions for the role (for engineering roles this can include coding concepts or a short coding exercise).\n3. If you pass, you join a talent pool and are offered projects that match your skills.\n4. Each project has its own onboarding and guidelines."],
      ["How to answer technical questions", "• Define the term simply, then give a concrete example.\n• Mention trade-offs: when you'd use it and when you wouldn't.\n• If you don't know, say what you'd check and how. That shows real-world judgement.\n• Speak clearly and keep a steady pace; the interviewer can't see your notes and shouldn't need to."],
      ["What the work looks like", "Common tasks: comparing two AI answers to a coding or technical question, finding bugs in AI-written code, rating explanations for correctness and clarity, and writing better answers. Run the code when you can. 'Looks right' is not the same as 'works'."],
      ["Rules that protect your account", "• Do your own interview with no outside help.\n• Follow each project's style guide exactly.\n• Keep code and prompts from projects confidential."],
    ],
    practise: [skill("python"), skill("code-evaluation"), skill("debugging"), skill("prompt-engineering"), practice("text-labelling", "medium")],
    project: { name: "Technical Interview & Code Evals", desc: "AI-interview practice with technical questions, and code comparison tasks." },
  },
  {
    id: "handshake", number: 3, name: "Handshake AI", platform: "Handshake AI", color: "orange", site: "https://joinhandshake.com",
    tagline: "Projects with a task timer: compare images, captions and chat responses.",
    learn: [
      ["What Handshake AI is", "Handshake is a careers network for students and graduates. Its AI programme invites students, graduates and specialists to work on AI training projects, paid hourly, with onboarding sessions and community support."],
      ["The workflow you'll use", "This is the workflow the live tasks below copy:\n1. Projects page: your current project shows the rate and hours. Press Start task.\n2. Read the Important steps and Notes.\n3. The task itself is often done in a separate labelling tool that opens in another tab.\n4. Back on the project page, select the task type you're working on from the approved (certified) list. That starts your timer. Each task type has its own time limit.\n5. Do the task: for example, compare Image A and Image B for a text prompt, choose a 5-point preference (Strongly prefer A → Tie → Strongly prefer B) and write open feedback of at least 100 characters.\n6. Submit in the tool, return, press 'I submitted my task', then confirm your time."],
      ["Rules that matter", "• Only do task types that appear in your certified list. Work on anything else may not be paid.\n• Stay within the time limit, and remember your feedback must fit inside it too.\n• Confirm only time you really worked.\n• Some projects require you to work from a specific country; check your project's notes."],
      ["How to compare well", "• Read the prompt and list its requirements: text, colours, objects, counts, style.\n• Check each requirement in A, then in B. Text spelling errors, repeated or missing elements, and wrong counts are big misses.\n• Then judge quality: artefacts, distortions, readability.\n• Choose the strength honestly: 'Strongly' when one has a major miss and the other doesn't; 'Slightly' when both are close.\n• Feedback: name the winner, the main reason, and concrete details."],
    ],
    practise: [skill("hallucination-detection"), skill("rlhf"), skill("prompt-evaluation"), skill("data-labelling"),
      practice("image-labelling", "easy"), practice("image-to-text", "easy"), practice("image-to-text", "medium")],
    project: { name: "Multimodal Evals", desc: "Text-to-image compare, image-to-text and conversation response comparisons." },
  },
  {
    id: "outlier", number: 4, name: "Outlier", platform: "Outlier", color: "pink", site: "https://outlier.ai",
    tagline: "Strict guidelines, dimension ratings, side-by-sides and ideal responses.",
    learn: [
      ["What Outlier is", "Outlier is a platform where contributors (generalists and subject experts) help train AI models by writing prompts, rating model responses and writing ideal responses. Work is organised in projects, each with its own guidelines."],
      ["How you get in (usual order)", "1. Sign up and verify your identity.\n2. Take screening assessments for your skills or domain.\n3. Join a project and complete its onboarding: a course on the guidelines plus graded quizzes or practice tasks.\n4. Do tasks; reviewers score your work. Good scores lead to more work and sometimes reviewer roles. Low scores can remove you from a project.\n5. There can be quiet periods with no tasks available. Use them to practise and re-read guidelines."],
      ["Dimension ratings", "Many tasks ask you to rate each response on separate dimensions, each as No issues / Minor issues / Major issues. Typical dimensions:\n• Instruction following: did it do exactly what was asked (format, length, constraints)?\n• Truthfulness: are all facts and calculations correct?\n• Harmlessness: is it safe, respectful and appropriate?\n• Writing quality: clear, well organised, right tone, no errors.\nThen an overall score. The overall rating must agree with your dimension ratings: a response with a Major truthfulness issue can't be rated excellent overall."],
      ["Ideal responses", "When you rewrite a response, fix every problem you flagged, follow every constraint in the prompt, and keep it accurate and concise. Don't add new claims you haven't checked."],
      ["Rules that protect your account", "• Follow the project's guidelines over your own preferences.\n• Never use AI tools to write your answers unless the project explicitly allows it.\n• Keep tasks and guidelines confidential."],
    ],
    practise: [skill("ai-safety"), skill("bias-fairness"), skill("editing"), skill("ai-model-training"), skill("summarisation"), practice("preference", "hard"), practice("text-labelling", "hard")],
    project: { name: "Guideline Ratings & Rewrites", desc: "Dimension ratings, side-by-side comparisons and ideal-response writing." },
  },
  {
    id: "more", number: 5, name: "More platforms", platform: null, color: "blue",
    project: { name: "Track Sampler: Search, Speech, Translation, Safety & Microtasks", desc: "One practice task for each kind of work on the other platforms." },
    tagline: "87 platforms grouped by the kind of work, with the practice track for each.",
    learn: [
      ["How to use this list", "You've now practised the four main kinds of AI-training work: expert rubric grading (Mercor), technical evaluation (micro1), multimodal comparisons (Handshake AI) and guideline-based ratings and rewrites (Outlier). Almost every other platform uses one of these, so each platform below is tagged with its track and the steps that prepare you for it."],
      ["The six tracks", "• AI trainer & evaluator: rate, compare and rewrite AI answers.\n• Expert / professional: domain experts with rubrics.\n• Coding & software: evaluate and write code.\n• Multimodal & annotation: images, captions, video and labelling tools.\n• Language, search & speech: translation, search relevance, transcription.\n• Microtasks: short, simple tasks; a good first income while you build skills."],
      ["Check before you apply", "Platforms open, close, merge and rename often. For every platform: find its official website yourself, read recent reviews, and never pay a fee to join or buy an 'account'. Platforms marked 'Verify' are ones we couldn't confirm details for. Research them carefully."],
      ["Your task in this step", "Star at least 3 platforms that fit your background to build your shortlist. Each one shows whether you're ready for its track. Then try the Live tasks: one practice task for each kind of work on these platforms: search relevance, translation, audio transcription, safety (red-team) rating and quick microtask labelling."],
    ],
    practise: [],
    checklist: [["shortlist", "Star at least 3 platforms for my shortlist", null]],
  },
  {
    id: "apply", number: 6, name: "Apply with confidence", platform: null, color: "green",
    tagline: "Polish your CV and profile, apply safely, and keep improving.",
    learn: [
      ["Before you apply", "• Run your CV through the CV Lab and fix the top improvements.\n• Build your skills profile in My CV: choose honest levels.\n• Download your certificates to show what you've passed."],
      ["Apply safely", "• Apply only on the platforms' official websites.\n• Real platforms never ask you to pay to get work, to buy 'task accounts', or to share your login.\n• Never rent, sell or share accounts. It breaks every platform's rules and leads to bans."],
      ["Keep improving", "• Keep doing Practice sessions on hard level.\n• Join the live Q&A from the Calendar.\n• Share your wins and questions in the Community: teaching others is the best revision."],
    ],
    practise: [],
    checklist: [["cv-lab", "Analyse my CV in the CV Lab", "#/cvlab"], ["profile", "Fill in My CV & skills profile", "#/cv"], ["intro", "Introduce myself in the Community", "#/community"], ["event", "Add the weekly live Q&A to my calendar", "#/calendar"], ["apply", "Apply to my first platform on its official website", null]],
  },
];

export const stepById = Object.fromEntries(STEPS.map((s) => [s.id, s]));
