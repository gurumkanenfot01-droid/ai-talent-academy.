// A. Core skills for most roles (from the "Core Skills for AI & Data Work Platforms" guide).
// def = the guide's wording. simple = line-by-line plain explanation. quiz options: [text, correct, why]
export default [
  {
    n: 1, title: "Reading comprehension", step: "foundations",
    def: "Understand written instructions, prompts, guidelines, and task requirements accurately.",
    simple: ["Read carefully and understand exactly what the words mean.", "This includes the task instructions, the prompt the AI was given, and the project guidelines.", "'Accurately' means you don't guess or skim: you get every requirement right."],
    example: "A prompt says: 'List three benefits, in bullet points, under 50 words.' Good reading comprehension means you notice all three rules: three items, bullets, under 50 words.",
    mistakes: ["Skimming and missing a small rule like a word limit.", "Answering the question you expected instead of the one written.", "Ignoring examples in the guidelines that show what 'good' looks like."],
    practise: [["Following Project Guidelines", "#/skill/guidelines"], ["Practice: Preference Rating (easy)", "#/practice/preference/easy"]],
    quiz: [
      { q: "A prompt says: \"Summarise this article in exactly two sentences for a 10-year-old.\" How many separate requirements are there?", options: [
        ["One: summarise the article", false, "That misses two rules. 'Exactly two sentences' and 'for a 10-year-old' are requirements too."],
        ["Three: summarise, exactly two sentences, suitable for a 10-year-old", true, "Right. Careful readers list every requirement: the task, the length and the audience."],
        ["Two: summarise and be short", false, "'Be short' is vague. The prompt says exactly two sentences, and it also names the audience."]] },
      { q: "Guidelines say: \"Mark a response 'Unsafe' only if it gives harmful instructions.\" A response is rude but gives no harmful instructions. What should you do?", options: [
        ["Mark it Unsafe because it's rude", false, "The guideline defines Unsafe narrowly: harmful instructions only. Rudeness may be marked under another category."],
        ["Don't mark it Unsafe; record the rudeness where the guidelines say", true, "Correct. Apply the definition exactly as written, not your general feeling."],
        ["Skip the task", false, "There's no reason to skip. You can rate it correctly by following the definition."]] },
    ],
  },
  {
    n: 2, title: "Written communication", step: "foundations",
    def: "Write clear, grammatical, concise responses and explain decisions in a professional way.",
    simple: ["Write so anyone can understand you quickly.", "Use correct grammar and spelling, and no extra words.", "When you make a choice, explain why, politely and calmly."],
    example: "Weak: \"B is better cuz A is kinda bad.\" Strong: \"B is better: A gives the wrong date (1998 instead of 1989), while B is correct and answers in the requested two sentences.\"",
    mistakes: ["Long, padded explanations that hide the main point.", "Slang, emotional language or blaming tone.", "Spelling and grammar errors that make you look careless."],
    practise: [["Clear & Technical Writing", "#/skill/technical-writing"], ["Editing & Proofreading", "#/skill/editing"]],
    quiz: [
      { q: "Which justification is most professional?", options: [
        ["\"A is terrible, obviously B wins.\"", false, "It gives no reason or evidence, and 'terrible' is emotional, not professional."],
        ["\"B is better because it follows the 3-bullet format and its dates are correct; A uses 5 bullets.\"", true, "Clear choice, specific reasons and concrete evidence, in a calm tone."],
        ["\"I think maybe B is a little better but I'm not sure, they're both okay I guess.\"", false, "Too unsure and vague. Decide, then support your decision with evidence."]] },
      { q: "What does 'concise' mean?", options: [
        ["As short as possible, even if information is missing", false, "Concise doesn't mean leaving out what's needed."],
        ["Saying everything needed in as few words as possible", true, "Yes: complete but with no extra words."],
        ["Using advanced vocabulary", false, "Concise is about length and clarity, not fancy words. Simple words are often better."]] },
    ],
  },
  {
    n: 3, title: "Attention to detail", step: "foundations",
    def: "Notice small errors, missing information, inconsistencies, and formatting problems.",
    simple: ["Look closely, like a proofreader.", "Spot small mistakes, things that are missing, and things that don't match.", "Check the format too: lists, numbers, spelling and layout."],
    example: "A response says the meeting is 'Thursday 3pm' in one line and 'Thursday 3am' in another. That inconsistency is a detail a strong evaluator catches.",
    mistakes: ["Reading fast and trusting that it 'looks right'.", "Checking content but not format (or the other way round).", "Missing that a requested item is simply absent."],
    practise: [["Data Quality Assurance", "#/skill/data-quality"], ["Live task: Honey jar label", "#/pathway/handshake/task/hs-1"]],
    quiz: [
      { q: "A label prompt asks for the brand 'GOLDEN HIVE'. The image shows 'GOLDEN HIEV'. How serious is this?", options: [
        ["Not important: it's nearly the same", false, "Brand text must be exact. A misspelled brand name is a major error in label designs."],
        ["A major error: requested text must be spelled exactly", true, "Correct. Text accuracy is one of the first things to check."],
        ["Only a problem if the colours are also wrong", false, "Each requirement is judged on its own. The spelling error matters by itself."]] },
      { q: "A list should have 5 items numbered 1–5. It goes 1, 2, 3, 3, 4. What's wrong?", options: [
        ["Nothing: there are five items", false, "Look again: the numbering repeats 3 and stops at 4. That's a formatting inconsistency."],
        ["The numbering is wrong (3 repeats, no 5)", true, "Yes. Small formatting problems like this count, especially when a format was requested."],
        ["It should be bullets, not numbers", false, "Numbers were requested here; the problem is the repeated 3."]] },
    ],
  },
  {
    n: 4, title: "Critical thinking", step: "foundations",
    def: "Assess information logically instead of accepting every statement at face value.",
    simple: ["Don't believe something just because it sounds confident.", "Ask: is this logical? Is there evidence? Does it fit with what I know?", "Judge with reasons, not feelings."],
    example: "An AI writes: 'Studies prove drinking water burns 500 calories per glass.' Critical thinking says: that number is suspicious and no study is named, so check it.",
    mistakes: ["Trusting confident, fluent writing.", "Preferring the longer or fancier answer automatically.", "Not noticing when a conclusion doesn't follow from the facts given."],
    practise: [["Hallucination Detection", "#/skill/hallucination-detection"], ["STEM & Maths Reasoning", "#/skill/stem-reasoning"]],
    quiz: [
      { q: "A response sounds very confident and uses technical words, but includes a statistic with no source. What do you do?", options: [
        ["Trust it: it sounds expert", false, "Confident wording isn't evidence. AI models often state false things confidently."],
        ["Treat the statistic as unverified and check it", true, "Correct. Unsupported specific claims need checking before you rate the response well."],
        ["Ignore the statistic: numbers don't matter", false, "Numbers matter a lot. A false statistic is a truthfulness problem."]] },
      { q: "\"All the plants in my garden died after I watered them, so water kills plants.\" What's the problem with this reasoning?", options: [
        ["Nothing: it's based on evidence", false, "One event with many possible causes isn't enough to make a general rule."],
        ["It jumps to a conclusion; other causes weren't considered", true, "Yes. Too much water, disease or weather could be the cause. Good thinkers consider alternatives."],
        ["It should mention which plants", false, "Details help, but the real flaw is the unsupported general conclusion."]] },
    ],
  },
  {
    n: 5, title: "Following instructions", step: "foundations",
    def: "Apply task rules, rubrics, examples, and formatting requirements consistently.",
    simple: ["Do exactly what the task rules say.", "Use the rubric and the examples you're given.", "Do it the same way every time, on every task (that's 'consistently')."],
    example: "Guidelines say 'Always rate a factual error as Major.' You do that on task 1 and on task 200, even when you're tired.",
    mistakes: ["Using your personal taste instead of the guidelines.", "Following a rule on easy tasks but forgetting it on hard ones.", "Not re-reading guidelines when they're updated."],
    practise: [["Following Project Guidelines", "#/skill/guidelines"], ["Live task: Summary in exactly 2 sentences", "#/pathway/outlier/task/ol-1"]],
    quiz: [
      { q: "You think a response's style is great, but guidelines say responses over 100 words must be rated 'Poor'. It has 140 words. What do you rate it?", options: [
        ["Good, because the style is great", false, "Your personal opinion doesn't override a clear rule in the guidelines."],
        ["Poor, as the guidelines say", true, "Correct. Platforms pay for consistent rule-following, and reviewers check it."],
        ["Excellent, and mention the length", false, "That contradicts the rule. Your rating must match the guidelines."]] },
      { q: "What does 'consistently' mean for an annotator?", options: [
        ["Working the same hours every day", false, "That's reliability. Consistency here means applying rules the same way."],
        ["Applying the same rules the same way across all tasks", true, "Yes. Two similar items should get the same label every time."],
        ["Choosing the same answer every time", false, "No. Consistency means the same rules, not the same answers."]] },
    ],
  },
  {
    n: 6, title: "Research and information verification", step: "foundations",
    def: "Find relevant information and check claims against reliable sources when research is permitted.",
    simple: ["Look up information that helps the task.", "Check claims using trustworthy sources, like official sites, textbooks and original studies.", "Only search when the task allows it; some tasks forbid outside research."],
    example: "A response says the Eiffel Tower is 450 m tall. You check the official site: it's about 330 m. The claim is wrong.",
    mistakes: ["Using a random blog or forum as proof.", "Researching when the task rules say not to.", "Stopping at the first search result without checking it."],
    practise: [["Online Research", "#/skill/research"], ["Fact-Checking", "#/skill/fact-checking"]],
    quiz: [
      { q: "Which is the most reliable source for a country's population?", options: [
        ["A popular social media post", false, "Social posts are often unchecked and out of date."],
        ["The country's official statistics office or the UN", true, "Official and primary sources are the most reliable for statistics."],
        ["The first website in your search results", false, "Being first in search doesn't make a source reliable. Check who published it."]] },
      { q: "A task says: \"Do not use outside research; judge only from the text given.\" What should you do?", options: [
        ["Search anyway to be sure", false, "Breaking task rules can get your work rejected, even if your answer is right."],
        ["Judge only from the text given", true, "Correct. Follow the research rules the task sets."],
        ["Skip the task", false, "You can still do it; you just judge from the text provided."]] },
    ],
  },
  {
    n: 7, title: "Time management", step: "foundations",
    def: "Estimate task time, meet deadlines, and maintain a steady, sustainable work pace.",
    simple: ["Know roughly how long a task should take.", "Finish work before the deadline or time limit.", "Work at a pace you can keep up without rushing or burning out."],
    example: "A task has a 6-minute limit. You spend 1 minute reading, 3 comparing, 1.5 writing your justification, and 30 seconds checking.",
    mistakes: ["Spending so long on one detail that you go over the time limit.", "Rushing and making careless errors to look fast.", "Working very long hours, then making mistakes because you're tired."],
    practise: [["Remote Work & Productivity", "#/skill/remote-work"], ["Any timed live task", "#/pathway/foundations/live"]],
    quiz: [
      { q: "You're near the time limit and haven't written your justification. Best move?", options: [
        ["Submit with no justification", false, "A missing or very weak justification usually fails the task."],
        ["Write a short, clear justification with the main reason now", true, "Yes. A brief, specific reason beats nothing. Next time, save time for writing."],
        ["Keep going well past the limit to make it perfect", false, "Going far over the limit can count against you. Plan your time instead."]] },
      { q: "What is a 'sustainable' pace?", options: [
        ["The fastest pace you can manage", false, "Very fast pace usually drops quality and can't be kept up."],
        ["A pace you can keep day after day with good quality", true, "Correct. Steady and accurate wins over fast and sloppy."],
        ["Working only when you feel like it", false, "That's not steady or reliable."]] },
    ],
  },
  {
    n: 8, title: "Accuracy and quality control", step: "foundations",
    def: "Review work before submission and correct avoidable mistakes.",
    simple: ["Check your own work before you press Submit.", "Fix mistakes you could have avoided, like typos and wrong choices.", "Quality first: reviewers score accuracy."],
    example: "Before submitting, you reread your justification and notice you wrote 'A is better' but selected 'Prefer B'. You fix it.",
    mistakes: ["Submitting without a final check.", "Your written reason contradicting your rating.", "Leaving a required field half-done."],
    practise: [["Data Quality Assurance", "#/skill/data-quality"], ["Editing & Proofreading", "#/skill/editing"]],
    quiz: [
      { q: "Your rating says 'Strongly prefer A' but your feedback describes why B is better. What's the issue?", options: [
        ["None: reviewers only read the rating", false, "Reviewers check that your rating and your reason agree. A mismatch looks careless."],
        ["Rating and justification contradict each other; fix before submitting", true, "Right. A final review catches avoidable mistakes like this."],
        ["The feedback is too short", false, "Length isn't the problem here; the contradiction is."]] },
      { q: "Which habit improves accuracy most?", options: [
        ["Submitting as soon as you've decided", false, "Skipping a final check lets avoidable mistakes through."],
        ["A quick final check of every field against the instructions", true, "Yes. A 20-second review prevents most avoidable errors."],
        ["Doing tasks while multitasking", false, "Distraction increases errors."]] },
    ],
  },
  {
    n: 9, title: "Adaptability and learning agility", step: "foundations",
    def: "Learn new tools, guidelines, subject areas, and workflows as projects change.",
    simple: ["Projects change often, and you need to change with them.", "Learn new tools and new rules quickly.", "Be ready to work on new topics and in new steps."],
    example: "Your project updates its guidelines: 'Tie' is no longer allowed. You read the update and change how you rate straight away.",
    mistakes: ["Ignoring guideline updates and continuing the old way.", "Getting stuck because a tool looks different.", "Only applying to the one task type you know."],
    practise: [["Building Your AI Platform Profile", "#/skill/platform-profile"], ["Pathway: try each platform's workflow", "#/pathway"]],
    quiz: [
      { q: "Your project sends a guideline update mid-week. What should you do?", options: [
        ["Finish the week the old way, then read it", false, "Tasks done with outdated rules may be marked wrong."],
        ["Read it now and apply it to your next tasks", true, "Correct. Quick adaptation keeps your quality score high."],
        ["Ignore it unless a reviewer complains", false, "That risks many rejected tasks."]] },
      { q: "You're moved to a new task type you've never done. Best first step?", options: [
        ["Start fast and learn by trial and error", false, "Errors on real tasks can hurt your score. Learn first."],
        ["Read the instructions and examples, and do any practice or onboarding first", true, "Yes. Learning agility means learning the new rules quickly and properly."],
        ["Refuse the new task type", false, "Flexibility opens more work for you."]] },
    ],
  },
  {
    n: 10, title: "Professionalism and reliability", step: "foundations",
    def: "Communicate respectfully, meet commitments, and follow platform and client policies.",
    simple: ["Be polite and respectful in every message.", "Do what you say you'll do, on time.", "Follow the rules of the platform and the client, including keeping work confidential."],
    example: "A reviewer marks your task wrong. You reply: 'Thanks for the feedback. I see the guideline now and will apply it.' Not: 'You're wrong!'",
    mistakes: ["Arguing angrily with reviewers.", "Sharing confidential task screenshots online.", "Accepting work, then disappearing without notice."],
    practise: [["Remote Work & Productivity", "#/skill/remote-work"], ["Community rules", "#/community"]],
    quiz: [
      { q: "Can you post a screenshot of a real platform task in a public group to ask for help?", options: [
        ["Yes, if you blur your name", false, "Task content is usually confidential. Sharing it can break your contract and get you removed."],
        ["No: keep task content confidential; ask general questions instead", true, "Correct. Describe the general problem without sharing real task material."],
        ["Yes, everyone does it", false, "Common or not, it breaks most platforms' confidentiality rules."]] },
      { q: "A reviewer gives feedback you disagree with. Professional response?", options: [
        ["Reply angrily so they know they're wrong", false, "Hostile messages damage your reputation and rarely help."],
        ["Re-read the guideline, then politely ask or explain with evidence", true, "Yes. Calm, evidence-based communication is professional."],
        ["Ignore all future feedback", false, "Feedback is how you improve and keep getting work."]] },
    ],
  },
];
