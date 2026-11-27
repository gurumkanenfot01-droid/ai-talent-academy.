import { py, p, h, list, tip, warn, code, test, choice, label, codeTask } from "../helpers.js";

export default {
  id: "py-input",
  syllabus: 8,
  title: "User Input and Interactive Programs",
  color: "teal",
  icon: "Code2",
  blurb: "Ask the user for information with input(), convert it, handle invalid inputs, and build interactive programs.",
  skills: [
    {
      id: "py-input-basics",
      title: "Getting Input, Handling Invalid Inputs and Interactive Programs",
      summary: "input(), converting text to numbers, handling invalid inputs safely, and building interactive programs.",
      roles: ["Every programmer"],
      minutes: 20,
      blocks: [
        h("Getting input from the user"),
        p("`input()` pauses the program, shows a message (the **prompt**), and waits for the user to type and press Enter. What they type comes back as a **string**."),
        code(py`
name = input("What is your name? ")
print(f"Welcome, {name}!")
`, { stdin: "Amara" }),
        tip("In these lessons, examples that use input() are given typed answers automatically, shown under the Run button. On your own computer, you type the answers yourself."),
        h("Converting input"),
        p("`input()` **always gives text**, even if the user types a number. Convert it before doing maths: `int()` for whole numbers, `float()` for decimals."),
        code(py`
age = int(input("How old are you? "))
print(f"Next year you will be {age + 1}")

price = float(input("Price: "))
print(f"With 7.5% VAT: {price * 1.075:.2f}")
`, { stdin: "24\n2000" }),
        h("Handling invalid inputs"),
        p("Users make mistakes. If someone types `twenty` when you call `int()`, Python crashes with a `ValueError`. A good program checks input and asks again instead of crashing."),
        code(py`
# Keep asking until we get a valid whole number
while True:
    text = input("Enter your age: ")
    if text.isdigit():
        age = int(text)
        break
    print("Please type a number, e.g. 25")
print("Thanks! Age saved:", age)
`, { stdin: "twenty\n-5\n25" }),
        p("You can also use `try` / `except` (covered fully in the error-handling module), which also works for negative numbers and decimals:"),
        code(py`
while True:
    try:
        amount = float(input("Amount to send: "))
        if amount <= 0:
            print("Amount must be more than 0")
            continue
        break
    except ValueError:
        print("That is not a valid amount")
print(f"Sending {amount:.2f}")
`, { stdin: "abc\n0\n1500.50" }),
        h("Building interactive programs"),
        p("An **interactive program** talks with the user: it asks, responds, and often repeats until the user decides to stop. A common pattern is a **menu loop**:"),
        code(py`
balance = 0
while True:
    choice = input("1) Deposit  2) Balance  3) Quit: ")
    if choice == "1":
        balance += float(input("How much? "))
        print("Done.")
    elif choice == "2":
        print(f"Balance: {balance:.2f}")
    elif choice == "3":
        print("Goodbye!")
        break
    else:
        print("Please choose 1, 2 or 3")
`, { stdin: "1\n500\n2\n9\n3" }),
        warn("Never trust user input. Check that it is the right type, in a sensible range, and not empty before you use it."),
      ],
      tasks: [
        choice("What type of value does `input()` return?", ["int", "float", "str (text)", "It depends on what the user types"], 2, "input() always returns a string. Convert it with int() or float()."),
        label("Will each line work or crash when the user types 12?", ["Works", "Crashes / wrong"], [
          ['age = int(input("Age: ")) + 1', "Works"],
          ['age = input("Age: ") + 1', "Crashes / wrong"],
          ['total = float(input("Price: ")) * 2', "Works"],
        ], "Adding a number to text causes a TypeError. Convert first."),
        codeTask({
          q: "Write a program that asks for the user's name and birth year, then prints `<name> is <age> years old` assuming the current year is 2026.",
          stdin: "Kofi\n2000",
          starter: py`
name = input("Name: ")
year = input("Birth year: ")
# work out the age and print the sentence
`,
          hint: "age = 2026 - int(year), then print(f\"{name} is {age} years old\")",
          solution: py`
name = input("Name: ")
year = input("Birth year: ")
age = 2026 - int(year)
print(f"{name} is {age} years old")
`,
          tests: [test("Prints the sentence", py`assert "Kofi is 26 years old" in __output__, f"Output was: {__output__!r}"`)],
        }),
        codeTask({
          q: "Handling invalid inputs: keep asking `Enter a number from 1 to 10: ` until the user types a valid whole number between 1 and 10, then print `You chose <n>`. (The test types `hello`, then `15`, then `7`.)",
          stdin: "hello\n15\n7",
          starter: py`
while True:
    text = input("Enter a number from 1 to 10: ")
    # check it, break when it is valid
    break
`,
          hint: "if text.isdigit() and 1 <= int(text) <= 10: n = int(text); break — otherwise print a message and loop again.",
          solution: py`
while True:
    text = input("Enter a number from 1 to 10: ")
    if text.isdigit() and 1 <= int(text) <= 10:
        n = int(text)
        break
    print("Invalid, try again")
print(f"You chose {n}")
`,
          tests: [
            test("Ends with the valid choice", py`assert "You chose 7" in __output__, f"Output was: {__output__!r}"`),
            test("Does not accept 15", py`assert "You chose 15" not in __output__`),
          ],
        }),
      ],
    },
  ],
};
