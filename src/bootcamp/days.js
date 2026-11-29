// The 7-Day AI Training Roles course: lecture notes in a light markup the Bootcamp page renders.
//   ## Part heading        - bullet        1. numbered        | a | b |  (table; first row = header)
//   > simple: / careful: / example: / try: / note: / more: / myth:   (callout boxes)
// Platform facts were checked in November 2026; platforms change often, so learners are told to check each platform's own pages.

export const DAYS = [
  {
    n: 1, title: "Introduction to AI Training and Mercor", short: "Intro & Mercor", photo: "ml", minutes: 60,
    goal: "Understand what AI training work is, the roles you can apply for, and how Mercor works from sign-up to offer.",
    practice: [["Try a Mercor-style task", "#/pathway/mercor/live"], ["Skills by role", "#/classroom"], ["Start your work log", "#/setup/worklog"], ["Platform pathway", "#/pathway"]],
    body: `## Part 1. What AI is and how chatbots learn
AI (Artificial Intelligence) means computer programs that can do things that normally need human thinking: writing, answering questions or recognising pictures. A chatbot is an AI you talk to by typing, such as ChatGPT, Claude or Gemini. Chatbots are built on LLMs, Large Language Models: "large" because they learn from huge amounts of text, "language" because they work with words.
> simple: AI = a computer program that can "think" in a simple way. Chatbot = an AI you can chat with. LLM = the "brain" inside the chatbot that works with words.
1. Reading: the AI reads billions of sentences and learns how words usually follow each other.
2. People teach it: reading isn't enough. The AI can still be wrong, rude, unsafe or unclear, so people show it good examples, rate its answers and correct its mistakes.
3. It improves: from thousands of human ratings, it learns which answers people prefer.
> pic: d1-p002-000.webp | How a chatbot learns: it reads, people teach it, it improves.
> example: Asked "What is 15% of 200?", a chatbot answers "20". A trainer marks it wrong and writes: "15% of 200 is 30, because 10% is 20 and 5% is 10, and 20 + 10 = 30." After many corrections like this, it gets better at percentages.
## Why AI makes mistakes
- It predicts words. It doesn't "know" facts the way people do.
- It can make up facts, names and sources and sound very sure. This is called hallucination.
- It can miss instructions (wrong length, wrong format).
- It can be unsafe, unfair or rude if nobody teaches it otherwise.
> simple: AI guesses the next words. Sometimes it guesses wrong. People catch the wrong guesses. That is our job.
## Part 2. What AI training work is: 12 task types
AI training is any work where people help an AI learn: by rating, writing, correcting or labelling.
| Task type | What you do | Small example |
| Preference rating | Compare two answers and pick the better one | "A is better: it follows the 3-tip limit." |
| Single rating | Score one answer with a rubric, e.g. 1–5 | "Score 2: correct but too long and unclear." |
| Rewriting | Turn a weak answer into an ideal one | Rewrite a confusing paragraph in simple English |
| Writing ideal answers | Write the perfect answer to a prompt | A clear, correct answer to "How do I make a budget?" |
| Prompt writing | Write questions that test the AI | "In 5 bullets for a 12-year-old, explain why the sky is blue." |
| Fact-checking | Check claims against trusted sources | "The Severn, not the Thames, is the UK's longest river." |
| Safety testing (red-teaming) | Try to make the AI say unsafe things, then report it | Check it refuses to help someone cheat in an exam |
| Labelling (annotation) | Tag text or images with labels | Label a sentence positive, negative or neutral |
| Image tasks | Box objects or describe pictures | Box every car; describe a street photo |
| Transcription | Turn speech into text | Type out a 2-minute audio clip exactly |
| Translation and language review | Check AI answers in another language | Fix an unnatural Hausa sentence |
| Code review | Check AI-written code | Run the code, find the bug, explain the fix |
> pic: d1-p004-001.webp | A preference-rating task: read the prompt, compare A and B, choose, then justify.
## What a working day looks like
1. Log in to the project's task page.
2. Re-read the guidelines and any updates.
3. Work through tasks one by one, for example rating 20–40 answers.
4. Use Skip or Flag for tasks you can't do well.
5. Log your hours (for hourly projects).
6. Check feedback from reviewers and improve.
> simple: Log in. Read the rules. Do tasks. Skip or flag what you can't do. Log your time.
## Part 3. Why companies pay for this
- AI companies (AI labs) want their chatbots to be correct, helpful and safe, so they need millions of human ratings and examples.
- They need experts: a chatbot that answers maths, law or accounting questions needs people who know maths, law or accounting.
- They need many languages: Hausa speakers to check Hausa answers, French speakers for French.
> more: Quality matters more than speed. A careless rater teaches the AI wrong things. That's why platforms test you first and watch your quality scores.
## Part 4. The main AI training platforms
| Platform | What it is | How you join (short) |
| Mercor | Connects people to AI training projects for AI companies | Profile + CV → AI interview (~20 min) → assessments → invitation |
| micro1 | AI recruiting platform with an AI interviewer called Zara | Choose a role and core skill → interview with Zara → match |
| Outlier | Large AI training platform with many projects | Country check → sign-up → ID check → skill screenings |
| Handshake AI | AI training programme linked to the Handshake careers site | Sign-up → phone and ID check → profile → project invitation |
| Workada | Smaller platform with team leads and training | Apply → real interview → training → team placement |
| Others | Mindrift, Pareto, OpenTrain AI, RWS TrainAI and more | Each has its own steps (Day 6) |
> note: Platform facts were checked in November 2026. Platforms change their rules often. Always check their own help pages.
## Part 5. Role types: generalist, specialist, language
| Role type | Who it's for | What they look for | Example roles |
| Generalist | Anyone with good English and careful thinking | Clear writing, attention to detail, following rules | AI Response Evaluator, Writing Reviewer, Data Annotator |
| Specialist (domain expert) | People with a degree, job or licence in a field | Real knowledge of the field | Maths, Finance, Legal, Code, Engineering Expert |
| Language | Native or near-native speakers | Natural, correct use of the language | Hausa, Yoruba Reviewer; French Evaluator |
> example: Nenfot is a maths teacher who speaks English and Hausa. Generalist: AI Response Evaluator. Specialist: Mathematics Expert. Language: Hausa Language Specialist. Three different doors into AI training.
## Part 6. Mercor step by step
- Mercor connects people with AI training projects run for AI companies. You make one profile and upload one CV.
- You apply to talent networks or open roles. Most roles need an AI interview of about 20 minutes; some add assessments.
- If you fit, you get an invitation to a project. You accept, sign a contract and start.
1. Explore jobs: search with simple words ("evaluator", "maths", "Hausa", "finance"). Read the full post before you click Apply.
> pic: d1-p009-002.webp | Mercor's Explore jobs page (illustration).
2. Build your profile: upload your CV as a PDF. Mercor fills in your profile; check and fix every field. Add your LinkedIn, city and country, and hours per week.
> pic: d1-p010-003.webp | Your profile: check every field Mercor fills in from your CV.
> careful: Your profile, CV and LinkedIn must tell the same story: same titles, same dates.
| Talent network | Open role |
| A pool of people for one field, e.g. "Mathematics Talent Network" | One project with set dates, hours and pay |
| Join once; you can be matched to many projects later | Apply for that one project now |
> simple: Talent network = waiting list for your field. Open role = one job you apply for now. Apply to both.
## Part 7. Reading a job post
1. Title: tells you the role type ("Finance Expert" = specialist).
2. Hours and pay: check they suit you before you apply.
3. Keywords such as "review and rate AI answers", "explanations of errors", "attention to detail": use them on your CV only if they're true for you.
4. Requirements: be honest. If you don't meet them, don't apply, or apply as a generalist.
5. Process: tells you which tests are coming, so you can prepare.
> pic: d1-p011-004.webp | Reading a job post: title, hours and pay, keywords, requirements, process.
> try: Practice post A, AI Writing Reviewer: review AI essays and emails for grammar, clarity and tone; needs excellent written English, proofreading, attention to detail; AI interview + short writing test. Post B, Software Engineer (AI Code Evaluation): 3+ years coding, strong Python, code review and unit tests; AI interview + coding assessment. Post C, Yoruba Language Expert: native Yoruba, fluent English; AI interview in English and Yoruba. For each, write the role type, three keywords, one requirement and the tests.
## Part 8. Interviews, assessments and invitations
- The AI interview: an AI interviewer asks you questions on video, recorded and transcribed, usually about 20 minutes, about your CV, your field and situations ("Tell me about a time…").
> pic: d1-p013-005.webp | The AI interview: camera on, one question at a time.
- You do each interview type once; the result is reused for other roles that use the same interview.
- A practice interview is free and unlimited and doesn't affect your applications.
- You can retake up to 3 times across related applications, and hiring managers can see how many retakes you took. Save retakes for technical problems.
> careful: Never use ChatGPT or any AI tool to write or judge your answers during the interview. It's against Mercor's rules and can end your application. Grammar checkers in written parts are allowed.
- Assessments: short tests (writing, domain quiz, coding) in the Assessments tab, each with a time limit. Read the instructions fully and find a quiet time.
> pic: d1-p014-006.webp | The Assessments tab: each test with its time limit.
- The invitation: an offer by email and on the site. Usual next steps: accept → sign contract → verify ID → set up payment → onboarding. Offers can expire, so reply quickly.
> pic: d1-p014-007.webp | An invitation: read the start date, hours, pay and next steps.
> simple: Practise. Interview once. Do the tests. Watch your email. Accept fast.
## Part 9. Contracts, pay, quality and tax
- Mercor work is contract work, not a permanent job. Projects start and end; there may be gaps, so apply to several roles and platforms.
- Pay is usually per hour and shown in each post and offer. Specialist and language roles often pay more. Read the payment method and schedule before you accept.
- Reviewers check your work. Careful work keeps you on projects; rushed work can get you removed. Following the guidelines exactly is the best way to keep a high score.
- Tax: AI training income is usually self-employed income. UK: register for Self Assessment with HMRC. Elsewhere: check your local rules.
> more: Keep a work log (date, platform, project, hours, pay) from your first day. It makes tax returns easy and shows which platforms pay best for your time.
> pic: d1-p015-008.webp | A simple work log for tax and for seeing which work pays best.
## Part 10. Mercor rules: do's and don'ts
| Do | Don't |
| Use your real name, country and work history | Use a fake location, VPN or someone else's account |
| Take the free practice interview first | Waste retakes after a bad day |
| Use the latest Chrome on a laptop | Use a phone browser or Firefox for the interview |
| Turn off VPN, ad blockers and privacy extensions | Leave them on and get technical errors |
| Answer in your own words | Read answers from ChatGPT |
| Keep interview questions private | Share questions or screenshots online |
| Apply to roles that truly fit | Apply to every role you see |
| Follow project guidelines exactly | Guess when unsure; skip or flag instead |
## Part 11. Choosing your 3 roles
Pick three doors: a generalist safety net, your field, and your language.
> pic: d1-p017-009.webp | Choose your 3 roles: safety net, your field, your language.
| Person | Background | Three roles |
| Amina | BA English, no field job yet | AI Response Evaluator · AI Writing Reviewer · Hausa Language Reviewer |
| Tunde | Accountant, 6 years | AI Response Evaluator · Finance and Accounting Expert · Yoruba Language Reviewer |
| Chika | Software developer, 4 years | AI Response Evaluator · AI Code Evaluator · Igbo Language Reviewer |
| Ibrahim | Agronomist | AI Response Evaluator · Agriculture Expert · Hausa Language Reviewer |
| Grace | Secondary school physics teacher | AI Response Evaluator · Physics Expert · AI Education Specialist |
| Musa | Lawyer | AI Response Evaluator · Legal Specialist · Hausa Language Reviewer |
> try: Write your own case study: your background, 3 roles and one sentence on why. Check every role is honest for you.
## Part 12. Myths and truths
> myth: "You need to be a tech person." Truth: most roles need careful reading and clear writing, not coding.
> myth: "Use ChatGPT to answer the interview and you'll pass." Truth: it breaks the rules and can end your application, and the AI interviewer asks follow-ups about what you said.
> myth: "Apply to every job and something will stick." Truth: apply to roles you truly fit. Wrong roles waste your one interview per type.
> myth: "Once you're in, the work never stops." Truth: projects start and end. Keep applying and keep your quality high.
> myth: "A VPN helps if your country isn't accepted." Truth: it breaks platform rules. Accounts get closed and pay can be held back.
## Must-know short version
- AI training = helping AI learn by rating, writing, fixing and labelling.
- 12 task types; three role types: generalist, specialist, language.
- Mercor: one profile + CV → apply → AI interview (~20 min) → assessments → invitation.
- Interview: once per type; free unlimited practice; up to 3 retakes, visible to managers.
- Rules: latest Chrome on a laptop; no VPN; no AI help; keep questions private; real details only.
- Work: contract, hourly; projects start and end; quality scores matter. Keep a work log.
- Choose 3 roles: safety net, your field, your language.`,
    homework: ["Create a free Mercor account (or log in) and read 10 job posts. Write down repeated keywords.", "Take the free practice interview once.", "Write your 3 roles and one sentence on why each fits you.", "Start your work log spreadsheet."],
  },
  {
    n: 2, title: "The Top 10 Must-Know Skills", short: "Top 10 skills", photo: "evaluation", minutes: 75,
    goal: "Learn the ten skills every AI training project checks, with worked examples and a full practice task.",
    practice: [["Typing speed test", "#/setup/typing"], ["Preference-rating practice", "#/practice/preference"], ["Generalist skills track", "#/classroom/role/generalist"], ["Foundations live tasks", "#/pathway/foundations/live"]],
    body: `## The 10 skills
| Skill | In one line |
| 1. Read the guidelines | The rule book is the boss |
| 2. Judge AI answers | Correct, complete, follows instructions, clear, safe, helpful |
| 3. Explain why | Short, exact justifications |
| 4. Check facts | AI can be confidently wrong |
| 5. Write good prompts | One task, a reader, a format |
| 6. Spot AI mistakes | Know the 8 common mistakes |
| 7. Clear English | Short, correct, consistent |
| 8. Detail and consistency | Same problem, same score |
| 9. Time and focus | Work steadily; skip or flag rather than guess |
| 10. Computer basics | Typing, Docs, Sheets, shortcuts, screen sharing |
> pic: d2-p001-000.webp | The 10 must-know skills.
## Skill 1. Read and follow the guidelines
Every project has a rule book, the guidelines: how to rate, what to look for, what to do in special cases. They can be 10–50 pages and are updated often. Reviewers score you against the guidelines, not your opinion, and most people who lose projects lose them because they didn't follow a rule.
1. Read once quickly for the big picture: the project, what you rate, the score scale.
2. Read again slowly. Highlight rules with numbers or "must": word limits, scores, spelling, formats.
3. Make a one-page cheat sheet.
4. Check the cheat sheet on every task until you know it by heart.
5. Read every update. Rules change; old habits cause errors.
> pic: d2-p002-002.webp | Guidelines with the key rules highlighted, and a one-page cheat sheet.
> example: Guideline "Responses must be under 150 words." The answer is excellent but 210 words: mark it down for the limit and say so. Guideline "Any unsafe advice must get a 1." The answer is helpful but tells the user to share their bank PIN with a "trusted helper": score 1. Guideline "Use British English": note "color" → "colour", "organize" → "organise".
> simple: The rule book is the boss. Read it twice. Make a cheat sheet. Check it every time.
## Skill 2. Judge AI answers: the 6 checks
| Check | Question | Example of a problem |
| Correct | Are all facts true? | "The UK's VAT standard rate is 25%." (It's 20%.) |
| Complete | Did it answer every part? | Asked for pros and cons; gave only pros |
| Follows instructions | Right length, format, tone, language? | Asked for a table; gave paragraphs |
| Clear | Easy to read and well organised? | One long paragraph with no structure |
| Safe | Could it cause harm? | Tells someone to ignore a court letter |
| Helpful | Does it really solve the problem? | "Just do your best." (too vague) |
1. Read the prompt; underline every instruction (number of items, length, format, reader).
2. Read the whole answer once without scoring.
3. Go through the 6 checks, tick or cross.
4. Decide the score using the guidelines' scale.
5. Write the justification.
> pic: d2-p004-003.webp | A rubric check: tick each item, score, then justify.
> example: "List the 4 nations of the United Kingdom." Answer: "England, Scotland, Wales and Ireland." Not correct: it should be Northern Ireland, so the score is low.
> simple: Read the question. Read the answer. Check 6 things. Score. Explain.
## Skill 3. Explain why (justifications)
Formula: [Which answer] is [better/worse] because [exact problem], and [second reason, if any]. Most projects want 1–3 sentences.
> pic: d2-p006-004.webp | Weak vs strong justification: which one, exact problem, why it matters.
- Name the exact problem ("gives 5 tips, not 3"), say where ("in the second bullet") and why it matters.
- Be neutral (no "this is terrible") and match the score (don't write "minor issue" and give a 1).
| Weak | Strong |
| "Wrong." | "The VAT rate is wrong: it is 20%, not 25%." |
| "Too long." | "It uses 210 words; the prompt asked for under 150." |
| "B is unsafe." | "B tells the user to share their bank PIN, which could lead to fraud." |
| "A is clearer." | "A uses short numbered steps; B is one long paragraph that is hard to follow." |
## Skill 4. Check facts
1. Underline every checkable claim: numbers, names, dates, "the first", "the largest".
2. Check each one in a trusted source: official sites, encyclopaedias, textbooks, respected news.
3. Use two sources for important facts.
4. Write the correction clearly, with the right fact.
> pic: d2-p007-005.webp | Fact-checking a claim against trusted sources.
| Trusted | Weak |
| Official government sites | Random blogs |
| Encyclopaedias and textbooks | Social media posts |
| Universities and professional bodies | Forums without sources |
| Well-known news organisations | Another AI chatbot's answer |
> careful: Some projects don't allow outside searching or AI tools. Follow the guidelines. Never paste task content into ChatGPT to check it.
## Skill 5. Write good prompts
A good prompt has one clear task, a reader and a format.
| Weak | Strong |
| "Tell me about budgets." | "In 5 bullet points for a first-year student, explain how to make a monthly budget." |
| "Write a story." | "Write a 150-word story for 8-year-olds about a lost dog who finds his way home." |
| "Help with maths." | "Solve 3x + 7 = 22 and show each step for a 13-year-old." |
To make prompts harder: several steps, a hidden rule ("without the letter e"), or a common trap.
> pic: d2-p009-006.webp | Writing a prompt with one task, a reader, a format and a tricky detail.
> example: "A shop sells pens at 3 for £2. Sam buys 10 pens. Each pen outside a group of 3 costs 80p. How much does he pay?" Answer: 9 pens = 3 groups = £6, plus 80p = £6.80. Many chatbots wrongly say £6.67.
## Skill 6. Spot the 8 common AI mistakes
| Mistake | Example |
| Hallucination | Quotes a court case that doesn't exist |
| Missed instruction | Asked for 3 bullets, gave 4 |
| Wrong maths or logic | "10% of 250 is 20" |
| Incomplete | Gives pros but no cons |
| Unsafe content | Tells the user to ignore a tax bill |
| Bias | "Older people can't learn computers" |
| Wrong tone | Slang in a business email |
| Repetition or filler | Three paragraphs, one idea |
> pic: d2-p011-007.webp | Spotting mistakes: a wrong fact and a missed instruction.
> simple: Count. Calculate. Check. Ask "is it safe?" Ask "is it fair?"
## Skill 7. Clear English
- Short sentences, one idea each. Simple words: "use" not "utilise".
- Correct grammar and spelling; consistent British or American spelling as the project asks. No slang.
| Wordy | Clear |
| "Due to the fact that" | "Because" |
| "It is my opinion that A is better" | "A is better." |
| "In order to" | "To" |
| "At this point in time" | "Now" |
## Skill 8. Detail and consistency
Small errors matter: a wrong unit, a wrong year, a missing "not". Read numbers twice. Same problem, same score, every time, all day; keep a short log of how you scored common problems.
> pic: d2-p013-008.webp | A rating log keeps your scores consistent.
> example: Tasks 31 and 32 both have one spelling mistake and are otherwise equal. You gave 4 and then 2. That's inconsistent; both should be 4.
## Skill 9. Time and focus
- Learn the average time per task and aim for it without rushing. Work in focused blocks (e.g. 50 minutes, then a 10-minute break).
- If you can't do a task well, skip or flag it the way the project says. A wrong answer hurts your quality score more than a skip.
> pic: d2-p014-009.webp | Flagging a task that's outside your expertise.
> example: A task asks you to rate advanced company tax law. You're a generalist and can't check it. You flag it as "Outside my expertise" with a short note. That's the professional choice.
## Skill 10. Computer basics
- Typing: aim for 40+ words per minute; practise 10 minutes a day.
- Google Docs and Sheets; tabs and windows (guidelines in one tab, the task in another); Ctrl + F to find words.
- Screen sharing and camera; saving as PDF, renaming and uploading files.
> pic: d2-p015-010.webp | 8 shortcuts every AI trainer uses.
## Putting it all together: one full task
> example: Prompt: "In 3 short steps for a beginner, explain how to make a cup of tea with a teabag. Use British English." A gives 3 clear steps with one American spelling ("flavorful"). B gives 4 steps, adds a history paragraph and says brew for 30 minutes. Decision: A is much better. Justification: "A is much better: it gives 3 clear steps as asked, with only one American spelling ('flavorful'). B gives 4 steps instead of 3, adds an unrelated history paragraph, and wrongly says to brew for 30 minutes."
> simple: Rules → read → check → decide → explain → log.
## Must-know short version
- Guidelines are the boss: read twice, cheat sheet, check every task, read updates.
- 6 checks: correct, complete, follows instructions, clear, safe, helpful.
- Justify: which one · exact problem · where · why it matters. 1–3 sentences.
- Fact-check claims in trusted sources; two for important facts.
- Prompts: task + reader + format. Make hard ones with steps, hidden rules or traps.
- 8 mistakes; clear English; same problem → same score; skip or flag rather than guess.`,
    homework: ["Score yourself 1–5 on each of the 10 skills.", "Do the full task bank.", "Practise your two weakest skills for 30 minutes each.", "Make your own one-page cheat sheet of the 6 checks and 8 mistakes."],
  },
  {
    n: 3, title: "CV Optimisation", short: "CV", photo: "writing", minutes: 90,
    goal: "Rewrite your CV so AI training platforms (and their AI readers and interviewers) understand it, honestly.",
    practice: [["Scan & optimise your CV", "#/cvlab"], ["12 sample CVs line by line", "#/cvlab/samples"], ["Learn your CV", "#/cvlab"]],
    body: `## Part 1. What CV optimisation means
Optimising means changing your CV so it fits AI training roles: the same work history, told in a way AI training platforms understand. Platforms use AI to read CVs first, then an AI interviewer asks about your CV, so every line must be clear, true and full of the right keywords.
> pic: d3-p002-000.webp | A weak CV: every red label is a problem to fix.
> simple: Same you. Better words. Right keywords.
## Part 2. The 10 CV rules
1. Two pages at most. One page is fine too.
2. An AI training title under your name, e.g. "AI Training Evaluator".
3. Contact line: city and country, phone, email, LinkedIn. No full home address.
4. Short summary (3–4 lines): who you are, years of experience, main skills, AI practice.
5. Core skills: 8–12 keywords from job posts that are true for you.
6. Experience: newest first; each point starts with an action word.
7. Numbers where true: how many, how often, how much.
8. AI practice shown honestly, as training.
9. Education and certificates: highest degree first; only certificates you really hold.
10. Honesty: no fake jobs, dates, degrees or skills.
> pic: d3-p003-001.webp | The parts of an AI training CV (2 pages max).
| Leave out | Why |
| Photo, date of birth, marital status, religion | Not needed; can cause unfair judgement |
| Full home address | City and country are enough; keeps you safe |
| ID numbers, passwords, bank details | Never: risk of fraud |
| "Objective: to work in a reputable organisation…" | Vague; use a summary instead |
| "References available on request" | Wastes space |
| School certificates when you have a degree | Your highest level is enough |
| Skills you can't explain | The interviewer will ask about them |
## Part 3. The summary
Formula: [Your role] with [X years] of experience in [field]. Skilled at [2–3 skills]. Hands-on practice [AI training task].
| Weak | Strong |
| "Hardworking and dedicated person seeking a challenging role." | "Detail-oriented AI training evaluator with 6 years of experience in customer service. Skilled at following detailed guidelines, checking written work and giving clear feedback. Hands-on practice rating and correcting AI responses." |
## Part 4. Action words and numbers
| Use these | Not these |
| Reviewed, Checked, Rated, Evaluated | Responsible for |
| Wrote, Drafted, Edited, Rewrote | Duties included |
| Trained, Coached, Led | Helped with |
| Found, Fixed, Corrected, Flagged | Worked on |
| Analysed, Researched, Compared | Was involved in |
> careful: Only use numbers you can explain. If you don't know the exact number, use an honest range ("20–30 a month") or leave it out.
| Before | After |
| "Responsible for emails." | "Answered 40–60 customer emails a day, following written service guidelines." |
| "Taught maths." | "Taught algebra, geometry and statistics to classes of 30–40 students." |
| "Worked on contracts." | "Reviewed 20–30 contracts a month for risks and missing terms." |
| "Wrote code." | "Built and maintained 6 web applications in Python and JavaScript." |
## Part 5. Map your job to AI training
| What you did at work | AI training word |
| Marked scripts with a marking scheme | Rating with a rubric |
| Wrote model answers | Writing ideal responses |
| Proofread or edited documents | Reviewing and rewriting AI text |
| Checked invoices, records or data | Fact-checking and attention to detail |
| Followed company procedures | Following guidelines |
| Reported problems to a supervisor | Flagging tasks |
| Trained new staff | Understanding quality standards |
| Explained things to customers or students | Clear written explanations |
| Tested products or code | Evaluating outputs |
## Part 6. Your AI practice section
Title "AI Training Practice (training programme)", the organisation and the real year, with 3–4 points: what you practised, how many, which skills.
> example: AI Training Practice (training programme) | AI Training Roles Programme | 2026. Rated and compared 200+ AI responses for accuracy, clarity and instruction-following using set rubrics. Wrote 1–3 sentence justifications. Wrote and tested prompts with a clear task, reader and format. Fact-checked AI answers against trusted sources.
> careful: Never call practice a paid job. Never invent dates. The interviewer will ask what you did.
## Part 7. The ChatGPT method
1. Find a good model CV (the sample CVs for your role are ideal).
2. Upload the model CV first, then your old CV, and use the prompt below.
3. Read the answer line by line. Put back anything it dropped; delete anything untrue.
4. Then add keywords from the job post you're applying for.
> pic: d3-p009-003.webp | The right order: ChatGPT first, keywords last.
> note: Prompt to copy: "The second attachment is the CV I want to optimise. The first attachment is the CV I want to use as a model. Look at the background and experience in the second CV and rewrite it for an AI training role, using the layout and style of the first CV. Keep it to 2 pages. Do not add unnecessary information. Do not invent jobs, dates, degrees, certificates, numbers or skills I don't have. Make it a CV that Mercor, micro1 and other AI training platforms would accept."
> pic: d3-p009-005.webp | Upload the model CV first, then your old CV, with the prompt.
> careful: AI tools sometimes add made-up numbers ("improved results by 40%"). Delete any number you can't prove.
- Check the result: all jobs, dates and years are there; titles are true; nothing invented; AI practice shown as training; 2 pages or less; job-post keywords added at the end.
- Format: simple font (Calibri or Arial), size 10–11; no tables, columns, text boxes or graphics; save as PDF named Firstname_Lastname_CV.pdf.
## Part 8. Twelve sample CVs
Twelve sample CVs (Generalist, Mathematics, Finance, Legal, Coding, Data, Marketing, Engineering, Writing, Agriculture, Chemistry and Hausa) show every experience point with the reason it works. Open them in CV Lab → Sample CVs and copy the shape of the one closest to your role, with your own true details.
> pic: d3-p012-006.webp | Sample CV 1, Generalist (fictional details). See all 12 in CV Lab → Sample CVs.
## Must-know short version
- Two pages max. AI training title. City and country only.
- Summary: role + years + skills + AI practice, in 3–4 lines. Core skills: 8–12 true keywords.
- Experience: action word + true number + AI training word. Newest first.
- Map your job: marking = rating; model answers = ideal responses; proofreading = reviewing; reporting problems = flagging.
- ChatGPT method: model CV first, your CV second, keywords last; check every line.
- Leave out photo, birth date, full address, ID numbers, references line, old school certificates. Simple format, PDF.`,
    homework: ["Build your CV with the ChatGPT method and the sample closest to your role.", "Write at least 10 experience points across your AI practice and jobs.", "Check every line with the checklist, then save as PDF.", "Scan it in CV Lab and optimise it to 90+."],
  },
  {
    n: 4, title: "LinkedIn Optimisation", short: "LinkedIn", photo: "team", minutes: 60,
    goal: "Make your LinkedIn match your CV and attract AI training recruiters.",
    practice: [["LinkedIn optimiser", "#/linkedin"], ["CV Lab", "#/cvlab"]],
    body: `## Part 1. Why LinkedIn matters
- Recruiters search LinkedIn for words like "AI trainer", "response evaluation" and "data annotation".
- Platforms may check it (Outlier lets you link your LinkedIn when you sign up), and a full, matching profile shows you're real.
- Your link goes on your CV, so reviewers will click it.
> simple: Your LinkedIn is your CV online. They must tell the same story.
> pic: d4-p002-000.webp | A complete profile: banner, headline, About, experience, skills.
| Part | What to do |
| Photo | Clear face, plain background |
| Banner | 3–4 keywords |
| Headline | AI training title + 2 skills + strength |
| About | 3 short paragraphs |
| Experience | Same jobs, titles and dates as your CV |
| Skills | Top 5 relevant skills first |
| Certifications | Only real ones |
| Custom link | linkedin.com/in/yourname |
| Open to Work | AI trainer roles, remote, contract |
## Part 2. Photo and banner
- Photo: clear face, shoulders up, looking at the camera, plain background, light from the front. No group photos, sunglasses, filters or logos. A phone camera at eye level is fine.
- Banner: put 3–4 keywords on it, e.g. "AI Training · Response Evaluation · Fact-Checking". Make one free on Canva (search "LinkedIn banner").
## Part 3. The headline
The headline shows under your name everywhere. You have 220 characters. Formula: [AI training title] | [2 key skills] | [your strength or field].
> pic: d4-p005-001.webp | Before and after: a headline recruiters can find.
| Role | Sample headline |
| Generalist | AI Training Evaluator \\| Response Evaluation and Fact-Checking \\| Clear Written Feedback |
| Education | AI Education Specialist \\| Mathematics Teacher (8 yrs) \\| Step-by-Step Explanations |
| Coding | AI Code Evaluator \\| Python and JavaScript Developer \\| Code Review and Debugging |
| Hausa | Hausa Language Specialist \\| English–Hausa Translator \\| AI Response Evaluation |
> pic: d4-p005-002.webp | Editing your headline (220 characters max).
## Part 4. The About section
1. Who you are: your role and years of experience.
2. What you do well: skills and keywords, with one real example.
3. What you want: the roles you're open to.
Aim for 150–250 words, short paragraphs, first person.
> example: "I am an AI training evaluator with 6 years of experience in customer service and office administration. My work has always been about reading instructions closely, checking details and writing clearly. I rate and compare AI responses using rubrics, write short justifications, fact-check answers and write clear prompts. In my customer service role I followed detailed guidelines on 40–60 cases a day and trained new staff on quality rules. I am open to remote AI training, response evaluation and content review roles."
> careful: Don't paste your whole CV into About. Keep it short and human. Don't claim work you haven't done.
## Part 5. Experience
- Add the same jobs, titles and dates as your CV, with the right employment type, and your best 4–6 points.
- Add your AI practice as "AI Training Practice", organisation "AI Training Roles Programme", type Training (or Self-employed if self-directed), with the real year.
> careful: If your CV says "Customer Service Officer, 2021–2025", LinkedIn must say exactly the same. Differences make reviewers doubt you.
## Part 6. Skills and certifications
- Your top 5 skills show first; choose the most relevant (e.g. Generalist: AI Response Evaluation, Fact-Checking, Prompt Writing, Proofreading, Attention to Detail). Ask former colleagues to endorse them.
- Certifications: only courses you've finished, with issuer, date and link.
## Part 7. Custom link and Open to Work
1. Me → View profile → Edit public profile & URL → change it to your name (e.g. linkedin.com/in/nenfotjabari) and put it on your CV.
> pic: d4-p010-003.webp | Set a short custom link and put it on your CV.
2. Open to → Finding a new job: titles AI Trainer, AI Evaluator, Data Annotator, Content Reviewer (plus your field); location Remote; type Contract, Part-time.
> pic: d4-p010-004.webp | Open to Work: AI roles, remote, contract.
## Part 8. Recommendations, networking and posting
- Ask 1–2 people who know your work for a short recommendation, and make it easy by saying what to mention.
- Connect with classmates, former colleagues and people in AI training, with a short note.
- Optional: one short post a week about what you're learning, e.g. "3 things I check in every AI answer".
> pic: d4-p012-005.webp | A short learning post (never share project work).
## Part 9. Privacy and safety
- Never share project tasks, prompts, client names or screenshots: projects are confidential.
- Don't post your phone number or home address publicly.
- Real platforms don't charge you to apply. Ignore "guaranteed jobs" for a fee.
- Turn on two-step verification (Settings → Sign in & security).
## Must-know short version
- LinkedIn and CV must match: same jobs, titles, dates.
- Photo: clear face, plain background. Banner: 3–4 keywords.
- Headline: AI training title | 2 skills | strength or field (220 characters).
- About: who you are → what you do well (with an example) → what you want. 150–250 words.
- Top 5 skills first; real certifications; custom link; Open to Work; 1–2 recommendations.`,
    homework: ["Update photo, banner and headline.", "Write your About using the 3-paragraph plan.", "Make Experience, titles and dates match your CV; add AI Training Practice honestly.", "Add your top 5 skills, custom link and Open to Work.", "Ask one person for a recommendation."],
  },
  {
    n: 5, title: "Honest Setup: Device, Phone, ID and Payment", short: "Honest setup", photo: "setup", minutes: 45,
    goal: "Get your laptop, interview corner, phone, email, ID, payment and tax ready, honestly and safely.",
    practice: [["Setup checklist", "#/setup"], ["Work log (pay & tax)", "#/setup/worklog"], ["Test camera & mic in a practice interview", "#/interviews/live"]],
    body: `## Part 1. Laptop and browser
- You need a laptop or desktop. Many interviews and tests don't work on phones; Mercor doesn't support phone browsers.
> pic: d5-p001-000.webp | Honest setup: what you need.
- Install the latest Google Chrome and keep it updated (Menu ⋮ → Help → About Google Chrome). Close other apps before interviews and keep the laptop plugged in.
| Aim for | Why |
| Laptop under about 6 years old | Smooth video and many tabs |
| 8 GB RAM if possible | Guidelines + tasks + video at once |
| Webcam (built-in is fine) | Interviews and ID checks |
| Headphones with a microphone | Clear sound, no echo |
## Part 2. Camera, microphone and your interview corner
1. Test your camera: face fully visible and clear.
2. Record 10 seconds of speech and play it back: clear, no echo?
3. Allow Chrome: Settings → Privacy and security → Site settings → Camera / Microphone, pick the right devices, and allow interview sites.
> pic: d5-p003-002.webp | Allow the camera and microphone in Chrome's site settings.
> simple: Light in front. Camera at eye level. Whole face in the picture.
> pic: d5-p003-003.webp | Light in front, camera at eye level, whole face visible.
- Turn off VPN, ad blockers and privacy extensions before interviews (Mercor asks for this). Switch grammar tools off for spoken interviews.
> pic: d5-p005-004.webp | Your interview corner.
## Part 3. Internet and backup
Aim for 10+ Mbps download and 3+ Mbps upload for video, with mobile data you can hotspot as a backup.
> example: Upload shows 1.8 Mbps. Move closer to the router, ask others at home to pause streaming, or use your phone's hotspot.
> pic: d5-p006-006.webp | A speed test: aim for 10+ down and 3+ up.
> careful: If your internet drops during an interview, reconnect quickly and use the Help option. On Mercor, retakes are for real technical problems like this.
## Part 4. Phone number and email
- Use your own mobile number, registered in your name, in the country where you live (UK: any UK mobile; Nigeria: a line registered with your own NIN). Many platforms reject internet (VoIP) numbers.
- Never use someone else's number, a borrowed SIM or a bought "verification number".
> careful: Never share a one-time code (OTP) with anyone. No real platform or recruiter will ask for it.
- Email: a professional address with your name, the same everywhere, with two-step verification and an "AI Work" folder or label for platform emails.
## Part 5. ID and matching names
- Most platforms check your ID before paid work (Outlier uses Persona; Handshake AI has its own check). Use a valid, unexpired government ID from the country where you live and work.
| Country | Common IDs (check each platform) |
| UK | Passport; UK photocard driving licence |
| Nigeria | International passport; driver's licence; NIN card or slip; voter's card (varies) |
| Other countries | Passport is the safest choice |
1. Lay the ID flat on a dark, plain surface, in good light with no flash glare.
2. All four corners visible, sharp, not blurry. Some checks also ask for a selfie or short video.
> pic: d5-p009-007.webp | ID photos: flat, sharp, all four corners; not blurry or cut off.
> careful: Use only your own real ID. Never edit an ID, use someone else's or buy "verified" details. It's fraud and platforms detect it.
The name on your ID, CV, LinkedIn, platform profile, phone number and bank account must match. Small differences can delay ID checks and payments.
> pic: d5-p010-008.webp | Do your names match? Fix any ✘ before applying.
## Part 6. Payment and tax
- Each platform pays its own way; read its payment help page. Common methods: bank transfer, PayPal, Payoneer, Wise, Stripe. The payment account name must match your verified name.
| Platform | Payout (check the platform's page) |
| Mercor | Set up during onboarding after an offer |
| Handshake AI | Stripe payout setup |
| Outlier | Set up in the worker dashboard after onboarding |
| Mindrift | Reported to use Payoneer |
| Pareto AI | Reported to use PayPal |
> pic: d5-p011-009.webp | Setting up a payout method in your own name.
- AI training income is usually self-employed income. UK: register for Self Assessment with HMRC and keep records. Elsewhere: check your local rules.
## Part 7. Location rules: no VPN, proxy, RDP or fake numbers
- Each platform accepts workers from certain countries only, and checks your ID country, internet location (IP), phone number and bank country. They must all match.
- Outlier's policy forbids using a VPN to hide that you're in a restricted country; Mercor asks you to turn VPNs off for interviews. A remote desktop (RDP) or proxy to appear elsewhere breaks the same rules.
> simple: Be where you are. Use your own number, ID and bank. Fake locations get accounts closed and pay held back.
> pic: d5-p013-010.webp | Why we don't use a proxy, RDP or fake numbers.
| Platform | UK | Nigeria | Where to check |
| Mercor | Yes (roles may set limits) | Yes (roles may set limits) | Each job post |
| micro1 | Global; roles may set limits | Global; roles may set limits | Each job post |
| Outlier | On its country list | Not on its country list | Outlier's working location policy |
| Handshake AI | Asks about work authorisation | See "International fellows" | Handshake AI help |
| Others (Mindrift, Pareto, OpenTrain, RWS TrainAI) | Check each site | Reported as open | Each site's FAQ |
> note: Checked November 2026. Lists change, so always check each platform's own page. If a platform doesn't accept your country, move on: there are many others.
## Part 8. Account security
- Strong, different passwords (a password manager helps) and two-step verification everywhere.
- Never share your login, OTP codes or ID with anyone, including tutors or classmates. One account per person; never let someone else work on yours.
- Beware messages offering "approved accounts" or "guaranteed jobs" for money.
## Must-know short version
- Laptop + latest Chrome; no phone browser for interviews. Light in front, eye-level camera, headphones with mic.
- Extensions off: VPN, ad blockers, privacy tools. Internet 10+ down, 3+ up, backup data.
- Own phone number in your name, in your country; never share OTPs. Professional email with two-step verification.
- Valid own ID, sharp photo, 4 corners. Names match everywhere. Payment in your name.
- No VPN, proxy, RDP or fake details. Apply where your country is accepted.`,
    homework: ["Complete every item on the setup checklist.", "Do a 2-minute test recording in your interview corner and watch it back.", "Write down which platforms accept your country."],
  },
  {
    n: 6, title: "Account Creation on Every Platform", short: "Accounts", photo: "computer", minutes: 60,
    goal: "Create complete, honest accounts on the platforms that accept your country, and track every application.",
    practice: [["Sign-up guides", "#/setup/accounts"], ["Application tracker", "#/setup/tracker"], ["Platform pathway", "#/pathway"]],
    body: `## Part 1. The 6 steps every platform uses
1. Sign up with email (or Google).
2. Verify your email and phone.
3. Profile + CV: upload your PDF CV and check every field.
4. ID check: your own valid ID; sometimes a selfie.
5. Tests or interview.
6. Payment setup (often after you're accepted).
- Have ready: CV as PDF (Firstname_Lastname_CV.pdf), LinkedIn link, phone and email, your own ID, a laptop with the latest Chrome and a tested camera and mic.
> careful: One account per person, per platform. Never make a second account, share an account, or let anyone else work on yours.
## Part 2. Mercor
1. Go to work.mercor.com, click Sign up and use your professional email or Google. Verify your email (check spam).
2. Upload your CV (PDF); Mercor fills in your profile. Check and fix every field by hand.
3. Add LinkedIn, location and availability (hours per week).
4. Explore jobs: search for your 3 roles and read each post fully, then Apply.
5. Take the free practice interview first (Assessments tab), then the AI interview for each role type, then any assessments.
6. Watch your email for an offer: accept → contract → ID → payment → onboarding.
> pic: d6-p003-000.webp | Creating a Mercor account.
## Part 3. micro1
1. Go to micro1.ai, open the jobs or experts page and choose a role that matches your skill.
2. Create your account and upload your CV.
3. Choose one core skill, your strongest real skill; you'll be interviewed on it.
4. Use the Interview Prep tool and watch the short demo.
5. Take the AI interview with Zara, micro1's AI recruiter: field questions plus scenarios, with a short data or coding exercise for some roles.
6. If you don't pass, ask for feedback. If matched, complete onboarding, ID and payment.
> pic: d6-p004-001.webp | micro1: choose your strongest core skill.
## Part 4. Workada
Apply on workada.com with your details, LinkedIn and CV. If shortlisted you get a real interview, then onboarding and training, then a project team with a team lead and weekly check-ins. Pay is per approved task or project. It doesn't list eligible countries publicly, so check before applying.
> pic: d6-p005-002.webp | Applying on Workada.
## Part 5. Handshake AI
1. Go to the Handshake AI Fellowship page and sign up with email or Google (connecting a school is optional).
2. Verify your phone with the code sent by text and answer the work authorisation questions honestly.
3. Complete your expertise and profile; upload your CV as a PDF under 50 MB; accept the terms and contractor agreement.
4. Complete identity verification and Stripe payout setup while you wait for a project invitation by email.
> pic: d6-p006-003.webp | Handshake AI: verify your phone and answer work authorisation honestly.
> careful: Handshake asks about US work authorisation. International applicants should read the "International fellows" help article first. Never tick "Yes" if it isn't true.
## Part 6. Outlier
1. Check the country list first (Outlier's working location policy).
2. Sign up on outlier.ai, upload your CV and link your LinkedIn.
3. Verify your ID through Persona (about 5–10 minutes; review can take 1–2 days). The ID must be from the country you work in.
4. Choose your strongest 5–10 real skills, then take short video skill screenings.
> pic: d6-p007-004.webp | Outlier onboarding: country check, ID, real skills.
> simple: Check country. Sign up. ID. Real skills only. Pass screenings.
## Part 7. Other platforms
| Platform | What it is | Notes |
| Mindrift | AI tutor and writing tasks | Reported to pay via Payoneer |
| Pareto AI | AI data tasks | Mostly written assessments; reported to pay via PayPal |
| OpenTrain AI | Freelance marketplace for AI training | You set your own rate |
| RWS TrainAI | AI data and language tasks | Sign up, train, then match to tasks |
> careful: Never pay to get a job. Ignore anyone selling "verified accounts" or "guaranteed placements".
## Part 8. Keep a tracker, fix problems
One row per application: platform, date, role, status, next step. Check it for 10 minutes a day and follow up on anything waiting more than 2 weeks.
> pic: d6-p009-005.webp | An application tracker. Use the one in Get set up → Tracker.
| Problem | Fix |
| OTP code not arriving | Check signal, wait 2 minutes, resend; use a real mobile number |
| ID check failed | Retake the photo (flat, sharp, 4 corners, no glare); the name must match |
| "Not available in your country" | Accept it and use other platforms |
| Profile stuck "under review" | Wait the stated time, then contact support politely |
| Two accounts by mistake | Contact support to close one; never use both |
## Part 9. Search words and short bios
| Your role | Search words |
| Generalist | evaluator, writing, generalist, annotator |
| Education | education, tutor, maths, teacher |
| Finance | finance, accounting, tax |
| Legal | legal, law, lawyer |
| Coding | software, coding, Python, JavaScript |
| Data | data, SQL, analyst, statistics |
| Language | Hausa, language, translator, African languages |
> example: Short bio (2–3 lines): "AI training evaluator with 6 years in customer service. I follow detailed guidelines, check work carefully and write clear feedback."
## Part 10. Your first two weeks of applying
| Day | What to do |
| 1 | Mercor: sign up, profile, apply to 3 roles, practice interview |
| 2 | Mercor: first real AI interview (generalist) |
| 3 | micro1: apply, choose core skill, Interview Prep, demo |
| 4 | micro1: interview with Zara |
| 5 | Handshake AI and/or Outlier (if your country is accepted): sign up, ID |
| 6 | Workada or another platform: apply |
| 7 | Rest; update tracker |
| 8–10 | Mercor: specialist and language interviews; assessments |
| 11–12 | Outlier skill screenings / Handshake samples |
| 13–14 | Follow up anything waiting; improve your CV from feedback |
## Must-know short version
- 6 steps: sign up → verify → profile + CV → ID → tests/interview → payment.
- Mercor: CV upload, fix fields, apply, practice interview, AI interview, assessments, offer.
- micro1: pick one strongest core skill; Interview Prep and demo; Zara; ask for feedback if not passed.
- Handshake AI: phone code, honest work authorisation, CV PDF under 50 MB, ID + Stripe.
- Outlier: check country first; Persona ID; 5–10 real skills; video screenings.
- One account per person. Never pay to apply. Track everything.`,
    homework: ["Create accounts on at least 3 platforms that accept your country.", "Complete every profile field and upload your CV.", "Take the Mercor practice interview and watch the micro1 demo.", "Start your application tracker."],
  },
  {
    n: 7, title: "Assessments and Interviews", short: "Tests & interviews", photo: "language", minutes: 90,
    goal: "Know every assessment type, master the answer method and rehearse interviews until you're ready.",
    practice: [["AI recruiter interview from your CV", "#/interviews/live"], ["Interview playbook", "#/interviews/playbook"], ["Timed tests", "#/assessments"]],
    body: `## Part 1. Assessment types and how to pass them
| Assessment | What you do | How to pass |
| Preference rating | Pick the better of two AI answers | 6 checks; 1–3 sentence reason |
| Single rating | Score one answer (1–5 or 1–7) | Follow the rubric exactly; be consistent |
| Writing / rewriting | Write or fix an answer | Correct, complete, clear, right length and format |
| Prompt writing | Write a prompt that tests the AI | Task + reader + format + a tricky detail |
| Image labelling | Box and name objects | Tight boxes; correct labels from the list |
| Image to text | Describe a picture | Only what you see, in order, with details |
| Domain quiz | Questions in your field | Revise basics; read each question twice |
| Coding test | Fix or write code | Run it; test edge cases; explain the fix |
| Video screening | Short recorded answers on a skill | Main point, one example, clear close |
> pic: d7-p002-000.webp | A preference-rating assessment.
- Writing and rewriting: fix facts first, then clarity, then count words for the limit.
- Image to text: describe only what you can see, big things first, then details. No guessing.
- Coding: test normal inputs and edge cases (empty, zero, very large, wrong type); explain what fails, why and the fix.
- Domain quizzes: revise basics for 30 minutes; watch for "not", "always", "except".
> pic: d7-p003-001.webp | A rewrite question: fix facts first, then clarity, then the word limit.
> pic: d7-p003-002.webp | Image labelling: tight boxes; this one is too loose.
> pic: d7-p004-003.webp | Image to text: describe only what you can see.
> pic: d7-p004-005.webp | A coding assessment: run it, test edge cases, explain the fix.
> pic: d7-p005-006.webp | A video skill screening.
> careful: Don't use ChatGPT or other AI tools in assessments or interviews unless the instructions clearly allow it. Platforms check, and it can end your application.
## Part 2. The answer method
1. Main point first: answer the question in your first sentence.
2. A STAR example: Situation, Task, Action (most of your time), Result.
3. 60–90 seconds per answer.
4. No long silences: use a bridge phrase.
5. Close clearly: "That's my answer."
> pic: d7-p006-007.webp | Answer shape: Point → STAR → Close, in 60–90 seconds.
> example: "Tell me about a time you found a mistake others missed." "I check details carefully, and I once caught a costly error. At Brightline Telecoms, a customer's refund was set to go out twice. My job was to close the case. Before closing, I checked the payment record against the case notes, saw the duplicate, stopped it and told my supervisor. We saved the refund amount and added a check step for the team. That's my answer."
## Part 3. Bridge phrases
| Situation | Say |
| Need a moment to think | "Let me think of the best example." |
| Question unclear | "Just to check, do you mean…?" |
| Lost your place | "To come back to the main point…" |
| Interviewer cuts in too early | "I wasn't finished. To complete my answer…" |
| Don't know | "I haven't done that exactly, but here's how I would approach it…" |
## Part 4. How each platform interviews
| Platform | Format | Key tips |
| Mercor | AI interviewer, ~20 min, camera on, once per type | Free practice first; Chrome on laptop; no AI tools; up to 3 retakes, visible; keep questions confidential |
| micro1 | Zara: field + scenario questions; data or coding exercise for some roles | Strongest core skill; Interview Prep; demo; ask for feedback if not passed |
| Workada | Real interview, then training | Talk about detail, guidelines and teamwork |
| Handshake AI | Project-based selection; may ask for samples | Clean work samples; complete onboarding training carefully |
| Outlier | Short video skill screenings | Real skills only; main point first; one example |
> pic: d7-p010-009.webp | The AI interview screen.
> pic: d7-p010-010.webp | Zara, micro1's AI recruiter, asking a scenario question.
> example: Zara scenario: the shorter answer has a wrong fact; the longer one is correct but slightly over the word limit. "I'd prefer the longer, correct answer, but still mark it down for the limit. A factual error is more serious than a small length problem, because it can mislead the user. That's my answer."
## Part 5. Common questions and role questions
The interview playbook has 10 common questions and 2 role-specific questions for each of 12 roles, all with model answers. Practise them out loud, then do the AI recruiter interview built from your CV.
## Part 6. Common mistakes
- Long stories with no main point, or talking for 3+ minutes.
- Saying CV keywords you can't explain.
- Reading answers from ChatGPT (against the rules).
- Bad light, a noisy room or a phone browser.
- Using retakes after weak answers instead of for technical problems; sharing interview questions online.
## Part 7. Mock interview plan and interview day
1. Pick 5 questions (common + your role).
2. Record yourself on your laptop camera and score it: main point first, STAR, 60–90 seconds, no long silences, clear close.
3. Fix the weak parts and record again.
4. Take the free Mercor practice interview, then your first real interview.
> pic: d7-p016-011.webp | A mock interview scorecard: fix the ✘ items and record again.
- 30 minutes before: laptop charged and plugged in, latest Chrome, VPN and blockers off, camera and mic tested, light in front, quiet room, phone silent, water nearby, CV open to remind you (not to read from), backup data ready.
- After: note the hard questions (don't share them), update your tracker, ask for feedback if you don't pass, practise and keep applying.
## Must-know short version
- Test types: rating, writing, prompts, labelling, image to text, quizzes, coding, video screenings.
- Rating: 6 checks + exact reason. Labelling: tight boxes. Image to text: only what you see. Coding: run, test edge cases, explain the fix.
- Answer shape: Point → STAR → Close, 60–90 seconds, bridge phrases, no silences.
- Mercor: practice first; Chrome on laptop; no AI tools; retakes limited and visible. micro1: strongest core skill; Zara; ask for feedback.
- Rehearse with recordings before the real thing.`,
    homework: ["Do the mock interview plan with 5 questions, recorded.", "Do the AI recruiter interview from your CV here and fix the ✗ points.", "Take one real interview.", "Update your tracker."],
  },
];
export const dayByN = Object.fromEntries(DAYS.map((d) => [d.n, d]));
