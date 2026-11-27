import p1 from "./parts/p1-annotation.js";
import p2 from "./parts/p2-evaluation.js";
import p3 from "./parts/p3-writing.js";
import p4 from "./parts/p4-expertise.js";
import p5 from "./parts/p5-coding.js";
import p6 from "./parts/p6-data.js";
import p7 from "./parts/p7-ai-dev.js";
import p8 from "./parts/p8-professional.js";
import py1 from "./python/p1-intro.js";
import py2 from "./python/p2-setup.js";
import py3 from "./python/p3-strings.js";
import py4 from "./python/p4-input.js";
import py5 from "./python/p5-conditionals.js";
import py6 from "./python/p6-loops.js";
import py7 from "./python/p7-collections.js";
import py8 from "./python/p8-functions.js";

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

// Course 1: the 40 AI platform skills
export const PARTS = [p1, p2, p3, p4, p5, p6, p7, p8];
export const SKILLS = build("skills", PARTS);
export const skillById = Object.fromEntries(SKILLS.map((s) => [s.id, s]));

// Course 2: Python Programming, Beginner to Advanced (grows as parts are added)
export const PY_PARTS = [py1, py2, py3, py4, py5, py6, py7, py8];
export const PY_MODULES = build("python", PY_PARTS);

export const COURSES = {
  skills: { id: "skills", title: "AI Platform Skills", parts: PARTS, modules: SKILLS, route: "modules" },
  python: { id: "python", title: "Python Programming: Beginner to Advanced", parts: PY_PARTS, modules: PY_MODULES, route: "python" },
};
export const moduleById = Object.fromEntries([...SKILLS, ...PY_MODULES].map((m) => [m.id, m]));
export const PASS_MARK = 0.7;
