// The Introduction: everything a newcomer needs before Step 1 — what AI is, how it's trained, why it needs
// people, the jobs, the task types, the skills to learn, how platforms hire, and how to use the academy.
// Plain English, short sections, a key-terms list and a 3-question check per chapter.

export const INTRO = [
  {
    id: "what-is-ai", n: 1, title: "What is AI?", minutes: 6, icon: "Sparkles",
    lead: "Artificial intelligence (AI) is software that learns patterns from examples instead of following only hand-written rules. That's the whole idea; everything else builds on it.",
    flow: ["Lots of examples (data)", "Training", "A model", "Answers, labels, pictures"],
    sections: [
      ["Rules vs learning", "A normal program follows rules a person wrote: \"if the total is over ₦10,000, add free delivery\". An AI system is shown thousands or millions of examples and learns the pattern itself, for example which emails are spam, or which word usually comes next in a sentence."],
      ["The model", "What the AI learns is stored in a model: a very large set of numbers that turn an input (a question, a photo, a recording) into an output (an answer, a label, a caption). When people say \"GPT\", \"Claude\" or \"Gemini\", they mean a model."],
      ["Generative AI and chatbots", "Generative AI creates new content: text, images, audio, code or video. A large language model (LLM) is a generative model trained on huge amounts of text; a chatbot is an LLM you talk to. Multimodal models handle more than one kind of input, such as text and images together."],
      ["What AI is not", "An AI model doesn't \"know\" things the way a person does. It predicts likely outputs from patterns, so it can sound confident while being wrong. That gap is exactly why companies pay people to check and improve it."],
    ],
    terms: [["Artificial intelligence (AI)", "Software that performs tasks that normally need human judgement, by learning from examples."], ["Machine learning (ML)", "The method: a computer learns patterns from data instead of only following written rules."], ["Model", "The learned result of training; it turns inputs into outputs."], ["Training data", "The examples a model learns from."], ["Large language model (LLM)", "A model trained on huge amounts of text to understand and generate language."], ["Generative AI", "AI that creates new text, images, audio, code or video."], ["Prompt", "The instruction or question you give a model."], ["Multimodal", "Works with more than one type of input: text, images, audio, video."]],
    example: ["A spam filter", "Nobody writes a rule for every spam email. The filter is shown millions of emails marked \"spam\" or \"not spam\" (that marking is data annotation), learns the pattern, and then labels new emails by itself."],
    quiz: [
      ["What is the key difference between AI and a normal program?", [["AI learns patterns from examples", true], ["AI is always correct", false], ["AI never needs data", false]], "AI learns from examples (data) instead of only following hand-written rules."],
      ["What is an LLM?", [["A model trained on huge amounts of text", true], ["A type of computer screen", false], ["A rule written by a programmer", false]], "Large language model: trained on text to understand and generate language. Chatbots are built on LLMs."],
      ["Why can an AI answer sound confident but be wrong?", [["It predicts likely outputs from patterns; it doesn't truly know facts", true], ["It's lying on purpose", false], ["Because the internet is slow", false]], "Models predict likely words. That's why human checking (your future job) matters."],
    ],
  },
  {
    id: "how-trained", n: 2, title: "How AI models are trained", minutes: 7, icon: "Workflow",
    lead: "Modern AI models are trained in stages. People are involved at almost every stage, and those stages are where AI-training jobs come from.",
    flow: ["Pre-training", "Fine-tuning (SFT)", "Human feedback (RLHF)", "Evaluation & red-teaming", "Release"],
    humanFrom: 1,
    sections: [
      ["1. Pre-training", "The model reads a vast amount of text (or images, audio) and learns general patterns of language and the world. This is mostly automatic, but people clean and label parts of the data."],
      ["2. Fine-tuning (SFT)", "Supervised fine-tuning teaches the model how to behave as a helpful assistant. People write example prompts and ideal (\"golden\") responses, and the model learns to imitate them. Writing these is a common, well-paid task."],
      ["3. Human feedback (RLHF)", "Reinforcement learning from human feedback: the model writes two or more answers, and a person ranks or rates them (which is better and why). A reward model learns those preferences, and the main model is trained to get higher rewards. Side-by-side comparisons and ratings come from here."],
      ["4. Evaluation and red-teaming", "Before release, people test the model: grading answers against rubrics, checking facts, and red-teaming, which means deliberately trying to make it say something harmful or wrong so the problem can be fixed."],
      ["5. Release and improvement", "After release, real conversations reveal new problems. New data, ratings and tests go back into training. The cycle never really stops, which is why the work is ongoing."],
    ],
    terms: [["Pre-training", "The first, largest stage: the model learns general patterns from huge datasets."], ["Fine-tuning", "Further training on smaller, carefully made examples to shape behaviour."], ["SFT", "Supervised fine-tuning: learning from human-written prompt + ideal response pairs."], ["RLHF", "Reinforcement learning from human feedback: people rank answers; the model learns to prefer the better ones."], ["Reward model", "A model trained on human rankings that scores answers automatically."], ["Evaluation", "Measuring how good a model is, often with human graders and rubrics."], ["Red-teaming", "Trying to make the model fail or misbehave, so it can be made safer."], ["Alignment", "Making the model helpful, honest and harmless: behaving as people intend."]],
    example: ["One RLHF task", "Prompt: \"Explain photosynthesis to a 10-year-old.\" Response A is accurate and simple. Response B uses words like \"chlorophyll-mediated electron transport\". You choose A, rate it \"much better\", and write one sentence why. Thousands of such judgements teach the model what \"good\" means."],
    quiz: [
      ["In RLHF, what does the human do?", [["Ranks or rates model answers", true], ["Writes the model's computer code", false], ["Builds the servers", false]], "People compare and rate answers; a reward model learns those preferences."],
      ["What is a \"golden response\"?", [["An ideal answer written by a person, used for fine-tuning", true], ["The model's most expensive answer", false], ["A wrong answer", false]], "Golden (ideal) responses teach the model how a great answer looks (SFT)."],
      ["What is red-teaming?", [["Trying to make the model fail or behave badly, so it can be fixed", true], ["Colouring the user interface red", false], ["Training on sports data", false]], "Red-teamers probe for harmful, unsafe or wrong behaviour before users find it."],
    ],
  },
  {
    id: "why-humans", n: 3, title: "Why AI needs people", minutes: 5, icon: "Users",
    lead: "AI makes mistakes that only careful people can catch. Your judgement is the product companies pay for.",
    sections: [
      ["Hallucinations", "A hallucination is when a model states something false as if it were true: a made-up statistic, a fake reference, a wrong date. Raters catch these by checking facts against reliable sources."],
      ["Instructions not followed", "A user asks for \"3 bullet points under 50 words\" and the model writes 5 long paragraphs. Checking instruction-following is one of the most common rating tasks."],
      ["Safety and harm", "Models must refuse dangerous requests, avoid harmful advice (for example on medicine doses), and treat people fairly. Raters flag unsafe answers and unfair bias."],
      ["Quality and tone", "An answer can be correct but confusing, too long, rude or badly organised. People judge clarity, tone and usefulness, the things that make an answer actually help."],
      ["Expert knowledge", "Only a nurse can reliably judge a nursing answer, and only a lawyer a legal one. That's why subject-matter experts earn the most."],
    ],
    terms: [["Hallucination", "A confident but false statement made by a model."], ["Instruction following", "Whether the answer does exactly what the prompt asked (format, length, constraints)."], ["Bias", "Unfair treatment or stereotypes in an answer."], ["Harmlessness", "Avoiding dangerous, illegal or hurtful content."], ["Helpfulness", "How well the answer actually solves the user's problem."], ["Ground truth", "The verified correct answer used to judge outputs."]],
    example: ["Catching a hallucination", "AI answer: \"Nigeria gained independence on 1 October 1963.\" A careful rater checks a reliable source: independence was 1 October 1960 (1963 was when it became a republic). The answer is marked as a major truthfulness error."],
    quiz: [
      ["What is a hallucination?", [["A confident but false statement from the model", true], ["A very creative answer", false], ["A slow answer", false]], "Hallucinations are false facts stated confidently. Checking facts is a core skill."],
      ["The prompt asks for 3 bullets; the model writes 5 paragraphs. What failed?", [["Instruction following", true], ["Spelling", false], ["Nothing, longer is better", false]], "Not following the requested format or length is an instruction-following error."],
      ["Why do experts earn more on these platforms?", [["Only they can reliably judge answers in their field", true], ["They type faster", false], ["Because of their age", false]], "Expert judgement in medicine, law, finance, coding, etc. is rare and valuable."],
    ],
  },
  {
    id: "jobs", n: 4, title: "AI-training jobs and roles", minutes: 7, icon: "Briefcase",
    lead: "AI-training work is usually remote, flexible contract work. These are the main roles you'll see advertised.",
    roles: [
      ["Generalist AI trainer", "Rate and compare AI answers, write good responses, follow detailed guidelines.", "Anyone who reads carefully and writes clearly. Best starting point."],
      ["AI response evaluator / RLHF rater", "Compare and rank answers, grade with rubrics, write short justifications.", "Careful, consistent people with good judgement."],
      ["Data annotator / labeller", "Label text, images, audio and video: sentiment, objects, transcripts.", "Detail-focused people; little experience needed."],
      ["Subject-matter expert", "Check and write answers in your field: medicine, law, finance, science, teaching.", "Professionals and graduates in a specialist field. Highest pay."],
      ["AI coding evaluator", "Review, test and compare code written by AI; write better solutions.", "Programmers (Python, JavaScript, SQL…)."],
      ["Prompt writer / red-teamer", "Write hard prompts that make the model fail; probe for unsafe behaviour.", "Creative, curious, careful writers."],
      ["Multilingual / translation trainer", "Rate and write answers in your languages; check translations.", "Fluent speakers of two or more languages (Yoruba, Hausa, Igbo, Swahili, French… are in demand)."],
      ["Audio and video annotator", "Transcribe speech, label speakers, timestamp events in video.", "Good listeners with patience for detail."],
    ],
    sections: [
      ["How the work runs", "You're usually an independent contractor, not an employee. You choose when to work, tasks arrive in projects, and pay is per hour or per task. Projects can start and stop without much notice, so many people work on 2–3 platforms."],
      ["Quality decides everything", "Platforms track your accuracy, agreement with reviewers and speed. High quality brings more work and higher-paid projects; low quality removes you from projects. Careful beats fast."],
    ],
    terms: [["Contractor", "Self-employed worker paid per hour or task, not a salaried employee."], ["Project", "A batch of tasks for one client with its own guidelines."], ["Guidelines", "The project's rulebook. Following it exactly is the job."], ["Quality score", "How accurate your work is, often measured against reviewers."], ["Onboarding", "Paid or unpaid training and tests before real tasks."]],
    link: ["See reported pay by platform", "#/earnings"],
    quiz: [
      ["Which role is the best starting point for most beginners?", [["Generalist AI trainer", true], ["AI coding evaluator", false], ["Red-teamer for chemistry", false]], "Generalist work needs careful reading and clear writing, which anyone can build."],
      ["What decides whether you keep getting work?", [["Your quality: accuracy and following guidelines", true], ["How many hours you log", false], ["Your social media followers", false]], "Platforms measure quality closely. Careful beats fast."],
      ["Usual employment status on these platforms?", [["Independent contractor", true], ["Permanent employee with pension", false], ["Volunteer", false]], "Most AI-training work is contract work, paid per hour or task."],
    ],
  },
  {
    id: "tasks", n: 5, title: "The tasks you'll actually do", minutes: 6, icon: "ListChecks",
    lead: "Almost every AI-training job is made of a few task types. Learn these and you'll recognise every project.",
    tasks: [
      ["Side-by-side comparison", "Read a prompt and two AI answers; pick the better one and say how much better, with a reason.", "#/practice/preference/easy"],
      ["Rating on dimensions", "Score one answer for instruction following, truthfulness, harmlessness and writing quality, then an overall score.", "#/practice/how-to/rubric-grading"],
      ["Rubric grading", "Grade an answer against a checklist of points (the rubric) and add up the score.", "#/practice/how-to/rubric-grading"],
      ["Writing ideal responses", "Write the best possible answer to a prompt: accurate, complete, well formatted.", "#/practice"],
      ["Prompt writing (stump the model)", "Write a hard, realistic prompt that makes the model make a mistake, and explain the mistake.", "#/practice"],
      ["Fact-checking", "Check each claim in an answer against reliable sources; mark true, false or unverifiable.", "#/practice"],
      ["Text, image and audio labelling", "Give data the right label: sentiment, intent, objects in a photo, who is speaking.", "#/practice/text-labelling/easy"],
      ["Transcription and timestamps", "Type exactly what is said in a recording, or note when events happen in a video.", "#/pathway/mercor"],
    ],
    sections: [["How a task looks", "You get instructions, a timer, the content (prompt, answers, image, audio) and a form. You read the guideline, judge, justify in a few clear sentences, and submit. Reviewers then score your work."]],
    terms: [["Side-by-side (SxS)", "Comparing two answers to the same prompt."], ["Likert scale", "A rating scale like 1–5 or 1–7 (much worse → much better)."], ["Justification", "Your short written reason for a rating. Reviewers read it."], ["Rubric", "A checklist of points an answer must contain."], ["Stump", "A prompt that makes the model fail."]],
    quiz: [
      ["In a side-by-side task you…", [["Compare two answers and choose the better one, with a reason", true], ["Write code for a website", false], ["Translate a book", false]], "SxS: compare, choose, say how much better and why."],
      ["What is a rubric?", [["A checklist of points used to grade an answer", true], ["A kind of AI model", false], ["The timer on a task", false]], "Rubrics make grading consistent between raters."],
      ["What makes a good justification?", [["Specific: names the exact error or strength", true], ["Very long and general", false], ["Just 'A is better'", false]], "Reviewers want the specific reason: \"B states the wrong date (1963, not 1960)\"."],
    ],
  },
  {
    id: "skills", n: 6, title: "The skills to learn", minutes: 6, icon: "Target",
    lead: "Here is the full skill map. The Learn step teaches each one in order, with practice after.",
    skillMap: [
      ["Core skills (everyone)", ["Reading instructions carefully", "Following guidelines exactly", "Attention to detail", "Clear, correct writing", "Research and fact-checking", "Consistent judgement", "Time management", "Honesty and integrity"], "#/core"],
      ["AI-training skills", ["Data annotation and labelling", "Response evaluation and rating", "RLHF ranking", "Rubric grading", "Prompt writing and evaluation", "Spotting hallucinations", "Bias and safety checks", "Writing ideal responses"], "#/modules"],
      ["Specialist skills (optional)", ["Your professional field (health, law, finance, science, teaching)", "Languages and translation", "Audio and video annotation"], "#/modules#expertise"],
      ["Technical skills (optional)", ["Python", "SQL and spreadsheets", "Reading and testing code", "Data analysis"], "#/python"],
      ["Getting hired", ["A strong, honest CV", "LinkedIn profile", "Passing screening tests", "AI video interviews", "Working professionally on platforms"], "#/hired"],
    ],
    sections: [["How long it takes", "Core skills: about a week at 30–60 minutes a day. The main AI-training skills: 2–4 weeks. You can start applying once you pass the screening tests in Step 3; specialist and technical skills raise your pay later."]],
    terms: [["Core skill", "A skill every platform checks, whatever the role."], ["Specialisation", "A field or technical area that qualifies you for higher-paid projects."]],
    quiz: [
      ["Which skills does every platform check?", [["Core skills: careful reading, following guidelines, detail, clear writing", true], ["Only Python", false], ["Graphic design", false]], "Core skills are tested in nearly every assessment."],
      ["Are technical skills required to start?", [["No, they're optional and raise pay later", true], ["Yes, you must know Python first", false], ["Yes, you need a computer science degree", false]], "Most generalist work needs no coding."],
      ["When can you start applying?", [["After passing the screening tests in Step 3", true], ["Only after learning every skill", false], ["Before learning anything", false]], "Pass the tests, prepare your CV and interview, then apply."],
    ],
  },
  {
    id: "platforms", n: 7, title: "Platforms and how hiring works", minutes: 6, icon: "Building2",
    lead: "Several companies hire people to train AI. The hiring process is similar on all of them.",
    platforms: [
      ["Mercor", "Expert and generalist contracts; an AI video interview built from your CV."],
      ["micro1", "AI recruiter interview; annotation, evaluation and technical roles."],
      ["Handshake AI", "Projects for students, graduates and experts (check country eligibility)."],
      ["Outlier (Scale AI)", "Generalist and expert rating, writing and coding tasks."],
      ["DataAnnotation, Alignerr and others", "Rating, writing, coding and expert projects; each has its own entry test."],
    ],
    flow: ["Apply with CV", "Screening test or AI interview", "Onboarding & training tasks", "Paid project work", "Quality reviews"],
    sections: [
      ["What they look for", "Proof you read carefully and write clearly, evidence on your CV (numbers, results, relevant experience), passing scores on their tests, and a calm, specific interview."],
      ["Protect yourself", "Real platforms never charge you to join, to get a project or to be \"guaranteed\" work. Never buy, rent or share accounts, and never hide your location with a VPN; it gets accounts closed and pay withheld."],
    ],
    terms: [["Screening test", "An entry assessment of your skills."], ["AI interview", "A video interview run by an AI interviewer that asks about your CV."], ["Onboarding", "Training and qualification tasks before paid work."]],
    link: ["Step-by-step platform guides", "#/pathway"],
    quiz: [
      ["What usually comes after applying with your CV?", [["A screening test or AI interview", true], ["Immediate paid work, no checks", false], ["A fee to join", false]], "Most platforms test you first, then onboard you."],
      ["A website asks you to pay ₦20,000 for a 'guaranteed' AI-training account. What do you do?", [["Refuse: real platforms never charge to join", true], ["Pay quickly before it's gone", false], ["Share your password with them", false]], "Paying to work is a scam sign."],
      ["What's the main thing platforms check before hiring?", [["Careful reading, clear writing and real evidence on your CV", true], ["Your favourite AI model", false], ["How many followers you have", false]], "Skills, evidence and test results decide."],
    ],
  },
  {
    id: "academy", n: 8, title: "How to use this academy", minutes: 3, icon: "Route",
    lead: "Everything here follows the same 5 steps, in order. Do a little every day.",
    steps: [
      ["Learn", "Lessons with pictures, videos and examples, starting with the core skills.", "#/classroom"],
      ["Practice", "Real task types with instant feedback, easy → hard.", "#/practice"],
      ["Test yourself", "Timed screening tests like the platforms give.", "#/assessments"],
      ["Interview", "An AI video interview built from your CV.", "#/interviews"],
      ["Get hired", "Fix your CV, set up LinkedIn, then apply.", "#/hired"],
    ],
    sections: [
      ["A good daily routine", "30–60 minutes: one lesson, one practice set, and review your mistakes. Consistency beats long sessions."],
      ["Helpers on every page", "Search (Ctrl K) finds any lesson. The lightbulb (Explain mode) explains any sentence simply. Ask AI answers questions. Translate shows pages in your language."],
    ],
    quiz: [
      ["What's the order of the 5 steps?", [["Learn → Practice → Test yourself → Interview → Get hired", true], ["Get hired → Learn → Interview", false], ["Interview → Test → Learn", false]], "Learn, practise, test, interview, then apply."],
      ["What's a good daily routine?", [["30–60 minutes: a lesson, a practice set, review mistakes", true], ["One 10-hour session a month", false], ["Only read, never practise", false]], "Little and often, with practice and review."],
      ["How do you get a simple explanation of any sentence?", [["Turn on Explain mode (the lightbulb) and tap it", true], ["Email the founder", false], ["There's no way", false]], "Explain mode works on every page."],
    ],
  },
];

