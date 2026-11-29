// "Learn your CV": a short course on how CVs are read for AI-training work, and a personal walk-through
// of the learner's own CV: what each section and bullet tells a reviewer, the skill it proves,
// how strong it is, and the interview question it is likely to trigger.
import { parseCv } from "./fix.js";
import { scanLines } from "./scan.js";

export const SECTION_INFO = {
  top: { name: "Header (name, headline, contact)", why: "The first thing a reviewer sees. It must say who you are, what role you want and how to reach you.", look: ["Full name", "A headline naming your target role", "Email, phone with country code, city and country", "LinkedIn or portfolio link"] },
  summary: { name: "Professional summary", why: "Often the only part read before a decision. In 2–4 sentences it should connect your experience to the role.", look: ["Your target role and years of experience", "Your 2–3 strongest, relevant skills", "One measurable result"] },
  achievements: { name: "Key achievements", why: "Your best results, up front, so a busy reviewer sees your value in seconds.", look: ["3–5 results with numbers", "Each one tied to skills the role needs"] },
  skills: { name: "Skills", why: "Lets reviewers and filters find what you can do. Strong CVs separate core skills from tools.", look: ["Core skills for the role (evaluation, annotation, QA…)", "Tools you've really used, in a separate line", "Only skills you can prove in an interview"] },
  experience: { name: "Experience", why: "The evidence. Every bullet should show what you did, how, and what changed.", look: ["Job title, organisation and dates for every role", "Newest first", "Bullets that start with an action verb and end with a result"] },
  projects: { name: "Projects & research", why: "Proof of skills you haven't used in a job yet: dissertations, practice work, portfolios.", look: ["The question or goal", "Your method", "The finding or outcome"] },
  education: { name: "Education", why: "Many projects require a degree level or field, so state it clearly.", look: ["Degree and subject", "Institution", "Year (or expected year)"] },
  certifications: { name: "Certifications & training", why: "Shows you keep learning; recent, relevant certificates help most.", look: ["Name, issuer and year", "Relevance to AI, data or your field"] },
  languages: { name: "Languages", why: "Many AI projects need multilingual raters; honest levels matter.", look: ["Each language with a level: native, fluent, professional, basic"] },
  availability: { name: "Availability", why: "Helps matching on hours and time zone, but keep it to one line.", look: ["Hours per week", "Time zone", "Start date"] },
  other: { name: "Other information", why: "Extra details; make sure each line earns its place.", look: ["Only information relevant to the role"] },
};

// Which skill a bullet proves, and the interview question it will trigger.
const SKILL_HINTS = [
  [/evaluat|rated|rating|scor(ed|ing)|response/i, "AI response evaluation"], [/rank|preference|pairwise|side[- ]by[- ]side|compar/i, "Comparative judgement / ranking"],
  [/rubric/i, "Rubric-based grading"], [/annotat|label/i, "Data annotation"], [/audit|qa\b|quality|error|re-?audit/i, "Quality assurance"],
  [/calibrat|agreement|kappa/i, "Inter-annotator agreement"], [/fact|source|verif|hallucinat/i, "Fact-checking"], [/guideline|instruction/i, "Following guidelines"],
  [/train(ed|ing)|mentor|coach|teach/i, "Training & mentoring"], [/sql|excel|sheets|python|dashboard|looker|power ?bi|tableau/i, "Data tools"],
  [/transcri|audio/i, "Transcription"], [/translat/i, "Translation"], [/wrote|writ|report|document/i, "Written communication"], [/research|survey|analy/i, "Research & analysis"],
];
const firstPersonClause = (b) => { const t = b.replace(/\.$/, ""); if (/^i\s/i.test(t)) return t; if (/^(responsible|in charge|involved|tasked)/i.test(t)) return `I was ${t[0].toLowerCase()}${t.slice(1)}`; return `I ${t[0].toLowerCase()}${t.slice(1)}`; };

