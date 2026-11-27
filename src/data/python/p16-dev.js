import { py, p, h, list, tip, warn, code, test, choice, label, rank, written, codeTask } from "../helpers.js";

export const apis = {
  id: "py-apis",
  syllabus: 20,
  title: "Working with APIs",
  color: "teal",
  icon: "Cpu",
  blurb: "Connect your programs to other services: weather, payments, maps, AI models, through web APIs.",
  skills: [
    {
      id: "py-apis-lesson",
      title: "APIs, HTTP, JSON and the requests Library",
      summary: "What an API is, how HTTP requests work, REST, status codes, JSON responses, API keys, and calling APIs with requests.",
      roles: ["Software developer", "AI application developer"],
      minutes: 25,
      blocks: [
        h("What is an API?"),
        p("An **API (Application Programming Interface)** lets one program ask another for data or actions. A weather app asks a weather API for today's forecast; a shop asks a payment API (like Paystack) to charge a card; your code can ask an AI API to answer a question."),
        h("How HTTP requests work"),
        list("Your program sends a **request** to a **URL** (endpoint), e.g. `https://api.example.com/users/42`", "The request has a **method**: `GET` (read), `POST` (create), `PUT`/`PATCH` (update), `DELETE` (remove)", "It may include **headers** (like an API key) and a **body** (data, usually JSON)", "The server sends back a **response** with a **status code** and data"),
        h("Status codes"),
        list("`200` OK, `201` Created", "`400` Bad request (your data is wrong)", "`401` Unauthorized (missing/invalid API key), `403` Forbidden", "`404` Not found", "`429` Too many requests (slow down)", "`500` Server error (their problem)"),
        h("REST APIs"),
        p("Most web APIs follow **REST** style: each URL is a *resource* (`/students`, `/students/42`) and the HTTP method says what to do with it. Data is sent and received as **JSON**."),
        h("Calling an API with requests"),
        p("`requests` is the most popular library for this (`pip install requests`). Run this on your computer:"),
        code(py`
import requests

response = requests.get("https://api.github.com/repos/python/cpython", timeout=10)
print(response.status_code)          # 200
data = response.json()               # JSON -> Python dictionary
print(data["full_name"], data["stargazers_count"])

# Sending data with POST and an API key in a header
headers = {"Authorization": "Bearer YOUR_API_KEY"}
payload = {"name": "Ada", "email": "ada@example.com"}
r = requests.post("https://api.example.com/customers", json=payload, headers=headers, timeout=10)
if r.status_code == 201:
    print("Created!", r.json())
else:
    print("Error", r.status_code, r.text)
`, { run: false }),
        h("Working with JSON responses"),
        p("API responses are usually nested JSON. Practise reading them here:"),
        code(py`
import json

response_text = '''{
  "city": "Lagos",
  "current": {"temp_c": 31, "condition": "Sunny"},
  "forecast": [
    {"day": "Mon", "max": 32, "min": 25},
    {"day": "Tue", "max": 30, "min": 24}
  ]
}'''
data = json.loads(response_text)
print(data["current"]["temp_c"], data["current"]["condition"])
for day in data["forecast"]:
    print(day["day"], day["max"])
`),
        h("Query parameters"),
        code(py`
from urllib.parse import urlencode
params = {"q": "Abuja", "units": "metric", "lang": "en"}
print("https://api.weather.example/v1/current?" + urlencode(params))
`),
        warn("Keep API keys secret: store them in environment variables (`os.environ[\"API_KEY\"]`) or a `.env` file that is never committed to GitHub."),
      ],
      tasks: [
        label("Which HTTP method?", ["GET", "POST", "PUT / PATCH", "DELETE"], [
          ["Read the list of products", "GET"],
          ["Create a new customer", "POST"],
          ["Change a customer's phone number", "PUT / PATCH"],
          ["Remove an order", "DELETE"],
        ]),
        label("What does each status code mean?", ["Success", "Your mistake (client error)", "Server error"], [
          ["200", "Success"],
          ["404", "Your mistake (client error)"],
          ["401", "Your mistake (client error)"],
          ["500", "Server error"],
          ["201", "Success"],
        ]),
        codeTask({
          q: "Write `hottest_day(response_text)` that takes a JSON weather response (like the lesson example) and returns the `day` with the highest `max` temperature.",
          starter: py`
import json

def hottest_day(response_text):
    data = json.loads(response_text)
    pass
`,
          hint: "return max(data[\"forecast\"], key=lambda d: d[\"max\"])[\"day\"]",
          solution: py`
import json

def hottest_day(response_text):
    data = json.loads(response_text)
    return max(data["forecast"], key=lambda d: d["max"])["day"]
`,
          tests: [test("Finds the hottest", py`assert hottest_day('{"forecast": [{"day": "Mon", "max": 32}, {"day": "Tue", "max": 35}, {"day": "Wed", "max": 30}]}') == "Tue"`)],
        }),
      ],
    },
  ],
};

