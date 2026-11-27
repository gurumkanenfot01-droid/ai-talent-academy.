import p1 from "./parts/p1-annotation.js";
import p2 from "./parts/p2-evaluation.js";
import p3 from "./parts/p3-writing.js";
import p4 from "./parts/p4-expertise.js";
import p5 from "./parts/p5-coding.js";
import p6 from "./parts/p6-data.js";
import p7 from "./parts/p7-ai-dev.js";
import p8 from "./parts/p8-professional.js";

// Parts hold modules (skills). Each skill has a lesson and practice tasks.
export const PARTS = [p1, p2, p3, p4, p5, p6, p7, p8];
export const SKILLS = [];
let n = 0;
PARTS.forEach((part, pi) => {
  part.number = pi + 1;
  part.skills.forEach((s) => {
    s.part = part;
    s.number = ++n;
    s.tasks.forEach((t, i) => { t.id = `${s.id}#${i}`; });
    SKILLS.push(s);
  });
});
export const skillById = Object.fromEntries(SKILLS.map((s) => [s.id, s]));
export const PASS_MARK = 0.7;