export function explainCv(text) {
  const cv = parseCv(text);
  const lines = scanLines(text);
  const issuesFor = (t) => lines.find((l) => l.text.slice(0, 50) === t.slice(0, 50))?.issues || [];
  const sections = [{ key: "top", items: cv.top.map((t) => ({ text: t, kind: "para" })) }, ...cv.sections];
  return sections.filter((s) => s.items.length).map((s) => {
    const info = SECTION_INFO[s.key] || SECTION_INFO.other;
    const bullets = s.items.filter((it) => it.kind === "bullet").map((it) => {
      const issues = issuesFor(it.text);
      const skills = SKILL_HINTS.filter(([re]) => re.test(it.text)).map(([, n]) => n).slice(0, 3);
      const metric = /\d/.test(it.text), improvement = /(from\s+\d|\d+\s?%|increas|reduc|improv|raised|cut|saved)/i.test(it.text);
      const strength = issues.length === 0 ? "Strong" : issues.length === 1 && !issues.some((i) => ["weak", "placeholder"].includes(i.id)) ? "Good" : "Needs work";
      return {
        text: it.text, strength, issues, skills,
        reads: `${improvement ? "A measurable improvement" : metric ? "Scale of your work" : "A responsibility"}${skills.length ? ` showing ${skills.join(", ").toLowerCase()}` : ""}. ${improvement ? "Reviewers love this: it proves impact, so be ready to explain how you measured it." : metric ? "The number shows scale. Add how quality was checked to make it stronger." : "Without a number or result it reads like a duty, not an achievement."}`,
        question: improvement ? "How exactly did you achieve that, and how did you measure it?" : metric ? "How did you handle that volume while keeping quality high?" : "Tell me about a specific time you did this. What was the result?",
        say: `${firstPersonClause(it.text)}. [Say how: the first step, then the second.]${improvement ? " [Say how you measured it, before and after.]" : " [Say what changed as a result.]"}`,
      };
    });
    const other = s.items.filter((it) => it.kind !== "bullet").map((it) => it.text);
    return { key: s.key, ...info, count: s.items.length, bullets, other };
  });
}