export const web = {
  id: "py-web",
  syllabus: 21,
  title: "Web Development with Python",
  color: "blue",
  icon: "Code2",
  blurb: "How websites work, HTML and CSS basics, and building web applications and APIs with Flask.",
  skills: [
    {
      id: "py-web-basics",
      title: "How the Web Works, HTML and CSS",
      summary: "Clients and servers, URLs, front end vs back end, HTML structure and CSS styling.",
      roles: ["Web developer"],
      minutes: 20,
      blocks: [
        h("How the web works"),
        list("Your **browser** (the client) asks a **server** for a page using a URL", "The server runs code (e.g. Python), maybe reads a database, and sends back **HTML**", "The browser displays the HTML, styled with **CSS** and made interactive with **JavaScript**"),
        list("**Front end**: what users see (HTML, CSS, JavaScript)", "**Back end**: the server, logic and database (Python with Flask or Django)", "**Full-stack** developers do both"),
        h("HTML: the structure"),
        code(`<!DOCTYPE html>
<html>
  <head>
    <title>My First Page</title>
    <link rel="stylesheet" href="style.css">
  </head>
  <body>
    <h1>Welcome, Ada!</h1>
    <p>I am learning <strong>Python</strong> web development.</p>
    <a href="/about">About me</a>
    <ul>
      <li>Python</li>
      <li>SQL</li>
    </ul>
    <form action="/subscribe" method="post">
      <input name="email" type="email" placeholder="Your email">
      <button>Subscribe</button>
    </form>
  </body>
</html>`, { run: false }),
        h("CSS: the style"),
        code(`body { font-family: Arial, sans-serif; background: #f5f5f5; }
h1 { color: #0B2545; }
button { background: #0E8C83; color: white; padding: 8px 16px; border: none; border-radius: 6px; }`, { run: false }),
        tip("Save the HTML as `index.html` and double-click it to open it in your browser. No server needed for a static page."),
      ],
      tasks: [
        label("Front end or back end?", ["Front end", "Back end"], [
          ["HTML and CSS", "Front end"],
          ["A Flask route that saves an order to the database", "Back end"],
          ["The page layout and button colours", "Front end"],
          ["Checking a user's password", "Back end"],
        ]),
        codeTask({
          q: "Python often generates HTML. Write `make_list(items)` that returns an HTML list string: `<ul><li>a</li><li>b</li></ul>` for `[\"a\", \"b\"]`.",
          starter: py`
def make_list(items):
    pass
`,
          hint: "\"<ul>\" + \"\".join(f\"<li>{i}</li>\" for i in items) + \"</ul>\"",
          solution: py`
def make_list(items):
    return "<ul>" + "".join(f"<li>{i}</li>" for i in items) + "</ul>"
`,
          tests: [test("Builds HTML", py`assert make_list(["Python", "SQL"]) == "<ul><li>Python</li><li>SQL</li></ul>"`), test("Empty", py`assert make_list([]) == "<ul></ul>"`)],
        }),
      ],
    },
    {
      id: "py-flask",
      title: "Building Web Apps and APIs with Flask",
      summary: "Install Flask, routes, dynamic URLs, templates, forms, JSON APIs, connecting a database, and deploying.",
      roles: ["Web developer", "Backend developer"],
      minutes: 30,
      blocks: [
        p("**Flask** is a small, popular Python web framework. **Django** is a bigger one with more built in. Install Flask with `pip install flask` (in a virtual environment)."),
        h("Your first Flask app"),
        code(py`
# app.py
from flask import Flask

app = Flask(__name__)

@app.route("/")
def home():
    return "<h1>Hello from Flask!</h1>"

@app.route("/about")
def about():
    return "I am learning Python web development."

if __name__ == "__main__":
    app.run(debug=True)
`, { run: false }),
        p("Run `python app.py` and open **http://127.0.0.1:5000** in your browser."),
        h("Dynamic routes"),
        code(py`
@app.route("/hello/<name>")
def hello(name):
    return f"Hello, {name}!"          # /hello/Ada -> Hello, Ada!
`, { run: false }),
        h("Templates"),
        p("Keep HTML in a `templates/` folder and fill it with data using **Jinja** placeholders:"),
        code(`<!-- templates/students.html -->
<h1>{{ title }}</h1>
<ul>
{% for s in students %}
  <li>{{ s.name }}: {{ s.score }}</li>
{% endfor %}
</ul>`, { run: false }),
        code(py`
from flask import render_template

@app.route("/students")
def students():
    data = [{"name": "Ada", "score": 88}, {"name": "Bola", "score": 92}]
    return render_template("students.html", title="Class list", students=data)
`, { run: false }),
        h("Forms"),
        code(py`
from flask import request

@app.route("/subscribe", methods=["GET", "POST"])
def subscribe():
    if request.method == "POST":
        email = request.form["email"]
        # save to the database here
        return f"Thanks, {email} is subscribed!"
    return '<form method="post"><input name="email"><button>Go</button></form>'
`, { run: false }),
        h("Building a JSON API"),
        code(py`
from flask import jsonify

books = [{"id": 1, "title": "Things Fall Apart"}]

@app.route("/api/books", methods=["GET"])
def list_books():
    return jsonify(books)

@app.route("/api/books", methods=["POST"])
def add_book():
    book = request.get_json()
    book["id"] = len(books) + 1
    books.append(book)
    return jsonify(book), 201
`, { run: false }),
        h("Databases and deployment"),
        list("Connect a database with `sqlite3` (Module 19) or **Flask-SQLAlchemy**", "Deploy free or cheaply on **Render**, **Railway** or **PythonAnywhere**", "Use a production server (`gunicorn app:app`), turn `debug` off, and keep secrets in environment variables"),
        tip("**FastAPI** is another popular choice for building fast JSON APIs, especially for AI apps."),
      ],
      tasks: [
        choice("In Flask, what does `@app.route(\"/about\")` do?", ["Deletes the about page", "Connects the URL /about to the function below it", "Installs Flask", "Creates a database"], 1),
        rank("Put the steps to start a Flask project in order.", { A: "pip install flask", B: "python -m venv .venv and activate it", C: "Write app.py with routes", D: "python app.py and open http://127.0.0.1:5000" }, ["B", "A", "C", "D"]),
        codeTask({
          q: "Flask routes are just functions. Write a tiny router: `handle(path)` returns `\"Home\"` for `\"/\"`, `\"About us\"` for `\"/about\"`, `\"Hello, <name>!\"` for paths like `\"/hello/Ada\"`, and `\"404 Not Found\"` otherwise.",
          starter: py`
def handle(path):
    pass
`,
          hint: "if path == \"/\": … elif path.startswith(\"/hello/\"): name = path.split(\"/\")[2] …",
          solution: py`
def handle(path):
    if path == "/":
        return "Home"
    if path == "/about":
        return "About us"
    if path.startswith("/hello/") and len(path) > 7:
        return f"Hello, {path.split('/')[2]}!"
    return "404 Not Found"
`,
          tests: [
            test("Static routes", py`assert handle("/") == "Home" and handle("/about") == "About us"`),
            test("Dynamic route", py`assert handle("/hello/Ada") == "Hello, Ada!"`),
            test("404", py`assert handle("/missing") == "404 Not Found"`),
          ],
        }),
      ],
    },
  ],
};

