// AI Python Basics: data (text and numbers), f-strings, variables, building AI prompts with
// variables, and functions, ending with the prompt -> AI -> response pattern.
import { py, p, h, list, tip, warn, code, test, choice, label, codeTask } from "../helpers.js";
import { PRACTICE_AI, PRACTICE_NOTE } from "./p0-ai-python.js";

const AI = { prelude: PRACTICE_AI, preludeNote: PRACTICE_NOTE };
const aiCode = (x, o = {}) => code(x, { prelude: PRACTICE_AI, ...o });

export default {
  id: "py-ai-basics",
  syllabus: "0B",
  title: "AI Python Basics: Data, Variables and Prompts",
  color: "blue",
  icon: "Sparkles",
  blurb: "Text and numbers, f-strings, variables and functions, then use them to build prompts and get answers from an AI model.",
  skills: [
    {
      id: "py-ai-data",
      title: "Data in Python: Text and Numbers",
      summary: "Strings, multi-line strings, integers and floats, the type() function, and Python as a calculator.",
      roles: ["Everyone"],
      minutes: 18,
      blocks: [
        h("What is data?"),
        p("**Data** is information a computer can store and work with: the temperatures for the week, exchange rates, a list of customers, the words in a review. Photos and sound are data too: a photo is millions of numbers (how red, green and blue each pixel is), and sound is numbers measuring tiny changes in air pressure."),
        p("Almost everything comes down to two kinds of data: **text** and **numbers**. Let's start with text."),
        h("Text: strings"),
        p("In Python, a piece of text is called a **string** (think of a string of letters on a thread). You write it between quotation marks. Everything inside the quotes is part of the string, spaces included."),
        code(py`
print("Hello, World!")
print("My favourite drink is zobo.")
print("Price: 2.99")
print("🙂 Emojis are text too!")
`),
        h("Multi-line strings"),
        p("Use **triple quotes** for text that spans several lines:"),
        code(py`
print("""Dear team,
Thanks for your help this week.
See you on Monday!""")
`),
        p("With single quotes, pressing Enter in the middle of the text is an error: Python thinks the line ended before the closing quote."),
        h("What type is it?"),
        p("The **type()** function tells you what kind of data you have:"),
        code(py`
print(type("Hello"))     # str: a string
print(type("2.99"))      # str: in quotes, so it's text
print(type(100))         # int: a whole number (integer)
print(type(2.99))        # float: a number with a decimal point
`),
        list(
          "**str** (string): text, always in quotes. `\"2.99\"` is text, not a number.",
          "**int** (integer): whole numbers like `42`, `100`, `-9`, `0`.",
          "**float**: numbers with a decimal point like `3.14`, `2.5`, `-0.003`.",
        ),
        h("Python as a calculator"),
        code(py`
print(2 + 6)       # add
print(57 - 40)     # subtract
print(6 * 7)       # multiply
print(10 / 4)      # divide (always gives a float)
print(2 ** 10)     # power: 2 to the power of 10
`),
        p("Python is a handy calculator because you can fix one number and run it again. Monthly sales, for example:"),
        code(py`
print(120 + 95 + 143 + 110 + 160 + 175)
`),
        p("Spotted a typo in one month? Change that one number and press Run again."),
        h("Order of operations"),
        p("Python follows maths rules: `**` first, then `*` and `/`, then `+` and `-`. Use **brackets** to choose the order. Converting 86 °F to Celsius needs the subtraction first:"),
        code(py`
print(86 - 32 * 5 / 9)      # wrong: does 32 * 5 / 9 first
print((86 - 32) * 5 / 9)    # right: 30.0
`),
        tip("Don't know how to do something, like a power or a square root? Ask your chatbot: \"How do I calculate 1.1 to the power of 5 in Python?\" Then run its answer here."),
      ],
      tasks: [
        choice("Which line creates a **float**?", ["price = 299", "price = 2.99", "price = \"2.99\"", "2.99 = price"], 1, "2.99 has a decimal point and no quotes, so it's a float. \"2.99\" is a string, and 2.99 = price is an error."),
        label("What type is each value?", ["str", "int", "float"], [
          ["\"hello\"", "str"],
          ["42", "int"],
          ["3.5", "float"],
          ["\"42\"", "str"],
          ["-7", "int"],
          ["0.25", "float"],
        ], "Quotes make a string; a decimal point makes a float; whole numbers are ints."),
        choice("What does `print((10 - 4) * 2)` show?", ["2", "12", "18", "6"], 1, "Brackets first: 10 - 4 = 6, then 6 * 2 = 12."),
        codeTask({
          q: "Use Python as a calculator. Print the total cost of 3 notebooks at 450 each plus 1 pen at 200. Then, on the next line, print 86 °F converted to Celsius, using brackets correctly.",
          starter: py`
# total cost

# 86 Fahrenheit in Celsius

`,
          hint: "print(3 * 450 + 200) and print((86 - 32) * 5 / 9)",
          solution: py`
print(3 * 450 + 200)
print((86 - 32) * 5 / 9)
`,
          tests: [
            test("Total cost", py`assert __output__.split()[0] == "1550", f"Output was: {__output__!r}"`),
            test("Celsius", py`assert __output__.split()[1] == "30.0", f"Output was: {__output__!r}"`),
          ],
        }),
      ],
    },
    {
      id: "py-ai-fstrings",
      title: "Combining Text and Calculations: f-strings",
      summary: "Put calculations and values inside text with f-strings, and control decimal places with format codes.",
      roles: ["Everyone"],
      minutes: 15,
      blocks: [
        h("The problem"),
        code(py`
print("86 F in Celsius is (86 - 32) * 5 / 9")
`),
        p("Inside quotes, everything is text, so Python prints the formula instead of working it out."),
        h("The fix: an f-string"),
        p("Put **f** before the opening quote, and put the calculation inside **curly braces** `{ }`. Python works out whatever is in the braces and puts the result into the text. The f stands for *formatted*."),
        code(py`
print(f"86 F in Celsius is {(86 - 32) * 5 / 9}")
print(f"There are {24 * 7} hours in a week.")
`),
        p("How Python reads an f-string: it sees the `f`, finds each pair of curly braces, works out what's inside, and swaps in the answer. Everything else is printed as written."),
        h("Control the decimal places"),
        p("Add a **format code** after a colon inside the braces. `:.0f` means no decimal places; `:.2f` means two."),
        code(py`
print(f"{100 / 3}")       # 33.333333333333336
print(f"{100 / 3:.0f}")   # 33
print(f"{100 / 3:.1f}")   # 33.3
print(f"{100 / 3:.2f}")   # 33.33
print(f"{1500000:,}")     # 1,500,000 (thousands separator)
`),
        tip("You don't need to memorise format codes. Ask your chatbot \"How do I show this number with two decimal places in an f-string?\" and copy the pattern."),
        h("Multi-line f-strings"),
        code(py`
print(f"""Shopping list:
- 2 kg rice: {2 * 1800} naira
- 6 eggs: {6 * 150} naira
Total: {2 * 1800 + 6 * 150:,} naira""")
`),
        p("This works, but formulas in the middle of a sentence are hard to read. The next lesson fixes that with **variables**."),
      ],
      tasks: [
        choice("What does `print(f\"{6 * 5} minutes\")` show?", ["{6 * 5} minutes", "30 minutes", "6 * 5 minutes", "An error"], 1, "The f makes Python work out what's inside the braces."),
        choice("What does `print(\"{6 * 5} minutes\")` show (no f)?", ["{6 * 5} minutes", "30 minutes", "6 * 5 minutes", "An error"], 0, "Without the f, the braces are just ordinary text."),
        choice("Which shows 3.14159 with two decimal places?", ["f\"{3.14159:2}\"", "f\"{3.14159:.2f}\"", "f\"{3.14159.2}\"", "\"{3.14159:.2f}\""], 1, ":.2f inside the braces of an f-string."),
        codeTask({
          q: "Print exactly: `A 15% tip on 4800 is 720.0` using an f-string, with the calculation `4800 * 15 / 100` inside the braces.",
          starter: py`
print("A 15% tip on 4800 is ...")
`,
          hint: "print(f\"A 15% tip on 4800 is {4800 * 15 / 100}\")",
          solution: py`
print(f"A 15% tip on 4800 is {4800 * 15 / 100}")
`,
          tests: [test("Prints the tip", py`assert __output__.strip() == "A 15% tip on 4800 is 720.0", f"Output was: {__output__!r}"`)],
        }),
        codeTask({
          q: "Print `One third is 0.33` using an f-string with `1 / 3` inside the braces and a format code for two decimal places.",
          starter: py`
print(f"One third is {1 / 3}")
`,
          hint: "Add :.2f after 1 / 3 inside the braces.",
          solution: py`
print(f"One third is {1 / 3:.2f}")
`,
          tests: [test("Two decimal places", py`assert __output__.strip() == "One third is 0.33", f"Output was: {__output__!r}"`)],
        }),
      ],
    },
    {
      id: "py-ai-variables",
      title: "Variables: Named Boxes for Data",
      summary: "Store values in variables, change them, follow the naming rules, and reuse them in f-strings.",
      roles: ["Everyone"],
      minutes: 18,
      blocks: [
        h("A labelled box"),
        p("A **variable** is a name for a value, like a labelled box. `age = 31` makes a box called `age` and puts 31 inside. The `=` sign means \"store this value in\", not \"is equal to\". It's called the **assignment operator**."),
        code(py`
age = 31
print(age)
age = 7          # replace the old value
print(age)
`),
        h("Strings, ints and floats"),
        code(py`
name = "Chidi"
city = "Kumasi"
height_m = 1.78
print(f"{name} lives in {city} and is {height_m} m tall.")
`),
        h("Values that change"),
        p("A very common pattern: update a variable using its old value. In a game, your score keeps growing:"),
        code(py`
score = 0
score = score + 50     # take the old score, add 50, store it back
score = score + 100
score += 300           # a shortcut for score = score + 300
print(f"Final score: {score}")
`),
        h("Why variables make code better"),
        p("Compare these two versions. In the second, the numbers are set once and used everywhere. Change one line and every sentence updates."),
        code(py`
price = 2500
quantity = 4
discount = 0.10

total = price * quantity
saving = total * discount

print(f"{quantity} items at {price} each cost {total}.")
print(f"With a {discount:.0%} discount you save {saving:.0f}.")
print(f"You pay {total - saving:.0f}.")
`),
        p("Try changing `quantity` to 10 and run it again."),
        h("Naming rules"),
        list(
          "Use letters, numbers and underscores: `total_price`, `score2`.",
          "No spaces: `my score` is an error. Use `my_score`.",
          "Don't start with a number: `2nd_place` is an error.",
          "Names are **case-sensitive**: `Score` and `score` are two different variables.",
          "Pick names that say what's inside: `total_price` beats `x`.",
        ),
        code(py`
my score = 450
`, { expectError: true }),
        p("Run it to see the error, then fix it with an underscore. If an error ever confuses you, ask your chatbot \"Why doesn't this code work?\""),
        warn("Run code boxes in order from top to bottom. A variable only exists after the line that creates it has run."),
      ],
      tasks: [
        choice("What does this print?\nx = 10\nx = x + 5\nprint(x)", ["10", "15", "x + 5", "An error"], 1, "Take the old value (10), add 5, and store 15 back in x."),
        label("Valid variable name?", ["Valid", "Not valid"], [
          ["total_price", "Valid"],
          ["my score", "Not valid"],
          ["2nd_place", "Not valid"],
          ["score2", "Valid"],
          ["first-name", "Not valid"],
          ["_count", "Valid"],
        ], "Letters, numbers and underscores only, no spaces or dashes, and no number at the start."),
        choice("You set `Name = \"Ada\"`, then run `print(name)`. What happens?", ["Prints Ada", "NameError: name is not defined, because names are case-sensitive", "Prints name", "Prints nothing"], 1, "Name and name are different variables."),
        codeTask({
          q: "Create variables `name = \"Kemi\"`, `hours = 6` and `rate = 2500`. Make a variable `pay` that equals hours times rate. Then print exactly: `Kemi earned 15000 for 6 hours.` using an f-string.",
          starter: py`
name = "Kemi"
hours = 6
rate = 2500
# make pay, then print the sentence
`,
          hint: "pay = hours * rate, then print(f\"{name} earned {pay} for {hours} hours.\")",
          solution: py`
name = "Kemi"
hours = 6
rate = 2500
pay = hours * rate
print(f"{name} earned {pay} for {hours} hours.")
`,
          tests: [
            test("Prints the sentence", py`assert __output__.strip() == "Kemi earned 15000 for 6 hours.", f"Output was: {__output__!r}"`),
            test("Uses a pay variable", py`assert pay == 15000`),
          ],
        }),
        codeTask({
          q: "Start with `balance = 1000`. Add 500, then subtract 300, then double it, each time updating `balance`. Print the final balance (it should be 2400).",
          starter: py`
balance = 1000
`,
          hint: "balance = balance + 500, then balance -= 300, then balance = balance * 2",
          solution: py`
balance = 1000
balance = balance + 500
balance = balance - 300
balance = balance * 2
print(balance)
`,
          tests: [test("Final balance", py`assert balance == 2400 and "2400" in __output__, f"balance is {balance}"`)],
        }),
      ],
    },
    {
      id: "py-ai-computer-uses-ai",
      title: "Building AI Prompts with Variables",
      summary: "Use variables and f-strings to build prompts, send them to an AI model from Python, and fix common bugs.",
      roles: ["Everyone"],
      minutes: 18,
      blocks: [
        h("From you using AI, to your program using AI"),
        p("When you chat with an AI, **you** type each prompt. With Python, **your program** builds the prompt and sends it. Change a variable and you get a new, custom prompt, for one item or a thousand."),
        h("Your practice AI"),
        p("On this site, code boxes marked as using the practice AI already have two helpers loaded. They work like the helpers in real AI projects, but offline and free:"),
        list(
          "**print_ai_response(prompt)**: sends the prompt and prints the reply.",
          "**get_ai_response(prompt)**: sends the prompt and **gives back** the reply, so you can store it in a variable.",
        ),
        aiCode(py`
print_ai_response("What is the capital of France?")
`),
        p("The text inside the brackets is the **prompt**: exactly what you'd type into a chatbot. The practice AI only knows a few answers, and otherwise shows you the prompt it received, which is perfect for checking your prompt was built correctly."),
        h("Prompts from variables"),
        aiCode(py`
product = "solar lantern"
customer = "a family in a village without steady electricity"
words = 40

prompt = f"Write a {words}-word product description of a {product} for {customer}."
print("PROMPT:", prompt)
print_ai_response(prompt)
`),
        p("Change `product` or `customer` and run it again: a brand new prompt, no retyping."),
        h("Spot the bugs"),
        p("This code has three bugs, the kind everyone makes. Run it, read the errors, and fix them one at a time (or ask your chatbot to help)."),
        aiCode(py`
pet's name = "Biscuit"
animal = "tortoise
place = "Accra"
print_ai_response(f"Write a short story about {pet's name}, a {animal} who explores {place}.")
`, { expectError: true }),
        list(
          "Variable names can't contain apostrophes or spaces: use `pet_name`.",
          "Every string needs a closing quote: `\"tortoise\"`.",
          "Use the same fixed name inside the curly braces too: `{pet_name}`.",
        ),
        h("What the real thing looks like"),
        p("With a real model, the helper just calls the provider's API. Here's the shape of it with Claude (it needs an API key, so it doesn't run in the browser):"),
        code(py`
import anthropic

client = anthropic.Anthropic()   # reads your ANTHROPIC_API_KEY from the environment

def get_ai_response(prompt):
    response = client.messages.create(
        model="claude-opus-5-5",
        max_tokens=500,
        messages=[{"role": "user", "content": prompt}],
    )
    return response.content[0].text

print(get_ai_response("Explain a Python variable in one sentence."))
`, { run: false }),
        warn("Keep API keys out of your code and out of shared files. Real AI calls can cost money, so test with a few prompts first."),
      ],
      tasks: [
        choice("What's the main advantage of building prompts with variables?", ["Prompts get shorter", "Change one variable and you get a new, custom prompt without retyping it", "The AI answers faster", "You don't need f-strings"], 1, "Variables turn one good prompt into a reusable template."),
        choice("What does this print?\ncity = \"Lagos\"\nprint(f\"Plan a day trip in {city}.\")", ["Plan a day trip in {city}.", "Plan a day trip in Lagos.", "Plan a day trip in city.", "An error"], 1, "In an f-string, {city} is replaced by the variable's value."),
        codeTask({
          q: "Write `make_prompt(review)` that returns exactly:\n`Is this review positive or negative? Review: <review>`",
          starter: py`
def make_prompt(review):
    # return an f-string
    pass
`,
          hint: "return f\"Is this review positive or negative? Review: {review}\"",
          solution: py`
def make_prompt(review):
    return f"Is this review positive or negative? Review: {review}"
`,
          tests: [
            test("Builds the prompt", py`assert make_prompt("Great!") == "Is this review positive or negative? Review: Great!", make_prompt("Great!")`),
            test("Works for any review", py`assert make_prompt("Too slow.").endswith("Review: Too slow.")`),
          ],
        }),
        codeTask({
          q: "Fix the bugs so the code builds the prompt `Write a poem about Biscuit, a tortoise in Accra.`, stores it in a variable called `prompt`, and prints the AI's reply with `print_ai_response(prompt)`.",
          ...AI,
          starter: py`
pet's name = "Biscuit"
animal = "tortoise
place = "Accra"
prompt = f"Write a poem about {pet's name}, a {animal} in {place}."
print_ai_response(prompt)
`,
          hint: "Rename pet's name to pet_name (in both places) and add the missing closing quote after tortoise.",
          solution: py`
pet_name = "Biscuit"
animal = "tortoise"
place = "Accra"
prompt = f"Write a poem about {pet_name}, a {animal} in {place}."
print_ai_response(prompt)
`,
          tests: [
            test("Builds the right prompt", py`assert prompt == "Write a poem about Biscuit, a tortoise in Accra.", prompt`),
            test("Prints the AI reply", py`assert "Biscuit" in __output__, f"Output was: {__output__!r}"`),
          ],
        }),
        codeTask({
          q: "Use the ready-made `ask_ai(prompt)` to get the sentiment of every review in `reviews`. Write `sentiments(reviews)` that returns a list of the AI's answers, in order. (Put `positive or negative` in your prompt, and the review after a colon at the end.)",
          ...AI,
          starter: py`
def sentiments(reviews):
    answers = []
    for r in reviews:
        # build a prompt, ask the AI, add the answer to the list
        pass
    return answers
`,
          hint: "answers.append(ask_ai(f\"What is the sentiment of this review, positive or negative? Review: {r}\"))",
          solution: py`
def sentiments(reviews):
    answers = []
    for r in reviews:
        answers.append(ask_ai(f"What is the sentiment of this review, positive or negative? Review: {r}"))
    return answers
`,
          tests: [
            test("Three reviews", py`assert sentiments(["I love it", "It arrived late", "Great and fast"]) == ["positive", "negative", "positive"], sentiments(["I love it", "It arrived late", "Great and fast"])`),
            test("Empty list", py`assert sentiments([]) == []`),
          ],
        }),
      ],
    },
    {
      id: "py-ai-functions-intro",
      title: "Functions: Actions on Data",
      summary: "Use built-in functions like len(), round() and type(), understand arguments and return values, and chain prompt, AI and response together.",
      roles: ["Everyone"],
      minutes: 15,
      blocks: [
        h("Mini-programs inside your program"),
        p("A **function** is a small, named piece of code that does one job. You've already used several: `print()`, `type()`, and `print_ai_response()`. Some functions **calculate and give back** a value; others **do an action**, like showing text."),
        code(py`
print(len("Hello, World!"))   # counts characters, spaces and punctuation: 13
print(round(42.17))           # rounds to the nearest whole number: 42
print(round(3.14159, 2))      # rounds to 2 decimal places: 3.14
print(type(42.17))            # <class 'float'>
`),
        h("Arguments and return values"),
        list(
          "The **name** of the function comes first: `len`.",
          "The data you give it goes inside the brackets. That's called the **argument**: `len(\"Hello\")`.",
          "The value a function gives back is its **return value**. `len(\"Hello\")` returns 5.",
          "Some functions, like `print()`, take an action (show text) instead of giving a useful value back.",
        ),
        h("Store the result in a variable"),
        code(py`
message = "Your parcel will arrive on Friday."
length = len(message)
print(f"The message has {length} characters.")
if length > 30:
    print("That's a bit long for an SMS preview.")
`),
        h("The AI pattern: prompt, response, next step"),
        p("`get_ai_response()` **returns** the AI's reply instead of printing it, so you can keep working with it. This is the pattern behind real AI apps: build a prompt from variables, get a response, then do something with it."),
        aiCode(py`
name = "Tobi"
mangoes = 7.6
prompt = f"Write a two-line rhyme about my friend {name}, who has about {round(mangoes)} mangoes."
response = get_ai_response(prompt)

print(response)
print(f"The reply is {len(response)} characters long.")
`),
        tip("Curious why it's called an \"argument\"? Ask your chatbot. Getting into the habit of asking small questions is how you learn fastest."),
      ],
      tasks: [
        choice("What does `len(\"AI rocks\")` return?", ["2", "7", "8", "AI rocks"], 2, "len counts every character, including the space: A, I, space, r, o, c, k, s = 8."),
        choice("In `round(9.81)`, what is `9.81` called?", ["The return value", "The argument", "The function name", "A variable"], 1, "The data you pass into a function is its argument. round returns 10."),
        choice("What's the difference between `print_ai_response(p)` and `get_ai_response(p)`?", ["There's no difference", "print_ai_response shows the reply; get_ai_response gives the reply back so you can store it in a variable", "get_ai_response is faster", "print_ai_response is only for numbers"], 1, "Returning a value lets you keep working with it."),
        codeTask({
          q: "Set `word = \"supercalifragilistic\"`. Store its length in a variable called `n` using `len()`, then print exactly: `supercalifragilistic has 20 letters`.",
          starter: py`
word = "supercalifragilistic"
`,
          hint: "n = len(word), then print(f\"{word} has {n} letters\")",
          solution: py`
word = "supercalifragilistic"
n = len(word)
print(f"{word} has {n} letters")
`,
          tests: [
            test("Stores the length", py`assert n == 20`),
            test("Prints the sentence", py`assert __output__.strip() == "supercalifragilistic has 20 letters", f"Output was: {__output__!r}"`),
          ],
        }),
        codeTask({
          q: "Build a prompt with an f-string that asks the AI `What is the capital of <country>?` for `country = \"Nigeria\"`. Use `get_ai_response()` to store the reply in a variable called `answer`, then print it.",
          ...AI,
          starter: py`
country = "Nigeria"
`,
          hint: "prompt = f\"What is the capital of {country}?\"; answer = get_ai_response(prompt); print(answer)",
          solution: py`
country = "Nigeria"
prompt = f"What is the capital of {country}?"
answer = get_ai_response(prompt)
print(answer)
`,
          tests: [
            test("Stores the reply", py`assert answer == "The capital of Nigeria is Abuja.", answer`),
            test("Prints it", py`assert "Abuja" in __output__`),
          ],
        }),
      ],
    },
  ],
};