export const CV_LESSONS = [
  { id: "read", title: "How your CV is read", time: "3 min",
    body: ["On AI-training platforms your CV is read twice: first by software that pulls out your sections, skills and dates, then by a person (or an AI recruiter) who skims it in under a minute.", "The skim looks for three things: what role you want, whether you have done similar work, and proof (numbers and results). Then, in the interview, every line can be questioned."],
    dos: ["Put your target role in a headline at the top", "Use standard section headings (Summary, Experience, Education, Skills)", "Lead with your strongest, most relevant evidence"], donts: ["Hide your best result on page two", "Use creative headings the software can't recognise"],
    quiz: { q: "Why use a standard heading like “Experience” instead of “My Journey”?", options: ["It looks more professional", "Parsing software recognises standard headings and files your content correctly", "Recruiters don't read creative headings"], a: 1, why: "Platforms parse your CV into fields. Standard headings make sure your experience lands in the right place, so it isn't lost." } },
  { id: "structure", title: "The sections and their order", time: "3 min",
    body: ["A strong CV for AI-training work follows a predictable order: header, summary, key achievements, skills, experience (newest first), education, certifications, languages, and a one-line availability.", "Predictable order means reviewers find what they need fast."],
    dos: ["Newest role first", "Dates on every role (month and year)", "1–2 pages"], donts: ["Mix old and new roles", "Leave roles without dates"],
    quiz: { q: "In what order should your roles appear?", options: ["Oldest first, to tell your story", "Newest first (reverse-chronological)", "Most impressive first, whatever the date"], a: 1, why: "Reviewers care most about what you're doing now. Reverse-chronological order is the standard they expect." } },
  { id: "bullets", title: "Writing bullets that prove skills", time: "4 min",
    body: ["Use this formula for each bullet: action verb + what you did + how/tool + result with a number.", "Weak: “Responsible for reviewing AI answers.” Strong: “Reviewed 2,000 AI answers a month for accuracy and safety, keeping 97% audit accuracy.”"],
    dos: ["Start with a past-tense verb: Evaluated, Audited, Labelled", "12–30 words per bullet", "One idea per bullet"], donts: ["“Responsible for…”, “Duties included…”", "“I” or “my” in bullets", "Vague words: hardworking, various, team player"],
    quiz: { q: "Which bullet is strongest?", options: ["Responsible for labelling data.", "Hardworking annotator with great attention to detail.", "Labelled 8,000 street images in CVAT at 96% QA accuracy."], a: 2, why: "It starts with an action, names the tool and scale, and ends with a quality result. The others are a duty and an unprovable adjective." } },
  { id: "numbers", title: "Numbers, honestly", time: "3 min",
    body: ["Numbers make claims believable: how many tasks, what accuracy, how many people, how much time saved. Use real figures you can explain.", "If you don't know the exact number, use an honest estimate you can defend (“about 300 a week”). Never invent results: AI interviews ask how you measured them."],
    dos: ["Volume: tasks, hours, records", "Quality: accuracy %, agreement", "Change: from X to Y"], donts: ["Invent a number", "Use numbers you can't explain in the interview"],
    quiz: { q: "Your CV says you improved accuracy from 88% to 96%. What will an interviewer most likely ask?", options: ["Nothing; numbers speak for themselves", "How you achieved it and how it was measured", "Whether you liked the job"], a: 1, why: "Every number is an interview question. Prepare the method and the measurement behind each one." } },
  { id: "tailor", title: "Tailoring to the role", time: "3 min",
    body: ["Each AI-training role looks for different words and evidence. Evaluator roles want rubric, ranking, fact-checking and rationale; annotator roles want guidelines, taxonomy, edge cases and QA; expert roles want depth in your field.", "Tailoring means putting the most relevant evidence first and using the role's words. Only add a term if it's true for you."],
    dos: ["Headline with the target role", "Reorder bullets so the most relevant come first", "Use the role's key terms where they're true"], donts: ["Copy the job ad's words with no evidence", "Send one generic CV everywhere"],
    quiz: { q: "You're applying for an AI response evaluator role. What do you change?", options: ["Nothing", "Add every AI keyword you know", "Put your evaluation and rubric work first and use the role's terms where they're true"], a: 2, why: "Relevance first, honest keywords. Keyword stuffing is caught in the interview." } },
  { id: "skills", title: "Skills versus tools", time: "2 min",
    body: ["Core skills are what you can do (response evaluation, annotation QA, fact-checking). Tools are what you do it with (Label Studio, Excel, SQL, Python). Separate them so your core skills stand out.", "List only tools you've really used. Interviews test them: list SQL, get a SQL question."],
    dos: ["“Core skills:” line and “Tools:” line", "Back skills up with bullets in Experience"], donts: ["A long list of buzzwords", "Tools you've only heard of"],
    quiz: { q: "You list Python but have only watched one video. What's the risk?", options: ["None", "The interview may ask a Python question you can't answer, which damages trust", "Recruiters ignore tools"], a: 1, why: "AI recruiter interviews build questions from your CV, including your tools. Only list what you can talk about." } },
  { id: "format", title: "Format, length and privacy", time: "2 min",
    body: ["Keep it to 1–2 pages, in a simple layout without tables, text boxes or images; they confuse parsers. Save as PDF or Word.", "Leave out date of birth, marital status, religion, ID numbers and a photo unless asked. They aren't needed and can lead to bias."],
    dos: ["Simple single-column layout", "Consistent dates and bullets", "Professional email"], donts: ["Tables, columns, icons for skills", "Personal details like age or marital status"],
    quiz: { q: "Which detail should you remove?", options: ["Your city and country", "Your marital status", "Your languages"], a: 1, why: "Marital status isn't relevant to the work and can cause bias. City/country and languages help project matching." } },
  { id: "interview", title: "Your CV is your interview script", time: "3 min",
    body: ["AI recruiter interviews (like micro1's) build their questions from your CV: your latest role, each claim and number, and every tool you list.", "Prepare each bullet as a short story: the situation, what you did, how, and the measurable result. If you can't explain a line, change it or remove it."],
    dos: ["Rehearse a 60–90 second story for each key bullet", "Know the numbers behind every claim"], donts: ["Claim team results as only yours", "Leave lines you can't explain"],
    quiz: { q: "Best way to prepare for an AI interview based on your CV?", options: ["Memorise generic answers", "Prepare a short story with method and result for each key bullet", "Hope they don't ask about details"], a: 1, why: "Questions come from your bullets. A prepared story for each one makes your answers specific and consistent with your CV." }, link: ["Practise: AI interview from your CV", "#/interviews/live"] },
];

export const GLOSSARY = [
  ["Parser / ATS", "Software that reads your CV and files it into fields (name, roles, skills). Standard headings and simple layouts parse best."],
  ["Headline", "One line under your name naming your target role and key skills, e.g. “AI Response Evaluator | Rubric scoring | Fact-checking”."],
  ["Summary", "2–4 sentences at the top connecting your experience to the role."],
  ["Action verb", "A past-tense verb that starts a bullet: Evaluated, Audited, Labelled, Trained."],
  ["Quantify", "Add numbers: volume, accuracy, people, time, before and after."],
  ["Reverse-chronological", "Newest role first."],
  ["Keywords", "Terms a role looks for (rubric, RLHF, annotation, QA). Use them only where they're true."],
  ["Concurrent roles", "Jobs at the same time. Say which were part-time or contract so it doesn't look inconsistent."],
  ["STAR", "Situation, Task, Action, Result: the structure for explaining a bullet in an interview."],
  ["Inter-annotator agreement", "How often raters give the same label, often measured with Cohen's kappa."],
];
