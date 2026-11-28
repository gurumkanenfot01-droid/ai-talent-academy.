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
    if "capital of france" in p:
        return "The capital of France is Paris."
    if "capital of nigeria" in p:
        return "The capital of Nigeria is Abuja."
    return f'(Practice AI) I received your prompt: "{prompt}". A real AI model would answer it here.'

def get_ai_response(prompt):
    """Send a prompt to the (pretend) AI and give back its reply as a string."""
    return ask_ai(prompt)

def print_ai_response(prompt):
    """Send a prompt to the (pretend) AI and print the reply."""
    print(get_ai_response(prompt))
`;
export const PRACTICE_NOTE = "ask_ai(prompt), get_ai_response(prompt) and print_ai_response(prompt): a pretend AI that works offline";

export default {
  id: "py-ai-start",
  syllabus: "0A",
  title: "AI Python: Start Here",
  color: "teal",
  icon: "Sparkles",
  blurb: "Why a little code is worth learning in the age of AI, what programs really are, why Python, how to code with an AI chatbot beside you, and your first program.",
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
      id: "py-ai-first-program",
      title: "Your First Program, with an AI Buddy",
      summary: "Ask a chatbot for Hello, World!, run it here, change it, add comments, and use the chatbot to fix a bug.",
      roles: ["Everyone"],
      minutes: 15,
      blocks: [
        h("Prompts and responses"),
        p("What you type into a chatbot is called a **prompt**. What it writes back is the **response**. Programmers sometimes call the response a **completion**, because the model \"completes\" your text. If part of the answer is unclear, just ask a **follow-up question**, for example \"What does *syntax* mean?\""),
        tip("When you ask a general chatbot for code, say which language you want: \"in Python\". There are many programming languages, and it may otherwise pick a different one."),
        h("Hello, World!"),
        p("For decades, the first program most people write simply makes the computer say hello. Ask any chatbot \"What's the first program beginners usually write, in Python?\" and you'll get this:"),
        code(py`
print("Hello, World!")
`),
        p("Press **Run** (or **Ctrl + Enter**; **Cmd + Enter** on a Mac) inside the code box. You've just joined millions of people who started coding with exactly this line."),
        h("Make it yours"),
        p("Change the text between the quotes, then run it again. You can edit every example on this site."),
        code(py`
