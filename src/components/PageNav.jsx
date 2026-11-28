// Back / Next bar at the top of every page (except Home).
// Back: the page you came from, or this page's section if you opened it directly (never straight to Home).
// Next: the next lesson / skill / guide / step when there is one, otherwise your next step on My path.
import { ArrowLeft, ArrowRight } from "lucide-react";
import { moduleById, COURSES } from "../data/catalog.js";
import { STEPS } from "../pathway/steps.js";
import { GUIDES } from "../guides/howto.js";
import { canGoBack, goBack } from "../lib/history.js";
import { useProgram } from "../screens/Program.jsx";
import { useLocks } from "../lib/useLocks.js";

const SECTION = {
  program: ["#/", "Home"], classroom: ["#/", "Home"], modules: ["#/classroom", "Learn"], python: ["#/classroom", "Learn"], core: ["#/classroom", "Learn"],
  practice: ["#/", "Home"], interviews: ["#/", "Home"], interview: ["#/interviews", "Interviews"], assessments: ["#/", "Home"], pathway: ["#/program", "My path"],
  community: ["#/", "Home"], calendar: ["#/community", "Community"], members: ["#/community", "Community"], career: ["#/", "Home"],
  cvlab: ["#/career", "Career"], cv: ["#/career", "Career"], certificates: ["#/career", "Career"], account: ["#/", "Home"], teacher: ["#/", "Home"],
  pictures: ["#/python", "Python course"], credits: ["#/", "Home"],
};

// Where "Back" goes when there's no previous page, and what "Next" is, for this route.
function links(route, locks) {
  const [a, b, c] = route;
  let parent = SECTION[a] || ["#/", "Home"], next = null;
  if (a === "skill" && moduleById[b]) {
    const m = moduleById[b], course = COURSES[m.course];
    parent = [`#/${course.route}#${m.part.id}`, m.part.title];
    const n = course.modules[course.modules.indexOf(m) + 1];
    if (n) next = locks.lessonOpen(n) ? [`#/skill/${n.id}`, n.title] : null;
  } else if (a === "core" && b) {
    parent = ["#/core", "Core skills"];
    const n = +b + 1;
    if (n <= 30 && locks.coreOpen(n)) next = [`#/core/${n}`, `Core skill ${n}`];
  } else if (a === "practice" && b === "how-to") {
    parent = ["#/practice", "Practice"];
    const k = GUIDES.findIndex((g) => g.id === c);
    if (k >= 0 && GUIDES[k + 1]) next = [`#/practice/how-to/${GUIDES[k + 1].id}`, GUIDES[k + 1].title];
  } else if (a === "practice" && b) {
    parent = c ? [`#/practice/${b}`, "Lesson for this task"] : ["#/practice", "Practice"];
  } else if (a === "pathway" && b) {
    parent = ["#/pathway", "Platforms"];
    const k = STEPS.findIndex((s) => s.id === b);
    if (!c && k >= 0 && STEPS[k + 1]) next = [`#/pathway/${STEPS[k + 1].id}`, `Step ${STEPS[k + 1].number}: ${STEPS[k + 1].name}`];
  } else if ((a === "interviews" || a === "assessments") && b) {
    parent = [`#/${a}`, a === "interviews" ? "Interviews" : "Tests"];
  } else if (a === "classroom" && b) {
    parent = ["#/classroom", "Learn"];
  }
  return { parent, next };
}

export default function PageNav({ route }) {
  const locks = useLocks();
  const program = useProgram();
  const { parent, next } = links(route, locks);
  const fallbackNext = program.current && !location.hash.startsWith(program.current.href) ? [program.current.href, `Next on your path: ${program.current.title}`] : null;
  const nx = next || fallbackNext;
  return (
    <nav className="page-nav" aria-label="Back and next">
      <button className="page-nav-btn" onClick={() => goBack(parent[0])}>
        <ArrowLeft size={16} /><span>{canGoBack() ? "Back" : parent[1]}</span>
      </button>
      {nx && <a className="page-nav-btn next" href={nx[0]}><span>{next ? `Next: ${nx[1]}` : nx[1]}</span><ArrowRight size={16} /></a>}
    </nav>
  );
}
