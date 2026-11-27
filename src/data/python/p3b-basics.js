import { py, p, h, list, tip, warn, code, test, choice, label, codeTask } from "../helpers.js";

export const variables = {
  id: "py-variables",
  syllabus: 4,
  title: "Variables, Comments and Syntax",
  color: "violet",
  icon: "Tags",
  blurb: "Store information in variables, name them well, write comments, and follow Python's indentation rules.",
  skills: [
    {
      id: "py-variables-lesson",
      title: "Variables, Naming, Comments and Indentation",
      summary: "What variables are, creating and changing them, naming rules, constants, comments and indentation.",
      roles: ["Every programmer"],
      minutes: 15,
      blocks: [
        h("What is a variable?"),
        p("A **variable** is a name that stores a value, like a labelled box. You create one with `=` (the **assignment operator**). The value on the right is stored in the name on the left."),
        code(py`
name = "Chioma"
age = 27
height = 1.68
print(name, age, height)
`),
        h("Changing variables"),
        p("A variable can be given a new value at any time. The old value is replaced."),
        code(py`
score = 10
print(score)
score = 15
score = score + 5    # use the old value to make the new one
print(score)
a, b, c = 1, 2, 3    # several at once
x = y = 0            # same value to two names
print(a, b, c, x, y)
`),
        h("Naming rules and good names"),
        list("Can contain letters, numbers and underscores: `total_price`, `student2`", "Can't start with a number: `2nd_place` ✗", "No spaces or symbols: `first name` ✗, `price$` ✗", "Case-sensitive: `Age` and `age` are different", "Can't be a Python keyword: `if`, `for`, `class`, `True`…", "Use **snake_case** and meaningful names: `monthly_salary`, not `ms`"),
        tip("By convention, **constants** (values that shouldn't change) are written in CAPITALS: `VAT_RATE = 0.075`."),
        h("Comments"),
        p("Comments are notes for humans. Python ignores them. Use `#` for single-line comments. A triple-quoted string is often used for longer notes."),
        code(py`
# Calculate the total cost of the order
price = 2500      # price per item in naira
quantity = 3
print(price * quantity)
`),
        h("Indentation and syntax"),
        p("Python uses **indentation** (spaces at the start of a line) to group code. Lines inside an `if`, loop or function must be indented the same amount, usually **4 spaces**. Wrong indentation causes an `IndentationError`."),
      ],
      tasks: [
        label("Valid or invalid variable name?", ["Valid", "Invalid"], [
          ["student_name", "Valid"],
          ["2nd_student", "Invalid"],
          ["first name", "Invalid"],
          ["total2", "Valid"],
          ["class", "Invalid"],
        ], "Names can't start with a digit, contain spaces, or be keywords."),
        codeTask({
          q: "Create variables `product` = `\"Laptop\"`, `price` = `350000` and `quantity` = `2`. Then create `total` as price × quantity and print `Laptop x2 = 700000`.",
          starter: py`
# create the variables here
`,
          hint: 'total = price * quantity; print(f"{product} x{quantity} = {total}")',
          solution: py`
product = "Laptop"
price = 350000
quantity = 2
total = price * quantity
print(f"{product} x{quantity} = {total}")
`,
          tests: [
            test("total is 700000", py`assert total == 700000`),
            test("Prints the line", py`assert "Laptop x2 = 700000" in __output__, __output__`),
          ],
        }),
      ],
    },
  ],
};

