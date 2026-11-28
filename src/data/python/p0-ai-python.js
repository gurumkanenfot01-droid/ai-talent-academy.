// AI Python: start here. Why a little code helps everyone, what programs are, why Python,
// coding with an AI chatbot beside you, and getting your computer to use AI for you.
import { py, p, h, list, tip, warn, code, test, choice, label, rank, codeTask, flow } from "../helpers.js";

// A pretend AI used in practice tasks: it works offline and always gives the same answer.
export const PRACTICE_AI = py`
def ask_ai(prompt):
    """A pretend AI for practice. It works offline and gives the same answer every time."""
    p = prompt.lower()
    if "sentiment" in p or "positive or negative" in p:
        good = ["love", "great", "excellent", "fast", "happy", "perfect", "friendly"]
        bad = ["late", "broken", "bad", "slow", "terrible", "refund", "rude"]
        text = p.split(":")[-1]
        score = sum(w in text for w in good) - sum(w in text for w in bad)
        return "positive" if score > 0 else "negative" if score < 0 else "neutral"
    if "summar" in p:
        body = prompt.split(":", 1)[-1].strip()
        return body.split(".")[0].strip() + "."
    if "json" in p:
        return '{"label": "question", "confidence": 0.9}'
    if "translate" in p:
        return "Bonjour"
    return "I'm a practice AI. Ask me to summarise, give the sentiment, or answer in JSON."
`;
export const PRACTICE_NOTE = "ask_ai(prompt), a pretend AI that works offline";

