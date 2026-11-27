import { py, p, h, list, tip, warn, code, test, choice, label, codeTask } from "../helpers.js";

export default {
  id: "py-loops",
  syllabus: 10,
  title: "Loops and Repetition",
  color: "green",
  icon: "BarChart3",
  blurb: "A loop allows a program to repeat instructions without writing the same code multiple times.",
  skills: [
    {
      id: "py-loops-basics",
      title: "Understanding Loops: for, while and range()",
      summary: "Why loops matter, the for loop, the while loop, range(), loop conditions and infinite loops.",
      roles: ["Every programmer"],
      minutes: 20,
      blocks: [
        h("Understanding loops"),
        p("A **loop** repeats a block of code. Each repetition is called an **iteration**. Instead of writing `print` 100 times, you write it once inside a loop."),
        h("Why loops are important"),
        list("They save you writing the same code again and again", "They process every item in a collection: every student, every row of data, every pixel", "They keep programs running until something happens: a game until the player quits, an app until the user logs out", "Almost all real programs and AI systems use loops (training a model is a loop over data many times)"),
        h("The for loop"),
        p("A `for` loop goes through each item in a sequence, one at a time. Here's the module's example:"),
        code(py`
for number in range(1, 6):
    print(number)
`),
        h("The range() function"),
        list("`range(5)` → 0, 1, 2, 3, 4 (starts at 0, stops **before** 5)", "`range(1, 6)` → 1, 2, 3, 4, 5", "`range(0, 20, 5)` → 0, 5, 10, 15 (step of 5)", "`range(10, 0, -1)` → 10 down to 1"),
        code(py`
print(list(range(5)))
print(list(range(2, 11, 2)))
for i in range(3, 0, -1):
    print(i)
print("Lift off!")
`),
        h("The while loop"),
        p("A `while` loop repeats **as long as its condition is True**. Use it when you don't know in advance how many times to repeat."),
        code(py`
savings = 1000
months = 0
while savings < 2000:
    savings = savings * 1.1   # grows 10% a month
    months += 1
print(f"Doubled after {months} months")
`),
        h("Loop conditions"),
        p("The **loop condition** is checked before every iteration. Something inside the loop must eventually make it `False`. Usually you update a counter or a variable."),
        h("Infinite loops"),
        p("If the condition never becomes `False`, the loop runs forever: an **infinite loop**. Sometimes that's intentional (`while True:` with a `break`, like a menu), but usually it's a bug."),
        code(py`
count = 1
while count <= 3:
    print("count is", count)
    count += 1      # without this line, the loop would never end!
`),
        warn("Stuck in an infinite loop on your computer? Press **Ctrl+C** in the terminal to stop the program. Here, code is stopped after 12 seconds."),
      ],
      tasks: [
        choice("What does `list(range(2, 8, 2))` give?", ["[2, 4, 6, 8]", "[2, 4, 6]", "[2, 3, 4, 5, 6, 7]", "[0, 2, 4, 6]"], 1, "Start at 2, step 2, stop BEFORE 8."),
        choice("When should you use a while loop instead of a for loop?", ["When you know exactly how many times to repeat", "When you repeat until a condition changes and don't know how many times in advance", "Never", "Only with strings"], 1, "for: go through a known sequence. while: repeat until something happens."),
        codeTask({
          q: "Write `sum_to(n)` that uses a loop to add up all whole numbers from 1 to n. `sum_to(5)` = 15.",
          starter: py`
def sum_to(n):
    total = 0
    # loop here
    return total
`,
          hint: "for i in range(1, n + 1): total += i",
          solution: py`
def sum_to(n):
    total = 0
    for i in range(1, n + 1):
        total += i
    return total
`,
          tests: [test("sum_to(5) is 15", py`assert sum_to(5) == 15, f"Got {sum_to(5)}"`), test("sum_to(100) is 5050", py`assert sum_to(100) == 5050`), test("sum_to(0) is 0", py`assert sum_to(0) == 0`)],
        }),
        codeTask({
          q: "Write `countdown(n)` that returns a list counting down from n to 1 using a **while** loop. `countdown(3)` → `[3, 2, 1]`.",
          starter: py`
def countdown(n):
    result = []
    return result
`,
          hint: "while n > 0: result.append(n); n -= 1",
          solution: py`
def countdown(n):
    result = []
    while n > 0:
        result.append(n)
        n -= 1
    return result
`,
          tests: [test("countdown(3)", py`assert countdown(3) == [3, 2, 1], f"Got {countdown(3)}"`), test("countdown(0) is empty", py`assert countdown(0) == []`)],
        }),
      ],
    },
    {
      id: "py-loop-control",
      title: "Controlling Loops: break, continue, pass and Nested Loops",
      summary: "Stop early with break, skip with continue, use pass as a placeholder, and put loops inside loops.",
      roles: ["Every programmer"],
      minutes: 15,
      blocks: [
        h("The break statement"),
        p("`break` **stops the loop immediately** and continues after it."),
        code(py`
for n in [4, 9, 15, 22, 7]:
    if n > 10:
        print("Found a number over 10:", n)
        break
`),
        h("The continue statement"),
        p("`continue` **skips the rest of this iteration** and jumps to the next one."),
        code(py`
for n in range(1, 8):
    if n % 2 == 0:
        continue      # skip even numbers
    print(n)
`),
        h("The pass statement"),
        p("`pass` does **nothing**. Python needs at least one line inside a block, so `pass` is a placeholder for code you'll write later."),
        code(py`
for item in ["a", "b"]:
    pass   # TODO: process items later
print("No error")
`),
        h("Nested loops"),
        p("A loop inside a loop. The inner loop runs **completely** for each step of the outer loop."),
        code(py`
for row in range(1, 4):
    for col in range(1, 4):
        print(row * col, end="\t")
    print()   # new line after each row
`),
        tip("`print(..., end=\"\\t\")` keeps printing on the same line with a tab instead of a new line."),
      ],
      tasks: [
        label("What does each statement do inside a loop?", ["Stops the loop", "Skips to the next iteration", "Does nothing"], [
          ["break", "Stops the loop"],
          ["continue", "Skips to the next iteration"],
          ["pass", "Does nothing"],
        ]),
        codeTask({
          q: "Write `first_negative(nums)` that returns the first negative number in the list (use `break` or `return`), or `None` if there isn't one. Write `skip_zeros(nums)` that returns a new list without zeros (use `continue`).",
          starter: py`
def first_negative(nums):
    pass

def skip_zeros(nums):
    result = []
    return result
`,
          hint: "for n in nums: if n < 0: return n. For skip_zeros: if n == 0: continue, then append.",
          solution: py`
def first_negative(nums):
    for n in nums:
        if n < 0:
            return n
    return None

def skip_zeros(nums):
    result = []
    for n in nums:
        if n == 0:
            continue
        result.append(n)
    return result
`,
          tests: [
            test("first_negative", py`assert first_negative([3, 5, -2, -8]) == -2`),
            test("no negatives", py`assert first_negative([1, 2]) is None`),
            test("skip_zeros", py`assert skip_zeros([0, 1, 0, 2, 3]) == [1, 2, 3]`),
          ],
        }),
      ],
    },
    {
      id: "py-loop-collections",
      title: "Looping Through Strings, Lists and Dictionaries; Comprehensions",
      summary: "Loop through strings, lists and dictionaries, and build lists and dictionaries with comprehensions.",
      roles: ["Every programmer", "Data analyst"],
      minutes: 20,
      blocks: [
        h("Looping through strings"),
        code(py`
for letter in "Lagos":
    print(letter)
`),
        h("Looping through lists"),
        code(py`
fruits = ["mango", "orange", "pawpaw"]
for fruit in fruits:
    print(fruit.upper())

# enumerate gives the position too
for i, fruit in enumerate(fruits, start=1):
    print(i, fruit)
`),
        h("Looping through dictionaries"),
        code(py`
scores = {"Ada": 88, "Bola": 92, "Chidi": 75}
for name in scores:                 # keys
    print(name)
for name, score in scores.items():  # keys and values
    print(f"{name}: {score}")
`),
        h("List comprehensions"),
        p("A **list comprehension** builds a new list in one line: `[expression for item in sequence if condition]`."),
        code(py`
squares = [n * n for n in range(1, 6)]
print(squares)
evens = [n for n in range(20) if n % 2 == 0]
print(evens)
names = ["ada", "bola"]
print([name.title() for name in names])
`),
        h("Dictionary comprehensions"),
        p("The same idea for dictionaries: `{key: value for item in sequence}`."),
        code(py`
words = ["python", "ai", "data"]
lengths = {w: len(w) for w in words}
print(lengths)

prices = {"rice": 1000, "beans": 800}
with_vat = {item: round(p * 1.075) for item, p in prices.items()}
print(with_vat)
`),
      ],
      tasks: [
        codeTask({
          q: "Using comprehensions: write `squares(n)` returning `[1, 4, 9, …, n*n]`, and `passed(scores)` that takes a dict of name → score and returns a dict of only those with 50 or more.",
          starter: py`
def squares(n):
    return []

def passed(scores):
    return {}
`,
          hint: "[i * i for i in range(1, n + 1)] and {name: s for name, s in scores.items() if s >= 50}",
          solution: py`
def squares(n):
    return [i * i for i in range(1, n + 1)]

def passed(scores):
    return {name: s for name, s in scores.items() if s >= 50}
`,
          tests: [
            test("squares(4)", py`assert squares(4) == [1, 4, 9, 16]`),
            test("passed", py`assert passed({"Ada": 80, "Ben": 40, "Cy": 50}) == {"Ada": 80, "Cy": 50}`),
          ],
        }),
        codeTask({
          q: "Write `count_vowels(text)` that loops through a string and returns how many vowels (a, e, i, o, u, any case) it has.",
          starter: py`
def count_vowels(text):
    count = 0
    return count
`,
          hint: "for ch in text.lower(): if ch in \"aeiou\": count += 1",
          solution: py`
def count_vowels(text):
    count = 0
    for ch in text.lower():
        if ch in "aeiou":
            count += 1
    return count
`,
          tests: [test("Education has 5", py`assert count_vowels("Education") == 5`), test("No vowels", py`assert count_vowels("rhythm") == 0`)],
        }),
      ],
    },
    {
      id: "py-loop-projects",
      title: "Practice Projects: Loops in Action",
      summary: "Multiplication table generator, number guessing game, student grade checker, simple ATM simulation and login attempt counter.",
      roles: ["Every programmer"],
      minutes: 40,
      blocks: [
        p("Time to build real programs. Each project combines loops, conditions and input. Run the examples, then complete the projects below. Each one is checked with typed input or test cases."),
        h("1. Multiplication table generator"),
        code(py`
n = int(input("Which times table? "))
for i in range(1, 13):
    print(f"{n} x {i} = {n * i}")
`, { stdin: "7" }),
        h("2. Number guessing game"),
        code(py`
secret = 7
tries = 0
while True:
    guess = int(input("Guess the number (1-10): "))
    tries += 1
    if guess < secret:
        print("Too low")
    elif guess > secret:
        print("Too high")
    else:
        print(f"Correct! You got it in {tries} tries")
        break
`, { stdin: "3\n9\n7" }),
        tip("In a real game, pick a random secret with `import random` and `secret = random.randint(1, 10)`."),
        h("3. Student grade checker"),
        code(py`
students = {"Ada": 91, "Bola": 67, "Chidi": 48, "Dayo": 78}
for name, score in students.items():
    if score >= 70:
        grade = "A"
    elif score >= 60:
        grade = "B"
    elif score >= 50:
        grade = "C"
    else:
        grade = "F"
    print(f"{name}: {score} -> {grade}")
`),
        h("4. Simple ATM simulation"),
        code(py`
balance = 10000
while True:
    option = input("1-Balance 2-Withdraw 3-Deposit 4-Exit: ")
    if option == "1":
        print(f"Balance: {balance}")
    elif option == "2":
        amount = int(input("Amount: "))
        if amount > balance:
            print("Insufficient funds")
        else:
            balance -= amount
            print(f"Take your cash. New balance: {balance}")
    elif option == "3":
        balance += int(input("Amount: "))
        print(f"New balance: {balance}")
    elif option == "4":
        print("Thank you for banking with us")
        break
    else:
        print("Invalid option")
`, { stdin: "1\n2\n3000\n2\n50000\n4" }),
        h("5. Login attempt counter"),
        code(py`
PASSWORD = "python123"
attempts = 0
while attempts < 3:
    entered = input("Password: ")
    attempts += 1
    if entered == PASSWORD:
        print("Login successful")
        break
    print(f"Wrong password. {3 - attempts} attempt(s) left")
else:
    print("Account locked")
`, { stdin: "hello\npython123" }),
        tip("A `while … else` block runs the `else` part only if the loop ended **without** `break`, which is perfect for “account locked”."),
      ],
      tasks: [
        codeTask({
          q: "Project 1: Multiplication table generator. Write `times_table(n)` that returns a list of 12 strings like `\"7 x 1 = 7\"` … `\"7 x 12 = 84\"`.",
          starter: py`
def times_table(n):
    lines = []
    return lines
`,
          hint: "for i in range(1, 13): lines.append(f\"{n} x {i} = {n * i}\")",
          solution: py`
def times_table(n):
    lines = []
    for i in range(1, 13):
        lines.append(f"{n} x {i} = {n * i}")
    return lines
`,
          tests: [
            test("12 lines", py`assert len(times_table(7)) == 12`),
            test("Correct format", py`t = times_table(7); assert t[0] == "7 x 1 = 7" and t[-1] == "7 x 12 = 84", t[:2]`),
          ],
        }),
        codeTask({
          q: "Project 2: Number guessing game. The secret is `7`. Ask `Guess: ` repeatedly; print `Too low` or `Too high`, and when correct print `Correct! You got it in <n> tries` and stop. (The test types 3, 9, 7.)",
          stdin: "3\n9\n7",
          starter: py`
secret = 7
tries = 0
# your loop here
`,
          hint: "while True: guess = int(input(\"Guess: \")); tries += 1; compare and break when correct.",
          solution: py`
secret = 7
tries = 0
while True:
    guess = int(input("Guess: "))
    tries += 1
    if guess < secret:
        print("Too low")
    elif guess > secret:
        print("Too high")
    else:
        print(f"Correct! You got it in {tries} tries")
        break
`,
          tests: [
            test("Says too low and too high", py`assert "Too low" in __output__ and "Too high" in __output__`),
            test("Counts 3 tries", py`assert "Correct! You got it in 3 tries" in __output__, f"Output: {__output__!r}"`),
          ],
        }),
        codeTask({
          q: "Project 3: Student grade checker. Write `grade_report(students)` that takes a dict of name → score and returns a dict of name → grade (A: 70+, B: 60–69, C: 50–59, F: below 50).",
          starter: py`
def grade_report(students):
    report = {}
    return report
`,
          hint: "Loop with for name, score in students.items(): and use if/elif/else to choose the grade.",
          solution: py`
def grade_report(students):
    report = {}
    for name, score in students.items():
        if score >= 70:
            report[name] = "A"
        elif score >= 60:
            report[name] = "B"
        elif score >= 50:
            report[name] = "C"
        else:
            report[name] = "F"
    return report
`,
          tests: [test("Grades", py`assert grade_report({"Ada": 91, "Bola": 67, "Chidi": 48, "Dayo": 50}) == {"Ada": "A", "Bola": "B", "Chidi": "F", "Dayo": "C"}, grade_report({"Ada": 91, "Bola": 67, "Chidi": 48, "Dayo": 50})`)],
        }),
        codeTask({
          q: "Project 4: Simple ATM simulation. Write `atm(balance, actions)` where actions is a list like `[(\"withdraw\", 3000), (\"deposit\", 500)]`. Apply them in order (skip a withdrawal if there isn't enough money) and return the final balance.",
          starter: py`
def atm(balance, actions):
    return balance
`,
          hint: "for kind, amount in actions: if kind == \"deposit\": balance += amount; elif kind == \"withdraw\" and amount <= balance: balance -= amount",
          solution: py`
def atm(balance, actions):
    for kind, amount in actions:
        if kind == "deposit":
            balance += amount
        elif kind == "withdraw" and amount <= balance:
            balance -= amount
    return balance
`,
          tests: [
            test("Deposits and withdrawals", py`assert atm(10000, [("withdraw", 3000), ("deposit", 500)]) == 7500`),
            test("Refuses overdraw", py`assert atm(1000, [("withdraw", 5000)]) == 1000, "Skip withdrawals larger than the balance"`),
          ],
        }),
        codeTask({
          q: "Project 5: Login attempt counter. The password is `python123`. Allow at most 3 attempts with `Password: `. Print `Login successful` on a match, otherwise `Account locked` after 3 wrong tries. (The test types three wrong passwords.)",
          stdin: "abc\n123\npassword",
          starter: py`
PASSWORD = "python123"
attempts = 0
# your loop here
`,
          hint: "while attempts < 3: … if entered == PASSWORD: print and break … else (after the loop): print(\"Account locked\")",
          solution: py`
PASSWORD = "python123"
attempts = 0
while attempts < 3:
    entered = input("Password: ")
    attempts += 1
    if entered == PASSWORD:
        print("Login successful")
        break
else:
    print("Account locked")
`,
          tests: [
            test("Locks after 3 wrong attempts", py`assert "Account locked" in __output__, f"Output: {__output__!r}"`),
            test("Does not log in", py`assert "Login successful" not in __output__`),
          ],
        }),
      ],
    },
  ],
};