export const datatypes = {
  id: "py-datatypes",
  syllabus: 5,
  title: "Data Types and Type Conversion",
  color: "blue",
  icon: "Cpu",
  blurb: "Python's basic data types (int, float, str, bool, None) and converting between them.",
  skills: [
    {
      id: "py-datatypes-lesson",
      title: "Data Types and Type Conversion",
      summary: "int, float, str, bool, None, checking types with type(), and converting with int(), float(), str() and bool().",
      roles: ["Every programmer"],
      minutes: 15,
      blocks: [
        h("Basic data types"),
        list("`int`: whole numbers: `42`, `-7`, `1_000_000`", "`float`: decimals: `3.14`, `0.5`, `2.0`", "`str`: text: `\"hello\"`", "`bool`: `True` or `False`", "`NoneType`: `None` means “no value”"),
        p("Collections like `list`, `tuple`, `dict` and `set` come later, in Module 11."),
        code(py`
print(type(42), type(3.14), type("hi"), type(True), type(None))
print(isinstance(42, int))
`),
        h("Type conversion (casting)"),
        code(py`
print(int("25") + 5)      # text to int
print(float("2.5") * 2)   # text to float
print(str(100) + "%")     # number to text
print(int(9.99))          # float to int drops the decimals: 9
print(round(9.99))        # rounding: 10
print(bool(0), bool(5), bool(""), bool("hi"))
`),
        warn("`int(\"hello\")` and `int(\"3.5\")` raise a `ValueError`. Convert `\"3.5\"` with `float()` first."),
        tip("Python converts automatically in maths between int and float: `2 + 1.5` is `3.5`. But it never mixes text and numbers automatically."),
      ],
      tasks: [
        label("What type is each value?", ["int", "float", "str", "bool"], [
          ["42", "int"],
          ["4.2", "float"],
          ['"42"', "str"],
          ["False", "bool"],
          ["10 / 2", "float"],
        ], "Division with / always gives a float, even 10 / 2 = 5.0."),
        choice("What does `int(\"7\") + int(\"3\")` give, and what does `\"7\" + \"3\"` give?", ["10 and 10", "10 and \"73\"", "\"73\" and 10", "An error"], 1, "Converted numbers add up; strings join together."),
        codeTask({
          q: "Given `price_text = \"1500.50\"` and `qty_text = \"4\"`, convert them and create `total` (a float, 6002.0).",
          starter: py`
price_text = "1500.50"
qty_text = "4"
total =
`,
          hint: "total = float(price_text) * int(qty_text)",
          solution: py`
price_text = "1500.50"
qty_text = "4"
total = float(price_text) * int(qty_text)
`,
          tests: [test("total is 6002.0", py`assert total == 6002.0 and isinstance(total, float), f"total is {total!r}"`)],
        }),
      ],
    },
  ],
};

export const operators = {
  id: "py-operators",
  syllabus: 6,
  title: "Operators and Numbers",
  color: "orange",
  icon: "BarChart3",
  blurb: "Arithmetic, comparison, assignment and logical operators, operator precedence and the math module.",
  skills: [
    {
      id: "py-operators-lesson",
      title: "Arithmetic, Assignment and Comparison Operators",
      summary: "+ - * / // % **, operator precedence, shortcuts like +=, comparison operators and the math module.",
      roles: ["Every programmer"],
      minutes: 15,
      blocks: [
        h("Arithmetic operators"),
        code(py`
print(17 + 5)    # addition
print(17 - 5)    # subtraction
print(17 * 5)    # multiplication
print(17 / 5)    # division: 3.4
print(17 // 5)   # floor division: 3
print(17 % 5)    # modulus (remainder): 2
print(2 ** 10)   # exponent: 1024
`),
        p("`%` is very useful: `n % 2 == 0` tests if a number is even; `minutes % 60` gives leftover minutes."),
        h("Operator precedence"),
        p("Python follows the maths order **BODMAS / PEMDAS**: brackets, then powers, then × and ÷, then + and −. Use brackets to make your meaning clear."),
        code(py`
print(2 + 3 * 4)      # 14
print((2 + 3) * 4)    # 20
print(-2 ** 2)        # -4  (power first, then the minus)
`),
        h("Assignment operators"),
        code(py`
balance = 1000
balance += 500   # same as balance = balance + 500
balance -= 200
balance *= 2
balance //= 3
print(balance)
`),
        h("Comparison operators"),
        p("`==`, `!=`, `>`, `<`, `>=`, `<=` compare values and give `True`/`False`. They power the conditions in Module 9."),
        h("The math module"),
        code(py`
import math
print(math.sqrt(144), math.pi)
print(math.ceil(4.1), math.floor(4.9))
print(round(2.675, 2), abs(-8))
`),
      ],
      tasks: [
        label("What does each expression give?", ["3", "2", "14", "20"], [
          ["17 // 5", "3"],
          ["17 % 5", "2"],
          ["2 + 3 * 4", "14"],
          ["(2 + 3) * 4", "20"],
        ]),
        codeTask({
          q: "A trip takes `total_minutes = 200`. Create `hours` and `minutes` using `//` and `%` (3 hours 20 minutes), and `is_even` = whether total_minutes is even.",
          starter: py`
total_minutes = 200
hours =
minutes =
is_even =
`,
          hint: "hours = total_minutes // 60; minutes = total_minutes % 60; is_even = total_minutes % 2 == 0",
          solution: py`
total_minutes = 200
hours = total_minutes // 60
minutes = total_minutes % 60
is_even = total_minutes % 2 == 0
`,
          tests: [test("hours and minutes", py`assert (hours, minutes) == (3, 20), (hours, minutes)`), test("is_even", py`assert is_even is True`)],
        }),
      ],
    },
  ],
};
