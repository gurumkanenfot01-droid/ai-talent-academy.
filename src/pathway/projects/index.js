// All platform projects (real tasking work), by Pathway step.
import { MERCOR_PROJECTS } from "./mercor.js";
import { MICRO1_PROJECTS, HANDSHAKE_PROJECTS, OUTLIER_PROJECTS } from "./others.js";
export const PROJECTS = {
  mercor: MERCOR_PROJECTS.map((p) => ({ platform: "Mercor", ...p })),
  micro1: MICRO1_PROJECTS, handshake: HANDSHAKE_PROJECTS, outlier: OUTLIER_PROJECTS,
};
export const projectById = Object.fromEntries(Object.values(PROJECTS).flat().map((p) => [p.id, p]));
