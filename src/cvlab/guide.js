// How to write a CV for AI-training platforms (Handshake AI, Mercor, Outlier and similar).
// Our own guidance, in the order reviewers like to read a CV.
export const CV_SECTIONS = [
  { title: "Personal details & contact", why: "Reviewers need to reach you and see where you're based (many projects are country-specific).",
    include: ["Full name", "A professional email address", "Phone number with country code", "City and country", "LinkedIn (if you have one)", "GitHub, portfolio or website, when relevant"],
    avoid: ["ID, passport or national ID numbers", "Marital status, religion, date of birth or gender", "A photo, unless it's requested"],
    example: "AMARA OKAFOR\nLagos, Nigeria · amara.okafor@email.com · +234 80X XXX XXXX · linkedin.com/in/amaraokafor" },
  { title: "Professional summary (3–4 sentences)", why: "The first thing a reviewer reads: who you are, your strongest field and the work you want.",
    include: ["Your background or degree", "Your strongest areas, with years if you have them", "Relevant experience (AI evaluation, annotation, research, teaching…)", "The kind of AI-training work you want"],
    avoid: ["Claims you can't back up (\"expert in everything\")", "Generic phrases with no facts (\"hard-working team player\")"],
    example: "Biology graduate with three years of laboratory and tutoring experience. Strong in scientific reasoning, data checking and clear written explanations. Completed 300+ practice evaluation tasks with written justifications. Looking for AI training and evaluation projects in the life sciences." },
  { title: "Education", why: "Your degree shows the subject knowledge you could evaluate. For students and graduates it matters most.",
    include: ["Degree or diploma and field", "Institution", "Years (or expected graduation)", "Relevant coursework, a project or dissertation topic"],
    avoid: ["Leaving out the year", "Listing every school since primary school"],
    example: "BSc Microbiology — University of Ibadan | 2019–2023\nRelevant coursework: Genetics · Biostatistics · Research methods" },
  { title: "Work experience", why: "Proof that you can do careful, reliable work. Jobs, internships, freelance, research and volunteer work all count.",
    include: ["Job title, organisation and dates", "3–5 bullets per role starting with an action verb", "Numbers: how many, how accurate, how fast", "Tools you used"],
    avoid: ["Duty lists (\"Responsible for…\") with no results", "Work you didn't actually do"],
    example: "Research Assistant — Department of Microbiology | Jan 2023 – Dec 2023\n• Checked 1,200 lab records for errors and missing values, correcting 85 before publication.\n• Wrote weekly summaries of results for a team of 6 researchers." },
  { title: "Hard skills", why: "Practical abilities that can be tested: tools, languages and subject knowledge.",
    include: ["Tools you genuinely use (Excel, Google Sheets, SQL, Python, annotation tools)", "Subject knowledge from your background", "Languages, with honest levels"],
    avoid: ["Long lists of tools you've only heard of", "Star ratings or percentages for skills"],
    example: "Excel (pivot tables, data cleaning) · SQL (basic queries) · Scientific writing · English (fluent) · Igbo (native)" },
  { title: "Soft skills", why: "How you work. Keep it short and back each one up somewhere else in the CV.",
    include: ["Attention to detail", "Following instructions and guidelines", "Written communication", "Time management", "Critical thinking"],
    avoid: ["Soft skills with no example anywhere in the CV"],
    example: "Attention to detail · Following detailed guidelines · Clear written justifications · Working independently to deadlines" },
  { title: "Projects, certifications & training", why: "Especially useful if you have little formal work experience.",
    include: ["Academic or personal projects with one result line", "Online courses and certificates (including this academy's)", "Workshops or technical training"],
    avoid: ["Certificates you haven't finished"],
    example: "AI Platform Skills certificate — AI Talent Academy (2026): 40 modules, including rubric grading and fact-checking." },
];

// Hard skills by background (what to highlight for your field).
export const BY_BACKGROUND = [
  ["Computer science / IT", "Python, Java, JavaScript, SQL, Git, debugging, code review"],
  ["Biology / life sciences", "Lab techniques, experimental design, scientific writing, data interpretation"],
  ["Chemistry / physics", "Problem solving, calculations, lab safety, technical writing"],
  ["Mathematics / statistics", "Probability, statistics, algebra, step-by-step proofs, data analysis"],
  ["Medicine / nursing / pharmacy", "Clinical knowledge, patient safety, medication checks, clear explanations"],
  ["Law", "Legal research, case analysis, precise drafting, compliance"],
  ["Business / finance / accounting", "Financial analysis, Excel, reconciliations, market research"],
  ["English / linguistics / languages", "Grammar, proofreading, editing, translation, language evaluation"],
  ["History / social sciences", "Research, source evaluation, academic writing, fact-checking"],
  ["Education / teaching", "Explaining clearly, marking with rubrics, lesson planning, feedback"],
];

export const CV_TIPS = [
  "Keep it to about 1–2 pages.",
  "Use a clean layout with clear headings and consistent dates.",
  "Save and send it as a PDF unless another format is asked for.",
  "Proofread carefully: spelling mistakes cost you on writing-heavy projects.",
  "Use keywords that match your real expertise (\"rubric grading\", \"fact-checking\", \"SQL\").",
  "Tailor it to the project: lead with the most relevant experience.",
  "Never invent qualifications, jobs or skills. Platforms test you, and it shows.",
  "A degree alone doesn't guarantee a project. Show what you know and what you can do.",
];

export const CV_TEMPLATE = `FULL NAME
City, Country · professional.email@example.com · +000 000 000 0000 · linkedin.com/in/yourname

PROFESSIONAL SUMMARY
[Background/degree] with [X years] of experience in [your strongest areas]. Skilled at [2–3 skills, e.g. checking accuracy, following detailed guidelines, clear written explanations]. [One concrete result.] Interested in AI training and evaluation work in [your field].

EDUCATION
[Degree] in [Field] — [Institution] | [Year–Year]
Relevant coursework: [Course] · [Course] · [Course]

WORK EXPERIENCE
[Job title] — [Organisation] | [Mon Year] – [Mon Year or Present]
• [Action verb] [what you did] across [number] [items/tasks], achieving [result or %].
• [Action verb] [what you did], [result].
• Used [tools] to [purpose].

HARD SKILLS
[Tool] · [Tool] · [Subject knowledge] · [Language (level)]

SOFT SKILLS
Attention to detail · Following guidelines · Written communication · Time management

PROJECTS & CERTIFICATIONS
[Project or certificate] — [Provider] ([Year]): [one line on what you did or learned].
`;
