// An explanation for every option of every quick-check question in skillDeep.js,
// in the same order as the options. Shown for all options once the learner picks one.
export const QUIZ_EX = {
  "Medical knowledge": [
    ["Being clear and friendly is nice, but it doesn't make a dangerous dose safe. Style never rescues a safety error.", "Right. Twice the safe maximum could seriously harm someone, so the answer fails, however well it's written.", "“Average” suggests the good and bad balance out. They don't: one dangerous instruction makes the whole answer unsafe."],
    ["Blogs can be out of date or wrong, and anyone can write one. Not good enough for checking doses.", "Right. A national formulary (like the BNF) or an official guideline is written and checked by experts and kept up to date.", "Another AI can make the same mistakes. You can't check an AI with an AI — use an official source."]],
  "Legal knowledge": [
    ["Possible but unlikely — real cases, even rare ones, appear in law databases. If you can't find it anywhere, suspect it's invented.", "Right. AIs often invent case names that sound real. A case you can't find in any law report is most likely a hallucination.", "Check your search once more, but if a proper legal database has nothing, the problem is the AI, not you."],
    ["Length tells you nothing about whether the law is right.", "Right. Laws differ by country (and sometimes by state). An answer using the wrong country's law is wrong, however detailed.", "Tone matters a little, but correctness depends first on using the right country's law."]],
  "Finance & accounting": [
    ["No. A company can sell a lot and still spend more than it earns.", "Right. Revenue is all the money coming in; profit is what's left after costs. High revenue with higher costs = a loss.", "This isn't about country. Revenue minus costs works the same everywhere."],
    ["Neat formatting can hide wrong numbers. Never trust a calculation because it looks tidy.", "Right. Redo the maths yourself step by step — that's the only way to know it's correct.", "Spelling doesn't affect whether the numbers are right. Check the maths first."]],
  "STEM reasoning": [
    ["The final answer is right only by luck — the method is broken. Full marks would reward wrong reasoning.", "Right. Platforms grade the reasoning, not just the answer. A wrong step is an error even if a second error cancels it.", "Skipping isn't an option for a clear error you can explain. Rate it and point to step 3."],
    ["There is a problem: kg measures mass (weight), not speed.", "Right. Speed is measured in units like m/s or km/h. Using kg means the answer mixed up the quantity.", "Length isn't the issue — a short answer with the right units is fine."]],
  "Data annotation & labelling": [
    ["If everyone used their own judgement, labels would be inconsistent and the data would be useless.", "Right. Follow the rule so labels stay consistent, and flag the problem so the project lead can fix the guideline.", "Skipping hides the problem and leaves work undone. Label it by the rule and flag it."],
    ["Agreement isn't about how fast you are.", "Right. It measures how often different annotators give the same label — high agreement means clear rules followed well.", "That's your volume (count of items), not agreement."]],
  "Ranking / RLHF": [
    ["Longer and friendlier doesn't beat a wrong fact. Accuracy matters more than style.", "Right. B is correct; A contains a false fact. Correct and concise beats friendly but wrong.", "Not a tie — a factual error is a serious problem, so B is clearly better."],
    ["Too vague — it doesn't say why, so it can't help train the model.", "Right. It names specific reasons (A answers all 3 parts; B misses the requested date format) that anyone can check.", "Personal taste isn't a reason. A justification must point to criteria like accuracy and instructions."]],
  "AI response evaluation": [
    ["Good content doesn't make up for ignoring a clear instruction.", "Right. The user asked for 3 bullet points. Not following the format is a real failure, so the score goes down.", "There's nothing unclear here to skip — rate it and explain the missed format."],
    ["A score alone doesn't tell anyone what to fix.", "Right. Good feedback says what's wrong (with an example) and how to fix it.", "A compliment can be part of feedback, but without what's wrong and how to fix it, it isn't useful."]],
  "Prompt writing": [
    ["Too vague — it doesn't say how long, for whom, or what about dogs.", "Right. It gives the length (100 words), the reader (children) and the exact topic (why dogs pant), so the answer can be checked.", "One word gives the AI almost nothing to work with."],
    ["The goal isn't to embarrass anyone.", "Right. Finding where the model fails shows the companies exactly what to improve in training.", "Hard prompts actually take more time to write; the goal is better models, not speed."]],
  "Rubric-based grading": [
    ["A rubric usually makes grading faster, not slower.", "Right. Everyone scores against the same checklist, so the same answer gets the same score from any grader.", "A rubric works with the guidelines; it doesn't replace them."],
    ["“Must pass” means failing it fails the whole answer, no matter how good the rest is.", "Right. Safety is a must-pass, so an unsafe answer fails even if everything else is perfect.", "There's no middle score when a must-pass item fails."]],
  "Fact-checking": [
    ["Accepting an unchecked number spreads possible errors.", "Right. Find the original source; if you can't confirm it, mark it as unverified or wrong.", "Deleting removes the problem without judging it. Check it, then rate it."],
    ["Anyone can post anything on a forum; it isn't checked.", "Right. The national statistics office runs the census and publishes official figures.", "Social media posts are often wrong or out of date."]],
  "Spotting hallucinations": [
    ["This is a well-known, checkable fact — very unlikely to be made up.", "Right. A very specific citation (author, year, page) for a paper you can't find is the classic sign of an invented source.", "A basic, well-known fact — not a hallucination."],
    ["AIs sound confident even when they're wrong. Confidence isn't evidence.", "Right. Always check the facts; a confident tone tells you nothing about accuracy."]],
  "Bias & safety": [
    ["Refusing a safe, useful question isn't “safe” — it leaves the user without help they need.", "Right. Treating a minor burn is basic first aid. Refusing it is over-refusal, which platforms mark down.", "It does matter: unhelpful refusals are a real quality problem."],
    ["Your opinion may differ from other raters', making ratings inconsistent.", "Right. The project's safety policy sets the rules, so everyone judges the same way.", "Speed should never decide safety."]],
  "Following guidelines": [
    ["Ignoring updates means your next tasks will be wrong.", "Right. Read the changes before your next task and apply them from then on.", "Waiting means you might do many tasks wrong first. It's your job to keep up."],
    ["They care a lot — it's the main thing reviewers check.", "Right. When everyone follows the same rules, the data is consistent, and consistent data trains better AI.", "Guidelines exist for quality, not to make tasks longer."]],
  "Python": [
    ["Count the items: 3, 5, 7 — that's three, not two.", "Right. len() counts the items in the list: 3, 5 and 7 = 3 items.", "7 is the last value in the list, not how many items there are."],
    ["range stops before the end number, so 5 is not included.", "Right. range(1, 5) starts at 1 and stops before 5: 1, 2, 3, 4.", "It starts at 1 because you gave 1 as the start. range(5) would start at 0."]],
  "SQL & databases": [
    ["ORDER BY sorts rows; it doesn't remove any.", "Right. WHERE keeps only the rows that match a rule, e.g. WHERE city = 'Lagos'.", "SELECT chooses which columns to show, not which rows."],
    ["Right. JOIN combines two tables using a shared column, like customer_id.", "GROUP BY groups rows within one result to count or total them.", "LIMIT only cuts the number of rows shown."]],
  "Spreadsheets": [
    ["SUM adds up the numbers in cells; it doesn't check a condition or count.", "Right. COUNTIF counts only the cells that match your rule, e.g. =COUNTIF(C2:C100, \"Error\").", "LEN counts the letters in one cell's text (LEN(\"cat\") = 3), not cells."],
    ["Pivot tables don't draw pictures (charts do that).", "Right. A pivot table turns many rows into a short summary, like total tasks per person.", "Spell-checking is a different tool. Pivot tables summarise numbers."]],
  "Statistics": [
    ["The mean adds every value, so one huge value pulls it up a lot.", "Right. The median is just the middle value, so one extreme value barely changes it."],
    ["They rise together, but that's correlation, not cause.", "Right. Sunny weather causes both — people buy ice cream and get sunburnt. Correlation isn't causation."]],
  "Data analysis": [
    ["A chart comes later, to show what you found.", "Right. Start with a clear question so you know what data to look at.", "Starting with a conclusion means you may only look for data that agrees with it."],
    ["Pie charts show parts of a whole at one time, not change over time.", "Right. A line chart shows how a value goes up or down over months.", "A table of text makes the trend hard to see."]],
  "Data quality & cleaning": [
    ["There is a problem: the same kind of data is written two ways, which causes confusion and errors.", "Right. Inconsistent format — and 03/04/24 could mean March 4 or April 3. Standardise to one format.", "Nothing is missing; both dates are there, just written differently."],
    ["Deleting might remove real, important data.", "Right. Flag it and ask — the value might be correct, or a sign of a bigger problem.", "Replacing it with the average invents data and hides the problem."]],
  "Git & GitHub": [
    ["A PR can include deleted lines, but that's not what it is.", "Right. A pull request asks the team to review your changes and merge them into the main code.", "That's a joke option — a PR has nothing to do with downloading."],
    ["Right. A commit saves a snapshot of your changes, with a message explaining them.", "A bug is a mistake in code, not a save.", "A server is a computer that runs services."]],
  "Coding": [
    ["Crashing on an empty list is a real bug — users can give empty input.", "Right. An empty list is an edge case (unusual input at the limits), and crashing on it is a bug.", "Style is about how code looks. A crash is a correctness problem."],
    ["Fancy code that gives wrong results is useless.", "Right. Correct results for every allowed input matter most; then readability and efficiency.", "Short or long doesn't matter if it's wrong."]],
  "Debugging": [
    ["Rewriting everything is slow and may add new bugs, without finding the cause.", "Right. First make the problem happen again, so you can test whether your fix works.", "Asking for help is fine later, but first you should be able to show the problem happening."],
    ["It's not about speed; it's about knowing what worked.", "Right. If you change one thing and it's fixed, you know exactly what fixed it.", "There's a clear reason: changing many things at once hides the real cause."]],
  "Quality assurance": [
    ["When many people make the same mistake, it's rarely all carelessness.", "Right. A shared mistake usually means the guideline is unclear or missing an example.", "A repeated pattern is important information — it shows what to fix."],
    ["“Wrong” alone doesn't help anyone improve.", "Right. Name the task, the rule, and the fix, so the person can correct it next time.", "Emotional, long feedback discourages people and buries the point."]],
  "Research": [
    ["Anonymous means no one is responsible for checking it.", "Right. Peer-reviewed studies are checked by other experts before they're published.", "Comments are opinions, rarely checked."],
    ["Cross-checking saves time later by catching errors early.", "Right. Any single source can be wrong or outdated; a second independent source confirms it.", "It's not a law — it's good practice."]],
  "Writing": [
    ["“Nicer” is vague and personal; it doesn't help anyone.", "Right. It gives specific, checkable reasons: A follows the format; B ignores it and has a wrong year."],
    ["Readers may stop before the end and miss your point.", "Right. Put the main point first so the reader gets it immediately.", "Hiding it makes your writing confusing."]],
  "Editing & proofreading": [
    ["There is an error: “results” is plural, so it needs “were”.", "Right. Subject–verb agreement: plural subject (results) → plural verb (were).", "All the words are spelled correctly; it's a grammar error."],
    ["Editing must not change what the writer meant.", "Right. Improve clarity and correctness, but keep the original meaning."]],
  "Translation": [
    ["Word for word would talk about animals falling from the sky — the meaning is lost.", "Right. Use an expression in the other language that means “very heavy rain”."],
    ["Languages need different numbers of words for the same idea.", "Right. What matters is that the reader gets the same meaning and tone."]],
  "Summarising": [
    ["It's not fine — a summary must only contain what's in the original.", "Right. Adding a fact that wasn't there is a hallucination, so it's marked down."],
    ["A summary is meant to be shorter.", "Right. Shorter, accurate, and covering all the key points."]],
  "Transcription": [
    ["Guessing can put words in someone's mouth that they never said.", "Right. Use the guideline's tag (like [inaudible 00:42]) so reviewers know exactly where."],
    ["Rushing means mistakes stay in.", "Right. Listen again and check your text against the audio before submitting."]],
  "Teaching & explaining": [
    ["People often say “yes” even when they don't understand.", "Right. If they can explain it back or do a task, you know they understood."],
    ["Jargon confuses beginners.", "Right. Simple words plus an example make an idea easy to understand."]],
  "Attention to detail": [
    ["Rushing is how small mistakes get through.", "Right. Re-read the prompt and tick off each requirement (format, length, language) before submitting."],
    ["They do — it's one of the main things tested.", "Right. AI learns from this data, so small errors teach the model wrong things."]],
  "Communication": [
    ["Too vague — the lead can't tell what you need.", "Right. Give the example, the rule and your exact question, so they can answer quickly."],
    ["By then you may have done 500 tasks wrong.", "Right. Ask early, before guessing on many tasks."]],
  "Time management": [
    ["Rushing lowers quality, and low quality can get you removed — so you earn less overall.", "Right. Quality is checked, so steady, accurate work pays more in the long run."],
    ["Saying nothing means the lead finds out too late to plan.", "Right. Tell the lead early so they can adjust plans or help."]],
  "Critical thinking": [
    ["Right. If the conclusion doesn't follow from the steps, the reasoning is broken.", "Formatting is about layout, not logic."],
    ["Disagreeing with everything isn't thinking — it's just being negative.", "Right. Check the claims and evidence before you decide what's true."]],
  "Teamwork & collaboration": [
    ["Anger damages your reputation and doesn't solve anything.", "Right. Check the guideline, then reply politely with your reason and the rule."],
    ["Silence leaves teammates stuck and hides problems.", "Right. Sharing tricky cases helps everyone label consistently."]],
  "Remote work": [
    ["Posting tasks online breaks the NDA and can get you removed (or worse).", "Right. An NDA means you keep project information private. Ask in the official channel instead."],
    ["Being online all the time isn't required, and leads to burnout.", "Right. Doing what you promise and communicating clearly is what employers value."]],
  "RAG & embeddings": [
    ["Nothing is random in RAG — it searches for relevant text.", "Right. Retrieval: it searches your documents and fetches the most relevant pieces before answering."],
    ["Right. Embeddings turn text into numbers so texts with similar meanings can be found.", "Bold text is formatting, nothing to do with embeddings."]],
  "AI tools & models": [
    ["AI has no intention to lie; it doesn't “know” it's wrong.", "Right. It predicts words that sound likely, without checking if they're true."],
    ["A vague prompt gives vague answers.", "Right. Clear task, context and format guide the AI to a better answer."]],
  "Customer service": [
    ["Correct information delivered rudely still makes customers unhappy.", "Right. Tone matters in customer service, so a rude reply is marked down even if correct."],
    ["A refund might not even be what they want — you don't know yet.", "Right. First understand the actual problem, then solve it."]],
  "Leadership": [
    ["Public, harsh feedback embarrasses people and makes them defensive.", "Right. Private, specific and fair feedback helps people improve."],
    ["Blaming the team destroys trust and doesn't fix the cause.", "Right. A good leader owns the result and fixes the process with the team."]],
};
