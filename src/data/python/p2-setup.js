import { py, p, h, list, tip, warn, code, test, choice, rank, label, codeTask } from "../helpers.js";

export default {
  id: "py-setup",
  title: "Setting Up Python and Your First Program",
  color: "blue",
  icon: "Code2",
  blurb: "Install Python and VS Code, learn the terminal, IDLE and Jupyter, then write and run your first program.",
  skills: [
    {
      id: "py-install",
      title: "Installing Python and VS Code",
      summary: "Download and install Python correctly, understand PATH, and set up Visual Studio Code.",
      roles: ["Every programmer"],
      minutes: 20,
      blocks: [
        h("Downloading Python from the official website"),
        list("Go to **python.org** → **Downloads**. The site detects your system (Windows or macOS) and offers the latest version (Python 3.x).", "Only download Python from **python.org** (or your system's official app store). Unofficial sites may contain malware.", "Always choose **Python 3**. Python 2 is old and no longer supported."),
        h("Installing Python correctly"),
        list(
          "**Windows**: run the installer. On the first screen, **tick “Add python.exe to PATH”**, then click **Install Now**.",
          "**macOS**: open the downloaded `.pkg` file and follow the steps.",
          "**Linux**: Python 3 is usually already installed. Check with `python3 --version`.",
          "**Check it worked**: open a terminal and type `python --version` (Windows) or `python3 --version` (Mac/Linux). You should see something like `Python 3.13.1`.",
        ),
        warn("The most common beginner problem on Windows is forgetting to tick **Add python.exe to PATH**. If `python` is “not recognized”, run the installer again, choose **Modify**, and enable it."),
        h("Understanding PATH"),
        p("**PATH** is a list of folders your computer searches when you type a command in the terminal. When Python's folder is on the PATH, you can type `python` from anywhere. If it isn't, the computer replies *“'python' is not recognized as an internal or external command”*."),
        h("Installing Visual Studio Code"),
        p("**Visual Studio Code (VS Code)** is a free code editor from Microsoft. It colours your code, spots mistakes and runs programs. Download it from **code.visualstudio.com** and install it with the default options (on Windows, ticking “Add to PATH” and “Open with Code” is handy)."),
        h("Installing the Python extension"),
        list("Open VS Code → click the **Extensions** icon on the left (four squares) or press `Ctrl+Shift+X`.", "Search **Python** and install the one published by **Microsoft**.", "It adds code completion, error checking, and a ▶ **Run** button for Python files.", "Press `Ctrl+Shift+P` → **Python: Select Interpreter** → choose your installed Python 3."),
        h("Understanding the Python interpreter"),
        p("The **Python interpreter** is the program that reads your Python code and runs it. When you installed Python, you installed the interpreter. You can use it two ways:"),
        list("**Interactive mode (the REPL)**: type `python` in a terminal and you get a `>>>` prompt. Type one line, press Enter, see the result immediately. Type `exit()` to leave.", "**Script mode**: write many lines in a `.py` file and run the whole file."),
        code(`>>> 2 + 3
5
>>> print("Hi")
Hi
>>> exit()`, { run: false }),
      ],
      tasks: [
        choice("Where should you download Python from?", ["Any website that offers it free", "python.org, the official website", "A link sent on WhatsApp", "A file-sharing site"], 1, "The official site is safe and always has the latest version."),
        choice("On Windows you type `python` and get “'python' is not recognized…”. What is the most likely cause?", ["Your keyboard is broken", "Python isn't on the PATH (the 'Add python.exe to PATH' box wasn't ticked)", "You need the internet", "Python only works on Mac"], 1, "Re-run the installer, choose Modify, and enable adding Python to PATH."),
        rank("Put the setup steps in order.", {
          A: "Install the Python extension in VS Code",
          B: "Download Python from python.org",
          C: "Install Python (tick Add to PATH)",
          D: "Install Visual Studio Code",
        }, ["B", "C", "D", "A"], "Python first, then the editor, then the extension that connects them."),
        label("Interactive mode or script mode?", ["Interactive mode (>>>)", "Script mode (.py file)"], [
          ["Type one line and see the result immediately", "Interactive mode (>>>)"],
          ["Write a 50-line program and save it to run again later", "Script mode (.py file)"],
          ["Quickly check what 7 * 8 is", "Interactive mode (>>>)"],
        ]),
      ],
    },
    {
      id: "py-running",
      title: "Terminal, IDLE, Jupyter and Running Scripts",
      summary: "Open the terminal and Command Prompt, run Python scripts, use IDLE and Jupyter Notebook, and create .py files.",
      roles: ["Every programmer"],
      minutes: 20,
      blocks: [
        h("Opening the terminal"),
        p("The **terminal** (also called the command line or shell) lets you control your computer by typing commands instead of clicking."),
        list("**Windows**: press the Windows key, type `cmd` (Command Prompt) or `PowerShell`, press Enter.", "**macOS**: press `Cmd+Space`, type `Terminal`, press Enter.", "**VS Code**: menu **Terminal → New Terminal** (or `` Ctrl+` ``) opens one inside the editor."),
        h("Understanding Command Prompt"),
        p("**Command Prompt** (`cmd`) is Windows' classic terminal. The text before the cursor, e.g. `C:\\Users\\Ada>`, shows which folder you are in. Useful commands:"),
        code(`cd Documents        (change directory: go into a folder)
cd ..               (go up one folder)
dir                 (list files; on Mac/Linux use: ls)
mkdir my_python     (make a new folder)
cls                 (clear the screen; on Mac/Linux use: clear)
python --version    (check Python is installed)`, { run: false }),
        h("Creating your first Python file"),
        list("In VS Code: **File → Open Folder** and open (or create) a folder such as `my_python`.", "**File → New File**, then save it with a name ending in **`.py`**, e.g. `hello.py`.", "The **.py** extension tells the computer and VS Code that this is a Python file. Without it, you get no colours and the Run button won't work.", "Use simple file names: lowercase, no spaces (use underscores), e.g. `first_program.py`."),
        h("Running Python scripts"),
        p("There are two common ways to run a file:"),
        list("In VS Code, click the **▶ Run** button at the top-right of the editor.", "In the terminal, go to the file's folder and type the command below."),
        code(`cd my_python
python hello.py       (Windows)
python3 hello.py      (Mac/Linux)`, { run: false }),
        h("Using Python IDLE"),
        p("**IDLE** comes free with Python. It is a simple editor and interactive shell, good for first steps. Open it from the Start menu (search “IDLE”). The window with `>>>` is the shell; **File → New File** opens an editor; press **F5** to run your file."),
        h("Understanding Jupyter Notebook"),
        p("**Jupyter Notebook** mixes code, results, charts and notes in one document made of **cells**. You run one cell at a time (`Shift+Enter`). It's popular in **data science and AI**. Install with `pip install notebook` and start it with `jupyter notebook`, or open `.ipynb` files directly in VS Code. Google Colab is a free online version."),
        tip("In this course you can run Python right in your browser, but install Python and VS Code too. Employers expect you to work in a real setup."),
      ],
      tasks: [
        choice("Which file name is correct for a Python program?", ["hello.txt", "hello.py", "hello.docx", "hello python"], 1, "Python files end with .py."),
        choice("Your file `hello.py` is in the folder `my_python`. In the terminal, what do you type to run it (Windows)?", ["run hello", "cd my_python, then python hello.py", "open hello.py", "python my_python"], 1, "Move into the folder with cd, then ask Python to run the file."),
        label("Match the tool to its description.", ["VS Code", "IDLE", "Jupyter Notebook", "Command Prompt"], [
          ["Free editor from Microsoft with extensions and a Run button", "VS Code"],
          ["Simple editor and shell that comes with Python", "IDLE"],
          ["Runs code in cells with results and charts, popular for data science", "Jupyter Notebook"],
          ["Windows' classic text command window", "Command Prompt"],
        ]),
        label("What does each terminal command do?", ["Change folder", "List files", "Make a folder", "Check Python version"], [
          ["cd Documents", "Change folder"],
          ["dir", "List files"],
          ["mkdir projects", "Make a folder"],
          ["python --version", "Check Python version"],
        ]),
      ],
    },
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
