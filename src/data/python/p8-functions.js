import { py, p, h, list, tip, warn, code, test, choice, label, codeTask } from "../helpers.js";

export default {
  id: "py-functions",
  syllabus: 12,
  title: "Functions",
  color: "indigo",
  icon: "Cpu",
  blurb: "A function is a reusable block of code designed to perform a particular task.",
  skills: [
    {
      id: "py-functions-basics",
      title: "Creating and Calling Functions",
      summary: "Why functions matter; creating and calling them; parameters and arguments (positional, keyword, default); return values, including multiple values.",
      roles: ["Every programmer"],
      minutes: 25,
      blocks: [
        h("Understanding functions"),
        p("A **function** is a named, reusable block of code that performs one task. You've already used built-in functions like `print()`, `len()` and `input()`. Now you'll write your own. Here's the module's example:"),
        code(py`
def greet(name):
    return f"Hello, {name}!"

print(greet("John"))
`),
        h("Why functions are important"),
        list("**Reuse**: write once, use many times", "**Organisation**: break a big program into small, named pieces", "**Easier fixing**: fix a bug in one place, not ten", "**Testing**: check each piece on its own", "**Teamwork**: others can use your function without reading every line"),
        h("Creating functions"),
        p("Use `def`, a name, brackets, and a colon. The indented lines are the **body**."),
        code(py`
def say_welcome():
    print("Welcome to the course!")
    print("Let's write some code.")
`, { run: false }),
        h("Calling functions"),
        p("Defining a function doesn't run it. **Call** it by writing its name with brackets:"),
        code(py`
def say_welcome():
    print("Welcome to the course!")

say_welcome()
say_welcome()
`),
        h("Function parameters and arguments"),
        list("A **parameter** is the variable name in the definition: `def greet(name):`", "An **argument** is the actual value you pass when calling: `greet(\"John\")`"),
        h("Positional arguments"),
        p("Arguments are matched to parameters **by position**: first to first, second to second."),
        code(py`
def describe(name, age):
    print(f"{name} is {age}")

describe("Ada", 30)
describe(30, "Ada")   # wrong order gives a wrong result!
`),
        h("Keyword arguments"),
        p("Name the parameter when calling. Then order doesn't matter, and the call is clearer:"),
        code(py`
def describe(name, age):
    print(f"{name} is {age}")

describe(age=30, name="Ada")
`),
        h("Default arguments"),
        code(py`
def make_tea(sugar=1, milk=True):
    return f"Tea with {sugar} sugar(s), milk: {milk}"

print(make_tea())
print(make_tea(2))
print(make_tea(milk=False))
`),
        h("Return statements"),
        p("`return` sends a value **back** to whoever called the function, and ends the function. A function without `return` gives back `None`."),
        code(py`
def add(a, b):
    return a + b

total = add(5, 3)       # the returned value can be stored and reused
print(total * 2)
`),
        warn("`print` only shows a value on screen. `return` gives it back so your program can use it. Most functions should return."),
        h("Multiple return values"),
        p("Return several values separated by commas (Python packs them into a tuple), then unpack them:"),
        code(py`
def min_max(numbers):
    return min(numbers), max(numbers)

low, high = min_max([12, 5, 30, 8])
print(low, high)
`),
      ],
      tasks: [
        label("Parameter or argument?", ["Parameter", "Argument"], [
          ["`name` in `def greet(name):`", "Parameter"],
          ["`\"John\"` in `greet(\"John\")`", "Argument"],
          ["`a` and `b` in `def add(a, b):`", "Parameter"],
        ]),
        choice("What does this print?\n\ndef f(x):\n    x * 2\n\nprint(f(5))", ["10", "5", "None", "An error"], 2, "There's no return statement, so the function returns None."),
        codeTask({
          q: "Write `greet(name, greeting=\"Hello\")` that returns e.g. `\"Hello, John!\"`, using a default argument so `greet(\"Ada\", greeting=\"Hi\")` returns `\"Hi, Ada!\"`.",
          starter: py`
def greet(name):
    pass
`,
          hint: "def greet(name, greeting=\"Hello\"): return f\"{greeting}, {name}!\"",
          solution: py`
def greet(name, greeting="Hello"):
    return f"{greeting}, {name}!"
`,
          tests: [
            test("Default greeting", py`assert greet("John") == "Hello, John!"`),
            test("Keyword argument", py`assert greet("Ada", greeting="Hi") == "Hi, Ada!"`),
          ],
        }),
        codeTask({
          q: "Write `stats(numbers)` that returns three values: the smallest, the largest and the average (rounded to 1 decimal).",
          starter: py`
def stats(numbers):
    pass
`,
          hint: "return min(numbers), max(numbers), round(sum(numbers) / len(numbers), 1)",
          solution: py`
def stats(numbers):
    return min(numbers), max(numbers), round(sum(numbers) / len(numbers), 1)
`,
          tests: [test("Three values", py`low, high, avg = stats([4, 8, 6]); assert (low, high, avg) == (4, 8, 6.0), stats([4, 8, 6])`)],
        }),
      ],
    },
    {
      id: "py-functions-scope",
      title: "Scope, Lambda, Recursion and Higher-Order Functions",
      summary: "Local and global variables, variable scope, lambda functions, recursive functions and higher-order functions.",
      roles: ["Every programmer"],
      minutes: 25,
      blocks: [
        h("Local and global variables"),
        list("A **local** variable is created inside a function. It only exists while the function runs.", "A **global** variable is created outside all functions. It can be read anywhere in the file."),
        code(py`
company = "TechNaija"        # global

def welcome(name):
    message = f"Welcome to {company}, {name}"   # local
    return message

print(welcome("Ada"))
# print(message)  -> NameError: message only exists inside the function
`),
        h("Variable scope"),
        p("**Scope** is where a variable can be used. Python looks for a name in this order: **L**ocal → **E**nclosing function → **G**lobal → **B**uilt-in (the *LEGB rule*). To *change* a global variable inside a function, you must declare it `global`, but it's usually better to pass values in and return results."),
        code(py`
counter = 0

def increase():
    global counter
    counter += 1

increase(); increase()
print(counter)
`),
        h("Lambda functions"),
        p("A **lambda** is a small, nameless, one-line function: `lambda parameters: expression`. Often used for sorting and quick calculations."),
        code(py`
square = lambda x: x * x
print(square(6))

students = [("Ada", 88), ("Bola", 95), ("Chidi", 72)]
print(sorted(students, key=lambda s: s[1], reverse=True))
`),
        h("Recursive functions"),
        p("A **recursive** function calls **itself** on a smaller problem. It must have a **base case** that stops it."),
        code(py`
def factorial(n):
    if n <= 1:            # base case
        return 1
    return n * factorial(n - 1)

print(factorial(5))    # 5 * 4 * 3 * 2 * 1 = 120
`),
        h("Higher-order functions"),
        p("A **higher-order function** takes a function as an argument or returns one. `map`, `filter` and `sorted(key=…)` are built-in examples."),
        code(py`
prices = [1000, 2500, 400]
with_vat = list(map(lambda p: p * 1.075, prices))
cheap = list(filter(lambda p: p < 2000, prices))
print(with_vat, cheap)

def apply_twice(func, value):
    return func(func(value))

print(apply_twice(lambda x: x + 10, 5))
`),
      ],
      tasks: [
        choice("A variable created inside a function is…", ["Global", "Local: only available inside that function", "Available everywhere", "A constant"], 1),
        codeTask({
          q: "Write a recursive function `power(base, exp)` that returns base to the power of exp (exp ≥ 0) without using `**`.",
          starter: py`
def power(base, exp):
    pass
`,
          hint: "if exp == 0: return 1; return base * power(base, exp - 1)",
          solution: py`
def power(base, exp):
    if exp == 0:
        return 1
    return base * power(base, exp - 1)
`,
          tests: [
            test("2 to the 10", py`assert power(2, 10) == 1024`),
            test("Anything to the 0 is 1", py`assert power(7, 0) == 1`),
            test("Uses recursion", py`assert "power" in power.__code__.co_names, "Call power() inside itself"`),
          ],
        }),
        codeTask({
          q: "Using `sorted` with a `lambda`, write `by_price(items)` that sorts a list of `(name, price)` tuples from cheapest to most expensive.",
          starter: py`
def by_price(items):
    pass
`,
          hint: "return sorted(items, key=lambda item: item[1])",
          solution: py`
def by_price(items):
    return sorted(items, key=lambda item: item[1])
`,
          tests: [test("Sorted by price", py`assert by_price([("rice", 1200), ("salt", 200), ("oil", 900)]) == [("salt", 200), ("oil", 900), ("rice", 1200)]`)],
        }),
      ],
    },
    {
      id: "py-functions-advanced",
      title: "*args, **kwargs, Documentation, Type Hints and Built-in Functions",
      summary: "Flexible arguments with *args and **kwargs, docstrings, type hints, and Python's most useful built-in functions.",
      roles: ["Every programmer"],
      minutes: 20,
      blocks: [
        h("*args and **kwargs"),
        list("`*args` collects any number of **positional** arguments into a **tuple**.", "`**kwargs` collects any number of **keyword** arguments into a **dictionary**."),
        code(py`
def total(*args):
    return sum(args)

print(total(1, 2), total(5, 10, 15, 20))

def profile(**kwargs):
    for key, value in kwargs.items():
        print(f"{key}: {value}")

profile(name="Ada", city="Lagos", role="Data annotator")
`),
        h("Function documentation"),
        p("A **docstring** is a string right under the `def` line explaining what the function does, its parameters and what it returns. Tools and `help()` read it."),
        code(py`
def bmi(weight_kg, height_m):
    """Return the body mass index.

    weight_kg: weight in kilograms
    height_m: height in metres
    """
    return round(weight_kg / height_m ** 2, 1)

print(bmi(70, 1.75))
print(bmi.__doc__)
`),
        h("Type hints"),
        p("**Type hints** show what types a function expects and returns. Python doesn't enforce them, but editors like VS Code use them to warn you about mistakes."),
        code(py`
def full_name(first: str, last: str) -> str:
    return f"{first} {last}"

def average(nums: list[float]) -> float:
    return sum(nums) / len(nums)

print(full_name("Grace", "Hopper"), average([2.0, 4.0]))
`),
        h("Built-in functions"),
        p("Python has dozens of ready-made functions. The most used:"),
        code(py`
nums = [4, 9, 1, 7]
print(len(nums), sum(nums), min(nums), max(nums))
print(sorted(nums), list(reversed(nums)))
print(abs(-5), round(3.14159, 2), pow(2, 5))
print(int("42"), float("2.5"), str(10), bool(0))
print(type(3.0), isinstance(3, int))
print(list(range(3)), list(enumerate(["a", "b"])), list(zip([1, 2], ["x", "y"])))
print(any([False, True]), all([True, False]))
`),
        tip("Type `help(len)` in the Python shell to read any built-in function's documentation."),
      ],
      tasks: [
        label("What type does each collect inside the function?", ["Tuple", "Dictionary"], [
          ["*args", "Tuple"],
          ["**kwargs", "Dictionary"],
        ]),
        codeTask({
          q: "Write `average(*args)` that returns the average of any number of numbers (or `0` if none are given). Add a docstring and type hints.",
          starter: py`
def average(*args):
    pass
`,
          hint: "def average(*args: float) -> float: \"\"\"…\"\"\" then return sum(args) / len(args) if args else 0",
          solution: py`
def average(*args: float) -> float:
    """Return the average of the numbers given, or 0 if there are none."""
    return sum(args) / len(args) if args else 0
`,
          tests: [
            test("Average of several", py`assert average(2, 4, 6) == 4`),
            test("No numbers gives 0", py`assert average() == 0`),
            test("Has a docstring", py`assert average.__doc__, "Add a docstring under the def line"`),
          ],
        }),
        codeTask({
          q: "Write `build_profile(name, **details)` that returns a dictionary with `name` plus every keyword detail. `build_profile(\"Ada\", city=\"Lagos\")` → `{\"name\": \"Ada\", \"city\": \"Lagos\"}`.",
          starter: py`
def build_profile(name, **details):
    pass
`,
          hint: "profile = {\"name\": name}; profile.update(details); return profile",
          solution: py`
def build_profile(name, **details):
    profile = {"name": name}
    profile.update(details)
    return profile
`,
          tests: [test("Profile", py`assert build_profile("Ada", city="Lagos", role="Annotator") == {"name": "Ada", "city": "Lagos", "role": "Annotator"}`)],
        }),
      ],
    },
  ],
};
