import { py, p, h, code, list, tip, warn, test, choice, rank, label, written, codeTask } from "../helpers.js";

export default {
  id: "coding",
  title: "Coding & Software Development",
  color: "blue",
  icon: "Code2",
  blurb: "Developers are hired to write code for AI training and to judge AI-written code. Learn Python, SQL, debugging and Git.",
  skills: [
    {
      id: "python",
      title: "Python Programming",
      summary: "Writing clean, working Python code.",
      roles: ["Software developer", "Coding AI trainer"],
      minutes: 20,
      blocks: [
        p("Python is the most used language in AI. Coding AI-trainer projects ask you to write correct solutions, explain code and find bugs. Here is a crash course; every example runs. Press **Run**."),
        h("Variables, lists and loops"),
        code(py`
scores = [72, 95, 58, 88]
total = 0
for s in scores:
    total += s
print("average:", total / len(scores))
print("passed:", [s for s in scores if s >= 60])
`),
        h("Functions and decisions"),
        code(py`
def grade(score):
    if score >= 70:
        return "pass"
    return "fail"

for s in [45, 70, 99]:
    print(s, grade(s))
`),
        h("Dictionaries"),
        code(py`
labels = ["positive", "negative", "positive", "neutral", "positive"]
counts = {}
for lab in labels:
    counts[lab] = counts.get(lab, 0) + 1
print(counts)
`),
        tip("Want more Python? Practise a little every day and read other people's code. Coding platforms test you with timed problems similar to the tasks below."),
      ],
      tasks: [
        codeTask({
          q: "Write `agreement(a, b)` that takes two lists of labels from two annotators and returns the share (0 to 1) of items where they gave the same label.",
          starter: py`
def agreement(a, b):
    # count matching positions, divide by the number of items
    pass
`,
          hint: "sum(1 for x, y in zip(a, b) if x == y) / len(a)",
          solution: py`
def agreement(a, b):
    same = sum(1 for x, y in zip(a, b) if x == y)
    return same / len(a)
`,
          tests: [
            test("Full agreement", py`assert agreement(["pos", "neg"], ["pos", "neg"]) == 1`),
            test("Half agreement", py`assert agreement(["pos", "neg", "pos", "neu"], ["pos", "pos", "pos", "neg"]) == 0.5, f"Got {agreement(['pos','neg','pos','neu'], ['pos','pos','pos','neg'])}"`),
            test("No agreement", py`assert agreement(["a"], ["b"]) == 0`),
          ],
        }),
        codeTask({
          q: "Write `word_limit_ok(text, limit)` that returns `True` if the text has at most `limit` words (an evaluator's quick check), else `False`.",
          starter: py`
def word_limit_ok(text, limit):
    pass
`,
          hint: "len(text.split()) <= limit",
          solution: py`
def word_limit_ok(text, limit):
    return len(text.split()) <= limit
`,
          tests: [
            test("Under the limit", py`assert word_limit_ok("one two three", 5) is True`),
            test("Exactly the limit", py`assert word_limit_ok("one two three", 3) is True`),
            test("Over the limit", py`assert word_limit_ok("one two three four", 3) is False`),
          ],
        }),
      ],
    },
    {
      id: "sql",
      title: "SQL & Databases",
      summary: "Querying data with SQL.",
      roles: ["Data analyst", "Backend developer"],
      minutes: 12,
      blocks: [
        p("**SQL** is the language for asking questions of databases. AI platforms need SQL experts to write and check database queries, and many data jobs require it."),
        h("The core commands"),
        code(py`
-- Choose columns and rows
SELECT name, score FROM students WHERE score >= 70;

-- Sort and limit
SELECT name, score FROM students ORDER BY score DESC LIMIT 3;

-- Count and group
SELECT city, COUNT(*) AS people, AVG(score) AS avg_score
FROM students
GROUP BY city;

-- Combine two tables
SELECT s.name, c.title
FROM students s
JOIN courses c ON s.course_id = c.id;
`, { run: false }),
        list("`SELECT … FROM …` picks columns from a table", "`WHERE` filters rows; `ORDER BY` sorts; `LIMIT` takes the first few", "`GROUP BY` with `COUNT`, `SUM`, `AVG` gives totals per group", "`JOIN` connects tables using matching IDs"),
      ],
      tasks: [
        choice("Which query returns the 5 highest-paid employees?", ["SELECT * FROM employees LIMIT 5;", "SELECT * FROM employees ORDER BY salary DESC LIMIT 5;", "SELECT * FROM employees ORDER BY salary LIMIT 5;", "SELECT TOP salary FROM employees;"], 1, "Sort by salary descending, then take 5. Without DESC you'd get the lowest-paid."),
        choice("Which clause gives one row per department with its number of staff?", ["WHERE department", "GROUP BY department (with COUNT(*))", "ORDER BY department", "JOIN department"], 1, "GROUP BY makes one group per department; COUNT(*) counts rows in each."),
      ],
    },
    {
      id: "code-evaluation",
      title: "Evaluating AI-Generated Code",
      summary: "Checking AI code for correctness, efficiency, security and style.",
      roles: ["Coding AI evaluator", "Software developer"],
      minutes: 14,
      blocks: [
        p("One of the best-paid AI training jobs is judging code written by AI. You read the task, read the AI's code, **run it**, and score it."),
        h("Evaluation checklist"),
        list(
          "**Correctness**: does it do what was asked, including edge cases (empty input, zero, negatives)?",
          "**Runs**: no syntax errors, no made-up functions or libraries",
          "**Efficiency**: reasonable speed for the input size",
          "**Security**: no hard-coded passwords, no unsafe input handling (e.g. SQL injection)",
          "**Readability**: clear names, comments where needed, follows the language's style",
          "**Explanation**: is the AI's description of its code accurate?",
        ),
        h("Example: spot the bug"),
        code(py`
def average(nums):
    return sum(nums) / len(nums)

print(average([2, 4, 6]))
print(average([]))   # what happens here?
`, { expectError: true }),
        p("The function crashes on an empty list (`ZeroDivisionError`). A good evaluator tests edge cases like this."),
        warn("Never trust code you haven't run. AI code often looks perfect and still fails."),
      ],
      tasks: [
        choice("The task: “return the largest number in a list.” What is wrong with the AI's code?", ["Nothing", "It fails for lists with only negative numbers, because it starts from 0", "It is too slow", "It uses a loop"], 1, "Starting from 0 means [-5, -2, -9] returns 0, which isn't in the list. Start from nums[0] or use max().", "def largest(nums):\n    best = 0\n    for n in nums:\n        if n > best:\n            best = n\n    return best"),
        choice("Which is a security problem in AI-generated code?", ["Using a for loop", "query = \"SELECT * FROM users WHERE name = '\" + user_input + \"'\"", "Adding comments", "Using clear variable names"], 1, "Putting user input straight into SQL allows SQL injection. Use parameterised queries."),
        codeTask({
          q: "Fix the AI's `average` function so it returns `0` for an empty list instead of crashing.",
          starter: py`
def average(nums):
    return sum(nums) / len(nums)
`,
          hint: "if not nums: return 0",
          solution: py`
def average(nums):
    if not nums:
        return 0
    return sum(nums) / len(nums)
`,
          tests: [
            test("Normal list", py`assert average([2, 4, 6]) == 4`),
            test("Empty list returns 0", py`assert average([]) == 0, "Handle the empty list"`),
          ],
        }),
      ],
    },
    {
      id: "debugging",
      title: "Debugging",
      summary: "Finding and fixing errors in code.",
      roles: ["Software developer", "QA tester"],
      minutes: 10,
      blocks: [
        p("Debugging is finding *why* code doesn't work. Steps:"),
        list("**Read the error message**: the last line names the error type, and the traceback shows the line", "**Reproduce** the bug with the smallest input", "**Print** values to see what's really happening", "**Form a guess**, change one thing, test again", "**Check edge cases** after the fix"),
        h("Common Python errors"),
        list("`SyntaxError`: missing colon, bracket or quote", "`NameError`: misspelled variable", "`TypeError`: mixing types, like `\"5\" + 3`", "`IndexError`: list position doesn't exist", "`KeyError`: dictionary key doesn't exist"),
      ],
      tasks: [
        label("Which error would each line cause?", ["SyntaxError", "TypeError", "NameError", "IndexError"], [
          ['print("Total: " + 5)', "TypeError"],
          ["if x > 3 print(x)", "SyntaxError"],
          ["prnt('hello')", "NameError"],
          ["[1, 2, 3][5]", "IndexError"],
        ], "Learning to recognise these quickly makes you much faster at reviewing code."),
        codeTask({
          q: "This function should count how many words in a list are longer than 3 letters, but it has bugs. Fix it.",
          starter: py`
def count_long(words):
    count = 0
    for w in words
        if len(w) > 3:
            count + 1
    return count
`,
          hint: "Two bugs: a missing colon after the for line, and `count + 1` doesn't save the result (use `count += 1`).",
          solution: py`
def count_long(words):
    count = 0
    for w in words:
        if len(w) > 3:
            count += 1
    return count
`,
          tests: [
            test("Counts long words", py`assert count_long(["a", "data", "label", "ai"]) == 2`),
            test("Empty list", py`assert count_long([]) == 0`),
          ],
        }),
      ],
    },
    {
      id: "git-github",
      title: "Git and GitHub",
      summary: "Version control: tracking, saving and sharing code projects.",
      roles: ["Software developer", "Any technical role"],
      minutes: 25,
      blocks: [
        p("These tools help developers manage and share their programming projects. Almost every tech job, and every coding AI-trainer project, expects you to know them."),
        h("1. What is version control?"),
        p("Version control is a system that **records every change** to your files over time. You can see who changed what, go back to an older version, and work with others without overwriting each other's work. Think of it as an unlimited *undo history* for a whole project."),
        h("2. What is Git?"),
        p("**Git** is the most popular version control tool. It runs on your computer and keeps the history of a project in a hidden folder called `.git`. It is free and works offline."),
        h("3. What is GitHub?"),
        p("**GitHub** is a website that stores Git projects (called **repositories** or *repos*) online. It lets you back up code, share it, collaborate and show your work to employers. Git is the tool; GitHub is the online home."),
        h("4. Installing Git"),
        list("**Windows**: download from git-scm.com and run the installer (keep the default options)", "**Mac**: run `git --version` in Terminal; it offers to install it", "**Linux**: `sudo apt install git`", "Then set your name and email once:"),
        code(py`
git --version
git config --global user.name "Your Name"
git config --global user.email "you@example.com"
`, { run: false }),
        h("5. Creating a Git repository"),
        code(py`
mkdir my-project
cd my-project
git init          # turns this folder into a Git repository
`, { run: false }),
        h("6. Understanding commits"),
        p("A **commit** is a saved snapshot of your project at a moment in time, with a message describing the change. Your project history is a chain of commits."),
        h("7. git add"),
        p("`git add` chooses which changes go into the next commit (the **staging area**)."),
        code(py`
git status            # see what changed
git add index.html    # stage one file
git add .             # stage everything
`, { run: false }),
        h("8. git commit"),
        code(py`
git commit -m "Add homepage layout"
git log --oneline     # see the history
`, { run: false }),
        tip("Write commit messages that say *what* changed and *why*: “Fix login error on empty password”, not “stuff”."),
        h("9. git push"),
        p("`git push` uploads your commits to GitHub."),
        code(py`
git remote add origin https://github.com/you/my-project.git
git push -u origin main
`, { run: false }),
        h("10. git pull"),
        p("`git pull` downloads new commits from GitHub and merges them into your copy. Do this before you start work, especially when collaborating."),
        h("11. git clone"),
        p("`git clone` copies an existing repository from GitHub to your computer, with its full history."),
        code(py`
git clone https://github.com/someone/project.git
`, { run: false }),
        h("12. Git branches"),
        p("A **branch** is a separate line of work. You can build a new feature on a branch without breaking the main code, then **merge** it back when it's ready. On GitHub, you propose merging a branch with a **pull request**."),
        code(py`
git branch                  # list branches
git checkout -b new-feature # create and switch to a branch
git checkout main           # switch back
git merge new-feature       # bring the changes into main
`, { run: false }),
        warn("Never commit passwords or API keys. Once pushed to GitHub, consider them leaked. Use a `.gitignore` file and environment variables."),
      ],
      tasks: [
        label("Match each command to what it does.", ["git init", "git add", "git commit", "git push", "git pull", "git clone"], [
          ["Start tracking a new project folder", "git init"],
          ["Choose changes for the next snapshot", "git add"],
          ["Save a snapshot with a message", "git commit"],
          ["Upload your commits to GitHub", "git push"],
          ["Download others' new commits and merge them", "git pull"],
          ["Copy a repository from GitHub to your computer", "git clone"],
        ], "The usual daily flow: pull → edit → add → commit → push."),
        choice("What is the difference between Git and GitHub?", ["They are the same thing", "Git is the version control tool; GitHub is a website that hosts Git repositories", "GitHub is offline; Git is online", "Git is only for Windows"], 1, "Git works on your computer; GitHub stores and shares repos online."),
        choice("You want to build a new feature without risking the working main code. You should…", ["Edit main directly", "Create a branch, work there, then merge (or open a pull request)", "Delete the repository", "Clone it again"], 1, "Branches isolate work-in-progress."),
        rank("Put these steps in the correct order to save and upload a change.", { A: "git add .", B: "git push", C: "git commit -m \"Update README\"", D: "Edit the file" }, ["D", "A", "C", "B"], "Edit → stage (add) → commit → push."),
      ],
    },
  ],
};
