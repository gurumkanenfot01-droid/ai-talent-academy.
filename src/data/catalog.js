import p1 from "./parts/p1-annotation.js";
import p2 from "./parts/p2-evaluation.js";
import p3 from "./parts/p3-writing.js";
import p4 from "./parts/p4-expertise.js";
import p5 from "./parts/p5-coding.js";
import p6 from "./parts/p6-data.js";
import p7 from "./parts/p7-ai-dev.js";
import p8 from "./parts/p8-professional.js";
import p9 from "./parts/p9-specialist.js";
import py0 from "./python/p0-ai-python.js";
import py0b from "./python/p0b-ai-basics.js";
import py1 from "./python/p1-intro.js";
import py2 from "./python/p2-setup.js";
import py3 from "./python/p3-strings.js";
import py4 from "./python/p4-input.js";
import py5 from "./python/p5-conditionals.js";
import py6 from "./python/p6-loops.js";
import py7 from "./python/p7-collections.js";
import py8 from "./python/p8-functions.js";
import py8b from "./python/p8b-ai-practice.js";
import py3a from "./python/p3a-first.js";
import { variables as py3v, datatypes as py3d, operators as py3o } from "./python/p3b-basics.js";
import py9 from "./python/p9-errors.js";
import py10 from "./python/p10-files.js";
import py11 from "./python/p11-oop.js";
import py12 from "./python/p12-modules.js";
import py13 from "./python/p13-algorithms.js";
import py14 from "./python/p14-automation.js";
import py15 from "./python/p15-sql.js";
import { apis as py16a, web as py16w, apps as py16p } from "./python/p16-dev.js";
import { testing as py17t, data as py17d, ml as py17m } from "./python/p17-data-ai.js";
import py17b from "./python/p17b-ai-coding-workflows.js";
import { git as py18g, capstone as py18c } from "./python/p18-final.js";

// Two courses. Each has parts; each part has modules ("skills") with a lesson and practice tasks.
function build(course, parts) {
  const modules = [];
  parts.forEach((part, pi) => {
    part.number = pi + 1;
    part.course = course;
    part.skills.forEach((s) => {
      s.part = part;
      s.course = course;
      s.number = modules.length + 1;
      s.tasks.forEach((t, i) => { t.id = `${s.id}#${i}`; });
      modules.push(s);
    });
  });
  return modules;
}

// Course 1: the AI platform skills
export const PARTS = [p1, p2, p3, p4, p5, p6, p7, p8, p9];
export const SKILLS = build("skills", PARTS);
export const skillById = Object.fromEntries(SKILLS.map((s) => [s.id, s]));

// Course 2: Python Programming, Beginner to Advanced (grows as parts are added)
export const PY_PARTS = [py0, py0b, py1, py2, py3a, py3v, py3d, py3o, py3, py4, py5, py6, py7, py8, py8b, py9, py10, py11, py12, py13, py14, py15, py16a, py16w, py16p, py17t, py17d, py17m, py17b, py18g, py18c];
export const PY_MODULES = build("python", PY_PARTS);

export const COURSES = {
  skills: { id: "skills", title: "AI Platform Skills", parts: PARTS, modules: SKILLS, route: "modules" },
  python: { id: "python", title: "Python Programming: Beginner to Advanced", parts: PY_PARTS, modules: PY_MODULES, route: "python" },
};
// Cartoon illustrations shown at the top of these lessons ("Picture it").
const PICTURES = {
  "py-how-programming-works": "computer", "py-programming-logic": "algorithm", "py-first-program": "computer",
  "py-variables-lesson": "variable", "py-datatypes-lesson": "variable", "py-strings-basics": "string",
  "py-input-basics": "computer", "py-if-else": "if", "py-logic-match": "if", "py-loops-basics": "loop",
  "py-loop-control": "loop", "py-lists-tuples": "list", "py-dictionaries": "dict", "py-functions-basics": "function",
  "py-functions-scope": "function", "py-exceptions": "error", "py-debugging": "error", "py-files-basics": "file",
  "py-files-paths": "file", "py-classes": "class", "py-oop-pillars": "class", "py-data-structures": "stackqueue",
  "py-algo-thinking": "algorithm", "py-db-concepts": "database", "py-sql-advanced": "database", "py-apis-lesson": "api",
  "python": "variable", "sql": "database", "debugging": "error", "ai-apis": "api", "data-analysis": "list",
};
for (const m of [...SKILLS, ...PY_MODULES]) {
  if (PICTURES[m.id] && !m.blocks.some((b) => b.t === "illus")) m.blocks.unshift({ t: "illus", name: PICTURES[m.id] });
}

export const moduleById = Object.fromEntries([...SKILLS, ...PY_MODULES].map((m) => [m.id, m]));
export const PASS_MARK = 0.7;
