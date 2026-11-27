import { py, p, h, list, tip, warn, code, test, choice, label, codeTask } from "../helpers.js";

export default {
  id: "py-files",
  syllabus: 14,
  title: "File Handling",
  color: "teal",
  icon: "Briefcase",
  blurb: "Learn how Python works with information stored on a computer.",
  skills: [
    {
      id: "py-files-basics",
      title: "Reading and Writing Files",
      summary: "What file handling is; creating, opening, reading, writing, appending and closing files; the with statement; TXT files.",
      roles: ["Every programmer"],
      minutes: 25,
      blocks: [
        h("What is file handling?"),
        p("Variables disappear when a program ends. **Files** keep information on the computer's storage so you can use it again later: notes, reports, settings, data. **File handling** means creating, reading, changing and deleting files with code."),
        tip("The examples here run in your browser's private, temporary file system, so they're safe to try. On your computer, files are saved in the folder you run the program from."),
        h("Opening files and file modes"),
        p("`open(filename, mode)` opens a file. The **mode** says what you want to do:"),
        list("`\"r\"`: read (default). Error if the file doesn't exist.", "`\"w\"`: write. **Creates** the file, or **erases** it if it exists.", "`\"a\"`: append. Adds to the end; creates the file if needed.", "`\"x\"`: create. Error if the file already exists.", "Add `\"b\"` for binary files: `\"rb\"`, `\"wb\"`"),
        h("Creating and writing files"),
        p("Here's the module's example. The `with` statement opens the file and closes it automatically:"),
        code(py`
with open("notes.txt", "w") as file:
    file.write("Learning Python programming")

print(open("notes.txt").read())
`),
        h("Reading files"),
        code(py`
with open("shopping.txt", "w") as f:
    f.write("rice\nbeans\noil\n")

with open("shopping.txt", "r") as f:
    content = f.read()            # whole file as one string
print(content)

with open("shopping.txt") as f:
    lines = f.readlines()         # list of lines
print(lines)

with open("shopping.txt") as f:
    for line in f:                # line by line (best for big files)
        print("-", line.strip())
`),
        h("Appending information"),
        code(py`
with open("log.txt", "w") as f:
    f.write("Day 1: learned variables\n")
with open("log.txt", "a") as f:
    f.write("Day 2: learned loops\n")
print(open("log.txt").read())
`),
        h("Closing files and the with statement"),
        p("A file opened with plain `open()` must be closed with `.close()`, or data may not be saved. The `with` statement does this **automatically**, even if an error happens, so always prefer it."),
        code(py`
f = open("old_style.txt", "w")
f.write("remember to close me")
f.close()          # needed without "with"
print(f.closed)
`),
        h("Working with TXT files"),
        p("Plain text (`.txt`) files are the simplest: each line is a string. Remember `strip()` to remove the `\\n` at the end of each line."),
        warn("Opening a file in `\"w\"` mode erases everything in it. Use `\"a\"` to add without deleting."),
      ],
      tasks: [
        label("Which mode would you use?", ["\"r\"", "\"w\"", "\"a\""], [
          ["Read a list of names from a file", "\"r\""],
          ["Create a new report, replacing any old one", "\"w\""],
          ["Add today's entry to the end of a diary file", "\"a\""],
        ]),
        choice("Why is `with open(...) as f:` recommended?", ["It's faster to type", "It closes the file automatically, even if an error happens", "It reads files twice", "It's required in Python 3"], 1),
        codeTask({
          q: "Write `save_names(filename, names)` that writes each name on its own line, and `load_names(filename)` that returns the names as a list (without `\\n`).",
          starter: py`
def save_names(filename, names):
    pass

def load_names(filename):
    pass
`,
          hint: "Write with f.write(name + \"\\n\") in a loop. Read with [line.strip() for line in f].",
          solution: py`
def save_names(filename, names):
    with open(filename, "w") as f:
        for name in names:
            f.write(name + "\n")

def load_names(filename):
    with open(filename) as f:
        return [line.strip() for line in f]
`,
          tests: [test("Round trip", py`
save_names("t_names.txt", ["Ada", "Bola", "Chidi"])
assert load_names("t_names.txt") == ["Ada", "Bola", "Chidi"], load_names("t_names.txt")
`)],
        }),
        codeTask({
          q: "Write `add_entry(filename, text)` that **appends** the text as a new line, then returns how many lines the file now has.",
          starter: py`
def add_entry(filename, text):
    pass
`,
          hint: "with open(filename, \"a\") as f: f.write(text + \"\\n\"); then open again for reading and return len(f.readlines())",
          solution: py`
def add_entry(filename, text):
    with open(filename, "a") as f:
        f.write(text + "\n")
    with open(filename) as f:
        return len(f.readlines())
`,
          tests: [test("Appends", py`
import os
if os.path.exists("t_diary.txt"):
    os.remove("t_diary.txt")
assert add_entry("t_diary.txt", "Day 1") == 1
assert add_entry("t_diary.txt", "Day 2") == 2, "Use append mode 'a' so old lines stay"
`)],
        }),
      ],
    },
    {
      id: "py-files-formats",
      title: "CSV, JSON and Excel Files",
      summary: "Read and write CSV with the csv module, JSON with the json module, and Excel files with openpyxl or pandas.",
      roles: ["Every programmer", "Data analyst"],
      minutes: 25,
      blocks: [
        h("Working with CSV files"),
        p("**CSV** (comma-separated values) stores tables as text: one row per line, columns separated by commas. Excel and Google Sheets can open them."),
        code(py`
import csv

rows = [["name", "score"], ["Ada", 88], ["Bola", 92]]
with open("scores.csv", "w", newline="") as f:
    csv.writer(f).writerows(rows)

with open("scores.csv") as f:
    for row in csv.reader(f):
        print(row)

with open("scores.csv") as f:
    for record in csv.DictReader(f):       # each row as a dictionary
        print(record["name"], "scored", record["score"])
`),
        tip("Values read from CSV are always **strings**. Convert with `int()` or `float()` before doing maths."),
        h("Working with JSON files"),
        p("**JSON** stores structured data (dictionaries and lists). It's the main format for web APIs and app settings."),
        code(py`
import json

student = {"name": "Ada", "age": 21, "skills": ["python", "sql"], "active": True}
with open("student.json", "w") as f:
    json.dump(student, f, indent=2)

with open("student.json") as f:
    loaded = json.load(f)
print(loaded["skills"])
print(json.dumps(loaded))      # to a string
`),
        h("Working with Excel files"),
        p("Excel files (`.xlsx`) need an extra library. The two common choices are **openpyxl** and **pandas**. Install on your computer with `pip install openpyxl pandas`."),
        code(py`
from openpyxl import Workbook, load_workbook

wb = Workbook()
ws = wb.active
ws.append(["Name", "Score"])
ws.append(["Ada", 88])
wb.save("results.xlsx")

wb = load_workbook("results.xlsx")
for row in wb.active.iter_rows(values_only=True):
    print(row)

# With pandas:
import pandas as pd
df = pd.read_excel("results.xlsx")
print(df)
`, { run: false }),
      ],
      tasks: [
        choice("Which module reads and writes .json files?", ["csv", "json", "os", "math"], 1),
        codeTask({
          q: "Write `total_sales(filename)` that reads a CSV file with columns `item,amount` (with a header row) and returns the total of the amount column as a number.",
          starter: py`
import csv

def total_sales(filename):
    pass
`,
          hint: "with open(filename) as f: return sum(float(r[\"amount\"]) for r in csv.DictReader(f))",
          solution: py`
import csv

def total_sales(filename):
    with open(filename) as f:
        return sum(float(r["amount"]) for r in csv.DictReader(f))
`,
          tests: [test("Totals the CSV", py`
with open("t_sales.csv", "w") as f:
    f.write("item,amount\nrice,1200\nbeans,800.5\n")
assert total_sales("t_sales.csv") == 2000.5, total_sales("t_sales.csv")
`)],
        }),
        codeTask({
          q: "Write `save_settings(filename, settings)` that saves a dictionary as JSON, and `load_settings(filename)` that returns it.",
          starter: py`
import json

def save_settings(filename, settings):
    pass

def load_settings(filename):
    pass
`,
          hint: "json.dump(settings, f) and json.load(f) inside with open(...)",
          solution: py`
import json

def save_settings(filename, settings):
    with open(filename, "w") as f:
        json.dump(settings, f)

def load_settings(filename):
    with open(filename) as f:
        return json.load(f)
`,
          tests: [test("Round trip", py`
save_settings("t_settings.json", {"theme": "dark", "volume": 7})
assert load_settings("t_settings.json") == {"theme": "dark", "volume": 7}
`)],
        }),
      ],
    },
    {
      id: "py-files-paths",
      title: "File Paths, Folders and Managing Files",
      summary: "File paths, creating folders, deleting files, checking existence, file permissions and binary files.",
      roles: ["Every programmer"],
      minutes: 20,
      blocks: [
        h("File paths"),
        list("A **relative path** starts from the current folder: `data/report.txt`", "An **absolute path** starts from the top of the drive: `C:\\Users\\Ada\\Documents\\report.txt` (Windows) or `/home/ada/report.txt` (Mac/Linux)", "Windows uses `\\`, Mac/Linux use `/`. `pathlib` handles both for you."),
        code(py`
from pathlib import Path
import os

print(os.getcwd())                  # current working folder
p = Path("data") / "reports" / "june.txt"
print(p, p.name, p.suffix, p.parent)
`),
        h("Creating folders"),
        code(py`
import os
from pathlib import Path

os.makedirs("projects/python", exist_ok=True)
Path("projects/python/notes").mkdir(parents=True, exist_ok=True)
print(os.listdir("projects/python"))
`),
        h("Checking file existence"),
        code(py`
import os
from pathlib import Path

open("exists.txt", "w").close()
print(os.path.exists("exists.txt"), os.path.exists("missing.txt"))
print(Path("exists.txt").is_file(), Path("projects").is_dir())
`),
        h("Deleting files"),
        code(py`
import os, shutil

open("temp.txt", "w").close()
if os.path.exists("temp.txt"):
    os.remove("temp.txt")              # delete a file
os.makedirs("old_folder", exist_ok=True)
shutil.rmtree("old_folder")            # delete a folder and everything in it
print(os.path.exists("temp.txt"), os.path.exists("old_folder"))
`),
        warn("Deleted files don't go to the Recycle Bin. Double-check paths before deleting."),
        h("File permissions"),
        p("Operating systems control who can **read**, **write** or **execute** a file. Python can check and change permissions. Trying to write a read-only file raises `PermissionError`."),
        code(py`
import os, stat

open("secret.txt", "w").close()
print("Can read:", os.access("secret.txt", os.R_OK))
os.chmod("secret.txt", stat.S_IREAD)       # make it read-only
print("Mode:", oct(os.stat("secret.txt").st_mode)[-3:])
os.chmod("secret.txt", stat.S_IREAD | stat.S_IWRITE)
`),
        h("Working with binary files"),
        p("Images, audio, PDFs and ZIPs are **binary** files: bytes, not text. Open them with `\"rb\"` / `\"wb\"`."),
        code(py`
data = bytes([137, 80, 78, 71])          # the first bytes of every PNG image
with open("sample.bin", "wb") as f:
    f.write(data)
with open("sample.bin", "rb") as f:
    content = f.read()
print(content, len(content), "bytes")

# copying any file (e.g. a photo) byte for byte
with open("sample.bin", "rb") as src, open("copy.bin", "wb") as dst:
    dst.write(src.read())
`),
      ],
      tasks: [
        label("Relative or absolute path?", ["Relative", "Absolute"], [
          ["data/sales.csv", "Relative"],
          ["C:\\Users\\Ada\\sales.csv", "Absolute"],
          ["/home/ada/sales.csv", "Absolute"],
          ["notes.txt", "Relative"],
        ]),
        codeTask({
          q: "Write `safe_delete(path)` that deletes the file if it exists and returns `True`, or returns `False` if it doesn't exist (no error).",
          starter: py`
import os

def safe_delete(path):
    pass
`,
          hint: "if os.path.exists(path): os.remove(path); return True — else return False",
          solution: py`
import os

def safe_delete(path):
    if os.path.exists(path):
        os.remove(path)
        return True
    return False
`,
          tests: [test("Deletes an existing file", py`
open("t_del.txt", "w").close()
assert safe_delete("t_del.txt") is True
import os
assert not os.path.exists("t_del.txt")
`), test("Missing file returns False", py`assert safe_delete("does_not_exist.txt") is False`)],
        }),
        codeTask({
          q: "Write `organise(folder, files)` that creates `folder/text` and `folder/images`, then creates each empty file from the list inside the right subfolder: `.txt` files go to `text`, `.png`/`.jpg` files to `images`. Return a sorted list of all the paths created, like `\"folder/text/a.txt\"`.",
          starter: py`
import os

def organise(folder, files):
    created = []
    return sorted(created)
`,
          hint: "os.makedirs(f\"{folder}/text\", exist_ok=True); for name in files: pick sub by name.endswith(...); open(path, \"w\").close()",
          solution: py`
import os

def organise(folder, files):
    created = []
    for sub in ("text", "images"):
        os.makedirs(f"{folder}/{sub}", exist_ok=True)
    for name in files:
        sub = "text" if name.endswith(".txt") else "images"
        path = f"{folder}/{sub}/{name}"
        open(path, "w").close()
        created.append(path)
    return sorted(created)
`,
          tests: [test("Organises files", py`
import os
r = organise("t_org", ["a.txt", "b.png", "c.jpg"])
assert r == ["t_org/images/b.png", "t_org/images/c.jpg", "t_org/text/a.txt"], r
assert os.path.isfile("t_org/images/b.png")
`)],
        }),
      ],
    },
  ],
};
