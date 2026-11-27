import { py, p, h, list, tip, warn, code, test, choice, label, rank, written, codeTask } from "../helpers.js";

export const testing = {
  id: "py-testing",
  syllabus: 23,
  title: "Testing and Code Quality",
  color: "green",
  icon: "ScanSearch",
  blurb: "Prove your code works with automated tests, and write clean, readable, professional Python.",
  skills: [
    {
      id: "py-testing-lesson",
      title: "Automated Testing, unittest, pytest and Clean Code",
      summary: "Why test, assert, unittest, pytest, test-driven development, PEP 8 style, linters and formatters.",
      roles: ["Software developer"],
      minutes: 25,
      blocks: [
        h("Why test?"),
        p("**Automated tests** are code that checks your code. Run them after every change and you'll know immediately if something broke. Employers expect professional developers to write tests."),
        h("assert"),
        code(py`
def add_vat(price):
    return round(price * 1.075, 2)

assert add_vat(1000) == 1075.0
assert add_vat(0) == 0
print("All checks passed")
`),
        h("unittest"),
        p("Python's built-in testing framework. Each test is a method whose name starts with `test_`:"),
        code(py`
import unittest

def is_even(n):
    return n % 2 == 0

class TestIsEven(unittest.TestCase):
    def test_even(self):
        self.assertTrue(is_even(4))

    def test_odd(self):
        self.assertFalse(is_even(7))

    def test_zero(self):
        self.assertEqual(is_even(0), True)

# On your computer, put tests in a file and simply call: unittest.main()
suite = unittest.defaultTestLoader.loadTestsFromTestCase(TestIsEven)
unittest.TextTestRunner(verbosity=2).run(suite)
`),
        h("pytest"),
        p("**pytest** (`pip install pytest`) is the most popular test tool: tests are plain functions with `assert`. Put them in files named `test_*.py` and run `pytest` in the terminal."),
        code(py`
# test_shop.py
from shop import add_vat

def test_add_vat():
    assert add_vat(1000) == 1075.0

def test_zero():
    assert add_vat(0) == 0
`, { run: false }),
        h("Test-driven development (TDD)"),
        list("**Red**: write a test for the feature first; it fails", "**Green**: write just enough code to pass", "**Refactor**: tidy the code, keeping tests green"),
        h("Clean code and PEP 8"),
        list("**PEP 8** is Python's style guide: 4-space indents, `snake_case` names, `CapWords` classes, lines ≤ 79–99 characters", "Meaningful names, small functions that do one thing", "Docstrings and type hints (Module 12)", "**Formatters** fix style automatically: `black`, `ruff format`", "**Linters** find problems: `ruff`, `flake8`, `pylint`; **mypy** checks type hints"),
      ],
      tasks: [
        rank("Put the TDD cycle in order.", { A: "Refactor (tidy the code)", B: "Write a failing test", C: "Write code to make the test pass" }, ["B", "C", "A"]),
        codeTask({
          q: "Write a `unittest` test class called `TestGrade` with **at least 3 test methods** for this `grade` function (test an A, a B and an F). Your tests must all pass.",
          starter: py`
import unittest

def grade(score):
    if score >= 70:
        return "A"
    if score >= 50:
        return "B"
    return "F"

class TestGrade(unittest.TestCase):
    pass
`,
          hint: "def test_a(self): self.assertEqual(grade(85), \"A\") … and similar for B and F.",
          solution: py`
import unittest

def grade(score):
    if score >= 70:
        return "A"
    if score >= 50:
        return "B"
    return "F"

class TestGrade(unittest.TestCase):
    def test_a(self):
        self.assertEqual(grade(85), "A")

    def test_b(self):
        self.assertEqual(grade(60), "B")

    def test_f(self):
        self.assertEqual(grade(20), "F")
`,
          tests: [test("Your tests run and pass", py`
import unittest, io
suite = unittest.defaultTestLoader.loadTestsFromTestCase(TestGrade)
result = unittest.TextTestRunner(stream=io.StringIO()).run(suite)
assert result.testsRun >= 3, f"Only {result.testsRun} test(s) found; write at least 3 test_ methods"
assert result.wasSuccessful(), "Some of your tests failed"
`)],
        }),
      ],
    },
  ],
};

