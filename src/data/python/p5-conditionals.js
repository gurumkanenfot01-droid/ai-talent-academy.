import { py, p, h, list, tip, warn, code, test, choice, label, codeTask } from "../helpers.js";

export default {
  id: "py-conditionals",
  syllabus: 9,
  title: "Conditional Statements",
  color: "pink",
  icon: "ScanSearch",
  blurb: "Conditional statements allow a program to make decisions based on whether a condition is true or false.",
  skills: [
    {
      id: "py-if-else",
      title: "Conditions, Booleans and if / else / elif",
      summary: "What a condition is, Boolean expressions, comparison conditions, if, else, elif and nested conditions.",
      roles: ["Every programmer"],
      minutes: 20,
      blocks: [
        h("What is a condition?"),
        p("A **condition** is a question with a yes/no answer, like *“Is the age 18 or more?”*. In Python, the answer is a **Boolean** value: `True` or `False`. Conditional statements let a program **make decisions** based on that answer."),
        h("Boolean expressions"),
        p("A **Boolean expression** is any code that gives `True` or `False`:"),
        code(py`
print(5 > 3)          # True
print(10 == 7)        # False
age = 20
print(age >= 18)      # True
is_raining = False
print(type(is_raining))
`),
        h("Comparison conditions"),
        list("`==` equal to", "`!=` not equal to", "`>` greater than, `<` less than", "`>=` greater than or equal, `<=` less than or equal"),
        warn("`=` stores a value (assignment). `==` compares two values. Writing `if age = 18:` is a SyntaxError."),
        h("The if statement"),
        p("`if` runs its block **only when** the condition is `True`. Note the **colon** and the **indentation** (4 spaces):"),
        code(py`
temperature = 35
if temperature > 30:
    print("It's hot today")
    print("Drink plenty of water")
print("This line always runs")
`),
        h("The else statement"),
        p("`else` runs when the `if` condition is `False`. Here is the module's example:"),
        code(py`
age = 20

if age >= 18:
    print("You are an adult")
else:
    print("You are a minor")
`),
        h("The elif statement"),
        p("`elif` (else if) checks another condition when the previous ones were `False`. Python stops at the **first** true condition, so order matters."),
        code(py`
score = 72
if score >= 80:
    print("Grade A")
elif score >= 70:
    print("Grade B")
elif score >= 60:
    print("Grade C")
else:
    print("Grade F")
`),
        h("Nested conditions"),
        p("A condition inside another condition. Use it when a second question only matters if the first is true:"),
        code(py`
has_account = True
balance = 3000
if has_account:
    if balance >= 5000:
        print("Withdrawal approved")
    else:
        print("Insufficient funds")
else:
    print("Please open an account")
`),
        tip("Deep nesting is hard to read. If you nest more than two levels, try combining conditions with and/or (next lesson)."),
      ],
      tasks: [
        label("True or False?", ["True", "False"], [
          ["7 > 3", "True"],
          ["10 == 10.0", "True"],
          ['"a" != "a"', "False"],
          ["5 <= 4", "False"],
        ]),
        choice("score = 85. What does this print?\n\nif score >= 70: print(\"B\")\nelif score >= 80: print(\"A\")", ["A", "B", "A and B", "Nothing"], 1, "Python stops at the first true condition. 85 >= 70 is checked first, so it prints B. Put the highest grade first!"),
        codeTask({
          q: "Write `check_age(age)` that returns `\"You are an adult\"` if age is 18 or more, otherwise `\"You are a minor\"`.",
          starter: py`
def check_age(age):
    pass
`,
          hint: "if age >= 18: return \"You are an adult\" else: return \"You are a minor\"",
          solution: py`
def check_age(age):
    if age >= 18:
        return "You are an adult"
    else:
        return "You are a minor"
`,
          tests: [
            test("20 is an adult", py`assert check_age(20) == "You are an adult"`),
            test("18 is an adult (edge case)", py`assert check_age(18) == "You are an adult", "Use >= so 18 counts"`),
            test("12 is a minor", py`assert check_age(12) == "You are a minor"`),
          ],
        }),
        codeTask({
          q: "Write `temperature_advice(t)`: below 15 → `\"Cold\"`, 15 to 25 → `\"Pleasant\"`, above 25 to 35 → `\"Warm\"`, above 35 → `\"Very hot\"`.",
          starter: py`
def temperature_advice(t):
    pass
`,
          hint: "if t < 15 … elif t <= 25 … elif t <= 35 … else …",
          solution: py`
def temperature_advice(t):
    if t < 15:
        return "Cold"
    elif t <= 25:
        return "Pleasant"
    elif t <= 35:
        return "Warm"
    else:
        return "Very hot"
`,
          tests: [
            test("10 is Cold", py`assert temperature_advice(10) == "Cold"`),
            test("15 and 25 are Pleasant", py`assert temperature_advice(15) == "Pleasant" and temperature_advice(25) == "Pleasant"`),
            test("30 is Warm", py`assert temperature_advice(30) == "Warm"`),
            test("40 is Very hot", py`assert temperature_advice(40) == "Very hot"`),
          ],
        }),
      ],
    },
    {
      id: "py-logic-match",
      title: "Multiple Conditions, Logical Operators, Ternary and match-case",
      summary: "Combine conditions with and, or, not; write one-line ternary expressions; use match-case; build decision-making programs.",
      roles: ["Every programmer"],
      minutes: 25,
      blocks: [
        h("Multiple conditions"),
        p("Real decisions often depend on more than one thing. Python combines conditions with three **logical operators**: `and`, `or`, `not`."),
        h("Logical AND"),
        p("`and` is `True` only when **both** sides are `True`."),
        code(py`
age = 25
has_id = True
if age >= 18 and has_id:
    print("You may enter")
`),
        h("Logical OR"),
        p("`or` is `True` when **at least one** side is `True`."),
        code(py`
day = "Saturday"
if day == "Saturday" or day == "Sunday":
    print("Weekend!")
`),
        h("Logical NOT"),
        p("`not` flips `True` to `False` and back."),
        code(py`
is_logged_in = False
if not is_logged_in:
    print("Please log in")
`),
        list("`True and False` → `False`", "`True or False` → `True`", "`not True` → `False`", "Chained comparisons work too: `18 <= age <= 65`"),
        h("Ternary operators"),
        p("A **ternary** (conditional expression) chooses between two values in one line: `value_if_true if condition else value_if_false`."),
        code(py`
age = 15
status = "adult" if age >= 18 else "minor"
print(status)

n = 7
print("even" if n % 2 == 0 else "odd")
`),
        h("Match-case statements"),
        p("`match` (Python 3.10+) compares one value against several **patterns**. It's cleaner than a long `if/elif` chain for menus and commands. `case _` catches anything else."),
        code(py`
command = "stop"
match command:
    case "start":
        print("Starting engine")
    case "stop":
        print("Stopping engine")
    case "pause" | "wait":
        print("Pausing")
    case _:
        print("Unknown command")
`),
        h("Practical decision-making programs"),
        code(py`
# Loan eligibility check
age, income, has_debt = 30, 250000, False

if 21 <= age <= 60 and income >= 100000 and not has_debt:
    print("Eligible for a loan")
elif income < 100000:
    print("Income too low")
else:
    print("Not eligible")
`),
      ],
      tasks: [
        label("What does each expression give?", ["True", "False"], [
          ["True and False", "False"],
          ["True or False", "True"],
          ["not False", "True"],
          ["(5 > 3) and (2 > 4)", "False"],
          ["(5 > 3) or (2 > 4)", "True"],
        ]),
        choice("Which line is a correct ternary expression?", ['result = if x > 0 "positive" else "negative"', 'result = "positive" if x > 0 else "negative"', 'result = x > 0 ? "positive" : "negative"', 'result = "positive" else "negative" if x > 0'], 1, "Python's form is: A if condition else B. (The ? : form is from other languages.)"),
        codeTask({
          q: "Write `can_vote(age, is_citizen)` returning `True` only if age is 18 or more AND the person is a citizen. Then write `is_weekend(day)` returning `True` for `\"Saturday\"` or `\"Sunday\"`.",
          starter: py`
def can_vote(age, is_citizen):
    pass

def is_weekend(day):
    pass
`,
          hint: "return age >= 18 and is_citizen  /  return day == \"Saturday\" or day == \"Sunday\"",
          solution: py`
def can_vote(age, is_citizen):
    return age >= 18 and is_citizen

def is_weekend(day):
    return day == "Saturday" or day == "Sunday"
`,
          tests: [
            test("Adult citizen can vote", py`assert can_vote(30, True) is True`),
            test("Non-citizen can't vote", py`assert can_vote(30, False) is False`),
            test("Child can't vote", py`assert can_vote(16, True) is False`),
            test("Weekend days", py`assert is_weekend("Sunday") and is_weekend("Saturday") and not is_weekend("Monday")`),
          ],
        }),
        codeTask({
          q: "Using `match`/`case`, write `day_type(day)` that returns `\"Weekend\"` for Saturday/Sunday, `\"Weekday\"` for Monday–Friday, and `\"Invalid day\"` for anything else.",
          starter: py`
def day_type(day):
    match day:
        case _:
            return "Invalid day"
`,
          hint: "case \"Saturday\" | \"Sunday\": return \"Weekend\" and case \"Monday\" | \"Tuesday\" | … : return \"Weekday\"",
          solution: py`
def day_type(day):
    match day:
        case "Saturday" | "Sunday":
            return "Weekend"
        case "Monday" | "Tuesday" | "Wednesday" | "Thursday" | "Friday":
            return "Weekday"
        case _:
            return "Invalid day"
`,
          tests: [
            test("Weekend", py`assert day_type("Sunday") == "Weekend"`),
            test("Weekday", py`assert day_type("Wednesday") == "Weekday"`),
            test("Invalid", py`assert day_type("Funday") == "Invalid day"`),
          ],
        }),
      ],
    },
  ],
};
