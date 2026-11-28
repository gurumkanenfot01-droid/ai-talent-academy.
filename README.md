# AI Talent Academy

Live site: https://ai-talent-academy.vercel.app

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
Its own tab (**Python**): 27 modules following the course syllabus, from zero experience to databases, web, data and AI.

| # | Module | # | Module |
|---|---|---|---|
| 1 | Introduction to Programming (incl. tea algorithm flowchart) | 15 | Object-Oriented Programming |
| 2 | Setting Up Python | 16 | Modules, Packages and Libraries |
| 3 | Your First Python Program | 17 | Algorithms and Data Structures |
| 4 | Variables, Comments and Syntax | 18 | Dates, Regular Expressions and Automation |
| 5 | Data Types and Type Conversion | 19 | Database Management and SQL (runnable SQL) |
| 6 | Operators and Numbers | 20 | Working with APIs |
| 7 | Strings | 21 | Web Development with Python (Flask) |
| 8 | User Input and Interactive Programs | 22 | Building Applications (CLI, Tkinter, PyInstaller) |
| 9 | Conditional Statements | 23 | Testing and Code Quality |
| 10 | Loops and Repetition (+ 5 practice projects) | 24 | Data Analysis and Visualisation (NumPy, pandas, Matplotlib) |
| 11 | Lists, Tuples, Dictionaries and Sets | 25 | Machine Learning and AI with Python |
| 12 | Functions | 26 | Git and GitHub |
| 13 | Error Handling and Debugging | 27 | Capstone Projects and Career Next Steps |
| 14 | File Handling | | |