export const data = {
  id: "py-data",
  syllabus: 24,
  title: "Data Analysis and Visualisation",
  color: "pink",
  icon: "BarChart3",
  blurb: "Work with real data using NumPy, pandas and Matplotlib, the core tools of data science.",
  skills: [
    {
      id: "py-numpy-pandas",
      title: "NumPy, pandas and Matplotlib",
      summary: "Fast arrays with NumPy, tables with pandas (load, inspect, clean, filter, group), and charts with Matplotlib.",
      roles: ["Data analyst", "Data scientist"],
      minutes: 35,
      blocks: [
        p("Install these on your computer with `pip install numpy pandas matplotlib`, or use **Jupyter Notebook** / **Google Colab** (Module 2). In this lesson they download into your browser the first time you press Run."),
        h("NumPy: fast number arrays"),
        code(py`
import numpy as np

scores = np.array([72, 95, 58, 88, 64])
print(scores.mean(), scores.max(), scores.std().round(1))
print(scores * 1.1)              # maths on every item at once
print(scores[scores >= 70])      # filter
`, { online: true }),
        h("pandas: tables of data (DataFrames)"),
        code(py`
import pandas as pd

df = pd.DataFrame({
    "name": ["Ada", "Bola", "Chidi", "Dayo", "Efe"],
    "city": ["Lagos", "Abuja", "Lagos", "Ibadan", "Abuja"],
    "sales": [120, 95, 210, None, 80],
})
print(df.head())
print(df.describe())
`, { online: true }),
        h("Cleaning, filtering and grouping"),
        code(py`
import pandas as pd

df = pd.DataFrame({
    "name": ["Ada", "Bola", "Chidi", "Dayo", "Efe"],
    "city": ["Lagos", "Abuja", "Lagos", "Ibadan", "Abuja"],
    "sales": [120, 95, 210, None, 80],
})
df["sales"] = df["sales"].fillna(0)                 # fill missing values
print(df[df["sales"] > 100])                         # filter rows
print(df.sort_values("sales", ascending=False))      # sort
print(df.groupby("city")["sales"].sum())             # group and total
df.to_csv("sales_clean.csv", index=False)            # save
`, { online: true }),
        tip("`pd.read_csv(\"file.csv\")`, `pd.read_excel(\"file.xlsx\")` and `pd.read_sql(query, conn)` load real data in one line."),
        h("Matplotlib: charts"),
        code(py`
import matplotlib.pyplot as plt

cities = ["Lagos", "Abuja", "Ibadan"]
sales = [330, 175, 0]
plt.bar(cities, sales, color="#0E8C83")
plt.title("Sales by city")
plt.ylabel("Sales (units)")
plt.show()
`, { online: true }),
        list("`plt.plot()` line chart (trends over time)", "`plt.bar()` bar chart (compare categories)", "`plt.hist()` histogram (distribution)", "`plt.scatter()` scatter plot (relationship between two numbers)", "`plt.pie()` pie chart (parts of a whole, use sparingly)"),
      ],
      tasks: [
        label("Which tool or chart?", ["NumPy", "pandas", "Line chart", "Bar chart", "Scatter plot"], [
          ["Fast maths on large arrays of numbers", "NumPy"],
          ["Load a CSV, clean it and group by region", "pandas"],
          ["Show monthly revenue over a year", "Line chart"],
          ["Compare sales in five cities", "Bar chart"],
          ["See if study hours relate to exam scores", "Scatter plot"],
        ]),
        choice("In pandas, which line totals sales for each city?", ["df.sum()", "df.groupby(\"city\")[\"sales\"].sum()", "df[\"city\"].sales", "df.sort_values(\"city\")"], 1),
        codeTask({
          q: "Before pandas, understand the idea. Write `group_total(rows, key, value)` that takes a list of dicts and returns a dict of totals per group, like `df.groupby(key)[value].sum()`.",
          starter: py`
def group_total(rows, key, value):
    totals = {}
    return totals
`,
          hint: "for r in rows: totals[r[key]] = totals.get(r[key], 0) + r[value]",
          solution: py`
def group_total(rows, key, value):
    totals = {}
    for r in rows:
        totals[r[key]] = totals.get(r[key], 0) + r[value]
    return totals
`,
          tests: [test("Groups", py`
rows = [{"city": "Lagos", "sales": 120}, {"city": "Abuja", "sales": 95}, {"city": "Lagos", "sales": 210}]
assert group_total(rows, "city", "sales") == {"Lagos": 330, "Abuja": 95}
`)],
        }),
      ],
    },
  ],
};

