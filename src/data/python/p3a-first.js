import { py, p, h, list, tip, code, test, label, codeTask } from "../helpers.js";

export default {
  id: "py-first",
  syllabus: 3,
  title: "Your First Python Program",
  color: "teal",
  icon: "Code2",
  blurb: "Write, save and run Hello, World! and understand every part of it.",
  skills: [
    {
      id: "py-first-program",
      title: "Your First Python Program",
      summary: "Write, save and run Hello, World! and understand every part of it.",
      roles: ["Every programmer"],
      minutes: 10,
      blocks: [
        p("Every programmer's first program displays **Hello, World!**. Press **Run**:"),
        code(py`
print("Hello, World!")
`),
        h("Explanation"),
        list(
          "`print()` is a Python **function**: a built-in command that does a job. Its job is to display something on the screen.",
          "`\"Hello, World!\"` is the **text** being displayed. Text in quotes is called a **string**.",
          "The program displays the message on the screen.",
        ),
        p("The brackets `( )` hold what you give to the function. You can print several things, and numbers too:"),
        code(py`
print("My name is Ada")
print("I am learning Python")
print(10 + 5)
print("Total:", 10 + 5)
`),
        h("Common first mistakes"),
        list("`Print(\"Hi\")`: capital P. Python is **case-sensitive**, so it must be `print`.", "`print(\"Hi)`: missing closing quote gives a `SyntaxError`.", "`print \"Hi\"`: missing brackets (that was Python 2)."),
        tip("To do this on your own computer: create `hello.py` in VS Code, type the line, save, and click ▶ Run. You've just run your first program!"),
      ],
      tasks: [
        codeTask({
          q: "Write a program that prints exactly `Hello, World!`",
          starter: py`
# Write your first program here
`,
          hint: 'print("Hello, World!")',
          solution: py`
print("Hello, World!")
`,
          tests: [test("Prints Hello, World!", py`assert __output__.strip() == "Hello, World!", f"Your program printed: {__output__!r}"`)],
        }),
        codeTask({
          q: "Print three lines: your name, the city you live in, and why you want to learn Python. (Any text is fine, but there must be 3 lines.)",
          starter: py`
print("My name is ...")
`,
          hint: "Use print() three times, once for each line.",
          solution: py`
print("My name is Ada")
print("I live in Lagos")
print("I want to build AI tools")
`,
          tests: [test("Three lines printed", py`
lines = [l for l in __output__.split("\n") if l.strip()]
assert len(lines) == 3, f"Expected 3 lines, got {len(lines)}"
assert "..." not in __output__, "Replace the ... with your own text"
`)],
        }),
        label("Will each line work, or cause an error?", ["Works", "Error"], [
          ['print("Hello")', "Works"],
          ['Print("Hello")', "Error"],
          ['print("Hello)', "Error"],
          ["print(5 + 5)", "Works"],
        ], "Python is case-sensitive and quotes must be closed."),
      ],
    },
  ],
};
