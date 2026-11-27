import { py, p, h, list, tip, warn, code, test, choice, label, codeTask } from "../helpers.js";

export default {
  id: "py-automation",
  syllabus: 18,
  title: "Dates, Regular Expressions and Automation",
  color: "green",
  icon: "Cpu",
  blurb: "Work with dates and times, find patterns in text with regular expressions, and automate boring tasks.",
  skills: [
    {
      id: "py-dates-regex",
      title: "Dates, Times and Regular Expressions",
      summary: "The datetime module, formatting and calculating dates, and finding and validating text patterns with re.",
      roles: ["Every programmer", "Data analyst"],
      minutes: 25,
      blocks: [
        h("Dates and times"),
        code(py`
from datetime import date, datetime, timedelta

today = date(2026, 11, 27)
print(today, today.year, today.strftime("%A %d %B %Y"))
deadline = today + timedelta(days=30)
print("Deadline:", deadline)
print("Days until 2027:", (date(2027, 1, 1) - today).days)

meeting = datetime.strptime("2026-12-05 14:30", "%Y-%m-%d %H:%M")
print(meeting.strftime("%d/%m/%Y at %I:%M %p"))
`),
        list("`%Y` year, `%m` month, `%d` day, `%H` hour (24h), `%I` hour (12h), `%M` minute, `%p` AM/PM, `%A` weekday, `%B` month name", "`strftime` = date → text; `strptime` = text → date", "`datetime.now()` gives the current date and time"),
        h("Regular expressions"),
        p("A **regular expression (regex)** is a pattern for finding text: emails, phone numbers, dates. Python's `re` module uses them."),
        list("`\\d` a digit, `\\w` a letter/digit/underscore, `\\s` a space, `.` any character", "`+` one or more, `*` zero or more, `{3}` exactly 3, `?` optional", "`^` start, `$` end, `[abc]` any of a, b, c, `( )` a group"),
        code(py`
import re

text = "Call 0803-123-4567 or 0812-555-0000. Email ada@example.com"
print(re.findall(r"\d{4}-\d{3}-\d{4}", text))         # all phone numbers
print(re.search(r"[\w.]+@[\w.]+\.\w+", text).group())  # first email
print(re.sub(r"\d", "*", "PIN 1234"))                  # replace digits
print(bool(re.fullmatch(r"\d{11}", "08031234567")))    # validate 11 digits
`),
        tip("Always write regex patterns as **raw strings**, `r\"...\"`, so backslashes are kept as typed."),
      ],
      tasks: [
        codeTask({
          q: "Write `days_between(a, b)` that takes two dates as text in `YYYY-MM-DD` format and returns the number of days between them (always positive).",
          starter: py`
from datetime import datetime

def days_between(a, b):
    pass
`,
          hint: "d1 = datetime.strptime(a, \"%Y-%m-%d\"); … return abs((d2 - d1).days)",
          solution: py`
from datetime import datetime

def days_between(a, b):
    d1 = datetime.strptime(a, "%Y-%m-%d")
    d2 = datetime.strptime(b, "%Y-%m-%d")
    return abs((d2 - d1).days)
`,
          tests: [test("30 days", py`assert days_between("2026-11-01", "2026-12-01") == 30`), test("Order doesn't matter", py`assert days_between("2027-01-01", "2026-12-31") == 1`)],
        }),
        codeTask({
          q: "Write `find_emails(text)` that returns a list of all email addresses in the text using `re.findall`.",
          starter: py`
import re

def find_emails(text):
    pass
`,
          hint: 're.findall(r"[\\w.+-]+@[\\w-]+\\.[\\w.]+", text)',
          solution: py`
import re

def find_emails(text):
    return re.findall(r"[\w.+-]+@[\w-]+\.[\w.]+", text)
`,
          tests: [test("Finds two emails", py`assert find_emails("Contact ada@example.com or bola.o@school.edu.ng today") == ["ada@example.com", "bola.o@school.edu.ng"], find_emails("Contact ada@example.com or bola.o@school.edu.ng today")`)],
        }),
      ],
    },
    {
      id: "py-automation-scripts",
      title: "Automating Tasks with Python",
      summary: "Automating file organisation and renaming, generating reports, scheduling scripts, and what else Python can automate.",
      roles: ["Every programmer", "Automation specialist"],
      minutes: 20,
      blocks: [
        p("**Automation** means letting code do repetitive work: renaming 500 photos, sorting downloads, creating reports every Monday. A short script can save hours."),
        h("Organising files automatically"),
        code(py`
import os, shutil

# set up a messy folder to tidy
os.makedirs("downloads", exist_ok=True)
for name in ["cv.pdf", "photo1.jpg", "photo2.png", "notes.txt", "budget.xlsx"]:
    open(f"downloads/{name}", "w").close()

kinds = {"images": [".jpg", ".png"], "documents": [".pdf", ".txt", ".xlsx"]}
for name in os.listdir("downloads"):
    ext = os.path.splitext(name)[1].lower()
    for folder, exts in kinds.items():
        if ext in exts:
            os.makedirs(f"downloads/{folder}", exist_ok=True)
            shutil.move(f"downloads/{name}", f"downloads/{folder}/{name}")

for folder in sorted(os.listdir("downloads")):
    print(folder, sorted(os.listdir(f"downloads/{folder}")))
`),
        h("Bulk renaming"),
        code(py`
import os

os.makedirs("pics", exist_ok=True)
for n in ["IMG_001.jpg", "IMG_002.jpg", "IMG_003.jpg"]:
    open(f"pics/{n}", "w").close()

for i, name in enumerate(sorted(os.listdir("pics")), start=1):
    os.rename(f"pics/{name}", f"pics/wedding_{i:02}.jpg")
print(sorted(os.listdir("pics")))
`),
        h("Generating reports"),
        code(py`
from datetime import date
sales = {"Mon": 12000, "Tue": 18500, "Wed": 9000}
lines = [f"Sales report: {date(2026, 11, 27):%d %B %Y}", "-" * 30]
lines += [f"{day:<5}{amount:>10,}" for day, amount in sales.items()]
lines.append(f"{'Total':<5}{sum(sales.values()):>10,}")
with open("report.txt", "w") as f:
    f.write("\n".join(lines))
print(open("report.txt").read())
`),
        h("Scheduling scripts"),
        list("**Windows**: Task Scheduler → Create Basic Task → run `python C:\\path\\report.py` daily", "**Mac/Linux**: `cron`. E.g. `0 8 * * 1 python3 /home/ada/report.py` runs every Monday at 8:00", "Inside Python: the `schedule` library (`pip install schedule`)"),
        h("What else can Python automate?"),
        list("**Excel** reports with `openpyxl` / `pandas`", "**Emails** with `smtplib`", "**Web pages** with `requests` + `BeautifulSoup` (web scraping; respect each site's terms) or **Selenium** for clicking through websites", "**PDFs** with `pypdf`", "**Messages** via APIs (Module 20)"),
        warn("Test automation scripts on copies first. A script that renames or deletes the wrong files can do a lot of damage very quickly."),
      ],
      tasks: [
        codeTask({
          q: "Write `rename_all(folder, prefix)` that renames every file in the folder to `<prefix>_<number>.<original extension>`, numbered from 1 in sorted order, and returns the new sorted list of names.",
          starter: py`
import os

def rename_all(folder, prefix):
    return sorted(os.listdir(folder))
`,
          hint: "for i, name in enumerate(sorted(os.listdir(folder)), start=1): ext = os.path.splitext(name)[1]; os.rename(...)",
          solution: py`
import os

def rename_all(folder, prefix):
    for i, name in enumerate(sorted(os.listdir(folder)), start=1):
        ext = os.path.splitext(name)[1]
        os.rename(f"{folder}/{name}", f"{folder}/{prefix}_{i}{ext}")
    return sorted(os.listdir(folder))
`,
          tests: [test("Renames", py`
import os, shutil
shutil.rmtree("t_ren", ignore_errors=True)
os.makedirs("t_ren")
for n in ["b.txt", "a.jpg"]:
    open(f"t_ren/{n}", "w").close()
assert rename_all("t_ren", "file") == ["file_1.jpg", "file_2.txt"], os.listdir("t_ren")
`)],
        }),
      ],
    },
  ],
};
