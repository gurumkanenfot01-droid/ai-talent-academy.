import { py, p, h, list, tip, warn, code, test, choice, label, codeTask } from "../helpers.js";

export default {
  id: "py-strings",
  syllabus: 7,
  title: "Strings: Working with Text",
  color: "orange",
  icon: "PenLine",
  blurb: "Everything about text in Python: creating, indexing, slicing, formatting, f-strings, escape characters, methods and Unicode.",
  skills: [
    {
      id: "py-strings-basics",
      title: "Creating and Combining Strings",
      summary: "Quotes, multiline strings, indexing, slicing, concatenation and repetition.",
      roles: ["Every programmer"],
      minutes: 20,
      blocks: [
        h("Creating strings"),
        p("A **string** is text: letters, numbers, spaces and symbols inside quotes. Store one in a variable with `=`:"),
        code(py`
name = "Amara"
message = "Python is fun!"
print(name)
print(message)
print(type(name))
`),
        h("Single and double quotation marks"),
        p("Python accepts both `'single'` and `\"double\"` quotes. They mean the same thing. Use the other kind when your text contains a quote:"),
        code(py`
a = 'Hello'
b = "Hello"
print(a == b)
print("It's a sunny day")
print('She said "hi" to me')
`),
        h("Multiline strings"),
        p("Use **three quotes** (`\"\"\"` or `'''`) for text over several lines:"),
        code(py`
poem = """Roses are red,
Python is great,
Learning to code
Is never too late."""
print(poem)
`),
        h("String indexing"),
        p("Each character has a position called an **index**, starting at **0**. Negative indexes count from the end (`-1` is the last character)."),
        code(py`
word = "PYTHON"
#       012345
print(word[0])    # P
print(word[3])    # H
print(word[-1])   # N
print(len(word))  # 6 characters
`),
        h("String slicing"),
        p("A **slice** `[start:end]` takes part of a string. The `end` position is **not** included. Leave out start or end to go from the beginning or to the end. Add a step: `[start:end:step]`."),
        code(py`
word = "PROGRAMMING"
print(word[0:3])    # PRO
print(word[3:7])    # GRAM
print(word[:4])     # PROG
print(word[7:])     # MING
print(word[::2])    # every 2nd letter
print(word[::-1])   # reversed
`),
        h("String concatenation"),
        p("**Concatenation** joins strings with `+`. Add spaces yourself:"),
        code(py`
first = "Ada"
last = "Lovelace"
full = first + " " + last
print(full)
print("Age: " + str(36))   # numbers must be converted with str()
`),
        warn("`\"Age: \" + 36` causes a `TypeError`: you can't add text and a number. Convert with `str(36)`, or use an f-string (next module)."),
        h("String repetition"),
        p("Multiply a string by a whole number to repeat it:"),
        code(py`
print("ha" * 3)
print("-" * 20)
print("=" * 5 + " MENU " + "=" * 5)
`),
      ],
      tasks: [
        choice("What does `\"PYTHON\"[2]` give?", ["P", "Y", "T", "H"], 2, "Indexes start at 0: P=0, Y=1, T=2."),
        choice("What does `\"PROGRAMMING\"[0:3]` give?", ["PROG", "PRO", "ROG", "PR"], 1, "Positions 0, 1, 2. The end (3) is not included."),
        codeTask({
          q: "Given `first = \"Grace\"` and `last = \"Hopper\"`, create `full` containing `Grace Hopper` (with a space) using concatenation, and `initials` containing `GH` using indexing.",
          starter: py`
first = "Grace"
last = "Hopper"
full =
initials =
print(full, initials)
`,
          hint: 'full = first + " " + last   and   initials = first[0] + last[0]',
          solution: py`
first = "Grace"
last = "Hopper"
full = first + " " + last
initials = first[0] + last[0]
print(full, initials)
`,
          tests: [
            test("full is Grace Hopper", py`assert full == "Grace Hopper", f"full is {full!r}"`),
            test("initials is GH", py`assert initials == "GH", f"initials is {initials!r}"`),
          ],
        }),
        codeTask({
          q: "Given `word = \"Lagos\"`, create `last3` with the last three letters (`gos`), `backwards` with the word reversed (`sogaL`), and `line` made of 10 `*` characters using repetition.",
          starter: py`
word = "Lagos"
last3 =
backwards =
line =
`,
          hint: "word[-3:]   word[::-1]   \"*\" * 10",
          solution: py`
word = "Lagos"
last3 = word[-3:]
backwards = word[::-1]
line = "*" * 10
`,
          tests: [
            test("last3", py`assert last3 == "gos", f"last3 is {last3!r}"`),
            test("backwards", py`assert backwards == "sogaL", f"backwards is {backwards!r}"`),
            test("line", py`assert line == "**********", f"line is {line!r}"`),
          ],
        }),
      ],
    },
    {
      id: "py-strings-formatting",
      title: "String Formatting, F-strings, Escapes and Unicode",
      summary: "Put values into text neatly, use special characters, and work with any language or emoji.",
      roles: ["Every programmer"],
      minutes: 20,
      blocks: [
        h("String formatting"),
        p("**Formatting** means building text that contains values. Python has three ways; the newest (f-strings) is the one to use, but you'll see the others in older code:"),
        code(py`
name, age = "Kofi", 25
print("Name: %s, Age: %d" % (name, age))          # old % style
print("Name: {}, Age: {}".format(name, age))      # .format() method
print(f"Name: {name}, Age: {age}")                # f-string (best)
`),
        h("F-strings"),
        p("Put an **f** before the quotes and write variables or expressions inside **{curly braces}**:"),
        code(py`
item = "rice"
price = 1250.5
qty = 3
print(f"{qty} bags of {item} cost {price * qty} naira")
print(f"Price with 2 decimals: {price:.2f}")
print(f"With thousands separator: {1234567:,}")
print(f"Name: {'Ada'.upper()}")
`),
        tip("`{value:.2f}` shows 2 decimal places, which is perfect for money. `{value:,}` adds commas to big numbers."),
        h("Escape characters"),
        p("A **backslash** `\\` starts an **escape character**: a special character you can't type directly in a string."),
        list("`\\n`: new line", "`\\t`: tab (indent)", "`\\\"` and `\\'`: a quote inside a string", "`\\\\`: a real backslash"),
        code(py`
print("Line one\nLine two")
print("Name:\tAda")
print("She said \"hello\"")
print("C:\\Users\\Ada")
print(r"C:\new_folder")   # r"..." raw string: backslashes are kept as typed
`),
        h("Working with Unicode characters"),
        p("Python 3 strings are **Unicode**, so they can hold text in any language, plus symbols and emoji. Every character has a number (its **code point**): `ord()` gives the number, `chr()` gives the character."),
        code(py`
print("Café, naïve, Ẹ káàrọ̀, こんにちは, 😀")
print(ord("A"), chr(65))
print(ord("₦"))
print("\u20a6 is the naira sign")
print(len("😀"))
`),
      ],
      tasks: [
        choice("What does `print(f\"{3 + 4} apples\")` show?", ["{3 + 4} apples", "7 apples", "3 + 4 apples", "An error"], 1, "Expressions inside {} in an f-string are calculated first."),
        choice("Which string prints on two lines?", ['"Hello/nWorld"', '"Hello\\nWorld"', '"Hello\\tWorld"', '"Hello World"'], 1, "\\n is the new-line escape character (backslash, not slash)."),
        codeTask({
          q: "Given `name = \"Zainab\"` and `score = 87.456`, print exactly `Zainab scored 87.46%` using an f-string (2 decimal places).",
          starter: py`
name = "Zainab"
score = 87.456
`,
          hint: 'print(f"{name} scored {score:.2f}%")',
          solution: py`
name = "Zainab"
score = 87.456
print(f"{name} scored {score:.2f}%")
`,
          tests: [test("Exact output", py`assert __output__.strip() == "Zainab scored 87.46%", f"You printed {__output__.strip()!r}"`)],
        }),
        codeTask({
          q: "Print a small receipt with ONE print() call using escape characters: `Item:` then a tab then `Rice` on the first line, and `Paid:` then a tab then `Yes` on the second line.",
          starter: py`
print("")
`,
          hint: 'print("Item:\\tRice\\nPaid:\\tYes")',
          solution: py`
print("Item:\tRice\nPaid:\tYes")
`,
          tests: [test("Two lines with tabs", py`assert __output__ == "Item:\tRice\nPaid:\tYes", f"You printed {__output__!r}"`)],
        }),
      ],
    },
    {
      id: "py-string-methods",
      title: "String Methods",
      summary: "Removing whitespace, replacing, splitting, joining, searching and checking string contents.",
      roles: ["Every programmer", "Data annotator", "Data analyst"],
      minutes: 25,
      blocks: [
        p("A **method** is a function that belongs to a value. Call it with a dot: `text.upper()`. String methods return a **new** string; the original doesn't change."),
        h("Removing whitespace"),
        code(py`
raw = "   Lagos   "
print("[" + raw.strip() + "]")    # both sides
print("[" + raw.lstrip() + "]")   # left only
print("[" + raw.rstrip() + "]")   # right only
`),
        h("Replacing characters"),
        code(py`
text = "I like tea. Tea is great."
print(text.replace("tea", "coffee"))
print(text.replace(" ", "_"))
print("08012345678".replace("0", "+234", 1))   # only the first one
`),
        h("Splitting strings"),
        p("`split()` breaks a string into a **list**. With no argument it splits on spaces; give a separator for other cases, like CSV data."),
        code(py`
sentence = "Python is easy to learn"
words = sentence.split()
print(words)
print(len(words), "words")

row = "Ada,36,London"
print(row.split(","))
`),
        h("Joining strings"),
        p("`join()` is the opposite: it glues a list of strings together with a separator."),
        code(py`
words = ["data", "annotation", "is", "fun"]
print(" ".join(words))
print("-".join(words))
print(", ".join(["Lagos", "Accra", "Nairobi"]))
`),
        h("Searching within strings"),
        code(py`
text = "The quick brown fox"
print("fox" in text)            # True / False
print(text.find("quick"))      # index where it starts (-1 if not found)
print(text.count("o"))         # how many times
print(text.startswith("The"))
print(text.endswith("dog"))
`),
        h("Checking string contents"),
        code(py`
print("12345".isdigit())     # only digits?
print("Hello".isalpha())     # only letters?
print("abc123".isalnum())    # letters or digits?
print("hello".islower(), "HELLO".isupper())
print("   ".isspace())
`),
        h("More useful string methods"),
        code(py`
s = "pYTHON programming"
print(s.upper())        # PYTHON PROGRAMMING
print(s.lower())        # python programming
print(s.title())        # Python Programming
print(s.capitalize())   # Python programming
print(s.swapcase())
print("5".zfill(3))     # 005
print("Hi".center(10, "*"))
`),
        tip("Cleaning text with `strip()`, `lower()` and `replace()` is everyday work in data annotation and AI data preparation. For example, it makes “ Positive ” and “positive” the same label."),
      ],
      tasks: [
        label("What does each expression return?", ["True", "False"], [
          ['"2024".isdigit()', "True"],
          ['"hello world".isalpha()', "False"],
          ['"fox" in "The quick brown fox"', "True"],
          ['"Python".startswith("py")', "False"],
        ], "isalpha() is False because the space isn't a letter. startswith is case-sensitive."),
        codeTask({
          q: "Write `clean_label(text)` that removes spaces at both ends and makes the text lowercase. `clean_label(\"  Positive \")` should return `\"positive\"`.",
          starter: py`
def clean_label(text):
    pass
`,
          hint: "return text.strip().lower()",
          solution: py`
def clean_label(text):
    return text.strip().lower()
`,
          tests: [
            test("Cleans spaces and case", py`assert clean_label("  Positive ") == "positive", f"Got {clean_label('  Positive ')!r}"`),
            test("Already clean", py`assert clean_label("neutral") == "neutral"`),
          ],
        }),
        codeTask({
          q: "Write `word_count(sentence)` that returns how many words are in a sentence, and `hashtag(sentence)` that turns `\"learn python today\"` into `\"#LearnPythonToday\"`.",
          starter: py`
def word_count(sentence):
    pass

def hashtag(sentence):
    pass
`,
          hint: "len(sentence.split()) and \"#\" + \"\".join(w.capitalize() for w in sentence.split())",
          solution: py`
def word_count(sentence):
    return len(sentence.split())

def hashtag(sentence):
    return "#" + "".join(w.capitalize() for w in sentence.split())
`,
          tests: [
            test("word_count", py`assert word_count("Python is easy to learn") == 5`),
            test("word_count with extra spaces", py`assert word_count("  hello   world ") == 2`),
            test("hashtag", py`assert hashtag("learn python today") == "#LearnPythonToday", f"Got {hashtag('learn python today')!r}"`),
          ],
        }),
        codeTask({
          q: "Write `format_phone(number)`: remove spaces and dashes from a Nigerian number, then replace the leading `0` with `+234`. `format_phone(\"0801-234 5678\")` should return `\"+2348012345678\"`.",
          starter: py`
def format_phone(number):
    pass
`,
          hint: "n = number.replace(\" \", \"\").replace(\"-\", \"\"); if n.startswith(\"0\"): n = \"+234\" + n[1:]",
          solution: py`
def format_phone(number):
    n = number.replace(" ", "").replace("-", "")
    if n.startswith("0"):
        n = "+234" + n[1:]
    return n
`,
          tests: [
            test("Formats a local number", py`assert format_phone("0801-234 5678") == "+2348012345678", f"Got {format_phone('0801-234 5678')!r}"`),
            test("Only the first 0 changes", py`assert format_phone("08000000000") == "+2348000000000"`),
          ],
        }),
      ],
    },
  ],
};
