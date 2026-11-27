# AI Talent Academy

Training for AI platform jobs: **AI trainers, AI evaluators, subject-matter experts, data annotators, software developers, researchers and writers.**

**To put the site online, follow [HOW_TO_GO_LIVE.md](HOW_TO_GO_LIVE.md).**

## What's inside
- **8 parts, 40 modules (skills), 89 practice tasks.** Each module has a short lesson and realistic practice:
  - labelling, multiple choice, **ranking (RLHF)**, **rubric rating (1–5)**, **written answers** self-checked against a model answer, and **Python coding tasks** that run in the browser and are checked by tests.
  - Score 70%+ on a module to pass it.
- **My CV**: learners choose an honest level for each skill; passed modules are marked as verified. It writes profile and CV text to copy, download or print as PDF, and suggests matching roles.
- **Certificates**: one per part plus "AI Talent Professional" for all 40, downloadable as PNG with a certificate ID.
- **Accounts (Supabase)**: sign up / sign in / reset password; progress syncs across devices.
- **Teacher dashboard**: every learner's progress and scores, hardest modules, learner detail and CSV export.
- Works without accounts too (progress saved on the device). Light/dark mode, phone-friendly.

| Part | Modules |
|---|---|
| 1. AI Training & Data Annotation | Data Annotation, Data Labelling, AI Model Training, AI Response Evaluation, RLHF, Prompt Engineering, Prompt Evaluation |
| 2. AI Evaluation & Quality | Fact-Checking, Hallucination Detection, Rubric-Based Grading, Side-by-Side Comparison, Bias & Fairness |
| 3. Writing & Language | Clear & Technical Writing, Editing & Proofreading, Creative Writing, Translation & Localisation, Summarisation |
| 4. Subject-Matter Expertise | Evaluating AI Medical Information, Legal, Finance & Accounting, STEM Reasoning, Teaching & Tutoring |
| 5. Coding & Software Development | Python, SQL, Evaluating AI-Generated Code, Debugging, Git and GitHub |
| 6. Data & Research | Online Research, Data Analysis with Python, Spreadsheets, Data Quality Assurance, Statistics Basics |
| 7. AI Development | RAG, Vector Databases & Embeddings, AI APIs, Building AI Apps in Python, AI Safety & Quality Assessment |
| 8. Professional & Remote Work | Following Guidelines, Remote Work & Productivity, Building Your AI Platform Profile |

## Course 2: Python Programming, Beginner to Advanced
Its own tab (**Python**), following the course syllabus. No coding experience needed.

| Part | Modules |
|---|---|
| 1. Introduction to Programming | How Programming and Computers Work · Programming Logic, Flowcharts and Pseudocode (with the tea algorithm + flowchart exercise) |
| 2. Setting Up Python and Your First Program | Installing Python and VS Code · Terminal, IDLE, Jupyter and Running Scripts · Your First Python Program |
| 3. Strings: Working with Text | Creating and Combining Strings · String Formatting, F-strings, Escapes and Unicode · String Methods |
| 4. User Input and Interactive Programs | Getting Input, Handling Invalid Inputs and Interactive Programs |
| Module 9: Conditional Statements | Conditions, Booleans and if/else/elif · Multiple Conditions, Logical Operators, Ternary and match-case |
| Module 10: Loops and Repetition | for, while and range() · break, continue, pass and Nested Loops · Looping Through Collections and Comprehensions · Practice Projects (times table, guessing game, grade checker, ATM, login counter) |
| Module 11: Data Structures | Lists and Tuples · Dictionaries · Sets |
| Module 12: Functions | Creating and Calling Functions · Scope, Lambda, Recursion and Higher-Order Functions · *args, **kwargs, Docs, Type Hints and Built-ins |

Parts with a `syllabus` number show as "Module N". Code tasks and examples can set `stdin` to feed typed answers to `input()`.
More parts are added in `src/data/python/` and listed in `PY_PARTS` in `src/data/catalog.js`. Each part earns a certificate.

## Run locally
```bash
npm install
npm run dev      # http://localhost:5173
npm run build    # output in dist/
npm run check    # checks every task: answers valid, code solutions pass, starters fail
```

## Editing content
Each part is one file in `src/data/parts/`. A module is `{ id, title, summary, roles, minutes, blocks, tasks }`.
Task builders are in `src/data/helpers.js`: `choice`, `label`, `rank`, `rate`, `written`, `codeTask`.
Run `npm run check` after editing.
