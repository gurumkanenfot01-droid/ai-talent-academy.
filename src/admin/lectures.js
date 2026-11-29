// Every lecture on the site that a teacher can add videos to, grouped for the admin picker.
// key: stored in lecture_videos.lecture_key; href: where students see the lecture.
import { DAYS } from "../bootcamp/days.js";
import { SKILLS, PY_MODULES } from "../data/catalog.js";
import { CORE } from "../core/index.js";
import { TYPES } from "../practice/types.js";
import { ALL_TRACKS } from "../data/roleTracks.js";
import { STEPS } from "../pathway/steps.js";
import { GUIDES } from "../guides/howto.js";

export const LECTURE_GROUPS = [
  { id: "boot", name: "7-Day Bootcamp", items: DAYS.map((d) => ({ key: `boot:${d.n}`, title: `Day ${d.n}: ${d.title}`, href: `#/bootcamp/${d.n}` })) },
  { id: "skill", name: "AI platform skills (40 modules)", items: SKILLS.map((s) => ({ key: `skill:${s.id}`, title: `${s.number}. ${s.title}`, href: `#/skill/${s.id}` })) },
  { id: "python", name: "Python & coding", items: PY_MODULES.map((s) => ({ key: `skill:${s.id}`, title: `Python ${s.number}. ${s.title}`, href: `#/skill/${s.id}` })) },
  { id: "core", name: "Core skills (30)", items: CORE.map((s) => ({ key: `core:${s.n}`, title: `${s.n}. ${s.title}`, href: `#/core/${s.n}` })) },
  { id: "track", name: "Skills by role", items: ALL_TRACKS.map((t) => ({ key: `track:${t.id}`, title: t.title || t.name, href: `#/classroom/role/${t.id}` })) },
  { id: "practice", name: "Practice task types", items: TYPES.map((t) => ({ key: `practice:${t.id}`, title: t.title, href: `#/practice/${t.id}` })) },
  { id: "guide", name: "How-to task guides", items: GUIDES.map((g) => ({ key: `guide:${g.id}`, title: g.title, href: `#/practice/how-to/${g.id}` })) },
  { id: "step", name: "Platform pathway steps", items: STEPS.map((s) => ({ key: `step:${s.id}`, title: `Step ${s.number}: ${s.name}`, href: `#/pathway/${s.id}` })) },
];
export const ALL_LECTURES = LECTURE_GROUPS.flatMap((g) => g.items.map((i) => ({ ...i, group: g.name })));
export const lectureByKey = Object.fromEntries(ALL_LECTURES.map((l) => [l.key, l]));
