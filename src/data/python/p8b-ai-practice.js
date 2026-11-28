// AI Python in Practice: after loops, lists and functions, build small real tools that use AI:
// prompt templates, batches, structured (JSON) answers, files, checking AI output, and a mini project.
import { py, p, h, list, tip, warn, code, test, choice, label, rank, codeTask, flow } from "../helpers.js";
import { PRACTICE_AI, PRACTICE_NOTE } from "./p0-ai-python.js";

const AI = { prelude: PRACTICE_AI, preludeNote: PRACTICE_NOTE };

export default {
  id: "py-ai-practice",
  syllabus: "12B",
  title: "AI Python in Practice",
  color: "indigo",
  icon: "Sparkles",
  blurb: "Use what you know (strings, lists, loops, dictionaries, functions) to build small tools that use AI: prompt templates, batches, JSON answers, files and quality checks.",
  skills: [
    {
      id: "py-ai-prompt-templates",
      title: "Prompt Templates in Python",
      summary: "Build clear, reusable prompts from variables with f-strings, multi-line strings and functions.",
      roles: ["AI trainer", "Analyst", "Developer"],
      minutes: 15,
      blocks: [
        h("Why templates?"),
        p("If you'll ask an AI the same kind of question many times, write the prompt **once** as a template and fill in the parts that change. Your prompts stay consistent, which makes the answers easier to compare and check."),
        h("Multi-line prompts"),
        p("Triple quotes let a string span several lines. Put `f` in front to fill in variables:"),
        code(py`
product = "wireless earbuds"
audience = "students"
words = 40

prompt = f"""You are a helpful copywriter.
Write a product description for {product}.
Audience: {audience}.
Length: at most {words} words.
Tone: friendly and clear."""

print(prompt)
`),
        h("A template function"),
        p("Wrap the template in a **function** so you can reuse it with different values:"),
        code(py`
def summary_prompt(text, max_words=30, audience="a beginner"):
    return f"""Summarise the text below for {audience}.
Use at most {max_words} words. Plain English, no jargon.

Text: {text}"""

print(summary_prompt("Python is a popular programming language used in AI."))
print("---")
print(summary_prompt("Photosynthesis turns light into chemical energy.", max_words=15, audience="a 10-year-old"))
`),
        h("Build rules from a list"),
        p("Keep your rules in a list and join them into the prompt. Adding or removing a rule is then one line:"),
        code(py`
rules = [
    "Answer in English.",
    "Use at most 3 bullet points.",
    "If you are not sure, say so.",
]
prompt = "Explain what an API is.\n\nRules:\n" + "\n".join("- " + r for r in rules)
print(prompt)
`),
        tip("A good prompt template says the role, the task, the input, the format and the limits, just as you learned in Prompt Engineering in the AI Platform Skills course."),
      ],
      tasks: [
        choice("Why use a prompt template instead of typing each prompt by hand?", ["Templates are shorter", "The prompts stay consistent, so answers are easier to compare, and you only write it once", "AI models require templates", "Templates are free"], 1, "Consistency and reuse are the big wins."),
        codeTask({
          q: "Write `label_prompt(text, labels)` that returns:\n`Classify the text into one of: <labels joined with \", \">. Answer with the label only. Text: <text>`\nExample: `label_prompt(\"Where is my order?\", [\"question\", \"complaint\"])` gives `Classify the text into one of: question, complaint. Answer with the label only. Text: Where is my order?`",
          starter: py`
def label_prompt(text, labels):
    pass
`,
          hint: "\", \".join(labels) turns the list into one string. Then use an f-string.",
          solution: py`
def label_prompt(text, labels):
    options = ", ".join(labels)
    return f"Classify the text into one of: {options}. Answer with the label only. Text: {text}"
`,
          tests: [
            test("Example", py`assert label_prompt("Where is my order?", ["question", "complaint"]) == "Classify the text into one of: question, complaint. Answer with the label only. Text: Where is my order?", label_prompt("Where is my order?", ["question", "complaint"])`),
            test("Three labels", py`assert "one of: a, b, c." in label_prompt("x", ["a", "b", "c"])`),
          ],
        }),
        codeTask({
          q: "Write `with_rules(task, rules)` that returns the task, a blank line, `Rules:`, then each rule on its own line starting with `- `.\nExample: `with_rules(\"Explain loops.\", [\"Be brief.\", \"Use an example.\"])` returns `\"Explain loops.\\n\\nRules:\\n- Be brief.\\n- Use an example.\"`",
          starter: py`
def with_rules(task, rules):
    pass
`,
          hint: "task + \"\\n\\nRules:\\n\" + \"\\n\".join(\"- \" + r for r in rules)",
          solution: py`
def with_rules(task, rules):
    return task + "\n\nRules:\n" + "\n".join("- " + r for r in rules)
`,
          tests: [test("Example", py`assert with_rules("Explain loops.", ["Be brief.", "Use an example."]) == "Explain loops.\n\nRules:\n- Be brief.\n- Use an example.", repr(with_rules("Explain loops.", ["Be brief.", "Use an example."]))`)],
        }),
      ],
    },
    {
      id: "py-ai-batches",
      title: "Batches: One Prompt, Many Items",
      summary: "Loop over a list, ask the AI about each item, collect the answers and count the results with a dictionary.",
      roles: ["AI trainer", "Analyst", "Developer"],
      minutes: 15,
      blocks: [
        h("The batch pattern"),
        flow("Batch processing", [["start", "Start with a list of items"], ["process", "For each item: build the prompt"], ["process", "Ask the AI and get a reply"], ["process", "Store the reply next to the item"], ["decision", "More items?"], ["end", "Summarise the results"]], "The same few lines work for 5 items or 5,000."),
        p("In these lessons `ask_ai()` is a pretend AI that works offline, so you can practise for free. Swap in a real model later and the rest of your code stays the same."),
        code(py`
def ask_ai(prompt):
    # pretend AI: spots a few words
    text = prompt.lower()
    if "late" in text or "broken" in text:
        return "negative"
    if "love" in text or "great" in text:
        return "positive"
    return "neutral"

reviews = ["I love this phone", "Arrived late", "It's okay", "Great value", "Screen was broken"]

results = []
for review in reviews:
    answer = ask_ai(f"Sentiment of this review (positive, negative or neutral): {review}")
    results.append({"review": review, "sentiment": answer})

for r in results:
    print(r["sentiment"].ljust(9), r["review"])
`),
        h("Count the results"),
        p("A **dictionary** is perfect for counting: the label is the key and the count is the value."),
        code(py`
answers = ["positive", "negative", "neutral", "positive", "negative", "positive"]
counts = {}
for a in answers:
    counts[a] = counts.get(a, 0) + 1
print(counts)

best = max(counts, key=counts.get)
print("Most common:", best)
`),
        tip("Start with 3 to 5 items and check every answer by eye. Only run the whole batch when the small run looks right."),
        warn("With a real AI, every call takes time and may cost money. Print progress (\"12 of 200 done\") and save results as you go, so a failure halfway doesn't lose everything."),
      ],
      tasks: [
        choice("What does `counts.get(a, 0) + 1` do the first time label `a` is seen?", ["Raises an error", "Gives 1, because get() returns the default 0 when the key is missing", "Gives 0", "Deletes the key"], 1, "get(key, default) avoids a KeyError for new keys."),
        codeTask({
          q: "Write `label_all(texts)` that uses the ready-made `ask_ai(prompt)` to get the sentiment of each text (put the words `positive or negative` in your prompt and the text after a colon at the end). Return a list of dictionaries: `{\"text\": ..., \"label\": ...}` in the same order.",
          ...AI,
          starter: py`
def label_all(texts):
    results = []
    for t in texts:
        pass
    return results
`,
          hint: "label = ask_ai(f\"Is this positive or negative? Text: {t}\"), then results.append({\"text\": t, \"label\": label})",
          solution: py`
def label_all(texts):
    results = []
    for t in texts:
        label = ask_ai(f"Is this positive or negative? Text: {t}")
        results.append({"text": t, "label": label})
    return results
`,
          tests: [
            test("Labels each text", py`assert label_all(["I love it", "It was late"]) == [{"text": "I love it", "label": "positive"}, {"text": "It was late", "label": "negative"}], label_all(["I love it", "It was late"])`),
            test("Empty", py`assert label_all([]) == []`),
          ],
        }),
        codeTask({
          q: "Write `count_labels(labels)` that returns a dictionary counting each label.\nExample: `count_labels([\"a\", \"b\", \"a\"])` returns `{\"a\": 2, \"b\": 1}`.",
          starter: py`
def count_labels(labels):
    counts = {}
    # count each label
    return counts
`,
          hint: "for l in labels: counts[l] = counts.get(l, 0) + 1",
          solution: py`
def count_labels(labels):
    counts = {}
    for l in labels:
        counts[l] = counts.get(l, 0) + 1
    return counts
`,
          tests: [
            test("Example", py`assert count_labels(["a", "b", "a"]) == {"a": 2, "b": 1}`),
            test("Empty", py`assert count_labels([]) == {}`),
          ],
        }),
      ],
    },
    {
      id: "py-ai-json",
      title: "Structured Answers with JSON",
      summary: "Ask the AI to answer in JSON, turn the reply into a Python dictionary, and handle replies that aren't valid.",
      roles: ["AI trainer", "Developer"],
      minutes: 18,
      blocks: [
        h("Why ask for JSON?"),
        p("Free text is hard for a program to use. If you ask the AI to answer in **JSON** (a standard text format for data), Python can turn the reply into a **dictionary** and read each field exactly."),
        code(py`
I'll give you a customer message. Reply ONLY with JSON in this shape:
{"label": "question" | "complaint" | "praise", "urgent": true | false}

Message: My order hasn't arrived and it's been two weeks!
`, { lang: "text", run: false }),
        h("From JSON text to a dictionary"),
        code(py`
import json

reply = '{"label": "complaint", "urgent": true}'
data = json.loads(reply)        # text -> dictionary
print(data["label"])            # complaint
print(data["urgent"])           # True (JSON true becomes Python True)
`),
        h("When the reply isn't valid JSON"),
        p("AI models sometimes add extra words, like \"Sure! Here's the JSON: ...\". `json.loads()` then raises a `ValueError` (specifically `json.JSONDecodeError`). Catch it, so one bad reply doesn't crash your whole batch:"),
        code(py`
import json

def parse_reply(reply):
    try:
        return json.loads(reply)
    except ValueError:
        return None   # we'll count it, and retry or check it by hand later

print(parse_reply('{"label": "praise"}'))
print(parse_reply("Sure! The label is praise."))
`),
        h("Pull JSON out of extra text"),
        p("A useful trick: take the text from the first `{` to the last `}`."),
        code(py`
reply = 'Sure! Here you go: {"label": "question", "urgent": false} Hope that helps.'
start, end = reply.find("{"), reply.rfind("}")
print(reply[start:end + 1])
`),
        tip("Many AI APIs can force valid JSON with a \"structured output\" setting. Your checking code is still worth having."),
      ],
      tasks: [
        choice("What does `json.loads('{\"n\": 3}')` return?", ["The string '{\"n\": 3}'", "A dictionary {'n': 3}", "The number 3", "An error"], 1, "json.loads turns JSON text into Python data."),
        label("Valid JSON or not?", ["Valid JSON", "Not valid JSON"], [
          ['{"label": "praise", "score": 5}', "Valid JSON"],
          ["{'label': 'praise'}", "Not valid JSON"],
          ['Sure! {"label": "praise"}', "Not valid JSON"],
          ['{"urgent": true}', "Valid JSON"],
          ['{"urgent": True}', "Not valid JSON"],
        ], "JSON needs double quotes, lower-case true/false/null, and nothing outside the braces."),
        codeTask({
          q: "Write `parse_reply(reply)` that returns the dictionary inside an AI reply, even if there's extra text around it (use the first `{` and the last `}`). If there's no valid JSON, return `None`.",
          starter: py`
import json

def parse_reply(reply):
    pass
`,
          hint: "start = reply.find(\"{\"); end = reply.rfind(\"}\"); if start == -1 or end == -1: return None; then try json.loads(reply[start:end + 1]) except ValueError: return None",
          solution: py`
import json

def parse_reply(reply):
    start, end = reply.find("{"), reply.rfind("}")
    if start == -1 or end < start:
        return None
    try:
        return json.loads(reply[start:end + 1])
    except ValueError:
        return None
`,
          tests: [
            test("Plain JSON", py`assert parse_reply('{"label": "praise"}') == {"label": "praise"}`),
            test("Extra text", py`assert parse_reply('Sure! {"label": "question", "urgent": false} Thanks') == {"label": "question", "urgent": False}`),
            test("No JSON", py`assert parse_reply("I think it's a complaint.") is None`),
            test("Broken JSON", py`assert parse_reply("{label: oops}") is None`),
          ],
        }),
      ],
    },
    {
      id: "py-ai-files",
      title: "Read Items from a File, Save Results to a File",
      summary: "Load a CSV of items, run them through the AI, and write a new CSV you can open in Excel or Google Sheets.",
      roles: ["AI trainer", "Analyst", "Developer"],
      minutes: 18,
      blocks: [
        h("Spreadsheets in, spreadsheets out"),
        p("Most real work starts in a spreadsheet. Save it as **CSV** (comma-separated values), and Python's built-in `csv` module can read and write it."),
        code(py`
import csv

# Make a small CSV file to practise with
with open("reviews.csv", "w", newline="") as f:
    w = csv.writer(f)
    w.writerow(["id", "review"])
    w.writerow([1, "I love it"])
    w.writerow([2, "Arrived late"])
    w.writerow([3, "Great value, fast delivery"])

# Read it back as dictionaries (one per row)
with open("reviews.csv", newline="") as f:
    rows = list(csv.DictReader(f))
for row in rows:
    print(row["id"], row["review"])
`),
        h("Add a column and save"),
        code(py`
import csv

def ask_ai(prompt):
    return "negative" if "late" in prompt.lower() else "positive"

with open("reviews.csv", "w", newline="") as f:
    w = csv.writer(f)
    w.writerows([["id", "review"], [1, "I love it"], [2, "Arrived late"]])

with open("reviews.csv", newline="") as f:
    rows = list(csv.DictReader(f))

for row in rows:
    row["sentiment"] = ask_ai(f"Positive or negative? Review: {row['review']}")

with open("reviews_labelled.csv", "w", newline="") as f:
    w = csv.DictWriter(f, fieldnames=["id", "review", "sentiment"])
    w.writeheader()
    w.writerows(rows)

print(open("reviews_labelled.csv").read())
`),
        tip("Always write to a **new** file (like reviews_labelled.csv). Then your original data is safe if something goes wrong."),
        warn("Don't send private or confidential files to an AI service unless your organisation has approved it. Remove names, emails and phone numbers first if you can."),
      ],
      tasks: [
        choice("Why use `csv.DictReader`?", ["It's faster than reading text", "Each row becomes a dictionary, so you can use column names like row[\"review\"]", "It sends rows to the AI", "It sorts the rows"], 1, "Column names make your code clearer and safer than row[1]."),
        codeTask({
          q: "Write `label_csv(in_path, out_path)` that reads a CSV with columns `id,text`, adds a `label` column using the ready-made `ask_ai()` (put `positive or negative` in the prompt and the text after a colon at the end), writes all rows to `out_path` with columns `id,text,label`, and returns the number of rows written.",
          ...AI,
          starter: py`
import csv

def label_csv(in_path, out_path):
    pass
`,
          hint: "rows = list(csv.DictReader(open(in_path, newline=\"\"))); for row in rows: row[\"label\"] = ask_ai(...); then csv.DictWriter(f, fieldnames=[\"id\", \"text\", \"label\"]) with writeheader() and writerows(rows).",
          solution: py`
import csv

def label_csv(in_path, out_path):
    with open(in_path, newline="") as f:
        rows = list(csv.DictReader(f))
    for row in rows:
        row["label"] = ask_ai(f"Is this positive or negative? Text: {row['text']}")
    with open(out_path, "w", newline="") as f:
        w = csv.DictWriter(f, fieldnames=["id", "text", "label"])
        w.writeheader()
        w.writerows(rows)
    return len(rows)
`,
          tests: [test("Writes labels", py`
import csv
with open("in.csv", "w", newline="") as f:
    csv.writer(f).writerows([["id", "text"], [1, "I love it"], [2, "It was late"]])
assert label_csv("in.csv", "out.csv") == 2
with open("out.csv", newline="") as f:
    out = list(csv.DictReader(f))
assert [r["label"] for r in out] == ["positive", "negative"], out
assert list(out[0].keys()) == ["id", "text", "label"], list(out[0].keys())
`)],
        }),
      ],
    },
    {
      id: "py-ai-checking",
      title: "Checking AI Output with Code",
      summary: "Never trust a batch blindly: check labels, lengths and required words, retry, and flag items for a human.",
      roles: ["AI trainer", "QA reviewer", "Developer"],
      minutes: 15,
      blocks: [
        h("AI can be wrong, so check it"),
        p("AI models can give answers outside your rules: a label you didn't allow, a summary that's too long, missing information or something made up. A few lines of Python can catch many of these automatically."),
        list(
          "**Allowed values**: is the label one of the options you gave?",
          "**Length**: is the summary within the word limit?",
          "**Required content**: does it mention what it must (a date, a product, a price)?",
          "**Format**: is it valid JSON with the right keys?",
        ),
        h("A checker function"),
        code(py`
ALLOWED = {"question", "complaint", "praise"}

def problems(reply, max_words=20):
    found = []
    label = reply.strip().lower()
    if label not in ALLOWED:
        found.append(f"label '{label}' is not allowed")
    if len(reply.split()) > max_words:
        found.append("too long")
    return found

for r in ["complaint", "Praise", "It's probably a complaint, I think."]:
    print(repr(r), "->", problems(r) or "OK")
`),
        h("Retry, then ask a human"),
        p("If a reply fails the checks, try once or twice more. If it still fails, **flag it for a person** to review. That's how professional AI-data pipelines work, and it's exactly the kind of quality work AI trainers do."),
        code(py`
def ask_with_retry(ask, prompt, check, tries=2):
    for attempt in range(tries):
        reply = ask(prompt)
        if check(reply):
            return reply, "ok"
    return reply, "needs human review"
`, { run: false }),
        tip("Count how many items needed a human. If it's a lot, improve the prompt rather than checking more by hand."),
      ],
      tasks: [
        label("Can code catch this automatically?", ["Code can check it", "Needs a human"], [
          ["The label isn't one of the allowed options", "Code can check it"],
          ["The summary is over 50 words", "Code can check it"],
          ["The reply isn't valid JSON", "Code can check it"],
          ["The summary sounds a bit rude to the customer", "Needs a human"],
          ["A medical fact in the answer is out of date", "Needs a human"],
        ], "Code checks rules; people judge meaning, tone and truth."),
        codeTask({
          q: "Write `check_reply(reply, allowed, max_words)` that returns a list of problems (an empty list if it's fine):\n• add `\"not allowed\"` if `reply.strip().lower()` isn't in `allowed`\n• add `\"too long\"` if the reply has more than `max_words` words.",
          starter: py`
def check_reply(reply, allowed, max_words):
    problems = []
    return problems
`,
          hint: "if reply.strip().lower() not in allowed: problems.append(\"not allowed\"); if len(reply.split()) > max_words: problems.append(\"too long\")",
          solution: py`
def check_reply(reply, allowed, max_words):
    problems = []
    if reply.strip().lower() not in allowed:
        problems.append("not allowed")
    if len(reply.split()) > max_words:
        problems.append("too long")
    return problems
`,
          tests: [
            test("Fine", py`assert check_reply(" Praise ", {"praise", "complaint"}, 3) == []`),
            test("Not allowed", py`assert check_reply("angry", {"praise", "complaint"}, 3) == ["not allowed"]`),
            test("Both problems", py`assert check_reply("I think it is a complaint", {"praise", "complaint"}, 3) == ["not allowed", "too long"]`),
          ],
        }),
        codeTask({
          q: "Write `ask_with_retry(ask, prompt, allowed, tries=2)`: call `ask(prompt)` up to `tries` times. Return `(reply, \"ok\")` as soon as `reply.strip().lower()` is in `allowed`. If no reply is allowed after all tries, return `(last_reply, \"needs human review\")`.",
          starter: py`
def ask_with_retry(ask, prompt, allowed, tries=2):
    pass
`,
          hint: "for _ in range(tries): reply = ask(prompt); if reply.strip().lower() in allowed: return reply, \"ok\" — after the loop: return reply, \"needs human review\"",
          solution: py`
def ask_with_retry(ask, prompt, allowed, tries=2):
    reply = None
    for _ in range(tries):
        reply = ask(prompt)
        if reply.strip().lower() in allowed:
            return reply, "ok"
    return reply, "needs human review"
`,
          tests: [
            test("Second try works", py`
answers = iter(["maybe?", "praise"])
assert ask_with_retry(lambda p: next(answers), "x", {"praise"}) == ("praise", "ok")
`),
            test("Gives up", py`assert ask_with_retry(lambda p: "dunno", "x", {"praise"}, tries=3) == ("dunno", "needs human review")`),
          ],
        }),
      ],
    },
    {
      id: "py-ai-project",
      title: "Mini Project: Customer Message Triage",
      summary: "Put it all together: a template, a batch, JSON answers, checks and a summary report, the shape of a real AI tool.",
      roles: ["AI trainer", "Analyst", "Developer"],
      minutes: 25,
      blocks: [
        h("The brief"),
        p("A small online shop gets lots of customer messages. You'll build a tool that sorts each one into **question**, **complaint** or **praise**, marks the **urgent** ones, and prints a short report. It uses everything from this module."),
        flow("Triage tool", [["start", "Messages (a list)"], ["process", "Build a prompt from a template"], ["process", "Ask the AI for JSON"], ["process", "Parse the JSON; check the label"], ["decision", "Valid?"], ["process", "Store the result, or flag for review"], ["end", "Print the report"]]),
        h("The full tool"),
        code(py`
import json

def ask_ai(prompt):
    # Pretend AI that answers in JSON, sometimes badly (like real models can)
    msg = prompt.split("Message:")[-1].lower()
    if "refund" in msg or "broken" in msg:
        return '{"label": "complaint", "urgent": true}'
    if "thank" in msg or "love" in msg:
        return 'Sure! {"label": "praise", "urgent": false}'
    if "?" in msg:
        return '{"label": "question", "urgent": false}'
    return "I'm not sure."

ALLOWED = {"question", "complaint", "praise"}

def triage_prompt(message):
    return f"""Sort this customer message into question, complaint or praise.
Reply only with JSON like {{"label": "...", "urgent": true or false}}.
Message: {message}"""

def parse(reply):
    s, e = reply.find("{"), reply.rfind("}")
    if s == -1 or e < s:
        return None
    try:
        return json.loads(reply[s:e + 1])
    except ValueError:
        return None

messages = [
    "My blender arrived broken, I want a refund.",
    "Do you deliver to Lagos?",
    "Thank you, the dress is perfect!",
    "hmm",
]

report = {"question": 0, "complaint": 0, "praise": 0}
urgent, review = [], []
for m in messages:
    data = parse(ask_ai(triage_prompt(m)))
    if not data or data.get("label") not in ALLOWED:
        review.append(m)
        continue
    report[data["label"]] += 1
    if data.get("urgent"):
        urgent.append(m)

print("Report:", report)
print("Urgent:", urgent)
print("Needs a human:", review)
`),
        p("Notice the double braces `{{` and `}}` in the f-string: they print a literal `{` and `}` instead of filling in a variable."),
        h("Make it yours"),
        list(
          "Change the labels to fit a real task you know (e.g. **bug**, **feature request**, **billing**).",
          "Read the messages from a CSV file and save the results to a new one.",
          "Add a check that every urgent complaint mentions an order number.",
          "When you're ready, swap in a real AI model's ask_ai (see the AI Python: Start Here module).",
        ),
        tip("Put this project on your CV as a portfolio piece: \"Built a Python tool that classifies customer messages with an LLM, validates JSON output and flags uncertain items for human review.\""),
      ],
      tasks: [
        choice("Why does the tool flag \"hmm\" for a human instead of guessing?", ["To save time", "The AI's reply wasn't valid JSON with an allowed label, so the result can't be trusted", "Short messages are always complaints", "It's a bug"], 1, "When the output fails your checks, a person should decide."),
        choice("What does `f\"{{\"label\"}}\"` print?", ["{label}", "{\"label\"}", "An error", "label"], 1, "Double braces in an f-string print literal braces."),
        codeTask({
          q: "Write `triage(messages)` using the ready-made `ask_ai(prompt)`. For each message, ask with a prompt that contains the word `JSON` and ends with `Message: <message>`; the practice AI then replies with JSON like `{\"label\": \"question\", \"confidence\": 0.9}`. Parse it with `json.loads`. Return a dictionary counting each label, plus a key `\"review\"` counting replies that couldn't be parsed. (With the practice AI every message comes back as `question`.)",
          ...AI,
          starter: py`
import json

def triage(messages):
    counts = {"review": 0}
    for m in messages:
        pass
    return counts
`,
          hint: "reply = ask_ai(f\"Answer in JSON. Message: {m}\"); try: label = json.loads(reply)[\"label\"]; counts[label] = counts.get(label, 0) + 1 except (ValueError, KeyError): counts[\"review\"] += 1",
          solution: py`
import json

def triage(messages):
    counts = {"review": 0}
    for m in messages:
        reply = ask_ai(f"Sort this message. Answer in JSON. Message: {m}")
        try:
            label = json.loads(reply)["label"]
            counts[label] = counts.get(label, 0) + 1
        except (ValueError, KeyError):
            counts["review"] += 1
    return counts
`,
          tests: [
            test("Counts labels", py`assert triage(["Where is my order?", "Do you ship to Accra?"]) == {"review": 0, "question": 2}, triage(["Where is my order?", "Do you ship to Accra?"])`),
            test("Empty", py`assert triage([]) == {"review": 0}`),
          ],
        }),
      ],
    },
  ],
};