export const ml = {
  id: "py-ml",
  syllabus: 25,
  title: "Machine Learning and AI with Python",
  color: "indigo",
  icon: "Cpu",
  blurb: "Understand AI, machine learning and data science, train models with scikit-learn, and use AI models through APIs.",
  skills: [
    {
      id: "py-ml-basics",
      title: "Machine Learning with scikit-learn",
      summary: "AI vs ML vs data science, supervised and unsupervised learning, the ML workflow, training and evaluating a model.",
      roles: ["Data scientist", "ML engineer"],
      minutes: 30,
      blocks: [
        h("AI, machine learning and data science"),
        list("**Artificial intelligence (AI)**: computers doing tasks that need human-like intelligence", "**Machine learning (ML)**: a way to build AI by learning patterns from data instead of writing every rule", "**Deep learning**: ML with large neural networks; powers image recognition and large language models (LLMs) like Claude and ChatGPT", "**Data science**: using data, statistics and code (often ML) to answer questions and make decisions"),
        h("Types of machine learning"),
        list("**Supervised**: learn from labelled examples. *Classification* predicts a category (spam / not spam); *regression* predicts a number (house price).", "**Unsupervised**: find patterns without labels, e.g. grouping customers (*clustering*).", "**Reinforcement learning**: learn by trial, error and rewards."),
        h("The ML workflow"),
        list("1. Collect and clean data", "2. Choose **features** (inputs) and a **target** (what to predict)", "3. Split into **training** and **test** sets", "4. **Train** a model", "5. **Evaluate** on the test set (accuracy, error)", "6. Improve, then **deploy**"),
        h("A model from scratch"),
        p("Before using libraries, here's the core idea: learn a straight line `price = w × size + b` from data using **gradient descent**, the same method used to train huge AI models."),
        code(py`
sizes  = [50, 70, 90, 110, 130]
prices = [150, 210, 270, 330, 390]
w, b, lr = 0.0, 0.0, 0.0001

for step in range(3000):
    dw = sum(2 * ((w * x + b) - y) * x for x, y in zip(sizes, prices)) / len(sizes)
    db = sum(2 * ((w * x + b) - y) for x, y in zip(sizes, prices)) / len(sizes)
    w, b = w - lr * dw, b - lr * db

print(f"Learned: price = {w:.2f} x size + {b:.2f}")
print(f"Prediction for 100 m2: {w * 100 + b:.0f}")
`),
        h("scikit-learn"),
        p("**scikit-learn** (`pip install scikit-learn`) has ready-made models with the same simple steps: `fit` to train, `predict` to use."),
        code(py`
from sklearn.datasets import load_iris
from sklearn.model_selection import train_test_split
from sklearn.tree import DecisionTreeClassifier
from sklearn.metrics import accuracy_score

X, y = load_iris(return_X_y=True)                    # flower measurements -> species
X_train, X_test, y_train, y_test = train_test_split(X, y, test_size=0.3, random_state=42)

model = DecisionTreeClassifier(max_depth=3)
model.fit(X_train, y_train)                          # train
predictions = model.predict(X_test)                  # predict
print("Accuracy:", round(accuracy_score(y_test, predictions), 3))
`, { online: true }),
        warn("Always evaluate on data the model hasn't seen. A model that scores 100% on its training data but badly on new data is **overfitting**: it memorised instead of learning."),
      ],
      tasks: [
        label("Classification, regression or clustering?", ["Classification", "Regression", "Clustering"], [
          ["Predict if an email is spam", "Classification"],
          ["Predict a house price", "Regression"],
          ["Group customers by shopping habits (no labels)", "Clustering"],
          ["Predict tomorrow's temperature", "Regression"],
        ]),
        rank("Put the ML workflow in order.", { A: "Train the model", B: "Collect and clean data", C: "Evaluate on the test set", D: "Split into training and test sets" }, ["B", "D", "A", "C"]),
        codeTask({
          q: "Write `accuracy(y_true, y_pred)` returning the share of correct predictions, and `train_test_split(data, test_ratio)` returning `(train, test)` where test is the **last** `round(len(data) * test_ratio)` items.",
          starter: py`
def accuracy(y_true, y_pred):
    pass

def train_test_split(data, test_ratio):
    pass
`,
          hint: "sum(t == p for t, p in zip(y_true, y_pred)) / len(y_true); n = round(len(data) * test_ratio); return data[:-n], data[-n:]",
          solution: py`
def accuracy(y_true, y_pred):
    return sum(t == p for t, p in zip(y_true, y_pred)) / len(y_true)

def train_test_split(data, test_ratio):
    n = round(len(data) * test_ratio)
    return data[:len(data) - n], data[len(data) - n:]
`,
          tests: [
            test("accuracy", py`assert accuracy([1, 0, 1, 1], [1, 0, 0, 1]) == 0.75`),
            test("split", py`assert train_test_split(list(range(10)), 0.2) == ([0, 1, 2, 3, 4, 5, 6, 7], [8, 9])`),
          ],
        }),
      ],
    },
    {
      id: "py-ai-apps",
      title: "Building with AI Models and LLM APIs",
      summary: "How large language models work, calling an AI API from Python, prompts, chatbots, RAG and responsible AI.",
      roles: ["AI application developer"],
      minutes: 25,
      blocks: [
        h("Large language models"),
        p("An **LLM** (like Claude, GPT or Gemini) is a huge neural network trained to predict the next word (token). From that, it can answer questions, write, summarise, translate and write code. You use it in your own apps through an **API**."),
        h("Calling an AI model from Python"),
        p("Example with Anthropic's Claude (`pip install anthropic`, and set the `ANTHROPIC_API_KEY` environment variable):"),
        code(py`
import anthropic

client = anthropic.Anthropic()        # reads ANTHROPIC_API_KEY from the environment

response = client.messages.create(
    model="claude-opus-5-5",
    max_tokens=1000,
    system="You are a friendly Python tutor for beginners.",
    messages=[{"role": "user", "content": "Explain a Python list in two sentences."}],
)

for block in response.content:
    if block.type == "text":
        print(block.text)
`, { run: false }),
        h("A simple chatbot loop"),
        p("The API doesn't remember previous calls, so a chatbot sends the whole conversation each time:"),
        code(py`
history = []
while True:
    question = input("You: ")
    if question.lower() == "quit":
        break
    history.append({"role": "user", "content": question})
    response = client.messages.create(model="claude-opus-5-5", max_tokens=1000, messages=history)
    answer = "".join(b.text for b in response.content if b.type == "text")
    history.append({"role": "assistant", "content": answer})
    print("AI:", answer)
`, { run: false }),
        h("Going further"),
        list("**Prompt engineering**: clear role, task, constraints and format give better answers", "**RAG (retrieval-augmented generation)**: search your own documents and give the relevant parts to the model so it answers from them", "**Embeddings & vector databases**: store meaning as numbers to search by similarity", "**Agents & tools**: let the model call your Python functions (search, calculate, send email) safely"),
        tip("The **AI Platform Skills** course on this site covers prompt engineering, RAG, vector databases, AI APIs and AI safety in more depth (Part 7)."),
        warn("Never put API keys in your code or on GitHub, check AI answers before trusting them, and don't send private data to AI services that aren't approved for it."),
      ],
      tasks: [
        choice("Why does a chatbot send the whole conversation history with every API call?", ["It's faster", "The API doesn't remember previous calls, so it needs the context each time", "To use more tokens", "It's required by Python"], 1),
        codeTask({
          q: "Write `add_message(history, role, text)` that appends `{\"role\": role, \"content\": text}` to the history list and returns it. Raise `ValueError` if role isn't `\"user\"` or `\"assistant\"`.",
          starter: py`
def add_message(history, role, text):
    pass
`,
          hint: "if role not in (\"user\", \"assistant\"): raise ValueError(...); history.append({...}); return history",
          solution: py`
def add_message(history, role, text):
    if role not in ("user", "assistant"):
        raise ValueError("role must be 'user' or 'assistant'")
    history.append({"role": role, "content": text})
    return history
`,
          tests: [
            test("Builds history", py`assert add_message([], "user", "Hi") == [{"role": "user", "content": "Hi"}]`),
            test("Bad role", py`
try:
    add_message([], "robot", "x"); assert False, "Expected ValueError"
except ValueError:
    pass
`),
          ],
        }),
      ],
    },
  ],
};