print("Hello, Amara!")
print("Hello to my mum and my little brother!")
`),
        p("A good habit: ask the chatbot to change the code (\"Change this so it says hello to me. My name is Amara.\"), then copy its answer into the box and run it. That's the copy, paste and run loop you'll use all the time."),
        h("Comments: notes for people"),
        p("A line that starts with `#` is a **comment**. Python ignores it completely. Comments explain the code to you, your future self and anyone else reading it."),
        code(py`
# This program greets the reader.
# Python skips every line that starts with #.
print("Good morning!")
# print("This line is switched off, so it won't show.")
print("Have a great day of coding.")
`),
        h("Bugs happen to everyone"),
        p("A mistake in code is called a **bug**, and fixing it is **debugging**. Even experienced developers make typos every day. Run this code: it has a bug."),
        code(py`
print("Welcome to Python!)
`, { expectError: true }),
        p("Python shows an **error message**. Paste the code and the error into a chatbot and ask \"What's wrong with this code, and how do I fix it?\" It will spot that the closing quotation mark is missing. Fix it in the box above and run it again."),
        list(
          "Ask \"What does this error message mean?\" to learn from the error, not just fix it.",
          "Words like *string* and *syntax* in error messages will make sense after the next few lessons.",
        ),
        h("Try it"),
        list("Print your favourite food.", "Print a question, like \"How are you feeling today?\"", "Make a bug on purpose (delete a bracket or a quote), run it, then ask a chatbot to help you fix it."),
      ],
      tasks: [
        choice("In a chatbot, what is the \"prompt\"?", ["The chatbot's answer", "The text you type in to ask or instruct it", "An error message", "The Run button"], 1, "Your prompt goes in; the response (or completion) comes back."),
        choice("What does Python do with this line?\n# print(\"Hi\")", ["Prints Hi", "Prints # print(\"Hi\")", "Nothing: it's a comment, so Python ignores it", "Shows an error"], 2, "Lines starting with # are comments."),
        choice("You get an error you don't understand. What's a good next step?", ["Delete everything and start again", "Paste the code and the error into a chatbot and ask what it means and how to fix it", "Give up", "Restart the computer"], 1, "Chatbots are very good at spotting small mistakes like missing quotes or brackets."),
        codeTask({
          q: "Write a program that prints `Hello, Python!` on the first line and `I wrote this myself.` on the second line. Add at least one comment.",
          starter: py`
# Write your program below
`,
          hint: "Two print() lines. A comment starts with #.",
          solution: py`
# My first program
print("Hello, Python!")
print("I wrote this myself.")
`,
          tests: [
            test("Prints both lines", py`assert __output__.strip().splitlines() == ["Hello, Python!", "I wrote this myself."], f"Output was: {__output__!r}"`),
          ],
        }),
        codeTask({
          q: "This code has two bugs. Fix it so it prints `Python is fun` and then `Bugs are normal`.",
          starter: py`
print("Python is fun)
print("Bugs are normal"
`,
          hint: "The first line is missing a closing quote. The second is missing a closing bracket.",
          solution: py`
print("Python is fun")
print("Bugs are normal")
`,
          tests: [test("Both lines", py`assert __output__.strip().splitlines() == ["Python is fun", "Bugs are normal"], f"Output was: {__output__!r}"`)],
        }),
      ],
    },
    {
      id: "py-ai-learning-tips",
      title: "Tips for Learning to Code",
      summary: "Run the code, predict before you press Run, practise, make mistakes on purpose, and use the chatbot to learn, not just to copy.",
      roles: ["Everyone"],
      minutes: 6,
      blocks: [
        h("Learning to code is like learning a language"),
        p("You can't learn to speak French by only listening. You have to open your mouth and try. Coding is the same: watching and reading help, but **running and changing code** is how it sticks."),
        h("Six habits that work"),
        list(
          "**Run every example.** Then change one thing and run it again.",
          "**Predict first.** Before pressing Run, say what you think will happen. Were you right?",
          "**Ask \"what if?\"** What if I delete this quotation mark? What if I add an extra bracket? Try it and see.",
          "**Do the practice tasks.** Doing beats watching every time.",
          "**Use the chatbot as a patient buddy.** Ask \"How does this code work?\" or \"Why is it like this?\" as often as you like.",
          "**Read the explanation, don't just copy the answer.** Ask for a hint first, then the full answer only if you need it.",
        ),
        h("Errors are part of learning"),
        p("Nobody gets everything right the first time in a new language. Errors aren't failure: they're Python telling you exactly where to look. Read the message, try a different approach, or ask your buddy."),
        h("Go at your own pace"),
        p("Pause, re-read, and come back tomorrow. Short, regular practice (even 20 minutes a day) beats one long session a week. Your streak on the Home page helps you keep going."),
        tip("Stuck for more than 15 minutes? Ask the chatbot, or post your question in the Community. Explaining your problem often helps you solve it."),
      ],
      tasks: [
        label("Helpful habit or unhelpful habit?", ["Helpful", "Unhelpful"], [
          ["Predicting the output before pressing Run", "Helpful"],
          ["Copying the chatbot's answer without reading it", "Unhelpful"],
          ["Breaking code on purpose to see the error", "Helpful"],
          ["Only watching videos and never running code", "Unhelpful"],
          ["Asking the chatbot \"how does this code work?\"", "Helpful"],
        ], "Active practice and curiosity build real skill."),
        choice("Your code gives an error on the first try. What does that mean?", ["You're not suited to coding", "It's normal: read the message, try again or ask for help", "Python is broken", "You must start over"], 1, "Everyone gets errors, every day."),
      ],
    },
  ],
};