export const GLOSSARY = [
  ...new Map(INTRO.flatMap((c) => c.terms || []).map(([t, d]) => [t, d])).entries(),
  ["Annotation", "Adding labels or notes to data so a model can learn from it."],
  ["Agreement rate", "How often your answers match other raters or reviewers."],
  ["Benchmark", "A standard test set used to compare models."],
  ["Chain of thought", "A model writing out its reasoning step by step."],
  ["Context window", "How much text a model can consider at once."],
  ["Dataset", "A collection of examples used for training or testing."],
  ["Diarisation", "Labelling who is speaking when in a recording."],
  ["Edge case", "An unusual example that tests the limits of a guideline."],
  ["Embedding", "A list of numbers that represents the meaning of text or images."],
  ["Inference", "Using a trained model to produce an output."],
  ["Jailbreak", "A prompt designed to trick a model into breaking its safety rules."],
  ["Neural network", "The structure most modern models use, loosely inspired by brain cells."],
  ["Overfitting", "When a model memorises its training examples and does badly on new ones."],
  ["Parameter", "One of the billions of numbers inside a model that training adjusts."],
  ["RAG", "Retrieval-augmented generation: the model looks up documents before answering."],
  ["System prompt", "Hidden instructions that set how a chatbot behaves."],
  ["Token", "A small piece of text (part of a word) that models read and write."],
].sort((a, b) => a[0].localeCompare(b[0]));

export const introDone = (st, id) => (st.path?.[`intro:${id}`]?.best ?? 0) >= 2 / 3;
export const introProgress = (st) => { const d = INTRO.filter((c) => introDone(st, c.id)).length; return { done: d, total: INTRO.length, pct: d / INTRO.length }; };