export const apps = {
  id: "py-apps",
  syllabus: 22,
  title: "Building Applications",
  color: "orange",
  icon: "Briefcase",
  blurb: "Turn scripts into real tools: command-line apps, desktop apps with a GUI, and programs other people can install.",
  skills: [
    {
      id: "py-apps-lesson",
      title: "Command-Line Apps, Desktop GUIs and Packaging",
      summary: "argparse command-line tools, Tkinter desktop apps, project structure, and sharing your app with PyInstaller.",
      roles: ["Software developer"],
      minutes: 25,
      blocks: [
        h("Command-line applications"),
        p("`argparse` turns a script into a proper command-line tool with options and help text. On your computer you'd run `python convert.py 100 --to usd`. Here we pass the arguments as a list so it runs in the browser:"),
        code(py`
import argparse

parser = argparse.ArgumentParser(description="Convert naira to other currencies")
parser.add_argument("amount", type=float, help="amount in naira")
parser.add_argument("--to", choices=["usd", "gbp", "eur"], default="usd")

args = parser.parse_args(["150000", "--to", "gbp"])    # on a computer: parser.parse_args()
rates = {"usd": 1 / 1550, "gbp": 1 / 1960, "eur": 1 / 1680}
print(f"{args.amount:,.0f} NGN = {args.amount * rates[args.to]:.2f} {args.to.upper()}")
`),
        h("Desktop apps with a GUI (Tkinter)"),
        p("**Tkinter** comes with Python and builds windows, buttons and text boxes. Run this on your computer:"),
        code(py`
import tkinter as tk

def convert():
    naira = float(entry.get())
    result.config(text=f"= {naira / 1550:.2f} USD")

window = tk.Tk()
window.title("Currency Converter")
entry = tk.Entry(window, width=15)
entry.pack(pady=5)
tk.Button(window, text="Convert", command=convert).pack()
result = tk.Label(window, text="")
result.pack(pady=5)
window.mainloop()
`, { run: false }),
        p("For more modern-looking apps, try **CustomTkinter**, **PyQt / PySide**, or **Kivy** (which also runs on phones)."),
        h("Structuring a project"),
        code(`expense_tracker/
├── main.py            # starts the app
├── tracker/
│   ├── __init__.py
│   ├── models.py      # classes (Expense, Budget)
│   ├── storage.py     # saving/loading (JSON or SQLite)
│   └── reports.py
├── tests/
│   └── test_models.py
├── requirements.txt
└── README.md`, { run: false }),
        h("Sharing your app"),
        list("**PyInstaller** makes a standalone `.exe` (Windows) or app (Mac): `pip install pyinstaller`, then `pyinstaller --onefile --windowed main.py`", "Put the code on **GitHub** with a clear README (Module 26)", "Publish a library to **PyPI** so others can `pip install` it"),
      ],
      tasks: [
        label("Which tool would you use?", ["argparse", "Tkinter", "PyInstaller", "Flask"], [
          ["A tool run in the terminal with options like --verbose", "argparse"],
          ["A desktop window with buttons", "Tkinter"],
          ["Turn your app into an .exe for people without Python", "PyInstaller"],
          ["A website", "Flask"],
        ]),
        codeTask({
          q: "Build the logic for an expense tracker app. Write a class `Tracker` with `add(category, amount)`, `total()` and `by_category()` (a dict of category → total).",
          starter: py`
class Tracker:
    def __init__(self):
        self.expenses = []
`,
          hint: "Store tuples in self.expenses. by_category: loop and add up with d[c] = d.get(c, 0) + amount.",
          solution: py`
class Tracker:
    def __init__(self):
        self.expenses = []

    def add(self, category, amount):
        self.expenses.append((category, amount))

    def total(self):
        return sum(a for _, a in self.expenses)

    def by_category(self):
        d = {}
        for c, a in self.expenses:
            d[c] = d.get(c, 0) + a
        return d
`,
          tests: [test("Tracks expenses", py`
t = Tracker()
t.add("food", 3000); t.add("transport", 1500); t.add("food", 2000)
assert t.total() == 6500
assert t.by_category() == {"food": 5000, "transport": 1500}
`)],
        }),
      ],
    },
  ],
};
