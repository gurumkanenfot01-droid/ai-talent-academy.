import { py, p, h, list, tip, warn, code, test, choice, label, codeTask } from "../helpers.js";

export default {
  id: "py-errors",
  syllabus: 13,
  title: "Error Handling and Debugging",
  color: "pink",
  icon: "ScanSearch",
  blurb: "Understand errors, handle them gracefully with try/except, raise your own, and find bugs systematically.",
  skills: [
    {
      id: "py-exceptions",
      title: "Errors, Exceptions and try / except",
      summary: "Types of errors, reading tracebacks, common exceptions, try, except, else, finally, raising errors and custom exceptions.",
      roles: ["Every programmer"],
      minutes: 25,
      blocks: [
        h("Definitions"),
        list(
          "**Error**: a problem that stops a program working correctly.",
          "**Syntax error**: code that breaks Python's grammar rules (missing colon, bracket or quote). The program doesn't start at all.",
          "**Runtime error (exception)**: the code is valid, but something goes wrong while it runs, such as dividing by zero or opening a missing file.",
          "**Logical error (bug)**: the program runs without crashing but gives the **wrong result**, e.g. using + instead of −.",
          "**Exception handling**: catching runtime errors so the program can respond sensibly instead of crashing.",
          "**Traceback**: the error report Python prints. It shows the file, the line number and the error type.",
          "**Debugging**: finding and fixing the cause of a bug.",
        ),
        h("Reading a traceback"),
        p("Read a traceback **from the bottom up**: the last line names the error type and message; the lines above show where it happened."),
        code(py`
prices = [100, 200]
print(prices[5])
`, { expectError: true }),
        h("Common exceptions"),
        list("`NameError`: a name isn't defined (often a typo)", "`TypeError`: wrong type, e.g. `\"5\" + 3`", "`ValueError`: right type, bad value, e.g. `int(\"abc\")`", "`ZeroDivisionError`: dividing by zero", "`IndexError`: list position doesn't exist", "`KeyError`: dictionary key doesn't exist", "`FileNotFoundError`: file doesn't exist", "`AttributeError`: the object doesn't have that method/attribute"),
        h("try and except"),
        p("Put risky code in `try`. If an error happens, Python jumps to the matching `except` block instead of crashing."),
        code(py`
try:
    number = int("abc")
except ValueError:
    print("That wasn't a valid number")
print("The program keeps running")
`),
        h("Multiple except blocks, else and finally"),
        list("Catch different errors with separate `except` blocks", "`else` runs only if **no** error happened", "`finally` **always** runs, which is good for clean-up (closing files, connections)", "`except Exception as e` catches most errors and gives you the message in `e`"),
        code(py`
def divide(a, b):
    try:
        result = a / b
    except ZeroDivisionError:
        print("Can't divide by zero")
    except TypeError as e:
        print("Wrong types:", e)
    else:
        print("Result:", result)
    finally:
        print("Done dividing")

divide(10, 2)
divide(10, 0)
divide("10", 2)
`),
        warn("Avoid a bare `except:` that catches everything silently. It hides real bugs. Catch the specific errors you expect."),
        h("Raising exceptions"),
        p("Use `raise` to signal a problem in your own code:"),
        code(py`
def withdraw(balance, amount):
    if amount <= 0:
        raise ValueError("Amount must be positive")
    if amount > balance:
        raise ValueError("Insufficient funds")
    return balance - amount

try:
    withdraw(1000, 5000)
except ValueError as e:
    print("Error:", e)
`),
        h("Custom exceptions"),
        code(py`
class InsufficientFundsError(Exception):
    """Raised when a withdrawal is bigger than the balance."""

try:
    raise InsufficientFundsError("Balance is only 1,000")
except InsufficientFundsError as e:
    print("Custom error caught:", e)
`),
        h("assert"),
        p("`assert condition, message` checks something you believe must be true. If not, it raises `AssertionError`, which is great for catching bugs early and for tests."),
      ],
      tasks: [
        label("Which kind of error is it?", ["Syntax error", "Runtime error (exception)", "Logical error"], [
          ["if x > 5 print(x)", "Syntax error"],
          ["print(10 / 0)", "Runtime error (exception)"],
          ["average = total + count  (should be total / count)", "Logical error"],
          ["int(\"hello\")", "Runtime error (exception)"],
        ]),
        label("Which exception would each line raise?", ["NameError", "TypeError", "ValueError", "KeyError", "IndexError"], [
          ["prnt(\"hi\")", "NameError"],
          ['"Age: " + 30', "TypeError"],
          ['int("3.5")', "ValueError"],
          ['{"a": 1}["b"]', "KeyError"],
          ["[1, 2, 3][10]", "IndexError"],
        ]),
        choice("When does a `finally` block run?", ["Only when there is an error", "Only when there is no error", "Always", "Never"], 2, "finally always runs, which makes it ideal for clean-up."),
        codeTask({
          q: "Write `safe_int(text, default=0)` that returns `int(text)`, or `default` if the text can't be converted.",
          starter: py`
def safe_int(text, default=0):
    pass
`,
          hint: "try: return int(text) / except ValueError: return default",
          solution: py`
def safe_int(text, default=0):
    try:
        return int(text)
    except ValueError:
        return default
`,
          tests: [test("Converts", py`assert safe_int("42") == 42`), test("Default on bad text", py`assert safe_int("abc") == 0 and safe_int("x", -1) == -1`)],
        }),
        codeTask({
          q: "Write `set_age(age)` that raises `ValueError(\"Age must be between 0 and 120\")` if age is outside 0–120, otherwise returns the age.",
          starter: py`
def set_age(age):
    pass
`,
          hint: "if not 0 <= age <= 120: raise ValueError(\"Age must be between 0 and 120\")",
          solution: py`
def set_age(age):
    if not 0 <= age <= 120:
        raise ValueError("Age must be between 0 and 120")
    return age
`,
          tests: [
            test("Valid age", py`assert set_age(30) == 30`),
            test("Raises for 150", py`
try:
    set_age(150)
    assert False, "Expected ValueError"
except ValueError as e:
    assert "between 0 and 120" in str(e)
`),
          ],
        }),
      ],
    },
    {
      id: "py-debugging",
      title: "Debugging Techniques",
      summary: "A step-by-step debugging method, print debugging, using a debugger, logging, and fixing logical errors.",
      roles: ["Every programmer"],
      minutes: 20,
      blocks: [
        h("A debugging method"),
        list("**Reproduce** the bug: find the exact input that causes it", "**Read the error** message and traceback carefully", "**Locate**: narrow down the line where things go wrong", "**Inspect** values: print them or use a debugger", "**Fix** one thing at a time", "**Test** again, including edge cases (empty, zero, negative, very large)"),
        h("Print debugging"),
        p("The simplest technique: print variables to see what's really happening."),
        code(py`
def average(nums):
    total = 0
    for n in nums:
        total += n
        print(f"DEBUG n={n} total={total}")
    return total / len(nums)

print(average([4, 8, 6]))
`),
        h("Using a debugger"),
        list("In **VS Code**, click left of a line number to set a **breakpoint** (red dot), then press **F5** → Python File.", "The program pauses at the breakpoint. Hover over variables to see their values.", "**Step Over** (F10) runs one line; **Step Into** (F11) goes inside a function.", "In the terminal you can use Python's built-in debugger: add `breakpoint()` to your code."),
        h("Logging"),
        p("For bigger programs, `logging` is better than print: it has levels (DEBUG, INFO, WARNING, ERROR) and can write to a file."),
        code(py`
import logging
logging.basicConfig(level=logging.INFO, format="%(levelname)s: %(message)s", force=True)
logging.info("Program started")
logging.warning("Low balance")
logging.error("Payment failed")
`),
        h("Fixing logical errors"),
        p("Logical errors don't crash, so test with inputs where you **know** the right answer. Common causes: wrong operator, off-by-one in `range()`, wrong indentation, or a condition in the wrong order."),
        tip("**Rubber duck debugging**: explain your code line by line out loud (to a person or a rubber duck). You'll often spot the bug yourself."),
      ],
      tasks: [
        choice("What should you read FIRST in a Python traceback?", ["The first line", "The last line (error type and message)", "The file name only", "Nothing; just guess"], 1),
        codeTask({
          q: "This function should return the sum of the numbers from 1 to n, but it has a logical error (off-by-one). Fix it so `total_to(5)` returns 15.",
          starter: py`
def total_to(n):
    total = 0
    for i in range(1, n):
        total += i
    return total
`,
          hint: "range(1, n) stops before n. Use range(1, n + 1).",
          solution: py`
def total_to(n):
    total = 0
    for i in range(1, n + 1):
        total += i
    return total
`,
          tests: [test("total_to(5) is 15", py`assert total_to(5) == 15, f"Got {total_to(5)}"`), test("total_to(1) is 1", py`assert total_to(1) == 1`)],
        }),
        codeTask({
          q: "This grading function has a bug: 95 gets grade B. Fix the order of the conditions.",
          starter: py`
def grade(score):
    if score >= 50:
        return "C"
    elif score >= 70:
        return "B"
    elif score >= 90:
        return "A"
    return "F"
`,
          hint: "Check the highest grade first: >= 90, then >= 70, then >= 50.",
          solution: py`
def grade(score):
    if score >= 90:
        return "A"
    elif score >= 70:
        return "B"
    elif score >= 50:
        return "C"
    return "F"
`,
          tests: [test("95 is A", py`assert grade(95) == "A"`), test("75 is B", py`assert grade(75) == "B"`), test("55 is C, 10 is F", py`assert grade(55) == "C" and grade(10) == "F"`)],
        }),
      ],
    },
  ],
};
