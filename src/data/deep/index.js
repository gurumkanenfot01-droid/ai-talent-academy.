// Full lessons for the AI skills (see components/DeepLesson.jsx for the shape).
import P1 from "./p1.js";
import P2 from "./p2.js";
import P3 from "./p3.js";
import P4 from "./p4.js";
import P5 from "./p5.js";
import P6 from "./p6.js";
import P7 from "./p7.js";
import P8 from "./p8.js";
import P9 from "./p9python.js";
import P10 from "./p10specialist.js";
import X1 from "./extras1.js";
import X2 from "./extras2.js";
import X3 from "./extras3.js";
import X4 from "./extras4.js";
import X5 from "./extras5.js";
import X6 from "./extras6.js";
// Each lesson gets its extras (easy version, picture story, more examples, true/false) merged in.
export const EXTRAS = { ...X1, ...X2, ...X3, ...X4, ...X5, ...X6 };
const BASE = { ...P1, ...P2, ...P3, ...P4, ...P5, ...P6, ...P7, ...P8, ...P9, ...P10 };
export const DEEP = Object.fromEntries(Object.entries(BASE).map(([id, L]) => [id, EXTRAS[id] ? { ...L, ...EXTRAS[id] } : L]));