export default {
  id: "py-ai-start",
  syllabus: "0",
  title: "AI Python: Start Here",
  color: "teal",
  icon: "Sparkles",
  blurb: "Why a little code is worth learning in the age of AI, what programs really are, why Python, and how to code with an AI chatbot beside you.",
  skills: [
    {
      id: "py-ai-why-code",
      title: "Why Learn a Little Code Now?",
      summary: "AI chatbots have made coding cheaper to learn and more useful for every job, not just for software engineers.",
      roles: ["Everyone"],
      minutes: 8,
      blocks: [
        h("Code is not only for programmers any more"),
        p("Not long ago, learning to code took months, and it wasn't clear how it would help someone who wasn't a software engineer. That has changed. **AI chatbots** like Claude, ChatGPT and Gemini can explain code, write first drafts and help you fix mistakes. Learning is faster, and a little code now goes a long way."),
        p("People in admin, marketing, journalism, research, finance, teaching and AI-training work now write **small programs** to save hours of repetitive work. You don't need to become a developer to get real value."),
        h("What a little code can do at work"),
        list(
          "**Admin**: check a shared calendar every morning and send an alert when a meeting moves.",
          "**Marketing**: clean a list of 2,000 email addresses, removing duplicates and typos in seconds.",
          "**Research**: send 50 articles to an AI model and collect a one-line summary of each into a spreadsheet.",
          "**AI trainer**: check 500 of your own labels for consistency before you submit them.",
          "**Finance**: pull numbers out of dozens of PDF invoices into one table.",
        ),
        h("You never have to code alone"),
        p("Think of an AI chatbot as a patient coding buddy sitting next to you. You describe what you want, it suggests code, you run it, and you ask it to explain anything you don't understand. In this course you learn Python **and** this way of working from day one."),
        warn("The buddy is helpful but not perfect. It can be confidently wrong. Your job is to understand the code well enough to check it, run it and test it. That's exactly what this course teaches."),
        h("And it's fun"),
        p("The first time a few lines you wrote do in one second what used to take you an hour, it feels like a superpower. Small wins add up quickly."),
        tip("Write down one boring, repetitive task from your own work or studies. By the end of these lessons you'll know how to start automating it."),
      ],
      tasks: [
        choice("Why is learning to code easier today than ten years ago?", ["Computers are faster", "AI chatbots can explain code, suggest drafts and help fix mistakes", "Python got shorter", "Coding is no longer needed"], 1, "AI tools have lowered the cost and effort of learning, and they keep helping once you're writing real code."),
        choice("Who can benefit from writing a little code?", ["Only software engineers", "Only data scientists", "Almost anyone who does knowledge work, from admin to marketing to AI training", "Nobody, now that AI exists"], 2, "Small programs save time in almost every desk job."),
        label("Is this a good job for a small program?", ["Good fit", "Not a good fit"], [
          ["Renaming 300 photo files to a standard pattern", "Good fit"],
          ["Deciding whether to accept a job offer", "Not a good fit"],
          ["Summarising 40 customer reviews with an AI model", "Good fit"],
          ["Checking a spreadsheet of 1,000 rows for missing values", "Good fit"],
          ["Comforting a friend who is upset", "Not a good fit"],
        ], "Programs shine at repetitive, rule-based or large-volume tasks. Judgement and empathy stay with people."),
        choice("An AI chatbot gives you code. What should you do?", ["Paste it into production straight away", "Run it, read it, ask it to explain parts you don't understand, and test the result", "Ignore it", "Ask a different chatbot the same thing until two agree"], 1, "You stay responsible for code you use. Run it, understand it and test it."),
      ],
    },
    {
      id: "py-ai-what-is-program",
      title: "Programs Are Precise Instructions",
      summary: "A program is a recipe a computer follows exactly. See why precision matters and write your first lines.",
      roles: ["Everyone"],
      minutes: 12,
      blocks: [
        h("A recipe for a computer"),
        p("A **computer program** is a set of precise instructions that tells a computer how to do a task. It's like a recipe: follow the same steps and you get the same result every time."),
        p("The difference is that a computer follows instructions **exactly**. A person reading \"add some salt\" makes a sensible guess. A computer can't guess: you must say how much, when and where."),
        flow("Making tea, as a program", [["start", "Start"], ["process", "Fill the kettle with 500 ml of water"], ["process", "Boil the water"], ["process", "Put 1 tea bag in a cup"], ["process", "Pour 250 ml of water into the cup"], ["decision", "Has it brewed for 3 minutes?"], ["process", "Remove the tea bag"], ["end", "End"]], "Every step is exact: how much, what order, and when to stop."),
        h("Programs are everywhere"),
        list(
          "Sending a message on your phone runs programs someone wrote.",
          "GPS navigation, banking apps and video calls are programs.",
          "Speech recognition and eye-tracking tools that help people with disabilities are programs.",
          "Scientists use programs to process telescope images and huge physics experiments.",
          "AI chatbots are programs, and programs can also **use** AI chatbots.",
        ),
        h("Your first program"),
        p("Press **Run** on the code below. `print()` tells Python to show something on the screen."),
        code(py`
print("Hello! I'm learning Python.")
print("Programs follow instructions in order.")
print(2 + 3)
`),
        p("The computer ran the three lines **in order**, top to bottom. The last line wasn't text in quotes, so Python worked out `2 + 3` and printed `5`."),
        h("Precise versus vague"),
        p("Compare a vague instruction with a precise one:"),
        list("Vague: \"Tidy up the customer list.\"", "Precise: \"Remove spaces at the start and end of each name, make each email lower case, and delete rows where the email is empty.\""),
        p("Only the precise version can become code. Learning to write clear, step-by-step instructions is the heart of programming, and it also makes your AI prompts much better."),
        tip("When an AI chatbot writes code for you, the clearer your instructions, the better the code. Precise thinking helps you twice."),
      ],
      tasks: [
        choice("What is a computer program?", ["A machine", "A set of precise instructions that tells a computer how to do a task", "A website", "A type of AI"], 1, "Like a recipe, but followed exactly."),
        label("Precise enough for a computer?", ["Precise", "Too vague"], [
          ["Make the report look nicer", "Too vague"],
          ["Sort the rows by date, newest first", "Precise"],
          ["Delete rows where the email column is empty", "Precise"],
          ["Fix the weird names", "Too vague"],
          ["Round every price to 2 decimal places", "Precise"],
        ], "A computer needs exact rules: what to change, how, and when."),
        codeTask({
          q: "Write a program that prints exactly these two lines:\n`My name is Ada`\n`I am learning Python with AI`",
          starter: py`
# use print() twice
`,
          hint: "print(\"My name is Ada\") then print(\"I am learning Python with AI\")",
          solution: py`
print("My name is Ada")
print("I am learning Python with AI")
`,
          tests: [
            test("First line", py`assert "My name is Ada" in __output__, f"Output was: {__output__!r}"`),
            test("Second line", py`assert "I am learning Python with AI" in __output__, f"Output was: {__output__!r}"`),
          ],
        }),
        choice("In what order does Python run these lines?\nprint(\"A\")\nprint(\"B\")\nprint(\"C\")", ["C, B, A", "A, B, C (top to bottom)", "In a random order", "All at the same time"], 1, "Python runs lines in order, from top to bottom."),
      ],
    },
    {
      id: "py-ai-why-python",
      title: "Why Python?",
      summary: "Python is readable, popular, packed with ready-made tools, and the language most AI work is done in.",
      roles: ["Everyone"],
      minutes: 8,
      blocks: [
        h("The most popular language"),
        p("**Python** is one of the most widely used programming languages in the world, and the main language of AI. Most AI developers use it every day."),
        h("Why beginners and professionals both love it"),
        list(
          "**Readable**: Python looks close to plain English. `if age >= 18: print(\"Adult\")` is easy to follow.",
          "**Libraries**: thousands of free, ready-made tools for spreadsheets, PDFs, websites, charts and AI models.",
          "**Community**: millions of developers. Almost any question you have has been asked and answered.",
          "**AI chatbots know it well**: Claude, ChatGPT and Gemini are very good at Python, so your coding buddy is strong here.",
          "**Everywhere**: AI apps, chatbots, self-driving research, healthcare, finance, websites, games and automation scripts.",
        ),
        h("Compare: one idea, two languages"),
        p("Printing the numbers 1 to 3 in Python:"),
        code(py`
for n in range(1, 4):
    print(n)
`),
        p("The same in Java needs a class, a method and more symbols. Python lets you focus on the problem, not the punctuation."),
        tip("Python is a great first language, and the skills you learn (variables, loops, functions, data) carry over to every other language."),
      ],
      tasks: [
        choice("Which is NOT a reason Python is popular?", ["It's readable", "It has many free libraries", "It only works on one type of computer", "AI chatbots know it well"], 2, "Python runs on Windows, macOS, Linux and in the browser, as on this site."),
        choice("Why does it help that AI chatbots know Python well?", ["They can run your computer for you", "They can explain Python code and help you fix problems quickly", "They replace learning", "They make Python faster"], 1, "A strong coding buddy makes learning and debugging much faster."),
        codeTask({
          q: "Change the loop so it prints the numbers 1 to 5, one per line.",
          starter: py`
for n in range(1, 4):
    print(n)
`,
          hint: "range(1, 6) gives 1, 2, 3, 4, 5 (it stops before 6).",
          solution: py`
for n in range(1, 6):
    print(n)
`,
          tests: [test("Prints 1 to 5", py`assert __output__.split() == ["1", "2", "3", "4", "5"], f"Output was: {__output__!r}"`)],
        }),
      ],
    },
    {
      id: "py-ai-chatbot-buddy",
      title: "Coding with an AI Chatbot",
      summary: "A simple, safe workflow for learning and coding with an AI buddy: ask well, run, read, test and fix.",
      roles: ["Everyone"],
      minutes: 15,
      blocks: [
        h("The buddy workflow"),
        flow("Coding with an AI buddy", [["start", "Start: a clear goal"], ["process", "Ask for a small piece of code"], ["process", "Read it: ask it to explain any line you don't understand"], ["process", "Run it on a small example"], ["decision", "Does it work and give the right answer?"], ["process", "Paste the exact error or wrong output back and ask why"], ["end", "Test with tricky inputs, then use it"]], "Small steps, run often, and always understand what you use."),
        h("Ask well: a prompt template for code"),
        p("Good coding prompts say **what you have**, **what you want**, and **any rules**. For example:"),
        code(py`
I'm a beginner learning Python.
I have a list of names like ["  ada ", "KOFI", "Zara  "].
Write a short function that returns them trimmed and in Title Case.
Use only basic Python (no libraries), add a comment on each line,
and show one example of calling it.
`, { lang: "text", run: false }),
        h("Prompts that help you learn"),
        list(
          "\"Explain this code line by line, in simple words.\"",
          "\"I got this error: (paste it). What does it mean and how do I fix it?\"",
          "\"Give me 3 tricky inputs to test this function with.\"",
          "\"Is there a simpler way to write this for a beginner?\"",
          "\"Don't give me the answer. Give me a hint for the next step.\"",
        ),
        h("Check the buddy's work"),
        list(
          "**Run it.** Code that looks right can still be wrong.",
          "**Test edge cases**: empty lists, zero, very long text, unusual names.",
          "**Watch for made-up things**: functions or libraries that don't exist. If Python says `NameError` or `ModuleNotFoundError`, ask the chatbot to check.",
          "**Keep it simple**: if you can't explain the code, ask for a simpler version.",
        ),
        warn("Never paste passwords, API keys, or private data about real people (CVs, customer details, health or bank information) into a chatbot unless your employer has approved that tool for it."),
        tip("In this academy, the **Explain** button (the lightbulb) and **Ask AI** work like a coding buddy on any lesson or code block."),
      ],
      tasks: [
        rank("Rank these coding prompts from best to worst.", {
          A: "make code for names",
          B: "I have a Python list of names with extra spaces and mixed capitals. Write a beginner-friendly function that trims them and uses Title Case, with comments and one example.",
          C: "Write a Python function to clean a list of names.",
        }, ["B", "C", "A"], "B says what you have, what you want and the rules. C is OK but leaves the details to guesswork. A is far too vague."),
        choice("The chatbot's code fails with `ModuleNotFoundError: No module named 'easyclean'`. What's the most likely problem?", ["Your computer is broken", "The library may not exist or isn't installed; ask the chatbot to check or to use basic Python instead", "Python is out of date", "You typed the prompt wrong"], 1, "Chatbots sometimes invent library names. Check, install a real one, or ask for a plain-Python version."),
        label("Good practice or risky?", ["Good practice", "Risky"], [
          ["Pasting the exact error message and asking what it means", "Good practice"],
          ["Pasting your company's API key so the chatbot can test the code", "Risky"],
          ["Running the code on a small example before using it on real data", "Good practice"],
          ["Using code you don't understand on your client's files", "Risky"],
          ["Asking for three tricky test inputs", "Good practice"],
          ["Pasting a customer list with names and phone numbers into a public chatbot", "Risky"],
        ], "Run, read and test, and never share secrets or private data with unapproved tools."),
        choice("You want to learn, not just get an answer. Which prompt fits best?", ["\"Just write the full program.\"", "\"Give me a hint for the next step, not the full answer.\"", "\"Do my homework.\"", "\"Write it in any language.\""], 1, "Hints keep you thinking, which is how the skill sticks."),
      ],
    },
    {
      id: "py-ai-computer-uses-ai",
      title: "Let Your Computer Use AI for You",
      summary: "With a few lines of Python, your computer can send prompts to an AI model and use the answers, for one item or a thousand.",
      roles: ["Everyone"],
      minutes: 15,
      blocks: [
        h("From you using AI, to your program using AI"),
        p("When you chat with an AI, **you** type each prompt. With Python, **your program** can send prompts to an AI model and use the replies. That means you can ask the same thing about 1,000 items while you get on with other work."),
        h("A prompt is just a string"),
        p("To Python, a prompt is a piece of text: a **string**. You can build it from variables with an **f-string** (a string with `f` in front, where `{name}` is replaced by the variable's value)."),
        code(py`
review = "The delivery was late and the box was broken."
prompt = f"Is this review positive or negative? Review: {review}"
print(prompt)
`),
        h("Send it to an AI"),
        p("On this site you'll practise with **ask_ai()**, a pretend AI that works offline. It behaves like a real model's function: you give it a prompt string and it gives back a reply string."),
        code(py`
def ask_ai(prompt):
    # A pretend AI for practice (a real one would call an AI model).
    if "positive or negative" in prompt:
        return "negative" if "late" in prompt or "broken" in prompt else "positive"
    return "I'm a practice AI."

review = "The delivery was late and the box was broken."
reply = ask_ai(f"Is this review positive or negative? Review: {review}")
print("The AI says:", reply)
`),
        h("Now do it for many items"),
        p("This is where code beats chatting. A **loop** sends one prompt per review:"),
        code(py`
def ask_ai(prompt):
    if "positive or negative" in prompt:
        return "negative" if "late" in prompt or "broken" in prompt else "positive"
    return "I'm a practice AI."

reviews = [
    "Great service, fast delivery!",
    "The delivery was late.",
    "I love it, perfect gift.",
    "Arrived broken, very disappointed.",
]
for r in reviews:
    answer = ask_ai(f"Is this review positive or negative? Review: {r}")
    print(answer, "-", r)
`),
        h("What the real thing looks like"),
        p("With a real AI model the idea is the same; `ask_ai` just calls the provider's API. Here's the shape of it with Claude (you'd need an API key, so it doesn't run in the browser):"),
        code(py`
import anthropic

client = anthropic.Anthropic()   # reads your ANTHROPIC_API_KEY from the environment

def ask_ai(prompt):
    response = client.messages.create(
        model="claude-opus-5-5",
        max_tokens=500,
        messages=[{"role": "user", "content": prompt}],
    )
    return response.content[0].text

print(ask_ai("Explain a Python loop in one sentence."))
`, { run: false }),
        warn("Keep API keys out of your code and out of shared files. Real AI calls can cost money, so test on a few items before running a thousand."),
        tip("The next module, **AI Python in Practice**, comes after you've learned loops, lists and functions. There you'll build real mini tools: batch prompts, structured answers, files and checks."),
      ],
      tasks: [
        choice("What's the main advantage of calling an AI from Python instead of chatting?", ["It's always free", "Your program can send the same kind of prompt for hundreds of items automatically", "The AI gets smarter", "You don't need prompts"], 1, "Code turns one useful prompt into a repeatable tool."),
        choice("What does this print?\nname = \"Ada\"\nprint(f\"Hello, {name}!\")", ["Hello, {name}!", "Hello, Ada!", "Hello, name!", "An error"], 1, "In an f-string, {name} is replaced by the value of the variable."),
        codeTask({
          q: "Write `make_prompt(review)` that returns exactly:\n`Is this review positive or negative? Review: <review>`",
          starter: py`
def make_prompt(review):
    # return an f-string
    pass
`,
          hint: "return f\"Is this review positive or negative? Review: {review}\"",
          solution: py`
def make_prompt(review):
    return f"Is this review positive or negative? Review: {review}"
`,
          tests: [
            test("Builds the prompt", py`assert make_prompt("Great!") == "Is this review positive or negative? Review: Great!", make_prompt("Great!")`),
            test("Works for any review", py`assert make_prompt("Too slow.").endswith("Review: Too slow.")`),
          ],
        }),
        codeTask({
          q: "Use the ready-made `ask_ai(prompt)` to get the sentiment of every review in `reviews`. Write `sentiments(reviews)` that returns a list of the AI's answers, in order.",
          prelude: PRACTICE_AI,
          preludeNote: PRACTICE_NOTE,
          starter: py`
def sentiments(reviews):
    answers = []
    for r in reviews:
        # build a prompt, ask the AI, add the answer to the list
        pass
    return answers
`,
          hint: "answers.append(ask_ai(f\"What is the sentiment of this review, positive or negative? Review: {r}\"))",
          solution: py`
def sentiments(reviews):
    answers = []
    for r in reviews:
        answers.append(ask_ai(f"What is the sentiment of this review, positive or negative? Review: {r}"))
    return answers
`,
          tests: [
            test("Three reviews", py`assert sentiments(["I love it", "It arrived late", "Great and fast"]) == ["positive", "negative", "positive"], sentiments(["I love it", "It arrived late", "Great and fast"])`),
            test("Empty list", py`assert sentiments([]) == []`),
          ],
        }),
      ],
    },
  ],
};
