import { DAYS } from "../bootcamp/days.js";
// Site-wide search: lessons, modules, core skills, Pathway steps, platforms, practice and pages.
import { COURSES } from "../data/catalog.js";
import { CORE } from "../core/index.js";
import { STEPS } from "../pathway/steps.js";
import { PLATFORMS } from "../pathway/platforms.js";
import { TYPES } from "../practice/types.js";
import { GUIDES } from "../guides/howto.js";
import { ROLES } from "../interview/roles.js";
import { TESTS } from "../assess/tests.js";

const plain = (s) => String(s || "").replace(/\*\*|`|\*/g, "");
const blockText = (blocks = []) => blocks.map((b) => (Array.isArray(b.x) ? b.x.join(" ") : typeof b.x === "string" ? b.x : "")).join(" ");

const PAGES = [
  ["Home", "Your dashboard and next step", "#/", "home progress streak dashboard"],
  ["Pathway", "Step by step: Foundations → Mercor → micro1 → Handshake AI → Outlier → more platforms", "#/pathway", "steps platforms jobs live tasks readiness"],
  ["Classroom", "All courses in one place", "#/classroom", "courses learn lessons"],
  ["AI Platform Skills", "40 skills in 8 parts", "#/modules", "curriculum modules annotation evaluation rubric"],
  ["Python Programming", "Beginner to advanced, with AI", "#/python", "python coding programming course"],
  ["30 Core Skills", "The skills every AI training platform tests", "#/core", "core skills checklist"],
  ["Practice", "Preference rating, labelling, image tasks and live tasks", "#/practice", "practice exercises tasks"],
  ["Interviews", "Interviews by domain and platform, question banks and model answers", "#/interviews", "interview domain medicine law finance questions"],
  ["Assessments", "Timed screening tests and every check in one place", "#/assessments", "assessment test exam screening quiz"],
  ["Generalist assessment practice", "Statement classification, Objective/Timeless/Verifiable, image prompt and rubric", "#/assessments/generalist", "generalist assessment mercor classification rubric prompt objective timeless verifiable"],
  ["CV guide", "How to write a CV for AI-training platforms", "#/cvlab", "cv resume guide handshake template"],
  ["How-to task guides", "Step-by-step methods for every task type", "#/practice/how-to", "how to guide tasks method"],
  ["Interview Prep", "CV-based plan, coached mock interview and recruiter mock interview", "#/interview", "interview mock recruiter questions practice job"],
  ["CV Intelligence Lab", "Analyse and improve your CV", "#/cvlab", "cv resume analyse improve"],
  ["My CV", "Build your CV from verified skills", "#/cv", "cv resume builder"],
  ["Certificates", "Your certificates", "#/certificates", "certificate award"],
  ["Community", "Posts, questions and wins", "#/community", "community forum posts"],
  ["Calendar", "Live events", "#/calendar", "events calendar live sessions"],
  ["Members", "Members and leaderboard", "#/members", "members leaderboard points"],
  ["Picture guide", "Every coding idea as a picture", "#/pictures", "pictures images guide visual"],
  ["Photo credits", "Where our lesson photos come from", "#/credits", "photos credits licence"],
  ["Account", "Sign in and your profile", "#/account", "account sign in login profile"],
  ["7-Day Bootcamp", "The full introduction, day by day", "#/bootcamp", "bootcamp start here introduction course 7 days"],
  ["LinkedIn optimiser", "Headline, About, skills and profile checklist", "#/linkedin", "linkedin headline about banner profile recommendation"],
  ["Get set up", "Honest setup, platform sign-up guides and application tracker", "#/setup", "setup id phone otp vpn payment tax tracker account creation sign up mercor micro1 outlier handshake"],
  ["Sample CVs", "12 sample CVs, line by line", "#/cvlab/samples", "sample cv example resume chatgpt method"],
  ["Interview playbook", "Answer method, bridge phrases and model answers", "#/interviews/playbook", "interview questions star bridge phrases model answers zara mercor"],
];

let INDEX = null;
function build() {
  const out = [];
  const add = (kind, title, sub, href, text = "") => out.push({ kind, title, sub, href, t: title.toLowerCase(), x: `${sub} ${text}`.toLowerCase() });
  for (const c of Object.values(COURSES)) {
    for (const part of c.parts) {
      add("Module", part.title, `${c.title} · ${part.syllabus ? `Module ${part.syllabus}` : `Part ${part.number}`}`, `#/${c.route}#${part.id}`, part.blurb);
      for (const s of part.skills) add("Lesson", s.title, `${part.title} · ${plain(s.summary)}`, `#/skill/${s.id}`, plain(blockText(s.blocks)).slice(0, 3000));
    }
  }
  for (const s of CORE) add("Core skill", `${s.n}. ${s.title}`, plain(s.def), `#/core/${s.n}`, [s.example, ...(s.simple || []), ...(s.mistakes || [])].join(" "));
  for (const st of STEPS) add("Pathway step", `Step ${st.number}: ${st.name}`, st.tagline || "", `#/pathway/${st.id}`, (st.learn || []).map((l) => l.join(" ")).join(" ").slice(0, 3000));
  for (const p of PLATFORMS) add("Platform", p.name, `${p.track || ""}${p.desc ? ` · ${p.desc}` : ""}`, p.step ? `#/pathway/${p.step}` : "#/pathway/more", p.note || "");
  for (const t of TYPES) add("Practice", t.title, t.blurb || "", `#/practice/${t.id}`, (t.video || []).map((v) => `${v.title} ${v.text}`).join(" "));
  for (const g of GUIDES) add("How-to guide", g.title, g.what, `#/practice/how-to/${g.id}`, g.steps.join(" "));
  for (const r of ROLES) add("Interview", r.name, r.blurb, `#/interviews/${r.id}`, [...r.focus, ...r.pool.map((x) => x.text)].join(" "));
  for (const t of TESTS) add("Assessment", t.title, t.blurb, "#/assessments", `${t.level} test screening`);
  for (const [title, sub, href, text] of PAGES) add("Page", title, sub, href, text);
  for (const d of DAYS) add("Bootcamp", `Day ${d.n}: ${d.title}`, d.goal, `#/bootcamp/${d.n}`, d.body.replace(/^> pic:.*$/gm, "").replace(/[#>|]/g, " ").slice(0, 6000));
  return out;
}

export function search(query, limit = 40) {
  INDEX ||= build();
  const words = query.toLowerCase().split(/\s+/).filter((w) => w.length > 1 || /\d/.test(w));
  if (!words.length) return [];
  const scored = [];
  for (const it of INDEX) {
    let score = 0;
    for (const w of words) {
      const inT = it.t.includes(w), inX = it.x.includes(w);
      if (!inT && !inX) { score = 0; break; }
      score += (inT ? 10 : 0) + (inX ? 2 : 0) + (it.t.startsWith(w) ? 5 : 0);
    }
    if (score) scored.push([score + (it.kind === "Page" || it.kind === "Module" ? 3 : 0), it]);
  }
  return scored.sort((a, b) => b[0] - a[0]).slice(0, limit).map(([, it]) => it);
}

// Where the matched words appear in the text, as a short snippet.
export function snippet(it, query) {
  const w = query.toLowerCase().split(/\s+/).find((x) => x.length > 2 && !it.t.includes(x) && it.x.includes(x));
  if (!w) return it.sub;
  const i = it.x.indexOf(w);
  return `${i > 40 ? "…" : ""}${it.x.slice(Math.max(0, i - 40), i + 100)}…`;
}

export const SUGGESTIONS = ["prompt", "rubric", "f-string", "variables", "fact-checking", "Outlier", "interview", "local model", "loops", "JSON"];
