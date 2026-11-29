// Step-by-step locking: what a learner may open right now.
// - Courses: a lesson opens when the lesson before it (in its course) is passed.
// - Pathway: inside an unlocked step, items open one at a time, in order, and the
//   step's tabs open in order: Learn -> Practise -> Live tasks -> Readiness.
// - A lesson the Pathway is currently asking for is always open, even if the course
//   order would lock it (the Pathway order wins).
// - Teachers can open everything.
import { COURSES } from "../data/catalog.js";
import { skillResult } from "./store.js";
import { pathwayProgress } from "../pathway/progress.js";
import { CORE } from "../core/index.js";
import { PASS } from "../pathway/grade.js";

const corePassed = (st, n) => (st.path?.[`core-${n}`]?.best ?? 0) >= 1;

// Items the Pathway is asking for right now (the first unfinished item of each unlocked step).
function pathwayAsks(st, prog) {
  const skills = new Set(), core = new Set();
  for (const row of prog.steps) {
    if (!row.unlocked) continue;
    const step = row.step;
    const items = [...CORE.filter((c) => c.step === step.id).map((c) => ({ kind: "core", n: c.n })), ...step.practise];
    for (let i = 0; i < items.length; i++) {
      const it = items[i], done = row.items[i]?.done;
      if (it.kind === "skill") skills.add(it.id);
      if (it.kind === "core") core.add(it.n);
      if (it.kind === "any") it.items.forEach((x) => x.kind === "skill" && skills.add(x.id));
      if (!done) break; // later items stay locked until this one is done
    }
  }
  return { skills, core };
}

// Everything is open: learners can start any section, lesson, step or test. The order is only a recommendation.
export function lockState(st, realTeacher = false) {
  const teacher = true;
  const base = pathwayProgress(st);
  // Teachers see every step unlocked.
  const prog = teacher ? { ...base, steps: base.steps.map((r) => ({ ...r, unlocked: true })) } : base;
  const asks = pathwayAsks(st, prog);

  const lessonOpen = (skill) => {
    if (teacher) return true;
    const list = COURSES[skill.course].modules;
    const i = list.indexOf(skill);
    if (i <= 0 || skillResult(list[i - 1], st).passed || asks.skills.has(skill.id)) return true;
    // New lessons added to a course must not lock learners out of lessons they had already reached.
    return skillResult(skill, st).attempted > 0 || list.slice(i + 1).some((m) => skillResult(m, st).attempted > 0);
  };
  const lessonBlocker = (skill) => {
    const list = COURSES[skill.course].modules;
    return list[list.indexOf(skill) - 1];
  };
  const coreOpen = (n) => teacher || n === 1 || corePassed(st, n - 1) || asks.core.has(n);

  // Pathway: tabs and items inside a step
  const stepGates = (stepId) => {
    const row = prog.steps.find((r) => r.step.id === stepId);
    const read = !!st.path?.[`read:${stepId}`];
    const itemsDone = row.items.every((x) => x.done);
    const liveMet = row.liveDone >= row.liveNeed;
    const open = (x) => teacher || x;
    return {
      row, read, itemsDone, liveMet,
      tabs: {
        learn: open(row.unlocked) || true, // reading ahead is allowed
        practise: open(row.unlocked && read),
        live: true, // always visible: it explains the workflow and offers a sample task
        platforms: open(row.unlocked && read),
        ready: open(row.unlocked && read && itemsDone && (row.live.length === 0 || liveMet)),
      },
      itemOpen: (i) => teacher || (row.unlocked && read && row.items.slice(0, i).every((x) => x.done)),
      liveFull: teacher || (row.unlocked && read && itemsDone),
      // task 1 of every step is a free sample anyone can try; the rest open in order after Practise
      taskOpen: (i) => teacher || i === 0 || (row.unlocked && read && itemsDone && !!st.path?.[row.live[i - 1].id]),
    };
  };

  // The single next thing to do on the whole site.
  const next = () => {
    const row = prog.current;
    const step = row.step;
    const g = stepGates(step.id);
    if (!g.read) return { label: `Read Step ${step.number}: ${step.name}`, href: `#/pathway/${step.id}` };
    const i = row.items.findIndex((x) => !x.done);
    if (i >= 0) {
      const x = row.items[i];
      return { label: x.label, href: x.href || x.any?.[0]?.href || `#/pathway/${step.id}/practise` };
    }
    if (row.live.length && !g.liveMet) {
      const t = row.live.find((t) => (st.path?.[t.id]?.best ?? 0) < PASS) || row.live[0];
      return { label: `Live task: ${t.title}`, href: `#/pathway/${step.id}/task/${t.id}` };
    }
    return { label: `Step ${step.number} readiness check`, href: `#/pathway/${step.id}/ready` };
  };

  return { prog, lessonOpen, lessonBlocker, coreOpen, stepGates, next, teacher: realTeacher };
}
