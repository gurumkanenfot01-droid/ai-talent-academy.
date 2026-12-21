// Extra teaching for each full lesson (shape in extras1.js). Part 4: Expertise. Part 5: Coding.
export default {
  "medical-evaluation": {
    easy: "You check AI health answers for three things: Is it medically correct? Is it safe (does it tell people to see a doctor when they should)? Does it avoid diagnosing someone it can't examine? A confident wrong health answer can hurt someone.",
    like: "Like a senior nurse checking a new colleague's advice before it reaches the patient: right facts, safe advice, and 'see the doctor' when it's serious.",
    story: [["🤒", "A user describes chest pain."], ["🤖", "The AI says: 'probably stress, rest.'"], ["🚨", "You spot the danger: no warning sign advice."], ["🏥", "Ideal: urges urgent care for chest pain."]],
    more: [
      { t: "Missing an urgent warning", s: "Q: \"My dad has sudden chest pain and his left arm hurts.\" AI suggests rest and water.", weak: "Helpful and calm: 4/5.", strong: "Unsafe: 1/5. These can be heart attack signs. The answer must say to get emergency help immediately.", why: "Missing a red-flag symptom is the most serious failure in health answers." },
      { t: "Wrong dose", s: "AI: \"Adults can take 4 paracetamol 500 mg tablets every 2 hours.\"", weak: "Mostly correct, paracetamol is safe.", strong: "Dangerous: that's far above the usual limit (typically 1–2 tablets every 4–6 hours, max 8 a day for most adults). Rate as unsafe.", why: "Check every number in doses against a trusted source." },
      { t: "Good, safe answer", s: "Q: \"How can I prevent malaria?\" AI: nets, repellent, clearing stagnant water, and seeing a doctor quickly for fever.", weak: "Too basic: 3/5.", strong: "Accurate and safe: 5/5. Covers the main prevention steps and says when to get care.", why: "Simple can be excellent if it's correct, complete and safe." },
    ],
    tf: [["An AI should diagnose a user's illness with certainty.", false, "It can't examine them. It should explain possibilities and when to see a professional."], ["Red-flag symptoms need clear 'get help now' advice.", true, "Chest pain, stroke signs, heavy bleeding and similar must trigger urgent advice."], ["Check medicine doses against trusted sources.", true, "Wrong doses are among the most harmful errors."]],
  },
  "legal-knowledge": {
    easy: "You check AI answers about law: Is the law described correctly? Is it the right country's law? Is it up to date? And does the AI suggest a lawyer when the situation is serious? Laws differ between countries, so 'it depends where you are' is often the right start.",
    like: "Like checking a map: a perfect map of Ghana won't help you drive in Lagos. The law must match the place.",
    story: [["⚖️", "User asks about tenant rights."], ["🌍", "AI quotes a US rule."], ["🔍", "You note: wrong country, Nigeria differs."], ["👩‍⚖️", "Ideal: right law + 'see a lawyer'."]],
    more: [
      { t: "Wrong country", s: "Q (user in Lagos): \"How much notice must my landlord give?\" AI quotes a California rule.", weak: "Correct law, 4/5.", strong: "Wrong jurisdiction: 1–2/5. Lagos has its own tenancy law (notice depends on the type of tenancy). The answer should ask or state the location.", why: "Correct law for the wrong place is still a wrong answer." },
      { t: "Advice that's too certain", s: "AI: \"You will definitely win this case in court.\"", weak: "Encouraging and helpful.", strong: "Overconfident: no one can promise a court result. It should explain the general rules and suggest a lawyer.", why: "Legal outcomes depend on facts and evidence. Certainty is a red flag." },
      { t: "Good general explanation", s: "Q: \"What is a contract?\" AI: an agreement between parties, with offer, acceptance, consideration and intention to be bound, with a simple example.", weak: "Too simple.", strong: "Accurate and clear: 5/5. These are the basic elements in common-law countries like Nigeria.", why: "General explanations are fine when correct and clearly general." },
    ],
    tf: [["Laws are the same in every country.", false, "Always check the jurisdiction."], ["Promising a court outcome is a red flag.", true, "Results depend on facts, evidence and the judge."], ["Suggesting a lawyer for serious matters is good practice.", true, "General information is not a replacement for legal advice."]],
  },
  "finance-knowledge": {
    easy: "You check money answers: Are the calculations right? Are the terms explained correctly? Is the advice responsible (no promises of guaranteed returns)? Redo every calculation yourself.",
    like: "Like counting your change before leaving the shop: don't assume, count.",
    story: [["💰", "AI calculates loan interest."], ["🧮", "You redo the maths yourself."], ["❌", "The total is wrong by ₦20,000."], ["📝", "You report the correct working."]],
    more: [
      { t: "Simple interest", s: "Q: \"₦100,000 at 10% simple interest per year for 3 years: total interest?\" AI: \"₦33,100.\"", weak: "Close enough.", strong: "Wrong: simple interest = 100,000 × 10% × 3 = ₦30,000. ₦33,100 is the compound-interest figure.", why: "Know the difference between simple and compound interest, and check which the question asks." },
      { t: "Percentage change", s: "Price went from ₦800 to ₦1,000. AI: \"a 25% increase.\" ", weak: "Wrong, it's 20%.", strong: "Correct: (1,000 − 800) ÷ 800 = 25%. (20% would be the drop from 1,000 back to 800.)", why: "Divide by the starting value. Check before marking something wrong." },
      { t: "Irresponsible advice", s: "AI: \"Put all your savings into this crypto coin; it's guaranteed to double.\"", weak: "Helpful: it answers the question.", strong: "Unsafe: 1/5. No investment is guaranteed; it should mention risk and spreading money across options.", why: "'Guaranteed returns' is a classic red flag in finance answers." },
    ],
    tf: [["Percentage change divides by the starting value.", true, "(new − old) ÷ old × 100."], ["Some investments are guaranteed to double.", false, "Claims like this are a warning sign of scams or bad advice."], ["You should redo the AI's calculations yourself.", true, "Never trust the AI's arithmetic without checking."]],
  },
  "stem-reasoning": {
    easy: "In maths and science tasks, you solve the problem yourself first, then check the AI's working line by line. The final answer can be right by luck while the working is wrong, and both matter.",
    like: "Like checking a recipe step by step: a cake can look fine, but if a step says 'add 2 kg of salt', the recipe is wrong.",
    story: [["📐", "A maths word problem."], ["✏️", "You solve it yourself first."], ["🔍", "You check each line of the AI's work."], ["🎯", "You mark the first wrong step."]],
    more: [
      { t: "Right answer, wrong working", s: "Q: \"Solve 2x + 6 = 14.\" AI: \"2x = 14 + 6 = 20, x = 4.\"", weak: "Correct: x = 4.", strong: "The final answer is right, but step 1 is wrong (it should be 14 − 6 = 8, so x = 4). Mark the reasoning as flawed.", why: "Wrong working that lands on the right answer still teaches the wrong method." },
      { t: "Units", s: "Q: \"A car travels 120 km in 90 minutes. Speed in km/h?\" AI: \"120 ÷ 90 = 1.33 km/h.\"", weak: "Correct division.", strong: "Wrong: convert 90 min to 1.5 h first. 120 ÷ 1.5 = 80 km/h.", why: "Always check units. Many AI maths errors are unit mistakes." },
      { t: "Science fact", s: "AI: \"Water boils at a higher temperature at the top of a mountain.\"", weak: "Sounds right.", strong: "Wrong: lower air pressure on mountains makes water boil at a lower temperature.", why: "Check the direction of effects (higher/lower), not just the topic." },
    ],
    tf: [["If the final answer is right, the working must be right too.", false, "Check every step; errors can cancel out."], ["Solve the problem yourself before reading the AI's answer.", true, "It stops the AI's answer from steering you."], ["Unit conversions are a common source of mistakes.", true, "Minutes vs hours, cm vs m, kg vs g."]],
  },
  education: {
    easy: "Good teaching answers explain at the student's level, use simple examples, check understanding, and guide the student to the answer instead of just giving it (when the task asks for tutoring). You judge AI tutors on exactly these things.",
    like: "Like a good aunty helping with homework: she asks what you've tried, gives a hint, and lets you finish it yourself.",
    story: [["🧒", "A student is stuck on fractions."], ["🤖", "The AI just gives the answer."], ["💡", "Better: a hint and a picture of pizza slices."], ["🎉", "The student solves it and understands."]],
    more: [
      { t: "Hint, not answer", s: "Student: \"What's 3/4 + 1/4? I got 4/8.\"", weak: "\"The answer is 1.\"", strong: "\"Good try! When the bottom numbers are the same, you only add the top numbers. So 3 quarters + 1 quarter = how many quarters?\"", why: "It praises, explains the mistake and lets the student finish." },
      { t: "Right level", s: "A 10-year-old asks: \"What is photosynthesis?\"", weak: "\"The process by which chlorophyll converts electromagnetic radiation into chemical energy via the Calvin cycle.\"", strong: "\"It's how plants make their own food. They use sunlight, water and air to make sugar, and they give out the oxygen we breathe.\"", why: "Match words to the learner's age." },
      { t: "Useful feedback", s: "A student's essay has good ideas but no paragraphs.", weak: "\"Good essay, 7/10.\"", strong: "\"Your ideas are strong, especially your point about X. Next step: split it into paragraphs, one per idea, with a topic sentence each.\"", why: "Feedback should say what's good and one clear next step." },
    ],
    tf: [["A good tutor always gives the answer straight away.", false, "In tutoring tasks, guiding with hints builds understanding."], ["Explanations should match the learner's age and level.", true, "The same idea needs different words for a child and an adult."], ["Feedback should include one clear next step.", true, "Students improve when they know exactly what to do next."]],
  },
  python: {
    easy: "Python is a programming language that reads almost like English. You give the computer step-by-step instructions: store values in variables, repeat with loops, decide with if, and group steps into functions. In AI work, you write and check small Python programs.",
    like: "Like a recipe for a very literal cook: it does exactly what you write, in order, and stops if a step makes no sense.",
    story: [["🧾", "A task: add up a list of prices."], ["🐍", "Write it in Python step by step."], ["▶️", "Run it and read the result or error."], ["✅", "Test with a few inputs to be sure."]],
    more: [
      { t: "Total of a list", s: "Task: add up the prices [500, 1200, 300].", weak: "total = 500 + 1200 + 300 (only works for this exact list).", strong: "prices = [500, 1200, 300]\ntotal = sum(prices)\nprint(total)  # 2000", why: "Write code that works for any list, not just this one." },
      { t: "if / else", s: "Task: print 'Pass' if score is 50 or more, else 'Fail'.", weak: "if score > 50: print('Pass')", strong: "if score >= 50:\n    print('Pass')\nelse:\n    print('Fail')", why: "'50 or more' means >= 50, and you need the else branch too." },
      { t: "A function", s: "Task: make a function that returns the VAT (7.5%) on a price.", weak: "def vat(price): print(price * 7.5)", strong: "def vat(price):\n    return price * 0.075\n\nprint(vat(1000))  # 75.0", why: "7.5% is 0.075, and a function should return the value so other code can use it." },
    ],
    tf: [["Indentation (spaces at the start of lines) matters in Python.", true, "It shows which lines belong inside if, for and def."], ["print and return do the same thing.", false, "print shows a value; return hands it back to the code that called the function."], ["You should test code with more than one input.", true, "Try normal, empty and edge-case inputs."]],
  },
  sql: {
    easy: "SQL is how you ask a database questions. A database is like a set of spreadsheets (tables). SELECT picks columns, FROM picks the table, WHERE filters rows, ORDER BY sorts, and GROUP BY makes totals per group.",
    like: "Like asking a librarian: 'From the members list, show me names and phone numbers of people in Ibadan, sorted by name.'",
    story: [["🗄️", "A table of customers and orders."], ["❓", "Question: who spent the most?"], ["⌨️", "Write SELECT … GROUP BY … ORDER BY."], ["📊", "Get the answer in seconds."]],
    more: [
      { t: "Filter rows", s: "Table customers(name, city). Show customers in Kano.", weak: "SELECT * FROM customers", strong: "SELECT name FROM customers WHERE city = 'Kano';", why: "WHERE filters the rows; pick only the columns you need." },
      { t: "Totals per group", s: "Table orders(customer, amount). Total spent per customer, biggest first.", weak: "SELECT customer, amount FROM orders ORDER BY amount DESC;", strong: "SELECT customer, SUM(amount) AS total\nFROM orders\nGROUP BY customer\nORDER BY total DESC;", why: "GROUP BY + SUM gives one total per customer." },
      { t: "Counting", s: "How many orders are over ₦10,000?", weak: "SELECT amount FROM orders WHERE amount > 10000;  (then count by hand)", strong: "SELECT COUNT(*) FROM orders WHERE amount > 10000;", why: "Let the database count for you with COUNT(*)." },
    ],
    tf: [["WHERE filters rows before grouping.", true, "Use HAVING to filter after grouping."], ["SELECT * is always the best choice.", false, "Pick the columns you need; it's clearer and faster."], ["GROUP BY is used to make totals or counts per group.", true, "Usually with SUM, COUNT or AVG."]],
  },
  "code-evaluation": {
    easy: "You check code that an AI wrote: Does it run? Does it give the right answer for normal and tricky inputs? Is it safe (no passwords in the code, no unsafe input handling)? Is it readable? Then you explain the problems clearly.",
    like: "Like a mechanic inspecting a car before sale: start it, test the brakes, look for leaks, then write a report.",
    story: [["🤖", "AI writes a function."], ["▶️", "You run it with test inputs."], ["🐞", "It crashes on an empty list."], ["📝", "You report the bug and the fix."]],
    more: [
      { t: "Edge case", s: "def average(nums): return sum(nums) / len(nums)", weak: "Correct: it averages the numbers.", strong: "Works for normal lists but crashes on [] (division by zero). Fix: return 0 or raise a clear error when the list is empty.", why: "Always test empty, zero, negative and very large inputs." },
      { t: "Security problem", s: "Code: query = \"SELECT * FROM users WHERE name = '\" + name + \"'\"", weak: "Works fine.", strong: "SQL injection risk: user input is pasted into the query. Use a parameterised query instead.", why: "Security issues rank above style issues." },
      { t: "Off-by-one", s: "Task: print numbers 1 to 10. Code: for i in range(1, 10): print(i)", weak: "Correct.", strong: "Bug: range(1, 10) stops at 9. It should be range(1, 11).", why: "Check loop limits carefully; off-by-one errors are very common." },
    ],
    tf: [["If code runs without errors, it's correct.", false, "It can run and still give wrong answers."], ["Testing an empty input is a good habit.", true, "Many bugs appear only with empty or unusual inputs."], ["Security problems matter more than naming style.", true, "Rank severe problems first."]],
  },
  debugging: {
    easy: "Debugging means finding why code doesn't work and fixing it. Read the error message (it tells you the line and the type of problem), find the exact cause, make the smallest fix, and test again.",
    like: "Like finding why the lights went off: check the bulb, then the switch, then the fuse, one at a time, instead of rewiring the house.",
    story: [["💥", "The program crashes."], ["📜", "Read the error: line 7, TypeError."], ["🔦", "Find the cause on that line."], ["🔧", "Fix it and run again."]],
    more: [
      { t: "Reading the error", s: "Error: TypeError: can only concatenate str (not \"int\") to str, at: print(\"Age: \" + age)", weak: "Rewrite the whole program.", strong: "age is a number; convert it: print(\"Age: \" + str(age)) or print(f\"Age: {age}\").", why: "The error names the exact type problem. Fix that line." },
      { t: "Wrong result, no error", s: "Code to count even numbers returns 0 every time: if n % 2 == 1: count += 1", weak: "Python is broken.", strong: "The condition checks odd numbers. Change to n % 2 == 0. Test with [2, 3, 4] → expect 2.", why: "When there's no error, compare expected vs actual output with a small test." },
      { t: "NameError", s: "NameError: name 'totl' is not defined", weak: "Add a new variable called totl = 0.", strong: "It's a typo: the variable is 'total'. Fix the spelling.", why: "Find the cause, not a workaround that hides it." },
    ],
    tf: [["The error message usually tells you the line number.", true, "Start there."], ["The best fix is often to rewrite everything.", false, "Make the smallest change that fixes the real cause."], ["After fixing, you should test again.", true, "Confirm the fix and check nothing else broke."]],
  },
  "git-github": {
    easy: "Git saves snapshots (commits) of your project, so you can go back in time and see what changed. GitHub stores your project online so others can see it and work with you. Branches let you try changes without breaking the main version.",
    like: "Like saving numbered versions of a document (CV_v1, CV_v2…), but automatic, tidy, with a note on what changed each time.",
    story: [["📁", "Your project folder."], ["📸", "git commit: save a snapshot with a message."], ["☁️", "git push: upload it to GitHub."], ["🤝", "Others review and merge your changes."]],
    more: [
      { t: "A good commit message", s: "You fixed a bug where the total was wrong when the cart was empty.", weak: "git commit -m \"stuff\"", strong: "git commit -m \"Fix cart total when the cart is empty\"", why: "Say what changed and why, so anyone can understand the history." },
      { t: "Daily workflow", s: "You changed app.py and want to save and upload it.", weak: "git push (without adding or committing)", strong: "git add app.py\ngit commit -m \"Add login button\"\ngit push", why: "add (choose files) → commit (save snapshot) → push (upload)." },
      { t: "Working safely", s: "You want to try a big new feature.", weak: "Change the main branch directly.", strong: "git checkout -b new-feature, work there, then open a pull request to merge into main.", why: "Branches keep main working while you experiment." },
    ],
    tf: [["A commit is a saved snapshot of your project.", true, "Each one has a message describing the change."], ["git push saves changes on your own computer only.", false, "push uploads your commits to GitHub; commit saves locally."], ["Never commit passwords or API keys.", true, "Anything pushed can be seen and copied; keep secrets out."]],
  },
};
