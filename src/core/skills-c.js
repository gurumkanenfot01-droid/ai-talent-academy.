// C. Technical and specialist skills that widen opportunities.
export default [
  {
    n: 21, title: "Spreadsheet skills", step: "more",
    def: "Use Excel or Google Sheets for sorting, filtering, formulas, data checks, and basic analysis.",
    simple: ["Work with tables of data in Excel or Google Sheets.", "Sort and filter rows, and use formulas like SUM and AVERAGE.", "Use them to check data and find simple patterns."],
    example: "=AVERAGE(B2:B20) gives the average score; a filter shows only rows where Status = 'Rejected'.",
    mistakes: ["Sorting one column without the others, which scrambles rows.", "Typing numbers as text so formulas fail.", "Overwriting original data instead of working on a copy."],
    practise: [["Spreadsheets (Excel / Google Sheets)", "#/skill/spreadsheets"]],
    quiz: [
      { q: "Which formula gives the average of cells B2 to B10?", options: [
        ["=SUM(B2:B10)", false, "SUM adds the numbers; it doesn't divide by how many."],
        ["=AVERAGE(B2:B10)", true, "Correct."],
        ["=COUNT(B2:B10)", false, "COUNT tells you how many numbers there are."]] },
      { q: "You sort only column A, and the other columns don't move. What happens?", options: [
        ["Rows get mixed up: names no longer match their data", true, "Yes. Always sort the whole table together."],
        ["Nothing important", false, "It breaks the link between each row's values."],
        ["The sheet is deleted", false, "It isn't deleted, but the data is now wrong."]] },
    ],
  },
  {
    n: 22, title: "Basic statistics and data literacy", step: "more",
    def: "Understand averages, percentages, distributions, sampling, charts, and common data-quality issues.",
    simple: ["Understand common numbers: averages and percentages.", "Know how data is spread out (distribution) and why a fair sample matters.", "Read charts correctly and spot data problems."],
    example: "Survey of 10 people: '80% love it' means 8 people. That's a tiny sample, so be careful about big claims.",
    mistakes: ["Confusing percentage points with percent.", "Trusting results from a tiny or biased sample.", "Reading a chart without checking whether its axis starts at zero."],
    practise: [["Statistics Basics", "#/skill/statistics"], ["Data Analysis with Python", "#/skill/data-analysis"]],
    quiz: [
      { q: "Scores: 2, 3, 3, 4, 100. Which describes a 'typical' score better?", options: [
        ["The mean (22.4)", false, "The single 100 pulls the mean up a lot."],
        ["The median (3)", true, "Yes. The median resists extreme values (outliers)."],
        ["The maximum (100)", false, "That's the largest value, not a typical one."]] },
      { q: "A claim is based on asking 5 friends. What's the main problem?", options: [
        ["The sample is too small and not random", true, "Correct. It may not represent everyone."],
        ["Five is too many", false, "It's far too few."],
        ["Nothing: friends are honest", false, "Honesty doesn't fix a small, biased sample."]] },
    ],
  },
  {
    n: 23, title: "Python fundamentals", step: "micro1",
    def: "Understand variables, data types, conditions, loops, functions, files, and basic debugging.",
    simple: ["Know the basic building blocks of Python.", "Variables store values; data types are kinds of values (text, numbers, lists).", "Conditions make choices, loops repeat, functions are reusable steps; read files and fix simple errors."],
    example: "for name in [\"Ada\", \"Kofi\"]:\n    print(\"Hello\", name)\nThis loop prints a greeting for each name.",
    mistakes: ["Wrong indentation.", "Mixing text and numbers ('5' + 5).", "Forgetting that range(3) gives 0, 1, 2."],
    practise: [["Python: Beginner to Advanced", "#/python"], ["Python Programming", "#/skill/python"]],
    quiz: [
      { q: "What does this print?\nx = 3\nif x > 2:\n    print(\"big\")\nelse:\n    print(\"small\")", options: [
        ["big", true, "3 is greater than 2, so the if-branch runs."],
        ["small", false, "The else only runs when x > 2 is False."],
        ["Nothing", false, "One of the branches always runs."]] },
      { q: "What is list(range(3))?", options: [
        ["[1, 2, 3]", false, "range starts at 0 and stops before 3."],
        ["[0, 1, 2]", true, "Correct."],
        ["[0, 1, 2, 3]", false, "The stop value, 3, isn't included."]] },
    ],
  },
  {
    n: 24, title: "Coding and debugging", step: "micro1",
    def: "Read code, trace errors, test solutions, and explain or improve simple programs; deeper roles may require advanced skills.",
    simple: ["Read code and understand what it does.", "Follow an error back to its cause, then test that your fix works.", "Explain the code simply or make it better. Some jobs need deeper skills."],
    example: "def is_even(n): return n / 2 == 0 looks fine, but is_even(4) gives False. Tracing it shows / should be %.",
    mistakes: ["Judging code by how it looks without running it.", "Testing only the easy case, not edge cases.", "Changing many things at once while debugging."],
    practise: [["Evaluating AI-Generated Code", "#/skill/code-evaluation"], ["Debugging", "#/skill/debugging"], ["Live: Code compare", "#/pathway/micro1/live"]],
    quiz: [
      { q: "average(nums) divides sum(nums) by len(nums). What input breaks it?", options: [
        ["[2, 4]", false, "That works: 6 / 2 = 3."],
        ["[] (an empty list)", true, "Yes: len([]) is 0, so it raises ZeroDivisionError. Always test edge cases."],
        ["[10]", false, "That works: 10 / 1 = 10."]] },
      { q: "Best first step when code throws an error?", options: [
        ["Read the error message and the line it points to", true, "Correct. The traceback tells you where to look."],
        ["Delete the function and start again", false, "You'd lose good code. Find the cause first."],
        ["Ignore it if it only happens sometimes", false, "Intermittent errors are real bugs."]] },
    ],
  },
  {
    n: 25, title: "SQL and database basics", step: "micro1",
    def: "Write simple queries to filter, sort, join, and summarise structured data.",
    simple: ["SQL is a language for asking questions of a database.", "Filter rows (WHERE), sort them (ORDER BY), combine tables (JOIN) and summarise (COUNT, AVG).", "Structured data means tables with rows and columns."],
    example: "SELECT name FROM students WHERE score >= 70 ORDER BY score DESC;\nThis lists students who passed, highest score first.",
    mistakes: ["Forgetting WHERE and changing every row in an UPDATE.", "Joining tables on the wrong column.", "Mixing up WHERE (filters rows) and HAVING (filters groups)."],
    practise: [["SQL & Databases", "#/skill/sql"], ["Python course: Module 19 Databases & SQL", "#/python"]],
    quiz: [
      { q: "Which clause filters rows?", options: [
        ["ORDER BY", false, "ORDER BY sorts."],
        ["WHERE", true, "Correct."],
        ["SELECT", false, "SELECT chooses columns."]] },
      { q: "What does SELECT COUNT(*) FROM orders; return?", options: [
        ["The number of rows in orders", true, "Yes."],
        ["Every order", false, "That would be SELECT * FROM orders."],
        ["The total price", false, "That would need SUM(price)."]] },
    ],
  },
  {
    n: 26, title: "Subject-matter expertise", step: "mercor",
    def: "Apply credible knowledge in a specialist field such as healthcare, law, finance, science, mathematics, or engineering.",
    simple: ["Use real, trustworthy knowledge from your field.", "Fields like medicine, law, money, science, maths or engineering.", "'Credible' means it's backed by training, experience or reliable sources."],
    example: "A nurse evaluating an AI answer notices that ibuprofen with an ACE inhibitor needs caution, which a non-expert might miss.",
    mistakes: ["Claiming expertise you can't show.", "Relying on memory for details that should be checked.", "Ignoring that rules differ between countries (law, medicine)."],
    practise: [["Evaluating AI Medical Information", "#/skill/medical-evaluation"], ["Legal Knowledge", "#/skill/legal-knowledge"], ["Finance & Accounting", "#/skill/finance-knowledge"], ["STEM & Maths Reasoning", "#/skill/stem-reasoning"]],
    quiz: [
      { q: "An expert task in your field contains a detail you're unsure about. Best action?", options: [
        ["Guess: you're the expert", false, "Experts verify uncertain details rather than guessing."],
        ["Check a reliable professional source before rating", true, "Correct. Credible expertise includes knowing when to check."],
        ["Skip the detail in your rating", false, "If it matters to the answer's quality, address it."]] },
      { q: "Can you list 'medical expert' on your profile after one online course?", options: [
        ["Yes, it helps you get work", false, "The guide warns: never claim a qualification you can't demonstrate."],
        ["No: describe your real level, e.g. 'completed course X'", true, "Yes. Honest claims protect you and the platform."],
        ["Only if no one checks", false, "Dishonest claims can get you removed, and they put users at risk."]] },
    ],
  },
  {
    n: 27, title: "Audio transcription and language skills", step: "more",
    def: "Transcribe speech accurately, identify speakers where required, and understand accents, grammar, and context.",
    simple: ["Write down exactly what people say in a recording.", "Mark who is speaking when the task asks for it.", "Understand different accents, grammar and context so you write the right words."],
    example: "Speaker 1: Can we meet at four?\nSpeaker 2: Four works. [laughs]\nFollow the guidelines for tags like [laughs] or [inaudible].",
    mistakes: ["'Fixing' what people said instead of writing it as spoken (when verbatim is required).", "Guessing unclear words instead of marking them [inaudible].", "Mixing up speakers."],
    practise: [["Translation & Localisation", "#/skill/translation"], ["Editing & Proofreading", "#/skill/editing"]],
    quiz: [
      { q: "You can't make out one word in a recording. What do you write?", options: [
        ["Your best guess, without marking it", false, "Unmarked guesses put errors into the data."],
        ["The tag the guidelines give, e.g. [inaudible]", true, "Correct. Follow the project's tag for unclear audio."],
        ["Skip the whole sentence", false, "Transcribe everything you can hear and tag only the unclear part."]] },
      { q: "A 'verbatim' transcript means…", options: [
        ["Exactly what was said, including repeats like 'I— I think'", true, "Yes. Verbatim keeps the speech as spoken."],
        ["A tidy summary", false, "That's a summary, not a verbatim transcript."],
        ["A translation", false, "Translation changes the language; verbatim keeps it."]] },
    ],
  },
  {
    n: 28, title: "Image and video understanding", step: "handshake",
    def: "Describe visual content, identify objects or actions, and follow bounding-box, segmentation, or video-labelling rules where required.",
    simple: ["Look at pictures and videos and describe what's there.", "Name the objects and what is happening.", "When asked, draw boxes around objects, outline their exact shapes (segmentation) or tag moments in a video."],
    example: "Caption: 'Two dogs play near a ball beside a tree.' Not: 'A dog and a cat chase a frisbee' when there's no cat or frisbee.",
    mistakes: ["Describing things that aren't there (hallucination).", "Wrong counts.", "Loose bounding boxes that include lots of background."],
    practise: [["Practice: Image Labelling", "#/practice/image-labelling"], ["Practice: Image-to-Text", "#/practice/image-to-text"], ["Live: Image compares", "#/pathway/handshake/live"]],
    quiz: [
      { q: "A caption mentions a traffic light that isn't in the image. What's the error called?", options: [
        ["A hallucination", true, "Yes. Describing something that isn't there is the most serious caption error."],
        ["Being too detailed", false, "Detail is fine only when it's true."],
        ["A style issue", false, "It's an accuracy problem, not style."]] },
      { q: "A good bounding box is…", options: [
        ["Tight around the object's edges", true, "Correct: as close as possible without cutting the object off."],
        ["Big, to be safe", false, "Loose boxes include background and reduce quality."],
        ["Around a group of objects", false, "Unless the rules say so, box each object separately."]] },
    ],
  },
  {
    n: 29, title: "Tool and platform fluency", step: "more",
    def: "Work confidently with browser-based task tools, annotation interfaces, collaboration apps, and secure account workflows.",
    simple: ["Use online work tools comfortably.", "That includes task websites, labelling tools and chat apps like Slack.", "Keep your account safe: strong password, two-step login, and never share your login."],
    example: "A project opens its labelling tool in a new tab. You do the task there, return, select the right task type and submit your time.",
    mistakes: ["Losing work by closing tabs before submitting.", "Selecting the wrong task type in the time tracker.", "Sharing an account or logging in for someone else."],
    practise: [["Remote Work & Productivity", "#/skill/remote-work"], ["Pathway live tasks (realistic tool workflow)", "#/pathway/handshake/live"]],
    quiz: [
      { q: "A friend offers to do tasks on your account while you're busy. What do you do?", options: [
        ["Agree: the work still gets done", false, "Account sharing breaks platform rules and usually leads to a ban."],
        ["Refuse: only you may use your account", true, "Correct. Secure account workflows mean your account is yours alone."],
        ["Agree if they're experienced", false, "Experience doesn't change the rule."]] },
      { q: "Which makes an account more secure?", options: [
        ["Two-step verification and a unique password", true, "Yes."],
        ["Reusing your email password everywhere", false, "One leak would then open every account."],
        ["Writing your password in a group chat", false, "Never share passwords."]] },
    ],
  },
  {
    n: 30, title: "Remote collaboration and feedback", step: "more",
    def: "Work independently, respond constructively to reviewer feedback, document issues, and collaborate across time zones.",
    simple: ["Work on your own without needing someone to watch you.", "Use reviewer feedback to improve, without getting upset.", "Write down problems clearly, and work well with people in other time zones."],
    example: "You notice the guidelines contradict an example. You post in the project channel: 'Guideline 3.2 says X but Example 7 shows Y. Which should we follow?'",
    mistakes: ["Taking feedback personally.", "Reporting problems vaguely ('it's broken').", "Forgetting time zones when a deadline says '5 pm'."],
    practise: [["Remote Work & Productivity", "#/skill/remote-work"], ["Community", "#/community"]],
    quiz: [
      { q: "Which issue report is most useful?", options: [
        ["\"The task is broken.\"", false, "Too vague to act on."],
        ["\"Task 418: image B doesn't load in Chrome; I refreshed twice. Screenshot attached (in the private project channel).\"", true, "Specific: what, where, what you tried, and shared in the right place."],
        ["Saying nothing and skipping it", false, "Unreported problems stay unfixed."]] },
      { q: "A deadline is '17:00 UTC'. You're in Lagos (UTC+1). When is it for you?", options: [
        ["16:00", false, "Lagos is ahead of UTC, so it's later there, not earlier."],
        ["18:00", true, "Correct: UTC+1 means one hour later."],
        ["17:00", false, "Only if you were in a UTC time zone."]] },
    ],
  },
];
