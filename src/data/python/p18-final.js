import { py, p, h, list, tip, test, choice, written, label, codeTask } from "../helpers.js";
import coding from "../parts/p5-coding.js";

// Module 26 reuses the Git and GitHub lesson from the AI Platform Skills course
// (with its own copy of the tasks so progress is tracked separately).
const gitSkill = coding.skills.find((s) => s.id === "git-github");

export const git = {
  id: "py-git",
  syllabus: 26,
  title: "Git and GitHub",
  color: "violet",
  icon: "Code2",
  blurb: "These tools help developers manage and share their programming projects.",
  skills: [
    {
      id: "py-git-github",
      title: "Version Control with Git and GitHub",
      summary: "Version control, Git, GitHub, installing Git, repositories, commits, add, commit, push, pull, clone and branches.",
      roles: ["Software developer", "Every programmer"],
      minutes: gitSkill.minutes,
      blocks: gitSkill.blocks,
      tasks: gitSkill.tasks.map((t) => ({ ...t })),
    },
  ],
};

export const capstone = {
  id: "py-capstone",
  syllabus: 27,
  title: "Capstone Projects and Career Next Steps",
  color: "amber",
  icon: "Briefcase",
  blurb: "Bring everything together: build portfolio projects, publish them on GitHub, and prepare for jobs.",
  skills: [
    {
      id: "py-capstone-projects",
      title: "Portfolio Projects and Getting Hired",
      summary: "Five capstone projects from beginner to advanced, how to present them, and how to keep growing as a Python developer.",
      roles: ["Every programmer"],
      minutes: 30,
      blocks: [
        p("Employers and AI platforms want proof that you can build things. Choose **two or three** projects, build them step by step, and publish them on GitHub with a clear README."),
        h("Capstone project ideas"),
        list(
          "**1. Expense tracker (beginner)**: add, list and total expenses by category; save to JSON or SQLite; command-line menu. *Uses: Modules 8–14, 19.*",
          "**2. Student result management system (intermediate)**: classes for students and courses, SQLite database, grade reports exported to CSV, unit tests. *Uses: 11–15, 19, 23.*",
          "**3. Weather or currency dashboard (intermediate)**: fetch live data from a free API, save history, chart it with Matplotlib. *Uses: 14, 20, 24.*",
          "**4. Flask web app (advanced)**: a to-do list, blog or booking site with user accounts and a database, deployed online. *Uses: 15, 19, 21.*",
          "**5. AI assistant (advanced)**: a chatbot or document Q&A app using an LLM API and RAG, with a web or command-line interface. *Uses: 20, 21, 25.*",
        ),
        h("How to build a project"),
        list("Write down the features (start small: a *minimum viable product*)", "Plan the data (classes, tables) and the steps (pseudocode)", "Build one feature at a time, committing to Git after each", "Handle errors and invalid input", "Write a few tests", "Write a README: what it does, screenshots, how to run it"),
        h("Getting hired"),
        list("Keep a **GitHub** profile with your best projects pinned", "Practise coding problems (LeetCode, HackerRank, Exercism)", "Put Python skills and projects on your CV (use **My CV** on this site)", "Apply for internships, junior developer, data analyst, automation and **AI trainer / coding evaluator** roles", "Keep learning: Django or FastAPI, cloud basics, Docker, advanced data science or AI"),
        tip("Coding AI-trainer platforms hire Python developers to write and review code for AI models. The **AI Platform Skills** course here prepares you for those assessments."),
      ],
      tasks: [
        written("Plan your first capstone project: name it, list at least 4 features, and say which modules' skills you'll use.", "Project: Expense Tracker. Features: 1) add an expense with category, amount and date; 2) list all expenses; 3) show totals by category; 4) save and load expenses from a JSON file; 5) delete an expense. Skills: input validation and loops (Modules 8–10), dictionaries and functions (11–12), error handling (13), file handling with JSON (14), and later a SQLite version (19) with unit tests (23).", ["Gives the project a name", "Lists at least 4 clear features", "Mentions saving data (file or database)", "Links features to specific modules/skills"]),
        codeTask({
          q: "Start your capstone: build a `TodoList` class with `add(task)`, `complete(task)` (raise `ValueError` if the task doesn't exist), `pending()` (list of unfinished tasks in order) and `save(filename)` / `load(filename)` using JSON.",
          starter: py`
import json

class TodoList:
    def __init__(self):
        self.tasks = {}   # task -> done (True/False)
`,
          hint: "pending: [t for t, done in self.tasks.items() if not done]. save: json.dump(self.tasks, f). load: self.tasks = json.load(f).",
          solution: py`
import json

class TodoList:
    def __init__(self):
        self.tasks = {}

    def add(self, task):
        self.tasks[task] = False

    def complete(self, task):
        if task not in self.tasks:
            raise ValueError(f"No such task: {task}")
        self.tasks[task] = True

    def pending(self):
        return [t for t, done in self.tasks.items() if not done]

    def save(self, filename):
        with open(filename, "w") as f:
            json.dump(self.tasks, f)

    def load(self, filename):
        with open(filename) as f:
            self.tasks = json.load(f)
`,
          tests: [
            test("Add and complete", py`
t = TodoList(); t.add("Learn SQL"); t.add("Build app"); t.complete("Learn SQL")
assert t.pending() == ["Build app"], t.pending()
`),
            test("Unknown task raises", py`
t = TodoList()
try:
    t.complete("x"); assert False, "Expected ValueError"
except ValueError:
    pass
`),
            test("Save and load", py`
t = TodoList(); t.add("A"); t.add("B"); t.complete("A"); t.save("t_todo.json")
u = TodoList(); u.load("t_todo.json")
assert u.pending() == ["B"]
`),
          ],
        }),
      ],
    },
  ],
};
