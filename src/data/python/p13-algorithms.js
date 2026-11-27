import { py, p, h, list, tip, warn, code, flow, test, choice, label, rank, codeTask } from "../helpers.js";

export default {
  id: "py-algorithms",
  syllabus: 17,
  title: "Algorithms and Data Structures",
  color: "orange",
  icon: "ScanSearch",
  blurb: "Think like a computer scientist: algorithms, searching, sorting, recursion, data structures and Big O.",
  skills: [
    {
      id: "py-algo-thinking",
      title: "Understanding Algorithms and Problem-Solving Strategies",
      summary: "Understanding algorithms, problem decomposition, pseudocode, flowcharts and problem-solving strategies.",
      roles: ["Software developer"],
      minutes: 20,
      blocks: [
        h("Understanding algorithms"),
        p("An **algorithm** is a precise, step-by-step procedure for solving a problem. A good algorithm is **correct** (always gives the right answer), **finite** (it ends), **clear** (no ambiguous steps) and **efficient** (doesn't waste time or memory)."),
        h("Problem decomposition"),
        p("**Decomposition** means breaking a big problem into smaller ones you can solve separately. *Build a school report system* becomes: store students → record scores → calculate averages → assign grades → print reports."),
        h("Pseudocode"),
        code("FUNCTION find_largest(numbers)\n    largest ← first number\n    FOR each number in numbers\n        IF number > largest THEN\n            largest ← number\n    RETURN largest", { run: false }),
        h("Flowcharts"),
        flow("Flowchart: find the largest number", [
          ["start", "Start"],
          ["io", "Input a list of numbers"],
          ["process", "largest = first number"],
          ["decision", "Any numbers left?", "No: go to Output · Yes: take the next number"],
          ["decision", "number > largest?", "Yes: largest = number · then loop back"],
          ["io", "Output largest"],
          ["end", "End"],
        ]),
        code(py`
def find_largest(numbers):
    largest = numbers[0]
    for n in numbers:
        if n > largest:
            largest = n
    return largest

print(find_largest([12, 45, 7, 33]))
`),
        h("Problem-solving strategies"),
        list(
          "**Understand** the problem; restate it; list inputs, outputs and edge cases",
          "**Work small examples by hand** before coding",
          "**Brute force first**: a simple correct solution, then improve it",
          "**Divide and conquer**: split the problem in halves (binary search, merge sort)",
          "**Use the right data structure**: a dictionary or set often turns a slow search into an instant lookup",
          "**Look for patterns** you've seen before",
          "**Test** normal cases, edge cases and large inputs",
        ),
      ],
      tasks: [
        rank("Put the problem-solving steps in a sensible order.", { A: "Write the code", B: "Understand the problem and examples", C: "Plan with pseudocode", D: "Test with edge cases" }, ["B", "C", "A", "D"]),
        codeTask({
          q: "Decompose and solve: write `report(scores)` that takes a dict of name → list of scores and returns a dict of name → average rounded to 1 decimal. (Steps: loop through students → average each list → store.)",
          starter: py`
def report(scores):
    result = {}
    return result
`,
          hint: "for name, s in scores.items(): result[name] = round(sum(s) / len(s), 1)",
          solution: py`
def report(scores):
    result = {}
    for name, s in scores.items():
        result[name] = round(sum(s) / len(s), 1)
    return result
`,
          tests: [test("Averages", py`assert report({"Ada": [80, 90], "Bola": [70, 75, 77]}) == {"Ada": 85.0, "Bola": 74.0}`)],
        }),
      ],
    },
    {
      id: "py-search-sort",
      title: "Searching, Sorting and Recursion",
      summary: "Linear search, binary search, bubble sort, selection sort, insertion sort, merge sort, quick sort and recursion.",
      roles: ["Software developer"],
      minutes: 35,
      blocks: [
        h("Linear search"),
        p("Check each item one by one until you find the target. Works on any list. Slow for big lists."),
        code(py`
def linear_search(items, target):
    for i, item in enumerate(items):
        if item == target:
            return i
    return -1

print(linear_search([5, 3, 8, 1], 8))
`),
        h("Binary search"),
        p("For a **sorted** list: look at the middle; if the target is bigger, discard the left half, otherwise the right half. Repeat. 1,000,000 items need only about 20 steps."),
        code(py`
def binary_search(items, target):
    low, high = 0, len(items) - 1
    while low <= high:
        mid = (low + high) // 2
        if items[mid] == target:
            return mid
        elif items[mid] < target:
            low = mid + 1
        else:
            high = mid - 1
    return -1

print(binary_search([1, 3, 5, 7, 9, 11], 9))
`),
        h("Bubble sort"),
        p("Repeatedly swap neighbouring items that are in the wrong order. Big values *bubble* to the end. Simple but slow."),
        code(py`
def bubble_sort(a):
    a = a[:]
    for i in range(len(a)):
        for j in range(len(a) - 1 - i):
            if a[j] > a[j + 1]:
                a[j], a[j + 1] = a[j + 1], a[j]
    return a

print(bubble_sort([5, 2, 9, 1, 5, 6]))
`),
        h("Selection sort"),
        p("Find the smallest remaining item and move it to the front, then repeat for the rest."),
        code(py`
def selection_sort(a):
    a = a[:]
    for i in range(len(a)):
        smallest = min(range(i, len(a)), key=lambda k: a[k])
        a[i], a[smallest] = a[smallest], a[i]
    return a

print(selection_sort([64, 25, 12, 22, 11]))
`),
        h("Insertion sort"),
        p("Build a sorted section one item at a time, inserting each new item into its correct place, like sorting playing cards in your hand. Fast for nearly-sorted data."),
        code(py`
def insertion_sort(a):
    a = a[:]
    for i in range(1, len(a)):
        key = a[i]
        j = i - 1
        while j >= 0 and a[j] > key:
            a[j + 1] = a[j]
            j -= 1
        a[j + 1] = key
    return a

print(insertion_sort([12, 11, 13, 5, 6]))
`),
        h("Recursion"),
        p("A function that calls itself on a smaller version of the problem, with a **base case** to stop. Merge sort and quick sort are naturally recursive."),
        h("Merge sort"),
        p("**Divide and conquer**: split the list in half, sort each half (recursively), then **merge** the two sorted halves. Always O(n log n)."),
        code(py`
def merge_sort(a):
    if len(a) <= 1:                 # base case
        return a
    mid = len(a) // 2
    left, right = merge_sort(a[:mid]), merge_sort(a[mid:])
    merged, i, j = [], 0, 0
    while i < len(left) and j < len(right):
        if left[i] <= right[j]:
            merged.append(left[i]); i += 1
        else:
            merged.append(right[j]); j += 1
    return merged + left[i:] + right[j:]

print(merge_sort([38, 27, 43, 3, 9, 82, 10]))
`),
        h("Quick sort"),
        p("Pick a **pivot**, put smaller items to its left and bigger to its right, then sort each side recursively. Very fast on average."),
        code(py`
def quick_sort(a):
    if len(a) <= 1:
        return a
    pivot = a[len(a) // 2]
    return (quick_sort([x for x in a if x < pivot])
            + [x for x in a if x == pivot]
            + quick_sort([x for x in a if x > pivot]))

print(quick_sort([3, 6, 8, 10, 1, 2, 1]))
`),
        tip("In real projects, use Python's built-in `sorted()` and `.sort()` (Timsort, very fast). Learn these algorithms to understand how sorting works and for job interviews."),
      ],
      tasks: [
        label("Which algorithm is described?", ["Binary search", "Bubble sort", "Insertion sort", "Merge sort", "Quick sort"], [
          ["Repeatedly halve a sorted list to find a target", "Binary search"],
          ["Swap neighbours that are out of order, again and again", "Bubble sort"],
          ["Insert each item into its place in a growing sorted section", "Insertion sort"],
          ["Split in halves, sort each, then merge them", "Merge sort"],
          ["Choose a pivot, partition smaller/bigger, recurse", "Quick sort"],
        ]),
        codeTask({
          q: "Implement `binary_search(items, target)` for a sorted list. Return the index, or -1 if not found.",
          starter: py`
def binary_search(items, target):
    low, high = 0, len(items) - 1
    return -1
`,
          hint: "while low <= high: mid = (low + high) // 2; compare items[mid] with target and move low or high.",
          solution: py`
def binary_search(items, target):
    low, high = 0, len(items) - 1
    while low <= high:
        mid = (low + high) // 2
        if items[mid] == target:
            return mid
        elif items[mid] < target:
            low = mid + 1
        else:
            high = mid - 1
    return -1
`,
          tests: [test("Finds 9", py`assert binary_search([1, 3, 5, 7, 9, 11], 9) == 4`), test("Missing gives -1", py`assert binary_search([1, 3, 5], 4) == -1`), test("Big list", py`assert binary_search(list(range(1000000)), 765432) == 765432`)],
        }),
        codeTask({
          q: "Implement `bubble_sort(a)` that returns a new sorted list (don't use `sorted()` or `.sort()`).",
          starter: py`
def bubble_sort(a):
    a = a[:]
    return a
`,
          hint: "Two loops: for i in range(len(a)): for j in range(len(a) - 1 - i): swap if a[j] > a[j + 1]",
          solution: py`
def bubble_sort(a):
    a = a[:]
    for i in range(len(a)):
        for j in range(len(a) - 1 - i):
            if a[j] > a[j + 1]:
                a[j], a[j + 1] = a[j + 1], a[j]
    return a
`,
          tests: [test("Sorts", py`assert bubble_sort([5, 2, 9, 1, 5, 6]) == [1, 2, 5, 5, 6, 9]`), test("Empty list", py`assert bubble_sort([]) == []`)],
        }),
        codeTask({
          q: "Write a recursive `fibonacci(n)` that returns the n-th Fibonacci number (0, 1, 1, 2, 3, 5, 8…; fibonacci(0) = 0, fibonacci(1) = 1).",
          starter: py`
def fibonacci(n):
    pass
`,
          hint: "if n < 2: return n; return fibonacci(n - 1) + fibonacci(n - 2)",
          solution: py`
def fibonacci(n):
    if n < 2:
        return n
    return fibonacci(n - 1) + fibonacci(n - 2)
`,
          tests: [test("fib(10) is 55", py`assert fibonacci(10) == 55`), test("base cases", py`assert fibonacci(0) == 0 and fibonacci(1) == 1`)],
        }),
      ],
    },
    {
      id: "py-data-structures",
      title: "Stacks, Queues, Linked Lists, Trees, Graphs and Hash Tables",
      summary: "How the classic data structures work and how to build them in Python.",
      roles: ["Software developer"],
      minutes: 35,
      blocks: [
        h("Stacks"),
        p("A **stack** is **Last In, First Out (LIFO)**, like a pile of plates. Used for *undo*, browser *back* buttons and checking brackets. In Python, use a list with `append()` and `pop()`."),
        code(py`
stack = []
stack.append("page1"); stack.append("page2"); stack.append("page3")
print(stack.pop())    # page3: the last one in comes out first
print(stack)
`),
        h("Queues"),
        p("A **queue** is **First In, First Out (FIFO)**, like people waiting at a bank. Used for print jobs, customer support tickets, and task scheduling. Use `collections.deque`."),
        code(py`
from collections import deque
queue = deque()
queue.append("customer 1"); queue.append("customer 2"); queue.append("customer 3")
print(queue.popleft())   # customer 1 is served first
print(list(queue))
`),
        h("Linked lists"),
        p("A **linked list** is a chain of **nodes**; each node holds a value and a link to the next node. Adding at the front is instant, but finding the n-th item means walking the chain."),
        code(py`
class Node:
    def __init__(self, value, next=None):
        self.value = value
        self.next = next

head = Node("A", Node("B", Node("C")))    # A -> B -> C
node = head
while node:
    print(node.value, end=" -> ")
    node = node.next
print("None")
`),
        h("Trees"),
        p("A **tree** has a **root** node and **children**, like a family tree or folders on a computer. A **binary search tree (BST)** keeps smaller values on the left and bigger on the right, so searching is fast."),
        code(py`
class TreeNode:
    def __init__(self, value):
        self.value, self.left, self.right = value, None, None

def insert(root, value):
    if root is None:
        return TreeNode(value)
    if value < root.value:
        root.left = insert(root.left, value)
    else:
        root.right = insert(root.right, value)
    return root

def in_order(root):          # visits values in sorted order
    return in_order(root.left) + [root.value] + in_order(root.right) if root else []

root = None
for v in [50, 30, 70, 20, 40, 60]:
    root = insert(root, v)
print(in_order(root))
`),
        h("Graphs"),
        p("A **graph** is a set of **nodes** connected by **edges**, like cities and roads, or people and friendships. Store it as a dictionary of neighbours (an *adjacency list*). **Breadth-first search (BFS)** finds the shortest route in steps."),
        code(py`
from collections import deque

roads = {
    "Lagos": ["Ibadan", "Abeokuta"],
    "Ibadan": ["Lagos", "Ogbomoso"],
    "Abeokuta": ["Lagos"],
    "Ogbomoso": ["Ibadan", "Ilorin"],
    "Ilorin": ["Ogbomoso"],
}

def shortest_path(graph, start, goal):
    queue, seen = deque([[start]]), {start}
    while queue:
        path = queue.popleft()
        if path[-1] == goal:
            return path
        for nxt in graph[path[-1]]:
            if nxt not in seen:
                seen.add(nxt)
                queue.append(path + [nxt])

print(shortest_path(roads, "Lagos", "Ilorin"))
`),
        h("Hash tables"),
        p("A **hash table** turns a key into an index with a **hash function**, so lookups are almost instant (O(1)). Python's `dict` and `set` are hash tables. That's why `key in my_dict` is fast even with millions of entries."),
        code(py`
print(hash("python") % 10)    # where a simple 10-slot table would store "python"
phonebook = {"Ada": "0801", "Bola": "0802"}
print(phonebook["Bola"])       # instant lookup
`),
      ],
      tasks: [
        label("Which data structure fits best?", ["Stack", "Queue", "Tree", "Graph", "Hash table (dict)"], [
          ["An Undo button", "Stack"],
          ["Customers waiting to be served in order", "Queue"],
          ["Folders inside folders", "Tree"],
          ["Cities connected by roads", "Graph"],
          ["Look up a phone number by name instantly", "Hash table (dict)"],
        ]),
        codeTask({
          q: "Use a stack to write `balanced(text)` that returns `True` if every bracket `(`, `[`, `{` is closed in the right order, e.g. `\"(a[b]{c})\"` → True, `\"(]\"` → False.",
          starter: py`
def balanced(text):
    stack = []
    pairs = {")": "(", "]": "[", "}": "{"}
    return True
`,
          hint: "Push opening brackets. On a closing bracket, if the stack is empty or stack.pop() != pairs[ch], return False. At the end return not stack.",
          solution: py`
def balanced(text):
    stack = []
    pairs = {")": "(", "]": "[", "}": "{"}
    for ch in text:
        if ch in "([{":
            stack.append(ch)
        elif ch in pairs:
            if not stack or stack.pop() != pairs[ch]:
                return False
    return not stack
`,
          tests: [test("Balanced", py`assert balanced("(a[b]{c})") is True`), test("Wrong order", py`assert balanced("(]") is False`), test("Unclosed", py`assert balanced("((") is False`)],
        }),
        codeTask({
          q: "Use a queue (`deque`) to write `serve(customers, n)` that serves the first n customers in order and returns `(served, still_waiting)` as two lists.",
          starter: py`
from collections import deque

def serve(customers, n):
    queue = deque(customers)
    served = []
    return served, list(queue)
`,
          hint: "for _ in range(min(n, len(queue))): served.append(queue.popleft())",
          solution: py`
from collections import deque

def serve(customers, n):
    queue = deque(customers)
    served = []
    for _ in range(min(n, len(queue))):
        served.append(queue.popleft())
    return served, list(queue)
`,
          tests: [test("Serves in order", py`assert serve(["A", "B", "C", "D"], 2) == (["A", "B"], ["C", "D"])`), test("n bigger than queue", py`assert serve(["A"], 5) == (["A"], [])`)],
        }),
      ],
    },
    {
      id: "py-big-o",
      title: "Big O Notation: Time and Space Complexity",
      summary: "Big O notation, time complexity, space complexity, and comparing algorithms.",
      roles: ["Software developer"],
      minutes: 20,
      blocks: [
        h("Big O notation"),
        p("**Big O** describes how an algorithm's work grows as the input gets bigger. It ignores small details and focuses on the trend."),
        list(
          "**O(1)** constant: same time for any size. Dictionary lookup, list index.",
          "**O(log n)** logarithmic: halves the problem each step. Binary search.",
          "**O(n)** linear: one pass over the data. Linear search, sum of a list.",
          "**O(n log n)**: merge sort, quick sort (average), Python's `sorted()`.",
          "**O(n²)** quadratic: a loop inside a loop. Bubble, selection, insertion sort.",
          "**O(2ⁿ)** exponential: doubles with each extra item. Naive recursive Fibonacci.",
        ),
        h("Time complexity"),
        p("How the **number of steps** grows. Let's measure it:"),
        code(py`
import time

nums = list(range(2_000_000))
lookup = set(nums)

start = time.perf_counter()
1_999_999 in nums              # O(n): checks items one by one
t_list = time.perf_counter() - start

start = time.perf_counter()
1_999_999 in lookup            # O(1): hash table
t_set = time.perf_counter() - start

print(f"list: {t_list:.5f}s   set: {t_set:.7f}s")
`),
        h("Space complexity"),
        p("How much **extra memory** an algorithm needs. Creating a copy of a list is O(n) space; swapping two values in place is O(1). Merge sort uses O(n) extra space; quick sort can sort almost in place."),
        h("Comparing algorithms"),
        list("For 1,000,000 items: O(log n) ≈ 20 steps, O(n) = 1,000,000 steps, O(n²) = 1,000,000,000,000 steps", "Choosing the right data structure is often the biggest speed-up", "Fast code on 100 items can be unusable on 1,000,000"),
      ],
      tasks: [
        label("What is the time complexity?", ["O(1)", "O(log n)", "O(n)", "O(n²)"], [
          ["Getting my_list[5]", "O(1)"],
          ["Binary search in a sorted list", "O(log n)"],
          ["Finding the largest value with one loop", "O(n)"],
          ["Comparing every item with every other item (loop in a loop)", "O(n²)"],
          ["Checking `key in my_dict`", "O(1)"],
        ]),
        choice("You need to check membership many times in a list of 5 million emails. What's the best improvement?", ["Use a faster computer", "Convert the list to a set first", "Sort it with bubble sort", "Use a while loop"], 1, "Set lookups are O(1) instead of O(n)."),
        codeTask({
          q: "This `has_duplicates` is O(n²). Rewrite it to be O(n) using a set.",
          starter: py`
def has_duplicates(items):
    for i in range(len(items)):
        for j in range(i + 1, len(items)):
            if items[i] == items[j]:
                return True
    return False
`,
          hint: "seen = set(); for x in items: if x in seen: return True; seen.add(x). Or: return len(set(items)) != len(items)",
          solution: py`
def has_duplicates(items):
    seen = set()
    for x in items:
        if x in seen:
            return True
        seen.add(x)
    return False
`,
          tests: [
            test("Finds duplicates", py`assert has_duplicates([1, 2, 3, 2]) is True and has_duplicates([1, 2, 3]) is False`),
            test("Fast on big input", py`
import time
t = time.perf_counter()
assert has_duplicates(list(range(6000))) is False
assert time.perf_counter() - t < 0.3, "Too slow: use a set"
`),
          ],
        }),
      ],
    },
  ],
};
