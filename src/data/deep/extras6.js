// Extra teaching for the Python course lessons (shape in extras1.js).
export default {
  "py-variables-lesson": {
    easy: "A variable is a name for a value. price = 500 means 'remember 500 and call it price'. Later you can use price, or change it. Pick names that say what's inside.",
    like: "Like labelled containers in a kitchen: the jar marked 'sugar' holds sugar. You can refill it with more, but the label stays.",
    story: [["📦", "A box labelled 'price'."], ["5️⃣", "Put 500 in it: price = 500."], ["🔄", "Change it: price = 650."], ["🖨️", "print(price) shows 650."]],
    more: [
      { t: "Good names", s: "Store a student's age.", weak: "a = 17", strong: "student_age = 17", why: "Clear names make code readable for you and others." },
      { t: "Updating a value", s: "Add 200 to a balance of 1000.", weak: "balance + 200  (result is lost)", strong: "balance = 1000\nbalance = balance + 200  # now 1200", why: "You must store the new value back in the variable." },
      { t: "Using variables together", s: "Total cost of 3 items at ₦250 each.", weak: "print(750)", strong: "price = 250\nqty = 3\ntotal = price * qty\nprint(total)", why: "Variables let the same code work when the price changes." },
    ],
    tf: [["A variable name can describe what it stores.", true, "Good names make code clear."], ["price = 500 compares price with 500.", false, "= stores a value; == compares."], ["You can change a variable's value later.", true, "Assign a new value to it."]],
  },
  "py-datatypes-lesson": {
    easy: "Every value has a type: int for whole numbers (5), float for decimals (2.5), str for text (\"hello\") and bool for True/False. The type decides what you can do with it: you can add numbers, but '5' + 5 is an error.",
    like: "Like money vs a photo of money: both show ₦500, but only real notes can be spent.",
    story: [["🔢", "5 is an int."], ["🌊", "2.5 is a float."], ["🔤", "\"5\" is text (str)."], ["⚠️", "\"5\" + 5 → error: convert first."]],
    more: [
      { t: "Text that looks like a number", s: "age = \"20\". You want age + 1.", weak: "age + 1  (TypeError)", strong: "int(age) + 1  # 21", why: "Convert text to a number with int() or float()." },
      { t: "Checking a type", s: "Not sure what a value is.", weak: "Guess.", strong: "print(type(value))  # e.g. <class 'str'>", why: "type() tells you exactly." },
      { t: "Booleans", s: "Store whether a user is logged in.", weak: "logged_in = \"yes\"", strong: "logged_in = True", why: "Use True/False for yes/no values; they work directly in if statements." },
    ],
    tf: [["\"5\" and 5 are the same in Python.", false, "One is text, one is a number."], ["int(\"42\") turns text into a number.", true, "It gives 42."], ["True and False are booleans.", true, "Used for yes/no decisions."]],
  },
  "py-operators-lesson": {
    easy: "Operators are symbols that do work: + − * / for maths, // for whole-number division, % for the remainder, ** for powers. Comparison operators like == and > give True or False.",
    like: "Like the buttons on a calculator, plus a few extra buttons that answer yes/no questions.",
    story: [["➕", "7 + 3 = 10"], ["➗", "7 / 2 = 3.5, but 7 // 2 = 3"], ["🧮", "7 % 2 = 1 (the remainder)"], ["⚖️", "7 > 3 is True"]],
    more: [
      { t: "Even or odd", s: "Check if n is even.", weak: "if n / 2 == 0:", strong: "if n % 2 == 0:  # remainder 0 means even", why: "% gives the remainder, the right tool here." },
      { t: "Sharing equally", s: "17 sweets shared by 5 children: how many each, how many left?", weak: "17 / 5  # 3.4 (not whole sweets)", strong: "each = 17 // 5  # 3\nleft = 17 % 5  # 2", why: "// and % together answer 'how many each and how many left'." },
      { t: "Comparing", s: "Check if a score is exactly 100.", weak: "if score = 100:", strong: "if score == 100:", why: "== compares; = assigns." },
    ],
    tf: [["% gives the remainder of a division.", true, "17 % 5 is 2."], ["= and == mean the same thing.", false, "= stores, == compares."], ["2 ** 3 equals 8.", true, "** is the power operator."]],
  },
  "py-strings-basics": {
    easy: "A string is text in quotes. You can join strings with +, find their length with len(), pick letters by position (indexing starts at 0), and change them with methods like .upper(), .strip() and .replace().",
    like: "Like a row of letter beads on a string: you can count them, pick one out by its position, or swap beads.",
    story: [["🔤", "name = \"Ada\""], ["📏", "len(name) → 3"], ["👆", "name[0] → 'A' (counting starts at 0)"], ["🔠", "name.upper() → 'ADA'"]],
    more: [
      { t: "f-strings", s: "Print 'Hello Ada, you scored 85'.", weak: "print(\"Hello \" + name + \", you scored \" + score)  # error if score is a number", strong: "print(f\"Hello {name}, you scored {score}\")", why: "f-strings mix text and values cleanly." },
      { t: "Cleaning input", s: "User typed '  lagos  '.", weak: "Use it as is.", strong: "city = text.strip().title()  # 'Lagos'", why: "strip removes spaces; title fixes capitals." },
      { t: "Slicing", s: "Get the first 3 letters of 'Nigeria'.", weak: "word[1:3]  # 'ig'", strong: "word[:3]  # 'Nig'", why: "Slices start at 0 and stop before the end number." },
    ],
    tf: [["String positions start at 1.", false, "They start at 0."], ["len(\"hello\") is 5.", true, "It counts characters."], ["f-strings can include variables inside { }.", true, "f\"Hi {name}\"."]],
  },
  "py-input-basics": {
    easy: "input() asks the user to type something and always gives you text. If you need a number, convert it with int() or float(). Check the input makes sense before using it.",
    like: "Like a waiter taking an order: write down what the customer says, check it's on the menu, then send it to the kitchen.",
    story: [["❓", "input(\"Your age: \")"], ["⌨️", "User types 20 (as text '20')."], ["🔄", "int() turns it into the number 20."], ["✅", "Check it's valid, then use it."]],
    more: [
      { t: "Converting", s: "Ask for two numbers and add them.", weak: "a = input()\nb = input()\nprint(a + b)  # '2'+'3' = '23'", strong: "a = int(input(\"First: \"))\nb = int(input(\"Second: \"))\nprint(a + b)", why: "Without int(), + joins text instead of adding." },
      { t: "Clear prompts", s: "Ask for a phone number.", weak: "x = input()", strong: "phone = input(\"Enter your phone number (11 digits): \")", why: "Tell the user exactly what to type." },
      { t: "Validating", s: "Age must be a number.", weak: "age = int(input())  # crashes on 'abc'", strong: "text = input(\"Age: \")\nif text.isdigit():\n    age = int(text)\nelse:\n    print(\"Please type a number.\")", why: "Check input before converting it." },
    ],
    tf: [["input() always returns text.", true, "Convert it to use as a number."], ["'2' + '3' gives 5.", false, "It gives '23' (joined text)."], ["A clear prompt helps the user type the right thing.", true, "Say what you expect."]],
  },
  "py-if-else": {
    easy: "if lets your program choose. If a condition is True, run some code; elif checks another condition; else runs when none were True. Indent the code that belongs to each branch.",
    like: "Like a gatekeeper: if you have a ticket, go in; elif you're on the guest list, go in; else, sorry, wait outside.",
    story: [["🚦", "Check: score >= 70?"], ["✅", "True → print 'A'."], ["↪️", "elif score >= 50 → print 'Pass'."], ["❌", "else → print 'Fail'."]],
    more: [
      { t: "Order of conditions", s: "Grades: 70+ = A, 50+ = Pass, else Fail.", weak: "if score >= 50: Pass\nelif score >= 70: A  # A never happens", strong: "if score >= 70:\n    print(\"A\")\nelif score >= 50:\n    print(\"Pass\")\nelse:\n    print(\"Fail\")", why: "Check the strictest condition first." },
      { t: "Combining conditions", s: "Free delivery if total ≥ 10,000 AND in Lagos.", weak: "if total >= 10000 or city == \"Lagos\":", strong: "if total >= 10000 and city == \"Lagos\":", why: "and = both must be true; or = either one." },
      { t: "Indentation", s: "Print 'Well done' only for passes.", weak: "if passed:\nprint(\"Well done\")  # IndentationError", strong: "if passed:\n    print(\"Well done\")", why: "Indented lines belong to the if." },
    ],
    tf: [["Only one branch of an if/elif/else runs.", true, "The first True one (or else)."], ["and means at least one condition is True.", false, "That's or. and needs both."], ["The order of elif conditions can change the result.", true, "Put the strictest first."]],
  },
  "py-loops-basics": {
    easy: "Loops repeat work so you don't write the same line many times. A for loop goes through each item in a list or range. A while loop repeats as long as a condition stays True; make sure it can stop.",
    like: "Like a teacher calling every name on the register: the same action ('call name') repeated for each student.",
    story: [["📋", "A list of 5 names."], ["🔁", "for name in names:"], ["👋", "print(\"Hello\", name) runs 5 times."], ["🏁", "The loop ends after the last name."]],
    more: [
      { t: "Summing with a loop", s: "Add up [200, 350, 150].", weak: "print(200 + 350 + 150)", strong: "total = 0\nfor price in prices:\n    total += price\nprint(total)", why: "Works for any list length." },
      { t: "range", s: "Print 1 to 5.", weak: "for i in range(5): print(i)  # 0..4", strong: "for i in range(1, 6):\n    print(i)", why: "range stops before the end number." },
      { t: "A while loop that stops", s: "Count down from 3.", weak: "n = 3\nwhile n > 0:\n    print(n)  # never ends", strong: "n = 3\nwhile n > 0:\n    print(n)\n    n -= 1", why: "Change the condition inside the loop, or it runs forever." },
    ],
    tf: [["range(1, 6) gives 1 to 5.", true, "It stops before 6."], ["A while loop always stops by itself.", false, "You must change the condition."], ["for loops are good for going through lists.", true, "One pass per item."]],
  },
  "py-lists-tuples": {
    easy: "A list holds many items in order and can change: add, remove, sort. A tuple is like a list that can't change. Items have positions starting at 0.",
    like: "A list is a shopping list in pencil (you can edit it). A tuple is a printed receipt (fixed).",
    story: [["🛒", "items = [\"rice\", \"beans\"]"], ["➕", "items.append(\"oil\")"], ["👆", "items[0] → 'rice'"], ["🔒", "point = (3, 4) can't change"]],
    more: [
      { t: "Adding items", s: "Add 'yam' to the list.", weak: "items + \"yam\"  # error", strong: "items.append(\"yam\")", why: "append adds one item to the end." },
      { t: "Last item", s: "Get the last score.", weak: "scores[len(scores)]  # IndexError", strong: "scores[-1]", why: "-1 means the last item; positions go up to len − 1." },
      { t: "Sorting", s: "Scores from highest to lowest.", weak: "Sort by hand.", strong: "scores.sort(reverse=True)", why: "Built-in sorting is fast and correct." },
    ],
    tf: [["List positions start at 0.", true, "The first item is [0]."], ["You can change a tuple after creating it.", false, "Tuples are fixed."], ["scores[-1] gives the last item.", true, "Negative positions count from the end."]],
  },
  "py-dictionaries": {
    easy: "A dictionary stores pairs: a key and its value, like 'name' → 'Ada'. You look things up by key, not by position. Data from AI APIs (JSON) arrives as dictionaries.",
    like: "Like a phone contact list: you search by name (key) to get the number (value).",
    story: [["📇", "student = {\"name\": \"Ada\"}"], ["➕", "student[\"score\"] = 85"], ["🔎", "student[\"name\"] → 'Ada'"], ["🛟", "student.get(\"age\", 0) → 0 if missing"]],
    more: [
      { t: "Missing keys", s: "Get 'phone' which may not exist.", weak: "user[\"phone\"]  # KeyError if missing", strong: "user.get(\"phone\", \"not given\")", why: ".get() gives a default instead of crashing." },
      { t: "Looping", s: "Print every item and price in a menu dict.", weak: "for x in menu: print(x)  # keys only", strong: "for item, price in menu.items():\n    print(item, price)", why: ".items() gives key and value together." },
      { t: "Counting", s: "Count how often each word appears.", weak: "Many separate variables.", strong: "counts = {}\nfor w in words:\n    counts[w] = counts.get(w, 0) + 1", why: "A dict is perfect for counting by name." },
    ],
    tf: [["Dictionaries look values up by key.", true, "Not by position."], ["Asking for a missing key with [ ] is always safe.", false, "It raises KeyError. Use .get()."], ["JSON from APIs usually becomes a dictionary in Python.", true, "After json.loads()."]],
  },
  "py-functions-basics": {
    easy: "A function is a named mini-program you can reuse. You define it once with def, give it inputs (parameters), and it returns a result. Then call it as often as you like.",
    like: "Like a blender: put in ingredients (inputs), press the button (call), get a smoothie (return value). Same blender, any fruit.",
    story: [["🧩", "def vat(price):"], ["⚙️", "return price * 0.075"], ["📞", "vat(1000) → 75.0"], ["♻️", "Reuse it for every price."]],
    more: [
      { t: "Return vs print", s: "A function that doubles a number, used in a sum.", weak: "def double(n): print(n * 2)\ntotal = double(5) + 1  # error: None + 1", strong: "def double(n):\n    return n * 2\ntotal = double(5) + 1  # 11", why: "return hands the value back so other code can use it." },
      { t: "Default values", s: "A greeting that says 'friend' if no name is given.", weak: "def greet(name): ...  # error if called with no name", strong: "def greet(name=\"friend\"):\n    return f\"Hello, {name}!\"", why: "Defaults make parameters optional." },
      { t: "One job each", s: "A function that reads a file, calculates and emails.", weak: "One 80-line function doing everything.", strong: "Three small functions: read_data(), calculate(), send_report().", why: "Small functions are easier to test and fix." },
    ],
    tf: [["A function without return gives back None.", true, "print only shows; it doesn't return."], ["You must rewrite a function every time you use it.", false, "Define once, call many times."], ["Small functions with one job are easier to test.", true, "And easier to reuse."]],
  },
  "py-exceptions": {
    easy: "An exception is an error that happens while the program runs, like dividing by zero or a missing file. try/except lets you catch it and respond nicely instead of crashing.",
    like: "Like a safety net under a tightrope walker: if they slip, the net catches them and the show goes on.",
    story: [["🧮", "try: 10 / x"], ["💥", "x is 0 → ZeroDivisionError"], ["🛟", "except catches it"], ["🙂", "print(\"Can't divide by zero\")"]],
    more: [
      { t: "Bad input", s: "User types 'abc' for their age.", weak: "age = int(input())  # program crashes", strong: "try:\n    age = int(input(\"Age: \"))\nexcept ValueError:\n    print(\"Please type a number.\")", why: "Catch the specific error you expect." },
      { t: "Too broad", s: "Catching every possible error.", weak: "try: ...\nexcept: pass  # hides all bugs", strong: "except FileNotFoundError:\n    print(\"File not found, check the name.\")", why: "Catch specific errors and tell the user something useful." },
      { t: "Missing file", s: "Open data.csv which may not exist.", weak: "open(\"data.csv\")  # crash", strong: "try:\n    f = open(\"data.csv\")\nexcept FileNotFoundError:\n    print(\"data.csv is missing.\")", why: "Expected problems deserve a clear message." },
    ],
    tf: [["try/except can stop a program from crashing.", true, "It catches the error."], ["except: pass is a good habit.", false, "It hides real bugs."], ["It's better to catch specific errors like ValueError.", true, "So you handle the problem you expect."]],
  },
  "py-files-basics": {
    easy: "Python can open files, read them, and write new ones. Use with open(\"file.txt\") as f: so the file closes automatically. Mode \"r\" reads, \"w\" writes (replacing old content), \"a\" adds to the end.",
    like: "Like borrowing a book from a library: open it, read or write notes, and always return it (close). with returns it for you.",
    story: [["📂", "with open(\"notes.txt\") as f:"], ["📖", "text = f.read()"], ["✍️", "Process the text."], ["💾", "Write results with mode \"w\"."]],
    more: [
      { t: "Reading lines", s: "Print each line of names.txt.", weak: "f = open(\"names.txt\")\nprint(f.read())  # never closed", strong: "with open(\"names.txt\") as f:\n    for line in f:\n        print(line.strip())", why: "with closes the file; strip removes newline characters." },
      { t: "Write vs append", s: "Add a new log line without deleting old ones.", weak: "open(\"log.txt\", \"w\")  # erases the file", strong: "with open(\"log.txt\", \"a\") as f:\n    f.write(\"New entry\\n\")", why: "\"a\" appends; \"w\" overwrites." },
      { t: "Encoding", s: "A file has names like 'Adébáyọ̀'.", weak: "open(\"names.txt\")  # may show strange characters", strong: "open(\"names.txt\", encoding=\"utf-8\")", why: "UTF-8 handles accents and non-English letters." },
    ],
    tf: [["Mode \"w\" adds to the end of a file.", false, "\"w\" overwrites; \"a\" appends."], ["with open(...) closes the file automatically.", true, "Even if an error happens."], ["UTF-8 encoding helps with accented letters.", true, "Use encoding=\"utf-8\"."]],
  },
};
