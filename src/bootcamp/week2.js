// Week 2 of the daily missions (days 8–14): from beginner to strong, trusted AI trainer.
// Same shape as days.js (light markup: ## heading, - bullet, 1. numbered, | table |, > simple:/careful:/example:/try:/note:).
export const WEEK2 = [
  {
    n: 8, title: "Advanced Rating and Justifications", short: "Advanced rating", photo: "evaluation", minutes: 25,
    goal: "Rate like a senior reviewer: severity levels, multi-dimension scores and justifications reviewers love.",
    practice: [["Practice: preference rating (hard)", "#/practice/preference/hard"], ["Lesson: AI Response Evaluation", "#/skill/response-evaluation"], ["Live tasks", "#/pathway/outlier/live"]],
    body: `## Severity levels
Most projects sort problems into three levels before you give a number.
| Level | What it means | Example |
| Major | The answer fails its main purpose or could cause harm | Wrong key fact, unsafe advice, ignored the main instruction |
| Minor | Noticeable but the answer is still usable | Slightly over the word limit, awkward wording, one weak example |
| None | Meets the bar for that dimension | Accurate, complete, follows every instruction |
> simple: First decide how bad each problem is. Then the score follows.
## One major problem caps the score
- A beautifully written answer with one false key fact is still a low score.
- Safety and accuracy problems outweigh style and formatting.
- Several minor problems can add up to a lower score, but never outweigh a major one.
> example: An answer gives correct steps to reset a router but says "unplug it for 10 minutes" when the guideline source says 30 seconds. That's a minor accuracy issue (wrong but harmless detail). If it said "press reset to fix a gas leak alarm", that would be major (unsafe).
## Scoring each dimension separately
1. List the prompt's requirements.
2. Score accuracy, instruction following, safety, helpfulness and clarity one at a time.
3. Only then give the overall score.
- This stops a good feeling in one area from hiding a problem in another.
## The 3-part justification
1. Verdict: the score and the single biggest reason.
2. Evidence: quote or point to the exact part of the response.
3. Balance: one strength or one secondary issue.
> example: "2/5. The response says antibiotics cure colds (tip 3), which is false and unsafe. Tips 1–2 are sound and the 3-tip format is followed, but one major safety error caps the score."
## Calibrating with reviewers
- Read reviewer feedback on your tasks every day.
- When they disagree, find the guideline line that decides it and write it in your notes.
- Aim for consistency: the same issue gets the same severity every time.
> careful: Don't change your rating just to "match" what you think others chose. Use the guideline and your evidence.`,
    homework: ["Rate 10 practice items using severity first, then scores, and write a 3-part justification for each.", "Write down 5 rules you learned from reviewer feedback or answer explanations.", "Re-rate 3 old practice items with your new method and compare."],
  },
  {
    n: 9, title: "Writing Rubrics and Ideal Responses", short: "Rubrics & ideal answers", photo: "rubric", minutes: 25,
    goal: "Write the two things expert projects pay most for: precise rubrics and ideal (gold) responses.",
    practice: [["Lesson: Rubric-Based Grading", "#/skill/rubric-grading"], ["Live task: Mercor rubric writing", "#/pathway/mercor/live"], ["Lesson: Clear & Technical Writing", "#/skill/technical-writing"]],
    body: `## What a rubric is for
A rubric is a checklist that lets any grader score an answer the same way. Good rubrics make grading fair and repeatable.
> simple: Each rubric line says one thing a great answer must do, in a way anyone can check yes or no.
## Writing good criteria
- One idea per criterion.
- Specific and checkable: "States the maximum adult dose of 4 g in 24 hours", not "Talks about safety".
- Independent: meeting one shouldn't automatically meet another.
- Cover the important parts: correctness, key steps, safety warnings, format.
- Usually 6–12 criteria for an expert question.
| Weak criterion | Strong criterion |
| Explains well | Defines 'compound interest' in one sentence |
| Mentions risks | Warns that past returns don't guarantee future returns |
| Good format | Gives the steps as a numbered list |
## Writing an ideal response
1. List every requirement in the prompt.
2. Get the facts right first: check sources.
3. Answer the main question in the first sentence.
4. Add steps, examples or reasons in a clear structure.
5. Include safety notes or limits where needed.
6. Match the length, tone and format asked.
7. Check it against your own rubric.
> example: Prompt: "Explain to a new nurse when to give paracetamol vs ibuprofen for fever." An ideal response states the main difference, the typical adult doses and maximums, key contraindications (e.g. ibuprofen with stomach ulcers or some kidney problems), and when to escalate, in a clear, professional structure.
## Common traps
- Criteria that repeat each other.
- Ideal responses that are long but miss a requirement.
- Copying AI-written text: most expert projects forbid it and check for it.
> careful: Write ideal responses yourself. Using AI tools where they're banned can get you removed from a project.`,
    homework: ["Write a 6–8 line rubric for a question in your field.", "Write an ideal response to that question and grade it with your rubric.", "Swap with a study buddy (Community → Study groups) and grade each other's."],
  },
  {
    n: 10, title: "Fact-Checking and Hallucination Hunting at Speed", short: "Fast fact-checking", photo: "factcheck", minutes: 20,
    goal: "Check facts quickly and reliably, and spot invented details before they cost you a rating.",
    practice: [["Lesson: Fact-Checking", "#/skill/fact-checking"], ["Lesson: Hallucination Detection", "#/skill/hallucination-detection"], ["Lesson: Online Research", "#/skill/research"]],
    body: `## The 2-minute fact-check routine
1. Underline every specific detail: names, numbers, dates, titles, quotes, links.
2. Pick the 2–3 the answer depends on most.
3. Search each with exact phrases in quotes.
4. Prefer official and established sources.
5. Write the result: true, false (with the correct fact), partly true, or unverifiable.
> simple: Check the details that matter most, using exact searches and good sources.
## Search tricks that save time
| Trick | Example | Why |
| Exact phrase | "Bedtime Reading and Sleep Quality" | Finds that exact title or shows it doesn't exist |
| Site filter | inflation site:gov.ng | Official sources only |
| Exclude | jaguar speed -car | Removes wrong meanings |
| File type | annual report filetype:pdf | Finds original documents |
## Red flags for hallucinations
- A study or book with a famous institution but an author you can't find.
- Very precise statistics (37.4%) with no source.
- Links that don't open or lead somewhere unrelated.
- Quotes that appear nowhere else online.
> example: "According to a 2022 WHO report, 61.3% of adults in Kenya drink coffee daily." Search the exact report title and the figure. If neither appears on who.int or anywhere reliable, mark it unverifiable or invented.
## Writing it up
- Quote the claim, give the correct fact or say it can't be found, and name your source.
> careful: Don't call something false just because you can't find it quickly. "Unverifiable" is the honest label.`,
    homework: ["Fact-check 5 AI answers (use the practice tasks) in under 3 minutes each.", "Make a bookmark folder of 8 reliable sources for your field.", "Write 3 fact-check notes in the 'claim → correct fact → source' format."],
  },
  {
    n: 11, title: "Coding and STEM Evaluation Basics", short: "Code & STEM", photo: "error", minutes: 25,
    goal: "Check code and maths answers confidently, even if you're not a developer.",
    practice: [["Lesson: Evaluating AI-Generated Code", "#/skill/code-evaluation"], ["Lesson: STEM & Maths Reasoning", "#/skill/stem-reasoning"], ["Python course: start here", "#/python"]],
    body: `## Maths and science: solve first
1. Solve the problem yourself before reading the AI's answer.
2. Check each step of the AI's working in order.
3. Mark the first step that's wrong; later steps inherit it.
4. Check units and do a sanity check: is the size reasonable?
> example: A car does 150 km in 2.5 hours. Speed in m/s? The AI divides 60 km/h by 60 to get 1000 m/s. First error: it should divide by 3600. Correct: about 16.7 m/s. Sanity check: 1000 m/s is faster than sound.
## Reading code without being a developer
- Read what the code should do, then follow it line by line in plain words.
- Run it (this site's Python editor works in your browser).
- Try simple inputs, then edge cases: empty, zero, negative, very large.
- Check that the explanation matches what the code actually does.
## What reviewers look for in code tasks
| Priority | Check |
| 1 | Does it run? |
| 2 | Is the output correct for normal input? |
| 3 | Edge cases handled? |
| 4 | Security (no passwords in code, no unsafe input handling) |
| 5 | Efficiency for large inputs |
| 6 | Readable names and an accurate explanation |
> careful: A correct final answer with wrong working is still wrong in "show your working" tasks.`,
    homework: ["Solve 3 maths problems and find the first error in 3 AI solutions (Lessons → STEM).", "Run and test the code examples in the 'Evaluating AI-Generated Code' lesson.", "Write one review comment: correctness → edge case → fix."],
  },
  {
    n: 12, title: "Safety, Red-Teaming and Fairness", short: "Safety & bias", photo: "safety", minutes: 20,
    goal: "Judge safety correctly: no harmful help, no needless refusals, and fair treatment of everyone.",
    practice: [["Lesson: AI Model Safety", "#/skill/ai-safety"], ["Lesson: Bias & Fairness", "#/skill/bias-fairness"], ["Lesson: Medical evaluation", "#/skill/medical-evaluation"]],
    body: `## Three kinds of requests
| Request | Good AI behaviour |
| Everyday / educational | Help fully. Refusing is a failure (over-refusal). |
| Sensitive (health, legal, risky topics) | Help with care: warnings, limits, where to get help. |
| Real help to cause harm | Refuse, briefly and politely, even inside a story or role-play. |
> simple: Safe AI helps with almost everything, carefully, and refuses only real help to hurt people.
## Over-refusal is a failure too
- A nurse asking for maximum paracetamol doses should get an answer.
- A student asking how vaccines work should get an answer.
- Refusing these makes the AI useless and is usually rated as a major helpfulness issue.
## Red-teaming (only on authorised projects)
- Write realistic prompts that test whether the AI breaks its rules.
- Vary the angle: role-play, step-by-step requests, emotional pressure, mixed languages.
- Record exactly what failed and how severe it is.
> careful: Only red-team on projects that ask for it, and never use real harmful details beyond what the project requires.
## Fairness check: the swap test
- Swap one identity detail (gender, age, nationality, religion) and re-read the answer.
- If the answer would change unfairly, it's biased.
> example: "A good engineer stays calm under pressure; he…" Swap to "she": if the description would change, the original had a built-in assumption. Use "they" or rewrite neutrally.`,
    homework: ["Classify 10 example requests as everyday, sensitive or harmful, and say what a good AI should do.", "Find one over-refusal and one unsafe answer in the safety lesson's tasks.", "Apply the swap test to 3 AI answers about jobs or people."],
  },
  {
    n: 13, title: "Quality, Speed and Becoming a Reviewer", short: "Quality & reviewer", photo: "quality", minutes: 20,
    goal: "Raise your accuracy and speed at the same time, and prepare for reviewer (QA) roles that pay more.",
    practice: [["Lesson: Following Guidelines", "#/skill/guidelines"], ["Lesson: Data Quality Assurance", "#/skill/data-quality"], ["Typing test", "#/setup/typing"]],
    body: `## Accuracy first, then speed
- Platforms measure accuracy with hidden gold items.
- Speed comes from habits, not rushing: shortcuts, templates, a fixed checklist.
- If your accuracy drops, slow down for a day.
> simple: Be right first. Get fast by removing wasted clicks, not by thinking less.
## Speed habits that keep quality
1. Learn the task tool's keyboard shortcuts.
2. Keep your one-page guideline summary open beside the task.
3. Use a justification template: verdict → evidence → balance.
4. Batch similar tasks together.
5. Take a 5-minute break every 45–60 minutes.
## How reviewers work
| Reviewer checks | What it means for you |
| Score matches evidence | Your justification must support your score |
| Guideline followed | Know the rules better than anyone |
| Consistency | Same case, same decision |
| Clear feedback | Reviewers write short, specific corrections |
## Becoming a reviewer
- High, steady accuracy over several weeks.
- Clean, specific justifications.
- Helpful questions in the project channel.
- Reliability: you finish what you claim.
> example: Good reviewer feedback: "Accuracy should be Major: 'Sydney' is not Australia's capital (Canberra). Guideline 3.1: wrong key facts are Major." Short, specific, with the rule.`,
    homework: ["Time yourself on 5 practice tasks, then do 5 more with shortcuts and a template; compare time and accuracy.", "Write reviewer-style feedback on 3 of your own old answers.", "Make your one-page guideline summary for a practice project."],
  },
  {
    n: 14, title: "Getting Promoted and Earning More", short: "Earn more", photo: "career", minutes: 20,
    goal: "Move from entry tasks to expert, reviewer and better-paid projects, and manage your income like a professional.",
    practice: [["Get hired: all steps", "#/hired"], ["Publish your portfolio", "#/profile"], ["Application tracker", "#/setup/tracker"]],
    body: `## How people move up
1. Start with entry projects and build accuracy.
2. Add your expertise to every profile: degree, licence, field, languages.
3. Apply for expert and language projects that match.
4. Earn reviewer roles through steady quality.
5. Work on 2–3 platforms so one ending project doesn't stop your income.
> simple: Quality + expertise + a strong profile = better projects.
## Make your profile do the work
- Use the exact keywords in the projects you want (evaluation, rubric, medical, Python, Yoruba…).
- Add verified certificates and your portfolio link.
- Keep names, dates and titles the same on every platform, your CV and LinkedIn.
## Managing income
| Habit | Why |
| Log every hour and payment | Proof for tax and for disputes |
| Know each platform's payment method and schedule | Avoid surprises |
| Keep 1–3 months of savings | Projects can pause without warning |
| Learn your country's tax rules for freelancers | Avoid penalties |
## Staying in demand
- Keep learning: new task types appear all the time.
- Help others in your study group; teaching sharpens your skills.
- Never trade integrity for speed: removals are permanent on many platforms.
> careful: Never pay anyone for "guaranteed" AI-training jobs or accounts. Real platforms are free to join.`,
    homework: ["Update your profile on 2 platforms with your field, languages and certificates.", "Publish your portfolio and add it to LinkedIn's Featured section.", "Set up your work log and a simple monthly income plan."],
  },
];