Learning tools for beginners (in every lesson, both courses):
- **Pictures**: cartoon illustrations with Pip, the course's robot guide (variable = labelled box, list = train, if = fork in the road, loop = running track, function = machine, API = waiter, and more). All of them are on the **Picture guide** page (`#/pictures`). Attach one to a lesson in `PICTURES` in `src/data/catalog.js`, or add `illus("loop")` to a lesson's blocks.
- **Explain line by line**: every code example gets a plain-English explanation of each line (Python, SQL, terminal/Git commands, pseudocode, HTML). Automatic, from `src/lib/explain.js`; a lesson can override any line with `code(..., { explain: { 3: "..." } })`.
- **Watch it run**: an animated, video-style replay of any Python example. The current line is highlighted, variables appear as labelled memory boxes, output builds up, and Pip narrates each step (optional voice using the device's speech, free and offline). Powered by `public/tracer.py`.
- **Videos**: add your own YouTube video to any lesson with `video("YOUTUBE_ID", "Title")`.

How code runs:
- **Python** runs in the browser (Pyodide). Standard-library code, files and folders (a private in-browser file system), `input()` with typed test answers, and `unittest` all work offline.
- Lessons marked *"uses extra libraries"* (pandas, NumPy, Matplotlib, scikit-learn, sqlite3) download them from the official Pyodide CDN (cdn.jsdelivr.net) the first time; charts appear as images.
- **SQL** lessons and tasks run in the browser with alasql. Each SQL task is checked by comparing the learner's result with the model answer's result.
- Flask, Tkinter, requests and the AI API examples are shown as code to run on your own computer.

Parts with a `syllabus` number show as "Module N". Code tasks and examples can set `stdin` to feed typed answers to `input()`.
Add modules in `src/data/python/` and list them in `PY_PARTS` in `src/data/catalog.js`.

## AI Training Practice (`#/practice`)
Four core task types, each with a **Learn first** page (key-term definitions, a short discussion, worked examples, a cartoon picture and a narrated **video lesson** with Pip and voice), then **Easy / Medium / Hard** levels in 10-task sessions. Pass a level (8/10) or get enough different tasks right to unlock the next.

| Type | Tasks | Notes |
|---|---|---|
| Preference Rating | 20 per level (60) | Choose A, B or **About the same**. Responses are shown in random order and the explanations always follow the right response. |
| Text Labelling | 20 per level (60) | Sentiment, intent, spam, toxicity, PII, fact support; some include **Unclear**. |
| Image Labelling | 25 per level (75) | Cartoon emoji pictures; select every visible label (counts on Hard). |
| Image-to-Text | 25 per level (75) | Choose the accurate caption, or **None is accurate**. |

After each answer the feedback explains **both/all options**, the neutral option, a **step-by-step check table**, a "Remember" tip from Pip, and **Read aloud**. Content lives in `src/practice/`; run `node scripts/check-practice.mjs` after editing.

## CV Intelligence Lab (`#/cvlab`)
Upload a CV (PDF, Word .docx or text, or paste it). The analysis runs **on the device**, and CVs and reports are stored only in that browser, never uploaded and never visible to teachers. The report includes:
- "Add these to your profile?" suggestions (skills, roles, qualifications, languages) that fill **My CV**
- CV overview, professional strengths, transferable / technical / AI-relevant skills (each **Explicitly stated** or **Evidence inferred**, with confidence and a quote from the CV)
- capabilities (Strong / Moderate / Not shown), AI-training relevance including what is **not demonstrated**
- domain expertise with years, alignment % with AI-training roles (with development areas)
- CV quality score with 8 bands, recommended improvements, and saved CV versions

## Fully step by step
- **Pathway:** steps unlock in order; inside a step the tabs open in order (Learn → "I've finished reading" → Practise → Live tasks → Readiness); practise items open one at a time; live tasks open one after another.
- **Courses:** each lesson (AI skills, Python, 30 core skills) opens when the one before it is passed. A lesson the Pathway is currently asking for is always open.
- **"Your next step"** (Home, Pathway, lessons) always links to the single next thing to do.
- **Teachers** can open everything. Rules live in `src/lib/unlock.js`.

## 30 Core Skills Checklist (`#/core`)
Built from the guide *Core Skills for AI & Data Work Platforms*: Group A core skills (1–10), Group B AI training, evaluation and data skills (11–20), Group C technical and specialist skills (21–30), plus the recommended learning order and "how to use this checklist". Each skill (`#/core/1`–`#/core/30`) has the guide's definition, a line-by-line simple explanation, a task example, common mistakes, practice links, a self-rating (Beginner / Developing / Confident) and a two-question quick check where every option is explained. Each skill belongs to a Pathway step and must be passed there. Learners can download their checklist as CSV; the page warns when someone rates a skill Confident without passing its check. Content: `src/core/`.

## Video lessons, colour pictures and simple examples
Every lecture (all 92 lessons, the 30 core skills and every Pathway step) now has:
- **A video lesson** at the top: a narrated, animated slideshow built automatically from the lesson itself: colour pictures, points appearing as they're spoken, code slides with explanations, tips, a simple example and a recap. Captions, 0.75×/1×/1.25× speed, voice on/off and full screen. It uses the device's voice, so it works offline. (`src/visual/slides.js`, `src/components/visual/LessonVideo.jsx`)
- **A colour picture for each section**, picked by topic from 45 themes (labelling, fact-checking, loops, databases, medicine and more). The 15 hand-drawn cartoon scenes are kept where they exist. (`src/visual/themes.js`, `ConceptArt.jsx`)
- **A "Simple example" card** with an everyday comparison (a variable is a labelled box, a loop is washing every plate, a rubric is a marking scheme), with read-aloud and line-by-line. When the AI is on, **Another simple example** asks Claude for a fresh one. (`SimpleExample.jsx`, `api/ai.js` mode `example`)

## Explain mode and Ask AI
- **Explain** (lightbulb in the top bar): when on, tapping any sentence, paragraph, heading, list item, task, answer or code block opens a line-by-line panel: each line in simple words, an example, words to know, and read-aloud. Selecting any words shows an **Explain** button too.
- **Ask AI** (bottom right): Pip answers questions about the current page and the whole site, in simple English, with links. Answers can be read aloud or explained line by line.
- With `ANTHROPIC_API_KEY` set (see HOW_TO_GO_LIVE.md), both use Claude through the server function `api/ai.js` (the key never reaches the browser). Without it they still work, using the built-in glossary (`src/ai/glossary.js`), the code explainer and a search over the site's own guides (`src/ai/guides.js`).

## Platform Pathway (`#/pathway`)
A step-by-step route, each step unlocking the next:
**Step 0 Foundations → 1 Mercor → 2 micro1 → 3 Handshake AI → 4 Outlier → 5 More platforms → 6 Apply.**
Each platform step has four parts: **Learn** how it works (read-aloud), **Practise** the listed skills and practice levels until passed, **Live tasks** in a realistic timed workflow, and a **Readiness** check (all practise items passed + 80% of live tasks at 70%+).

Live tasks (40, in `src/pathway/tasks/`) follow one workflow for every platform: project page → **Start task** → Important/Notes → select the certified task type (timer starts, with pause and time limit) → do the task → Submit → (Handshake-style: "I submitted my task") → **Task complete: confirm time** → feedback. Tools: 5-point A/B preference with open feedback (text, code, chat, image captions and drawn text-to-image designs), dimension ratings (No/Minor/Major issues + overall), rubric grading (Met/Not met), AI interview practice (question read aloud, answer by voice or typing) and ideal-response rewrites. Feedback explains both responses (✓ right, ✗ wrong, ~ neutral), compares your choice with the expected one, ticks the key points your justification covered, and gives a model answer and a line-by-line lesson, all with Read aloud.
Step 5 lists 87 platforms (`src/pathway/platforms.js`) grouped into six practice tracks, with a "ready" badge per track and a personal shortlist. Platforms we couldn't verify are marked **Verify**. This is unofficial training, not affiliated with any platform.

## Community, Classroom, Calendar, Members (`#/community`)
- **Community**: posts with categories (General, Announcements, Wins, Questions, Introductions), pictures, likes, comments, search, pinned posts and a next-event banner.
- **Classroom**: course cards with progress for every built-in course (Start Here, Pathway, AI Skills, Python, Practice, CV Lab) plus courses teachers create (video lessons, notes, resources, mark complete).
- **Calendar**: month view and upcoming list; teachers add events with join links and weekly repeats; learners add them to Google Calendar or download an .ics file.
- **Members**: levels 1–9 from points (passed lesson tasks, correct practice tasks, passed live tasks, likes received), bios and a leaderboard.

Without Supabase this area runs in **demo mode** on the device with example content, and you're the teacher. With Supabase it's shared: run `supabase/community.sql` (see HOW_TO_GO_LIVE.md).

## Run locally
```bash
npm install
npm run dev      # http://localhost:5173 (put ANTHROPIC_API_KEY in .env.local to try the AI locally)
npm run build    # output in dist/
npm run check    # checks every task: answers valid, code solutions pass, starters fail
```

## Editing content
Each part is one file in `src/data/parts/`. A module is `{ id, title, summary, roles, minutes, blocks, tasks }`.
Task builders are in `src/data/helpers.js`: `choice`, `label`, `rank`, `rate`, `written`, `codeTask`.
Run `npm run check` after editing.
