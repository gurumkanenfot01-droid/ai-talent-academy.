// Turns a line of Python (or SQL) into a short, simple English explanation.
// Rule-based, so it works for every example in the course. Lessons can still
// give their own wording for any line with `explain: { 3: "..." }`.

const c = (s) => "`" + s.trim() + "`";
const strip = (s) => s.trim().replace(/:$/, "").trim();

function describeValue(v) {
  v = v.trim();
  if (/^-?\d+$/.test(v.replace(/_/g, ""))) return `the whole number ${v}`;
  if (/^-?\d*\.\d+$/.test(v)) return `the decimal number ${v}`;
  if (/^[rbuf]?["']/.test(v)) {
    if (/^f["']/.test(v)) return `the text ${c(v)}, with the {…} parts filled in from variables`;
    return `the text ${c(v)}`;
  }
  if (v === "True" || v === "False") return `${c(v)} (a yes/no value)`;
  if (v === "None") return `${c("None")}, which means “nothing yet”`;
  if (v.startsWith("[") && v.includes(" for ")) return `a new list built from ${c(v)} (a list comprehension)`;
  if (v.startsWith("{") && v.includes(" for ")) return `a new collection built from ${c(v)} (a comprehension)`;
  if (v === "[]") return "an empty list (an empty row of slots)";
  if (v === "{}") return "an empty dictionary";
  if (v.startsWith("[")) return `a list (a row of items in order): ${c(v)}`;
  if (v.startsWith("{") && v.includes(":")) return `a dictionary (labels with values): ${c(v)}`;
  if (v.startsWith("{")) return `a set (unique items): ${c(v)}`;
  if (v.startsWith("(")) return `a tuple (a fixed group of values): ${c(v)}`;
  let m;
  if ((m = v.match(/^int\((input\((.*)\))\)$/))) return `the answer the user types (after asking ${m[2] || "them"}), turned into a whole number`;
  if ((m = v.match(/^float\((input\((.*)\))\)$/))) return `the answer the user types (after asking ${m[2] || "them"}), turned into a decimal number`;
  if ((m = v.match(/^input\((.*)\)$/))) return `whatever the user types${m[1] ? ` after seeing ${c(m[1])}` : ""} (always text)`;
  if ((m = v.match(/^open\((.*)\)$/))) return `an open file (${c(m[1])})`;
  if ((m = v.match(/^lambda (.*?):(.*)$/))) return `a tiny one-line function that takes ${c(m[1])} and gives back ${c(m[2])}`;
  if ((m = v.match(/^([A-Z]\w*)\((.*)\)$/))) return `a new ${m[1]} object made from the ${m[1]} blueprint${m[2] ? ` with ${c(m[2])}` : ""}`;
  if ((m = v.match(/^([\w.]+)\((.*)\)$/))) return `the result of running ${c(v)}`;
  if (/[+\-*/%]/.test(v)) return `the answer to ${c(v)}`;
  return c(v);
}

const BUILTIN = {
  len: "counts how many items (or characters) there are",
  sum: "adds all the numbers together",
  max: "finds the biggest value",
  min: "finds the smallest value",
  sorted: "makes a sorted copy",
  range: "makes a sequence of numbers",
  int: "turns the value into a whole number",
  float: "turns the value into a decimal number",
  str: "turns the value into text",
  type: "tells you what type of value it is",
  round: "rounds the number",
  abs: "removes the minus sign",
  list: "turns the value into a list",
};

const METHOD = {
  append: (o, a) => `Add ${c(a)} to the end of the list ${c(o)}.`,
  insert: (o, a) => `Insert into the list ${c(o)} at a position: ${c(a)}.`,
  remove: (o, a) => `Remove ${c(a)} from ${c(o)}.`,
  pop: (o, a) => `Take an item out of ${c(o)}${a ? ` (position ${a})` : " (the last one)"}.`,
  sort: (o) => `Sort the list ${c(o)} in place (it changes).`,
  reverse: (o) => `Reverse the order of ${c(o)}.`,
  update: (o, a) => `Add or change entries in the dictionary ${c(o)} using ${c(a)}.`,
  add: (o, a) => `Add ${c(a)} to the set ${c(o)}.`,
  write: (o, a) => `Write ${c(a)} into the file ${c(o)}.`,
  read: (o) => `Read everything in the file ${c(o)}.`,
  close: (o) => `Close the file ${c(o)} (finish using it).`,
  execute: (o, a) => `Send this SQL to the database: ${c(a)}.`,
  commit: () => "Save (commit) the database changes for good.",
  fetchall: () => "Get all the rows the query found.",
  connect: (o, a) => `Connect to the database ${c(a)}.`,
};

export function explainPython(raw) {
  // Keep the author's own "# note" and add it to the explanation.
  const cm = raw.match(/^(.*?\S.*?)\s+#\s*(.+)$/);
  if (cm && !/["'][^"']*#/.test(cm[1] + "#")) {
    const base = explainPythonCore(cm[1]);
    return base.startsWith("Python runs this instruction") ? `${c(cm[1])}: ${cm[2]}.` : `${base} (Note: ${cm[2]})`;
  }
  return explainPythonCore(raw);
}

function explainPythonCore(raw) {
  const line = raw.replace(/\s+#.*$/, (m) => (/(["']).*#.*\1/.test(raw) ? m : "")).trimEnd();
  const t = line.trim();
  const indent = raw.match(/^\s*/)[0].length;
  const inside = indent ? " (It's indented, so it belongs to the block above.)" : "";
  let m;
  if (!t) return null;
  if (t.startsWith("#")) return `A comment: a note for humans. Python skips it. It says: “${t.replace(/^#\s*/, "")}”`;
  if (/^("""|''')/.test(t)) return "A description in triple quotes (a docstring or note). It explains the code.";
  if ((m = t.match(/^import (.+)$/))) return `Bring in Python's ready-made toolbox ${c(m[1])} so we can use its tools.`;
  if ((m = t.match(/^from (\S+) import (.+)$/))) return `From the toolbox ${c(m[1])}, bring in just ${c(m[2])}.`;
  if ((m = t.match(/^def (\w+)\((.*?)\):\s*(\S.*)$/))) return `A short one-line function ${c(m[1])}${m[2] ? ` taking ${c(m[2])}` : ""}: when called it runs ${c(m[3])}.`;
  if ((m = t.match(/^(\w+): (\w[\w\[\], ]*)(?: = (.+))?$/))) return `A field called ${c(m[1])} that should hold a ${c(m[2])} value${m[3] ? ` (default ${c(m[3])})` : ""}.`;
  if ((m = t.match(/^def (\w+)\((.*)\)\s*(->.*)?:$/))) return `Create a function (a reusable mini-machine) called ${c(m[1])}${m[2] ? ` that takes ${c(m[2])} as input` : " that needs no input"}. The indented lines below are its steps. Nothing runs until the function is called.`;
  if ((m = t.match(/^class (\w+)(\((.*)\))?:$/))) return `Create a class (a blueprint) called ${c(m[1])}${m[3] ? `, based on ${c(m[3])}` : ""}. Objects will be built from this blueprint.`;
  if ((m = t.match(/^@(\S+)/))) return `A decorator: ${c(m[1])} adds extra behaviour to the function or class below.`;
  if (t === "return") return "Leave the function now." + inside;
  if ((m = t.match(/^return (.+)$/))) return `Finish the function and send this answer back to whoever called it: ${describeValue(m[1])}.`;
  if ((m = t.match(/^if (.+):$/))) return `Ask a yes/no question: is ${c(m[1])} true? If yes, run the indented lines below.${inside}`;
  if ((m = t.match(/^elif (.+):$/))) return `Otherwise, ask another question: is ${c(m[1])} true? If yes, run the lines below it.`;
  if (/^else:$/.test(t)) return "If none of the questions above were true, run the indented lines below instead.";
  if ((m = t.match(/^for (.+?) in range\((.+)\):$/))) {
    const args = m[2].split(",").map((s) => s.trim());
    const from = args.length > 1 ? args[0] : "0";
    const to = args.length > 1 ? args[1] : args[0];
    return `Repeat the indented lines for each number from ${from} up to (but not including) ${to}. Each time round, the current number is called ${c(m[1])}.${inside}`;
  }
  if ((m = t.match(/^for (.+?) in (.+):$/))) return `Repeat the indented lines once for each item in ${c(m[2])}. Each time round, the current item is called ${c(m[1])}.${inside}`;
  if ((m = t.match(/^while (.+):$/))) return m[1] === "True" ? "Repeat the indented lines forever, until a `break` stops the loop." : `Keep repeating the indented lines as long as ${c(m[1])} is true.${inside}`;
  if (t === "break") return "Stop the loop right now and jump to the code after it.";
  if (t === "continue") return "Skip the rest of this round of the loop and start the next round.";
  if (t === "pass") return "Do nothing. `pass` is just a placeholder.";
  if (t === "try:") return "Try the indented lines below. If an error happens, jump to the matching `except` instead of crashing.";
  if ((m = t.match(/^except\s*(.*?)(?: as (\w+))?:$/))) return `If ${m[1] ? `a ${c(m[1])} error` : "any error"} happened above, run the lines below instead of crashing${m[2] ? ` (the error message is stored in ${c(m[2])})` : ""}.`;
  if (t === "finally:") return "These lines always run at the end, error or not (good for cleaning up).";
  if ((m = t.match(/^with (.+?) as (\w+):$/))) return `Open ${c(m[1])} and call it ${c(m[2])} while the indented lines run. It's closed automatically afterwards.`;
  if ((m = t.match(/^raise (.+)$/))) return `Deliberately cause an error: ${c(m[1])}. This stops the program unless it's caught with try/except.`;
  if ((m = t.match(/^assert (.+?)(,.*)?$/))) return `Check that ${c(m[1])} is true. If it isn't, Python stops with an AssertionError.`;
  if ((m = t.match(/^match (.+):$/))) return `Look at ${c(m[1])} and compare it with each \`case\` below.`;
  if ((m = t.match(/^case (.+):$/))) return m[1].trim() === "_" ? "If none of the cases above matched, run this one (the catch-all)." : `If it matches ${c(m[1])}, run the lines below.`;
  if ((m = t.match(/^global (.+)$/))) return `Use the global (outside) variable ${c(m[1])} inside this function.`;
  if ((m = t.match(/^del (.+)$/))) return `Delete ${c(m[1])}.`;
  if ((m = t.match(/^print\((.*)\)$/))) {
    const a = m[1].trim();
    if (!a) return "Print an empty line.";
    return `Show ${describeValue(a.replace(/,\s*end=.*$/, ""))} on the screen.${a.includes("end=") ? " (end=… changes what goes at the end of the line.)" : ""}${inside}`;
  }
  if ((m = t.match(/^([\w.[\]"']+)\s*([+\-*/%]|\/\/|\*\*)=\s*(.+)$/))) {
    const op = { "+": "Add", "-": "Subtract", "*": "Multiply by", "/": "Divide by", "//": "Divide (whole number) by", "%": "Take the remainder after dividing by", "**": "Raise to the power" }[m[2]];
    return `${op} ${c(m[3])} ${m[2] === "+" ? "to" : m[2] === "-" ? "from" : "with"} what's already in ${c(m[1])}, and keep the new value in it.${inside}`;
  }
  if ((m = t.match(/^([\w, ]+?)\s*=\s*(?!=)(.+)$/)) && !t.startsWith("(")) {
    const names = m[1].trim();
    if (names.includes(",")) return `Unpack: store each value from ${c(m[2])} in its own box: ${c(names)}.${inside}`;
    if (/^[A-Z_0-9]+$/.test(names)) return `Create a constant (a value that shouldn't change) called ${c(names)} holding ${describeValue(m[2])}.${inside}`;
    return `Store ${describeValue(m[2])} in a box (variable) called ${c(names)}.${inside}`;
  }
  if ((m = t.match(/^(\w+)\.(\w+)\s*=\s*(.+)$/)) && m[1] !== "self") return `Set the ${c(m[2])} attribute of ${c(m[1])} to ${describeValue(m[3])}.${inside}`;
  if ((m = t.match(/^([\w.]+)\[(.+?)\]\s*=\s*(.+)$/))) return `Put ${describeValue(m[3])} into ${c(m[1])} at ${c(m[2])}.${inside}`;
  if ((m = t.match(/^self\.(\w+)\s*=\s*(.+)$/))) return `Give this object an attribute ${c(m[1])} set to ${describeValue(m[2])}.`;
  if ((m = t.match(/^([\w.\[\]"']+)\.(\w+)\((.*)\)$/))) {
    const f = METHOD[m[2]];
    if (f) return f(m[1], m[3]) + inside;
    return `Use the ${c(m[2])} tool (method) of ${c(m[1])}${m[3] ? ` with ${c(m[3])}` : ""}.${inside}`;
  }
  if ((m = t.match(/^(\w+)\((.*)\)$/))) {
    if (BUILTIN[m[1]]) return `Run ${c(m[1])}, which ${BUILTIN[m[1]]}.${inside}`;
    return `Call (run) the function ${c(m[1])}${m[2] ? ` and give it ${c(m[2])}` : ""}.${inside}`;
  }
  if (/^[)\]}]/.test(t)) return "This closes the brackets opened above.";
  if (/^["'\w]/.test(t) && t.endsWith(",")) return "One more item in the list/dictionary being written above.";
  return `Python runs this instruction: ${c(t)}.${inside}`;
}

export function explainSql(raw) {
  const t = raw.trim().replace(/;$/, "");
  const u = t.toUpperCase();
  let m;
  if (!t) return null;
  if (t.startsWith("--")) return `A comment: a note for humans. It says: “${t.replace(/^--\s*/, "")}”`;
  if ((m = t.match(/^SELECT (.+?)(?: FROM (\w+))?(?: (.*))?$/i))) {
    const cols = m[1].trim() === "*" ? "every column" : `the columns ${c(m[1])}`;
    return `Show ${cols}${m[2] ? ` from the ${c(m[2])} table` : ""}.${m[3] ? " " + explainSql(m[3]) : ""}`;
  }
  if ((m = t.match(/^FROM (\w+)(?: (\w+))?$/i))) return `Get the data from the ${c(m[1])} table${m[2] ? ` (called ${c(m[2])} for short)` : ""}.`;
  if ((m = t.match(/^(LEFT |INNER )?JOIN (\w+)(?: (\w+))? ON (.+)$/i))) return `Join in the ${c(m[2])} table${m[3] ? ` (${c(m[3])})` : ""}, matching rows where ${c(m[4])}.${m[1] && /LEFT/i.test(m[1]) ? " LEFT JOIN keeps every row from the first table, even without a match." : ""}`;
  if ((m = t.match(/^WHERE (.+)$/i))) return `Only keep rows where ${c(m[1])}.`;
  if ((m = t.match(/^GROUP BY (.+)$/i))) return `Put rows with the same ${c(m[1])} into groups, one result per group.`;
  if ((m = t.match(/^HAVING (.+)$/i))) return `Only keep groups where ${c(m[1])}.`;
  if ((m = t.match(/^ORDER BY (.+)$/i))) return `Sort the results by ${c(m[1])}${/DESC/i.test(m[1]) ? " (biggest first)" : ""}.`;
  if ((m = t.match(/^LIMIT (\d+)$/i))) return `Only show the first ${m[1]} rows.`;
  if (u.startsWith("INSERT INTO")) return `Add a new row of data: ${c(t)}.`;
  if (u.startsWith("UPDATE")) return `Change existing data: ${c(t)}.`;
  if (u.startsWith("DELETE")) return `Delete rows: ${c(t)}.`;
  if (u.startsWith("CREATE TABLE")) return "Create a new table with these columns.";
  return `SQL instruction: ${c(t)}.`;
}

// ---- terminal / Git / pip commands ----
const SHELL = [
  [/^git --version/, "Check that Git is installed (shows its version)."],
  [/^git config --global user\.name/, "Tell Git your name, so your commits show who made them (done once)."],
  [/^git config --global user\.email/, "Tell Git your email address (done once)."],
  [/^git init/, "Turn this folder into a Git repository, so Git starts tracking changes."],
  [/^git status/, "See which files have changed since the last commit."],
  [/^git add \.$/, "Stage every changed file, ready for the next commit."],
  [/^git add (.+)/, "Stage this file, ready for the next commit."],
  [/^git commit/, "Save a snapshot (commit) of the staged changes with a short message."],
  [/^git log/, "Show the history of commits."],
  [/^git remote add/, "Link this project to a repository on GitHub (called origin)."],
  [/^git push/, "Upload your commits to GitHub."],
  [/^git pull/, "Download new commits from GitHub and merge them into your copy."],
  [/^git clone/, "Copy a whole repository from GitHub to your computer."],
  [/^git branch/, "List the branches (separate lines of work)."],
  [/^git checkout -b/, "Create a new branch and switch to it."],
  [/^git checkout/, "Switch to another branch."],
  [/^git merge/, "Bring the changes from another branch into this one."],
  [/^pip install -r/, "Install every package listed in requirements.txt."],
  [/^pip install/, "Download and install a Python package from PyPI."],
  [/^pip uninstall/, "Remove an installed package."],
  [/^pip list/, "Show all installed packages."],
  [/^pip freeze/, "Save the list of installed packages into a file."],
  [/^python -m venv/, "Create a virtual environment: a private folder of packages for this project."],
  [/^(\.venv\\Scripts\\activate|source .*activate)/, "Switch on the virtual environment."],
  [/^deactivate/, "Switch off the virtual environment."],
  [/^python3? --version/, "Check which version of Python is installed."],
  [/^python3? (\S+\.py)/, "Run the Python program in this file."],
  [/^cd \.\./, "Go up one folder."],
  [/^cd /, "Change directory: move into that folder."],
  [/^mkdir /, "Make a new folder."],
  [/^(dir|ls)\b/, "List the files in this folder."],
  [/^(cls|clear)\b/, "Clear the screen."],
  [/^pyinstaller/, "Package the program into a stand-alone app."],
  [/^jupyter notebook/, "Start Jupyter Notebook in your browser."],
];
function explainShell(raw) {
  const t = raw.trim();
  if (!t) return null;
  const note = t.match(/\s{2,}(?:#\s*)?\(?(.+?)\)?$/);
  const cmd = note ? t.slice(0, note.index).trim() : t.replace(/\s+#.*$/, "");
  for (const [re, text] of SHELL) if (re.test(cmd)) return `Type this in the terminal: ${c(cmd)}. ${text}`;
  return note ? `Type ${c(cmd)} in the terminal: ${note[1]}.` : `Type this in the terminal: ${c(cmd)}.`;
}

// ---- pseudocode, the >>> shell, HTML and CSS ----
function explainPseudo(raw) {
  const t = raw.trim();
  let m;
  if (!t) return null;
  if (/^START$/i.test(t)) return "The algorithm begins here.";
  if (/^END$/i.test(t)) return "The algorithm stops here.";
  if ((m = t.match(/^INPUT (.+)/i))) return `Get ${m[1]} from the user.`;
  if ((m = t.match(/^OUTPUT (.+)/i))) return `Show ${m[1]} to the user.`;
  if ((m = t.match(/^IF (.+?) THEN/i))) return `Ask: is ${m[1]} true? If so, do the next step.`;
  if (/^ELSE/i.test(t)) return "Otherwise, do this instead.";
  if (/^END IF/i.test(t)) return "The end of the decision.";
  if ((m = t.match(/^FOR each (.+)/i))) return `Repeat for each ${m[1]}.`;
  if ((m = t.match(/^FUNCTION (.+)/i))) return `Start a function: ${m[1]}.`;
  if ((m = t.match(/^RETURN (.+)/i))) return `Give back ${m[1]}.`;
  if ((m = t.match(/^(\w+) ← (.+)/))) return `Store ${m[2]} in ${m[1]}.`;
  return `A plain-English step: ${t}`;
}
function explainRepl(raw) {
  const t = raw.trim();
  if (!t) return null;
  if (t.startsWith(">>>")) return `At the >>> prompt you type ${c(t.slice(3))} and press Enter.`;
  return `Python answers straight away: ${c(t)}.`;
}
const TAGS = { html: "the whole web page", head: "page information (not shown)", title: "the title on the browser tab", body: "everything visible on the page", h1: "a big main heading", h2: "a sub-heading", p: "a paragraph of text", a: "a link", ul: "a bullet list", li: "one item in a list", form: "a form the user can fill in", input: "a box to type in", button: "a button", strong: "bold text", link: "a link to the CSS style file", img: "an image", div: "a box to group things" };
function explainHtml(raw) {
  const t = raw.trim();
  let m;
  if (!t) return null;
  if (t.startsWith("<!DOCTYPE")) return "Tells the browser this is a modern HTML page.";
  if (t.startsWith("<!--")) return "A comment for humans; the browser ignores it.";
  if (t.startsWith("{%") || t.startsWith("{{")) return "A Jinja template instruction: Flask fills in or repeats this part with data.";
  if ((m = t.match(/^<\/(\w+)/))) return `Closes the <${m[1]}> section.`;
  if ((m = t.match(/^<(\w+)/))) return `<${m[1]}>: ${TAGS[m[1]] || "an HTML element"}.`;
  if ((m = t.match(/^([\w#.]+)\s*\{(.*)\}?/))) return `CSS: style every ${c(m[1])} element: ${m[2].replace("}", "").trim()}.`;
  return `Text or content shown on the page: ${c(t)}.`;
}

export function detectLang(code) {
  const lines = code.split("\n").map((l) => l.trim()).filter(Boolean);
  const first = lines[0] || "";
  if (/^(SELECT|INSERT|UPDATE|DELETE|CREATE TABLE|--)/i.test(first) && !/^\w+\s*=/.test(first)) return "sql";
  if (first.startsWith(">>>")) return "repl";
  if (/^(<|[\w#.]+\s*\{)/.test(first)) return "html";
  if (lines.some((l) => /^[├└│]/.test(l))) return "tree";
  if (/^(START|FUNCTION)\b/.test(first)) return "pseudo";
  if (lines.every((l) => /^(git|pip|python3?|cd|mkdir|dir|ls|cls|clear|source|\.venv|deactivate|pyinstaller|jupyter)\b|^\.venv/.test(l))) return "shell";
  return "python";
}

export function explainLines(code, lang = "auto", overrides = {}) {
  if (lang === "auto" || lang === "python") lang = detectLang(code);
  const fn = { tree: (l) => (l.trim() ? `A file or folder in the project: ${c(l.replace(/[├└│─\s]+/, "").replace(/\s+#.*/, ""))}${l.includes("#") ? ` (${l.split("#")[1].trim()})` : ""}.` : null), sql: explainSql, shell: explainShell, pseudo: explainPseudo, repl: explainRepl, html: explainHtml }[lang] || explainPython;
  let inTriple = false;
  return code.split("\n").map((line, i) => {
    if (overrides[i + 1]) return { line, text: overrides[i + 1] };
    if (!line.trim()) return { line, text: null };
    if (lang === "python") {
      const quotes = (line.match(/"""|\'\'\'/g) || []).length;
      if (inTriple) {
        if (quotes % 2 === 1) inTriple = false;
        return { line, text: "Part of the multi-line text started above." };
      }
      if (quotes % 2 === 1) inTriple = true;
    }
    return { line, text: fn(line) };
  });
}

// Narration for one step of the "Watch it run" player.
export function narrate(step, code, prev) {
  const line = code.split("\n")[step.line - 1] || "";
  if (step.event === "return") {
    const where = step.frames[step.frames.length - 1]?.[0];
    if (where === "Main program") return "The program has finished. Look at the output below!";
    return `The function ${where} is finished and gives back ${step.extra}.`;
  }
  if (step.event === "exception") return `Uh-oh! An error happened on line ${step.line}: ${step.extra}`;
  let text = explainPython(line) || "";
  const t = line.trim();
  // Jumped into a function?
  if (prev && step.frames.length > prev.frames.length) {
    const [fname, vars] = step.frames[step.frames.length - 1];
    const args = vars.map(([k, v]) => `${k} = ${v}`).join(", ");
    text = `Jump inside ${fname}${args ? ` with ${args}` : ""}. ${text}`;
  } else if (prev && step.line < prev.line && /^(for|while)\b/.test(t)) {
    text = `Back to the top of the loop! ${/^for/.test(t) ? "Is there another item? If yes, go round again; if not, the loop ends." : "Check the condition again."}`;
  }
  // Mention a variable that just changed, if any
  if (prev) {
    const before = Object.fromEntries((prev.frames.at(-1)?.[1] || []).map(([k, v]) => [k, v]));
    const now = step.frames.at(-1)?.[1] || [];
    const changed = now.filter(([k, v]) => before[k] !== undefined && before[k] !== v).map(([k, v]) => `${k} is now ${v}`);
    if (changed.length) text = `(${changed.join(", ")}.) ` + text;
  }
  return `Line ${step.line}: ${text}`;
}
