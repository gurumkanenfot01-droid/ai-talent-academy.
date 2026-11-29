import { TYPES } from "./tasks/common.js";
import foundations from "./tasks/foundations.js";
import mercor from "./tasks/mercor.js";
import micro1 from "./tasks/micro1.js";
import handshake from "./tasks/handshake.js";
import outlier from "./tasks/outlier.js";
import more from "./tasks/more.js";

const byStep = { foundations, mercor, micro1, handshake, outlier, more, apply: [] };
export const LIVE = Object.fromEntries(Object.entries(byStep).map(([step, list]) => [step, list.map((t) => ({ ...t, step, tool: TYPES[t.type].tool, limitMin: t.limitMin || TYPES[t.type].limitMin, typeName: TYPES[t.type].name }))]));
export const liveById = Object.fromEntries(Object.values(LIVE).flat().map((t) => [t.id, t]));
export { TYPES };
