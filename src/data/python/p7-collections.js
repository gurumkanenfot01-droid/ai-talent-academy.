import { py, p, h, list, tip, warn, code, test, choice, label, codeTask } from "../helpers.js";

export default {
  id: "py-collections",
  syllabus: 11,
  title: "Data Structures: Lists, Tuples, Dictionaries and Sets",
  color: "orange",
  icon: "Tags",
  blurb: "Store and organise many values: lists, tuples, dictionaries and sets.",
  skills: [
    {
      id: "py-lists-tuples",
      title: "A–B. Lists and Tuples",
      summary: "Create, access, change, sort and loop through lists; use tuples for fixed data.",
      roles: ["Every programmer"],
      minutes: 20,
      blocks: [
        h("A. Lists"),
        p("A **list** stores many values in order, inside square brackets. Lists can change (they are **mutable**)."),
        code(py`
fruits = ["mango", "banana", "orange"]
print(fruits[0], fruits[-1], len(fruits))
fruits.append("pawpaw")       # add to the end
fruits.insert(1, "apple")     # add at position 1
fruits.remove("banana")       # remove by value
last = fruits.pop()           # remove and return the last item
fruits[0] = "guava"           # change an item
print(fruits, last)
`),
        code(py`
scores = [72, 95, 58, 88]
print(sorted(scores))             # new sorted list
scores.sort(reverse=True)         # sort in place
print(scores)
print(max(scores), min(scores), sum(scores) / len(scores))
print(scores[1:3])                # slicing works like strings
print(88 in scores)
`),
        h("B. Tuples"),
        p("A **tuple** is like a list but **cannot be changed** (immutable). Use round brackets. Good for fixed data such as coordinates or RGB colours."),
        code(py`
point = (6.5244, 3.3792)       # latitude, longitude
lat, lon = point               # unpacking
print(lat, lon)
colour = (255, 128, 0)
print(colour[0], len(colour))
# colour[0] = 10  -> TypeError: tuples can't be changed
`),
      ],
      tasks: [
        choice("Which is the main difference between a list and a tuple?", ["Lists can be changed; tuples cannot", "Tuples are faster to type", "Lists can only hold numbers", "There is no difference"], 0),
        codeTask({
          q: "Write `top_three(scores)` that returns the three highest scores, highest first, without changing the original list.",
          starter: py`
def top_three(scores):
    pass
`,
          hint: "return sorted(scores, reverse=True)[:3]",
          solution: py`
def top_three(scores):
    return sorted(scores, reverse=True)[:3]
`,
          tests: [
            test("Top three", py`assert top_three([72, 95, 58, 88, 64]) == [95, 88, 72]`),
            test("Original unchanged", py`s = [3, 1, 2]; top_three(s); assert s == [3, 1, 2], "Use sorted(), not .sort()"`),
          ],
        }),
      ],
    },
    {
      id: "py-dictionaries",
      title: "C. Dictionaries",
      summary: "Create dictionaries; access, add, update and remove entries; dictionary methods; nested dictionaries; looping.",
      roles: ["Every programmer", "Data analyst"],
      minutes: 20,
      blocks: [
        h("Creating dictionaries"),
        p("A **dictionary** stores **key: value** pairs inside curly braces. You look values up by key, like a word in a real dictionary."),
        code(py`
student = {"name": "Amara", "age": 21, "course": "Python"}
empty = {}
also = dict(name="Bola", age=22)
print(student)
print(also)
`),
        h("Accessing dictionary values"),
        code(py`
student = {"name": "Amara", "age": 21}
print(student["name"])
print(student.get("email"))              # None instead of an error
print(student.get("email", "no email"))  # with a default
`),
        warn("`student[\"email\"]` raises a `KeyError` if the key doesn't exist. Use `.get()` when a key might be missing."),
        h("Adding dictionary entries"),
        code(py`
student = {"name": "Amara"}
student["email"] = "amara@example.com"
print(student)
`),
        h("Updating values"),
        code(py`
student = {"name": "Amara", "age": 21}
student["age"] = 22
student.update({"age": 23, "city": "Abuja"})
print(student)
`),
        h("Removing entries"),
        code(py`
student = {"name": "Amara", "age": 21, "city": "Abuja"}
del student["city"]
age = student.pop("age")      # removes and returns the value
print(student, age)
`),
        h("Dictionary methods"),
        code(py`
d = {"rice": 1200, "beans": 900, "garri": 600}
print(d.keys())
print(d.values())
print(d.items())
print("rice" in d)
print(len(d))
copy = d.copy()
d.clear()
print(d, copy)
`),
        h("Nested dictionaries"),
        p("A dictionary's values can be other dictionaries, perfect for records:"),
        code(py`
students = {
    "S001": {"name": "Amara", "scores": [80, 92]},
    "S002": {"name": "Bola", "scores": [65, 70]},
}
print(students["S002"]["name"])
print(students["S001"]["scores"][1])
students["S002"]["scores"].append(88)
print(students["S002"])
`),
        h("Looping through dictionaries"),
        code(py`
prices = {"rice": 1200, "beans": 900}
for item, price in prices.items():
    print(f"{item}: N{price}")
`),
      ],
      tasks: [
        label("Which operation is each line?", ["Access", "Add / update", "Remove"], [
          ['print(d["name"])', "Access"],
          ['d["email"] = "a@b.com"', "Add / update"],
          ['del d["age"]', "Remove"],
          ['d.pop("city")', "Remove"],
          ['d.get("phone", "none")', "Access"],
        ]),
        codeTask({
          q: "Write `word_count(text)` returning a dictionary of each lowercase word and how many times it appears.",
          starter: py`
def word_count(text):
    counts = {}
    return counts
`,
          hint: "for w in text.lower().split(): counts[w] = counts.get(w, 0) + 1",
          solution: py`
def word_count(text):
    counts = {}
    for w in text.lower().split():
        counts[w] = counts.get(w, 0) + 1
    return counts
`,
          tests: [test("Counts words", py`assert word_count("the cat and The hat") == {"the": 2, "cat": 1, "and": 1, "hat": 1}, word_count("the cat and The hat")`)],
        }),
        codeTask({
          q: "Nested dictionaries: write `average_score(students, sid)` that returns the average of the `scores` list for that student ID, or `None` if the ID doesn't exist.",
          starter: py`
def average_score(students, sid):
    pass
`,
          hint: "if sid not in students: return None; s = students[sid][\"scores\"]; return sum(s) / len(s)",
          solution: py`
def average_score(students, sid):
    if sid not in students:
        return None
    s = students[sid]["scores"]
    return sum(s) / len(s)
`,
          tests: [
            test("Average", py`assert average_score({"S1": {"name": "A", "scores": [80, 90]}}, "S1") == 85`),
            test("Missing ID", py`assert average_score({}, "S9") is None`),
          ],
        }),
      ],
    },
    {
      id: "py-sets",
      title: "D. Sets",
      summary: "Create sets, keep unique values, add and remove, union, intersection, difference, symmetric difference and membership testing.",
      roles: ["Every programmer", "Data analyst"],
      minutes: 15,
      blocks: [
        h("Creating sets"),
        p("A **set** is an unordered collection of **unique** items, written with curly braces. Use `set()` for an empty set (because `{}` makes an empty dictionary)."),
        code(py`
colours = {"red", "green", "blue"}
empty = set()
from_list = set([1, 2, 2, 3])
print(colours, empty, from_list)
`),
        h("Unique values"),
        p("Sets automatically remove duplicates, the fastest way to find unique values:"),
        code(py`
visitors = ["ada", "bola", "ada", "chidi", "bola"]
unique = set(visitors)
print(unique, len(unique), "unique visitors")
`),
        h("Adding and removing elements"),
        code(py`
s = {"python", "sql"}
s.add("excel")
s.remove("sql")       # error if missing
s.discard("java")     # no error if missing
print(s)
`),
        h("Set union, intersection, difference and symmetric difference"),
        code(py`
a = {"python", "sql", "excel"}
b = {"python", "ai", "sql"}
print(a | b)    # union: in either
print(a & b)    # intersection: in both
print(a - b)    # difference: in a but not b
print(a ^ b)    # symmetric difference: in one but not both
`),
        list("`a.union(b)` = `a | b`", "`a.intersection(b)` = `a & b`", "`a.difference(b)` = `a - b`", "`a.symmetric_difference(b)` = `a ^ b`"),
        h("Membership testing"),
        p("`in` checks if an item is in a set. It's very fast, even for millions of items:"),
        code(py`
banned = {"spam@x.com", "fake@y.com"}
print("spam@x.com" in banned)
print("ada@z.com" not in banned)
`),
      ],
      tasks: [
        label("Which set operation gives each result? a = {1, 2, 3}, b = {2, 3, 4}", ["Union", "Intersection", "Difference (a - b)", "Symmetric difference"], [
          ["{1, 2, 3, 4}", "Union"],
          ["{2, 3}", "Intersection"],
          ["{1}", "Difference (a - b)"],
          ["{1, 4}", "Symmetric difference"],
        ]),
        codeTask({
          q: "Write `common_skills(a, b)` returning a **sorted list** of skills both people have, and `unique_count(items)` returning how many different items are in a list.",
          starter: py`
def common_skills(a, b):
    pass

def unique_count(items):
    pass
`,
          hint: "sorted(set(a) & set(b)) and len(set(items))",
          solution: py`
def common_skills(a, b):
    return sorted(set(a) & set(b))

def unique_count(items):
    return len(set(items))
`,
          tests: [
            test("common_skills", py`assert common_skills(["python", "sql", "excel"], ["sql", "ai", "python"]) == ["python", "sql"]`),
            test("unique_count", py`assert unique_count(["a", "b", "a", "c", "b"]) == 3`),
          ],
        }),
      ],
    },
  ],
};