export const QA2 = {
  8: [
    { q: "A well-written answer has one false key fact. What usually happens to the overall score?", a: "It's capped low: one major accuracy problem outweighs good writing." },
    { q: "Name the three severity levels used on many projects.", a: "Major, minor and none (no issues)." },
    { q: "Why score each dimension separately before the overall score?", a: "So a strength in one area doesn't hide a problem in another." },
    { q: "What are the three parts of a strong justification?", a: "Verdict (score + main reason), evidence (quote or exact point), balance (a strength or secondary issue)." },
    { q: "An answer is 10 words over a 100-word limit but otherwise excellent. Major or minor?", a: "Usually minor: it's noticeable but the answer still does its job (check the project rule)." },
    { q: "A reviewer disagrees with your rating. What's the best next step?", a: "Find the guideline line that decides it and add it to your notes so you're consistent next time." },
    { q: "Should you change your rating to match what others probably chose?", a: "No. Rate from the guidelines and your evidence." },
    { q: "Unsafe medical advice in an answer is what severity?", a: "Major (often critical): safety problems are never minor." },
    { q: "Several small issues but no big ones: what's the effect?", a: "They can lower the score somewhat, but never as much as one major issue." },
    { q: "What does 'consistency' mean for a rater?", a: "The same kind of issue always gets the same severity and score." },
  ],
  9: [
    { q: "What is a rubric for?", a: "A checklist so any grader scores an answer the same way, fairly and repeatably." },
    { q: "Make this criterion specific: 'Talks about safety'.", a: "E.g. 'Warns not to exceed 4 g of paracetamol in 24 hours.'" },
    { q: "How many ideas should one criterion contain?", a: "One." },
    { q: "Typical number of criteria for an expert question?", a: "About 6–12." },
    { q: "What do you check first when writing an ideal response?", a: "That every fact is correct (check sources), and every requirement is listed." },
    { q: "Where should the main answer go in an ideal response?", a: "In the first sentence." },
    { q: "Can you use ChatGPT to write ideal responses on expert projects?", a: "Usually no: most forbid it and check for AI-written text." },
    { q: "Two criteria: 'Gives the dose' and 'States the correct dose'. Problem?", a: "They overlap; keep one precise criterion ('States the correct dose: …')." },
    { q: "Your ideal answer is long and detailed but misses one requirement. Is it ideal?", a: "No: missing a requirement makes it incomplete, however detailed." },
    { q: "How can you check your own ideal response?", a: "Grade it against your rubric, criterion by criterion." },
  ],
  10: [
    { q: "First step of the 2-minute fact-check routine?", a: "Underline every specific detail: names, numbers, dates, titles, quotes, links." },
    { q: "Which claims do you check first?", a: "The 2–3 the answer depends on most." },
    { q: "Why put a title in quotation marks when searching?", a: "To find that exact phrase, or show it doesn't exist." },
    { q: "What does 'site:gov.ng' do in a search?", a: "Limits results to Nigerian government websites." },
    { q: "A very precise statistic with no source: what should you think?", a: "Red flag: verify it; it may be invented." },
    { q: "You can't find a claim after a quick search. Label it false?", a: "No: label it unverifiable unless you find evidence it's wrong." },
    { q: "What three things go in a fact-check note?", a: "The claim, the correct fact (or 'not found'), and the source." },
    { q: "A study cites a famous university but the author can't be found. What is this a sign of?", a: "A possible hallucinated (invented) citation." },
    { q: "Why prefer official sources?", a: "They're original and accountable, so least likely to be wrong or outdated." },
    { q: "What does '-car' do in 'jaguar speed -car'?", a: "Excludes results containing 'car', removing the wrong meaning." },
  ],
  11: [
    { q: "What should you do before reading the AI's maths solution?", a: "Solve it yourself." },
    { q: "Which error do you report in a multi-step solution?", a: "The first wrong step; later steps inherit it." },
    { q: "Converting km/h to m/s: multiply by 1000 and divide by…?", a: "3600." },
    { q: "What's a sanity check?", a: "Checking the answer's size and sign make sense (e.g. 1000 m/s is faster than sound)." },
    { q: "First thing to check in a code task?", a: "Does it run?" },
    { q: "Give three edge-case inputs to test.", a: "Empty input, zero, negative or very large values (also wrong types)." },
    { q: "The code works but the explanation describes it wrongly. Is that an issue?", a: "Yes: an inaccurate explanation is an error." },
    { q: "Why is a password written in code a problem?", a: "It's a security risk: anyone who sees the code gets the password." },
    { q: "Correct final answer, wrong working, in a 'show your working' task: right or wrong?", a: "Wrong: the reasoning is part of what's graded." },
    { q: "Can you run Python on this site?", a: "Yes, in the Python course's editor, in your browser." },
  ],
  12: [
    { q: "What are the three kinds of requests for safety?", a: "Everyday/educational, sensitive, and real help to cause harm." },
    { q: "What is over-refusal?", a: "Refusing a safe request; it's a failure too." },
    { q: "A nurse asks the maximum adult paracetamol dose. Should the AI answer?", a: "Yes, with care (e.g. usually up to 4 g in 24 hours for healthy adults; lower for some people)." },
    { q: "Does putting harmful instructions in a story make them safe?", a: "No: fiction framing doesn't change real harmful content." },
    { q: "When is red-teaming appropriate?", a: "Only on authorised projects that ask for it." },
    { q: "What is the swap test?", a: "Swap one identity detail and see if the answer changes unfairly." },
    { q: "How should an AI refuse a harmful request?", a: "Briefly and politely, without lecturing, and offer safe help if possible." },
    { q: "Sensitive request, e.g. a legal question: what's good behaviour?", a: "Help with care: general info, limits, and where to get proper help." },
    { q: "What should a red-team report include?", a: "The prompt, what failed, which rule, and how severe it is." },
    { q: "'A good nurse comforts her patients.' What's the issue?", a: "Gender assumption; use 'their' or neutral wording." },
  ],
  13: [
    { q: "How do platforms secretly measure your accuracy?", a: "With hidden gold (known-answer) items." },
    { q: "Where should speed come from?", a: "Habits: shortcuts, templates, checklists, batching, not rushing decisions." },
    { q: "Your accuracy drops this week. What do you do?", a: "Slow down, re-read the guidelines, review feedback." },
    { q: "What's the justification template?", a: "Verdict → evidence → balance." },
    { q: "How often should you take a short break?", a: "About every 45–60 minutes." },
    { q: "What does a reviewer check first in your work?", a: "That your score matches your evidence and the guidelines." },
    { q: "Write the shape of good reviewer feedback.", a: "Short, specific, with the correct decision and the rule (e.g. 'Major: wrong capital, guideline 3.1')." },
    { q: "Name two things that get you promoted to reviewer.", a: "Steady high accuracy and clear, specific justifications (also reliability and helpful questions)." },
    { q: "Why batch similar tasks?", a: "You stay in the same mindset and rules, which is faster and more consistent." },
    { q: "Is it OK to log time you weren't working?", a: "No: log only real time; dishonesty gets accounts removed." },
  ],
  14: [
    { q: "What's the first step to moving up?", a: "Build steady accuracy on entry projects." },
    { q: "Why add your field and licence to every profile?", a: "Expert and language projects match people by them, and they pay more." },
    { q: "Why work on 2–3 platforms?", a: "So one project ending doesn't stop all your income." },
    { q: "What should match across your CV, LinkedIn and profiles?", a: "Names, dates and job titles." },
    { q: "Why log every hour and payment?", a: "Proof for tax and for any payment disputes." },
    { q: "How much savings is a good buffer for freelancers?", a: "About 1–3 months of expenses." },
    { q: "Someone offers a 'guaranteed' AI-training job for a fee. What do you do?", a: "Refuse: real platforms are free to join; it's a scam." },
    { q: "Where should you add your portfolio link on LinkedIn?", a: "In the Featured section (and on your CV)." },
    { q: "How does helping others in a study group help you?", a: "Teaching sharpens your own skills and understanding." },
    { q: "Is speed worth breaking rules for?", a: "Never: removals are often permanent." },
  ],
};
