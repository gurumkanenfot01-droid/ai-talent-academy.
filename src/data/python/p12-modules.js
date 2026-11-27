import { py, p, h, list, tip, warn, code, test, choice, label, codeTask } from "../helpers.js";

export default {
  id: "py-modules",
  syllabus: 16,
  title: "Modules, Packages and Libraries",
  color: "blue",
  icon: "Briefcase",
  blurb: "Organise code into modules, use Python's standard library, and install packages with pip in a virtual environment.",
  skills: [
    {
      id: "py-modules-lesson",
      title: "Modules, the Standard Library, pip and Virtual Environments",
      summary: "Importing, creating your own modules, packages, __name__ == \"__main__\", the standard library, pip, venv and requirements.txt.",
      roles: ["Every programmer"],
      minutes: 25,
      blocks: [
        h("What is a module?"),
        p("A **module** is simply a `.py` file containing code (functions, classes, variables) you can reuse in other files. A **package** is a folder of modules. A **library** is a collection of packages you can install."),
        h("Importing"),
        code(py`
import math                       # whole module
from random import randint        # one name
from datetime import date as d    # with a short alias
import statistics as stats

print(math.sqrt(81), randint(1, 6), d.today().year, stats.mean([2, 4, 9]))
`),
        h("Creating your own module"),
        p("Save functions in a file such as `helpers.py`, then import it from another file in the same folder:"),
        code(py`
# This writes a module file, then imports it, just like having helpers.py in your project
with open("helpers.py", "w") as f:
    f.write('''
VAT = 0.075

def add_vat(price):
    return round(price * (1 + VAT), 2)
''')

import helpers
print(helpers.add_vat(1000))
`),
        h("if __name__ == \"__main__\""),
        p("Code under this line runs only when the file is run directly, not when it's imported. Use it for a module's test or demo code."),
        code(py`
def main():
    print("Running the program")

if __name__ == "__main__":
    main()
`),
        h("The standard library"),
        p("Python comes with *batteries included*: hundreds of ready-made modules."),
        list("`math`, `random`, `statistics`: numbers", "`datetime`, `time`: dates and times", "`os`, `pathlib`, `shutil`: files and folders", "`csv`, `json`: data files", "`re`: regular expressions (Module 18)", "`collections`: Counter, defaultdict, deque", "`sqlite3`: databases (Module 19)", "`unittest`: testing (Module 23)"),
        code(py`
from collections import Counter
votes = ["yes", "no", "yes", "yes", "no"]
print(Counter(votes).most_common(1))
`),
        h("Installing packages with pip"),
        p("**pip** installs libraries from **PyPI** (the Python Package Index, 500,000+ packages). Run these in the terminal, not inside Python:"),
        code(py`
pip install requests          (install)
pip install pandas==2.2.0     (a specific version)
pip list                      (what's installed)
pip uninstall requests        (remove)
`, { run: false }),
        h("Virtual environments"),
        p("A **virtual environment** is a private folder of packages for one project, so different projects can use different versions without conflict."),
        code(py`
python -m venv .venv            (create it once)
.venv\Scripts\activate          (Windows)
source .venv/bin/activate       (Mac/Linux)
pip install requests pandas     (installs into this project only)
pip freeze > requirements.txt   (save the list of packages)
pip install -r requirements.txt (install them on another computer)
deactivate                      (leave the environment)
`, { run: false }),
        tip("Add `.venv` to your `.gitignore` file. Share `requirements.txt` instead of the environment folder."),
      ],
      tasks: [
        label("Module, package or library?", ["Module", "Package", "Library"], [
          ["A single file called helpers.py", "Module"],
          ["A folder of related .py files", "Package"],
          ["pandas, installed with pip", "Library"],
        ]),
        choice("Why use a virtual environment?", ["It makes code run faster", "Each project gets its own packages and versions without conflicts", "It's required to print text", "It hides your code from others"], 1),
        codeTask({
          q: "Using `from collections import Counter`, write `most_common_letter(text)` that returns the most common letter (ignore spaces, lowercase).",
          starter: py`
from collections import Counter

def most_common_letter(text):
    pass
`,
          hint: "Counter(text.lower().replace(\" \", \"\")).most_common(1)[0][0]",
          solution: py`
from collections import Counter

def most_common_letter(text):
    return Counter(text.lower().replace(" ", "")).most_common(1)[0][0]
`,
          tests: [test("banana", py`assert most_common_letter("Banana") == "a"`), test("ignores spaces", py`assert most_common_letter("e e e x") == "e"`)],
        }),
      ],
    },
  ],
};
