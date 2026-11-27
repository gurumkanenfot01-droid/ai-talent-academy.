// CV Intelligence: an evidence-based analysis that runs in the browser.
// Every skill, strength and score is tied to sentences that actually appear in the CV.
// Nothing is invented: if the CV doesn't show it, the report says "Not demonstrated".

const MONTHS = { jan: 0, feb: 1, mar: 2, apr: 3, may: 4, jun: 5, jul: 6, aug: 7, sep: 8, sept: 8, oct: 9, nov: 10, dec: 11 };
const MONTH_RE = "(jan(?:uary)?|feb(?:ruary)?|mar(?:ch)?|apr(?:il)?|may|june?|july?|aug(?:ust)?|sept?(?:ember)?|oct(?:ober)?|nov(?:ember)?|dec(?:ember)?)";
const POINT = `(?:${MONTH_RE}\\.?\\s+(\\d{4})|(\\d{1,2})\\/(\\d{4})|(\\d{4}))`;
const RANGE = new RegExp(`${POINT}\\s*(?:-|–|—|to|until)\\s*(?:(present|current|now|date|ongoing)|${POINT})`, "ig");
const NOW = new Date(2026, 10, 27);

function toMonth(m) {
  // m: [monthName, year, mm, yyyy, yearOnly]
  if (m[0] && m[1]) return +m[1] * 12 + MONTHS[m[0].toLowerCase().slice(0, m[0].toLowerCase().startsWith("sept") ? 4 : 3)];
  if (m[2] && m[3]) return +m[3] * 12 + (+m[2] - 1);
  if (m[4]) return +m[4] * 12;
  return null;
}

// ---------------- lexicons ----------------
// group: ai (maps onto AI-training work), technical (tools), transferable
const SKILLS = [
  // AI-relevant
  { id: "ai-eval", name: "AI evaluation", group: "ai", explicit: /\b(ai|llm|model|chatbot)[- ]?(response )?(evaluat\w*|rat(er|ing))|response evaluat\w*|evaluat\w* (ai|llm|model|chatbot)/i, evidence: /\b(evaluat\w*|rat(ed|ing)|scor(ed|ing)|assess\w*)\b[^.]*\b(ai|llm|model|chatbot|responses?|outputs?)\b/i, profile: "response-evaluation", aliases: ["LLM evaluation", "AI response evaluation"] },
  { id: "annotation", name: "Data annotation", group: "ai", explicit: /annotat\w*/i, evidence: /\b(label(l)?(ed|ing)|bounding box\w*|tagg(ed|ing)|segment(ed|ation)|keypoint)/i, profile: "data-annotation" },
  { id: "qa", name: "Quality assurance", group: "ai", explicit: /quality assurance|\bQA\b|quality control|\bQC\b/i, evidence: /\b(audit\w*|re-?audit|gold[- ]standard|calibrat\w*|error rate|spot[- ]check|accuracy (rate|score)|review(ed)? (batches|tasks|work))/i, profile: "data-quality" },
  { id: "ranking", name: "Ranking & preference rating", group: "ai", explicit: /\brank(ed|ing)\b|pairwise|preference (rating|ranking|strength|data)|rlhf/i, evidence: /side[- ]by[- ]side|compar(ed|ing) [^.]*(responses|outputs|pairs)/i, profile: "rlhf" },
  { id: "rubric", name: "Rubric-based scoring", group: "ai", explicit: /rubric/i, evidence: /scor(ed|ing) [^.]*(criteria|guideline|scale)/i, profile: "rubric-grading" },
  { id: "classification", name: "Classification", group: "ai", explicit: /classif\w*/i, evidence: /\b(sentiment|intent|categori[sz]\w*|topic label)/i, profile: "data-labelling" },
  { id: "content-review", name: "Content review", group: "ai", explicit: /content review/i, evidence: /review(ed|ing)? [^.]*(content|responses|posts|outputs) [^.]*(accuracy|safety|tone|quality|policy)/i, profile: "response-evaluation" },
  { id: "moderation", name: "Moderation (trust & safety)", group: "ai", explicit: /moderat\w*|trust (and|&) safety/i, evidence: /policy violation|harmful content|flag(ged|ging) (content|posts)/i, profile: "ai-safety" },
  { id: "prompt", name: "Prompt writing", group: "ai", explicit: /prompt (engineering|writing|design|creation)/i, evidence: /\b(wrote|writing|created|designed) [^.]*prompts?\b|prompts? for /i, profile: "prompt-engineering" },
  { id: "red-team", name: "Red-teaming & safety testing", group: "ai", explicit: /red[- ]team\w*/i, evidence: /adversarial|jailbreak|safety test/i, profile: "ai-safety" },
  { id: "fact-check", name: "Fact-checking", group: "ai", explicit: /fact[- ]check\w*/i, evidence: /check(ed|ing) sources|verif(ied|y|ying) [^.]*(facts|claims|sources|citations)|fabricated citation|unsupported claim/i, profile: "fact-checking" },
  { id: "transcription", name: "Transcription", group: "ai", explicit: /transcri\w*/i, evidence: /audio (segments|files|data)|speech data/i, profile: "data-annotation" },
  { id: "translation", name: "Translation & localisation", group: "ai", explicit: /translat\w*|locali[sz]\w*/i, evidence: /interpret(er|ing)/i, profile: "translation" },
  { id: "instruction", name: "Instruction following", group: "ai", explicit: /instruction[- ]following/i, evidence: /\b(follow(ed|ing)?|appl(ied|ying)) [^.]*(guidelines?|written rules|style guide|instructions)|hidden constraints/i, profile: "guidelines" },
  { id: "research", name: "Research", group: "ai", explicit: /\bresearch\w*/i, evidence: /dissertation|thesis|literature review|survey (data|design|research)|study (design|on)/i, profile: "research" },
  { id: "data-analysis", name: "Data analysis", group: "ai", explicit: /data analy\w*|statistical analy\w*/i, evidence: /\b(analy[sz](ed|ing)|statistic\w*|regression|sampling|dashboard|cohen'?s kappa|inter[- ]annotator agreement|pivot table)/i, profile: "data-analysis" },
  { id: "tech-eval", name: "Technical / code evaluation", group: "ai", explicit: /code review|technical evaluation/i, evidence: /review(ed)? [^.]*code|debug\w*|unit test|pull request/i, profile: "code-evaluation" },
  { id: "writing", name: "Written communication", group: "ai", explicit: /written communication|technical writing|copywrit\w*/i, evidence: /\b(wrote|writing|drafted|authored|published) [^.]*(rationale|report|guideline|ruling|article|documentation|notes|examples|content)/i, profile: "technical-writing" },
  // transferable
  { id: "critical", name: "Critical thinking", group: "transferable", explicit: /critical thinking/i, evidence: /root[- ]cause|investigat\w*|analy[sz](ed|ing|is)|traced [^.]*(error|issue)|evaluat\w*/i },
  { id: "detail", name: "Attention to detail", group: "transferable", explicit: /attention to detail|detail[- ]oriented/i, evidence: /\b(accura\w*|errors?|duplicates?|missing values?|inconsisten\w*|check(ed|ing|s)|precise|meticulous|proofread\w*)/i },
  { id: "communication", name: "Communication", group: "transferable", explicit: /communicat\w*/i, evidence: /\b(wrote|written|present(ed|ation)|report(s|ed|ing)?|document(ed|ation)|explain(ed|ing)|liais\w*)\b/i },
  { id: "decision", name: "Decision making", group: "transferable", explicit: /decision[- ]making|decisions?/i, evidence: /\b(decid\w*|escalat\w*|prioriti[sz]\w*|selected|judg(e|ed|ement|ment))\b/i },
  { id: "mentoring", name: "Mentoring & training", group: "transferable", explicit: /mentor\w*|coach\w*/i, evidence: /\btrain(ed|ing) [^.]*(new|staff|team|officers|colleagues|raters|annotators|students)|onboard\w*/i },
  { id: "leadership", name: "Leadership", group: "transferable", explicit: /leadership|team lead/i, evidence: /\b(led|lead(ing)?|managed|supervis\w*|coordinat\w*|ran (weekly|daily|regular))\b/i },
  { id: "teamwork", name: "Teamwork", group: "transferable", explicit: /teamwork|team player/i, evidence: /collaborat\w*|cross[- ]functional|with (the )?team/i },
  { id: "time", name: "Time management", group: "transferable", explicit: /time management/i, evidence: /deadlines?|turnaround|on time|ahead of schedule|throughput/i },
  { id: "problem", name: "Problem solving", group: "transferable", explicit: /problem[- ]solving/i, evidence: /\b(solved|resolved|fixed|improv(ed|ing)|reduc(ed|ing)|streamlin\w*)\b/i },
];

const TOOLS = [
  ["SQL", /\bsql\b|mysql|postgres/i, "sql"], ["Python", /\bpython\b/i, "python"], ["Microsoft Excel", /\bexcel\b/i, "spreadsheets"], ["Google Sheets", /google sheets/i, "spreadsheets"],
  ["Power BI", /power ?bi/i, "data-analysis"], ["Tableau", /tableau/i, "data-analysis"], ["Looker Studio", /looker/i, "data-analysis"], ["SPSS", /\bspss\b/i, "statistics"], ["Stata", /\bstata\b/i, "statistics"], ["R", /\bR (programming|studio)\b|\bRStudio\b|\bR,\s|\bR and\b/, "statistics"],
  ["Label Studio", /label studio/i, "data-annotation"], ["CVAT", /\bcvat\b/i, "data-annotation"], ["Labelbox", /labelbox/i, "data-annotation"], ["Prodigy", /\bprodigy\b/i, "data-annotation"],
  ["JavaScript", /javascript|\bjs\b|typescript/i, null], ["HTML/CSS", /\bhtml\b|\bcss\b/i, null], ["Git/GitHub", /\bgit(hub)?\b/i, "git-github"], ["Jira", /\bjira\b/i, null],
  ["pandas", /\bpandas\b/i, "data-analysis"], ["scikit-learn", /scikit|sklearn/i, null], ["TensorFlow/PyTorch", /tensorflow|pytorch/i, null], ["Microsoft Word", /microsoft word|ms word/i, null], ["PowerPoint", /powerpoint/i, null], ["Canva", /\bcanva\b/i, null],
];

const DOMAINS = [
  ["AI training data and LLM evaluation", /\b(ai|llm|chatbot|machine learning|model outputs?|annotat\w*|rlhf)\b/i],
  ["Data annotation and labelling", /annotat\w*|label(l)?(ed|ing)|bounding box|transcri\w*/i],
  ["Data quality and research", /data quality|survey|validation|research|records/i],
  ["Statistics and quantitative analysis", /statistic\w*|quantitative|sampling|regression|kappa|econometric/i],
  ["Healthcare and medicine", /\b(nurs\w*|clinic\w*|patients?|hospital|medic\w*|pharmac\w*|health ?care|midwi\w*)\b/i],
  ["Law and legal", /\b(legal|law|paralegal|court|litigation|contracts?)\b/i],
  ["Finance and accounting", /\b(accounting|accountant|finance|financial|bank(ing)?|tax|bookkeep\w*|ican|acca)\b/i],
  ["Education and teaching", /\b(teach(?!ing hospital)\w*|tutor\w*|lectur\w*|curriculum|classroom|pupils)\b/i],
  ["Software development", /\b(software|developer|programm\w*|web develop\w*|frontend|backend|full[- ]stack)\b/i],
  ["Customer support", /customer (service|support)|call cent(re|er)|helpdesk|support agent/i],
  ["Writing and editing", /\b(writer|editor|editing|journalis\w*|copywrit\w*|proofread\w*|content writ\w*)\b/i],
  ["Languages and translation", /translat\w*|interpret\w*|locali[sz]\w*/i],
];

const LANGS = ["English", "Hausa", "Yoruba", "Igbo", "Pidgin", "French", "Arabic", "Swahili", "Spanish", "Portuguese", "German", "Chinese", "Mandarin", "Hindi", "Amharic", "Zulu", "Twi", "Fula", "Fulfulde", "Kanuri", "Tiv", "Efik", "Ibibio", "Urdu", "Italian", "Russian", "Japanese", "Korean", "Dutch", "Turkish"];
const LEVELS = /(native|mother tongue|first language|fluent|proficient|professional( working)?|advanced|intermediate|conversational|basic|beginner|elementary)/i;
const DEGREES = /\b(ph\.?d|doctorate|m\.?sc|m\.?a\b|mba|m\.?eng|master'?s?|b\.?sc|b\.?a\b|b\.?eng|b\.?ed|llb|mbbs|b\.?pharm|bachelor'?s?|hnd|ond|nce|diploma|certificate|certification|certified|licen[cs]e|registered nurse|chartered)\b/i;
const ACTION = /^(led|built|managed|evaluated|reviewed|audited|labell?ed|annotated|wrote|designed|developed|created|improved|reduced|increased|trained|mentored|analy[sz]ed|ranked|scored|compared|validated|prepared|coordinated|delivered|transcribed|classified|introduced|raised|ran|tracked|used|completed|identified|investigated|supervised|achieved|launched|implemented|maintained|conducted|translated|taught|tested)\b/i;
const HEADINGS = { summary: /^(professional )?(summary|profile|about me|objective|career objective|personal statement)$/i, experience: /^(work |professional |employment )?(experience|history|employment)( history)?$|^career history$/i, education: /^(education|academic (background|qualifications)|qualifications)$/i, skills: /^(core |key |technical )?(skills|competencies|tools|technical skills|skills (and|&) tools)$/i, certifications: /^(certifications?|certificates|courses|training|licen[cs]es)$/i, languages: /^languages?$/i, projects: /^(projects?|research( projects)?|publications?)$/i, achievements: /^(key )?(achievements|accomplishments|highlights)$/i };

// ---------------- helpers ----------------
const clean = (s) => s.replace(/^[\s•●▪◦\-*–·>]+/, "").replace(/\s+/g, " ").trim();
const hasNumber = (s) => /\d/.test(s.replace(/\b(19|20)\d{2}\b/g, ""));
const words = (s) => s.split(/\s+/).filter(Boolean).length;
const quoteOf = (s) => { const t = clean(s); return t.length > 230 ? t.slice(0, 227).replace(/\s\S*$/, "") + "…" : t; };

function bestUnits(units, re, n = 2) {
  return units.filter((u) => re.test(u.text)).sort((a, b) => (hasNumber(b.text) - hasNumber(a.text)) || (b.text.length - a.text.length)).slice(0, n);
}

function mergeIntervals(list) {
  const iv = list.filter((x) => x.start != null && x.end != null && x.end >= x.start).map((x) => [x.start, x.end]).sort((a, b) => a[0] - b[0]);
  let total = 0, cur = null;
  for (const [s, e] of iv) {
    if (!cur) cur = [s, e];
    else if (s <= cur[1]) cur[1] = Math.max(cur[1], e);
    else { total += cur[1] - cur[0] + 1; cur = [s, e]; }
  }
  if (cur) total += cur[1] - cur[0] + 1;
  return total; // months
}
const yrs = (months) => (months <= 0 ? null : months < 12 ? "<1 yr" : `~${(months / 12).toFixed(1).replace(/\.0$/, "")} yrs`);

// ---------------- main ----------------
export function analyseCv(rawText) {
  const text = rawText.replace(/\r/g, "").replace(/[ \t]/g, " ");
  const lines = text.split("\n").map((l) => l.trim()).filter(Boolean);
  if (words(text) < 40) throw new Error("There isn't enough text to analyse. If your CV is a scanned image PDF, please upload the Word version or paste the text.");

  // sections and units (bullets / sentences)
  let section = "top";
  const sections = new Set();
  const units = [];
  const headingLines = [];
  const ASPIRATION = /\b(looking to|seeking|aspir\w*|interested in|want to|hope to|keen to|would like to|goal is|eager to)\b/i;
  lines.forEach((line, i) => {
    const bare = line.replace(/[:\s]+$/, "");
    const key = Object.keys(HEADINGS).find((k) => HEADINGS[k].test(bare));
    if (key && bare.length < 45) { section = key; sections.add(key); headingLines.push(i); return; }
    for (const part of line.split(/(?<=[.;])\s+(?=[A-Z])/)) {
      const t = clean(part);
      if (t.length > 2) units.push({ text: t, section, line: i, aspiration: ASPIRATION.test(t) });
    }
  });

  // contact + name
  const email = (text.match(/[\w.+-]+@[\w-]+\.[\w.]+/) || [])[0];
  const phone = (text.match(/(\+?\d[\d\s()-]{8,}\d)/) || [])[0];
  const nameLine = lines.slice(0, 4).find((l) => /^[A-Z][a-zA-Z'’-]+(\s+[A-Z][a-zA-Z'’.-]+){1,3}$/.test(l) && !DEGREES.test(l));
  const headline = lines.slice(0, 8).find((l) => l.includes("|") && !l.includes("@")) || null;

  // experience: date ranges → roles
  const roles = [];
  lines.forEach((line, i) => {
    RANGE.lastIndex = 0;
    let m;
    while ((m = RANGE.exec(line))) {
      const start = toMonth([m[1], m[2], m[3], m[4], m[5]]);
      const end = m[6] ? NOW.getFullYear() * 12 + NOW.getMonth() : toMonth([m[7], m[8], m[9], m[10], m[11]]);
      const titleText = clean(line.replace(m[0], "").replace(/[|,–—-]+\s*$/, "")) || clean(lines[i - 1] || "");
      roles.push({ line: i, start, end, current: !!m[6], title: titleText.replace(/\s*[|,]\s*$/, "").slice(0, 120) });
    }
  });
  roles.sort((a, b) => a.line - b.line);
  roles.forEach((r, k) => {
    const nextRole = roles[k + 1]?.line ?? lines.length;
    const nextHead = headingLines.find((h) => h > r.line) ?? lines.length;
    const titleOnDateLine = clean(lines[r.line].replace(RANGE, "")).length > 3;
    r.text = lines.slice(titleOnDateLine ? r.line : Math.max(0, r.line - 1), Math.min(nextRole, nextHead)).join(" ");
    r.months = r.start != null && r.end != null ? Math.max(1, r.end - r.start + 1) : 0;
    const isEdu = DEGREES.test(r.title) && !/(analyst|officer|annotator|evaluator|manager|engineer|developer|assistant|intern|nurse|teacher)/i.test(r.title);
    r.education = isEdu || units.some((u) => u.line === r.line && u.section === "education");
  });
  const jobs = roles.filter((r) => !r.education);
  const totalMonths = mergeIntervals(jobs);
  // concurrent roles
  const overlaps = [];
  for (let a = 0; a < jobs.length; a++) for (let b = a + 1; b < jobs.length; b++) {
    const x = jobs[a], y = jobs[b];
    if (x.start != null && y.start != null && x.start <= y.end && y.start <= x.end && Math.min(x.end, y.end) - Math.max(x.start, y.start) >= 2) overlaps.push([x, y]);
  }
  // order check: reverse chronological?
  const starts = jobs.map((j) => j.start).filter((s) => s != null);
  const reverseChrono = starts.every((s, i) => i === 0 || s <= starts[i - 1] + 1);

  // qualifications & languages
  const qualUnits = units.filter((u) => DEGREES.test(u.text) && (u.section === "education" || u.section === "certifications" || /university|college|polytechnic|institute|school|academy|coursera|google|certificate/i.test(u.text)));
  const qualifications = [...new Map(qualUnits.map((u) => [u.text.slice(0, 60), u.text])).values()].slice(0, 10);
  const languages = [];
  for (const L of LANGS) {
    const re = new RegExp(`\\b${L}\\b[^\\n,;]{0,25}`, "gi");
    const ms = [...text.matchAll(re)];
    if (ms.length) {
      const withLvl = ms.find((m) => LEVELS.test(m[0]));
      const m = withLvl || ms[0];
      const lvl = withLvl ? (m[0].match(LEVELS) || [])[0] : null;
      if (lvl || sections.has("languages") || /language/i.test(text.slice(Math.max(0, m.index - 80), m.index))) languages.push({ name: L, level: lvl ? lvl.toLowerCase() : "level not stated" });
    }
  }

  // skills with evidence
  const found = {};
  for (const s of SKILLS) {
    const real = units.filter((u) => !u.aspiration);
    const explicitHits = real.filter((u) => s.explicit.test(u.text));
    const evidenceHits = real.filter((u) => s.evidence.test(u.text) || s.explicit.test(u.text));
    if (!evidenceHits.length) { found[s.id] = { ...s, shown: false }; continue; }
    const explicit = explicitHits.length > 0;
    const nums = evidenceHits.filter((u) => hasNumber(u.text)).length;
    const confidence = Math.min(99, 52 + 9 * Math.min(evidenceHits.length, 4) + (nums ? 8 : 0) + (explicit ? 8 : 0));
    const quotes = bestUnits(real, explicit ? s.explicit : s.evidence, 2).map((u) => quoteOf(u.text));
    const weight = explicit || evidenceHits.length >= 2 ? 1 : 0.5;  // a single inferred hint counts half
    found[s.id] = { ...s, shown: true, explicit, count: evidenceHits.length, numeric: nums, confidence, quotes, weight, strength: evidenceHits.length >= 3 || (evidenceHits.length >= 2 && nums) ? "Strong" : "Moderate" };
  }
  const tools = TOOLS.map(([name, re, profile]) => {
    const hits = units.filter((u) => re.test(u.text));
    if (!hits.length) return null;
    const q = hits.sort((a, b) => (b.section !== "skills") - (a.section !== "skills") || b.text.length - a.text.length)[0];
    return { name, profile, explicit: true, confidence: Math.min(99, 70 + hits.length * 8 + (hits.some((h) => h.section !== "skills") ? 10 : 0)), quote: quoteOf(q.text), usedInWork: hits.some((h) => h.section !== "skills") };
  }).filter(Boolean);

  const ai = Object.values(found).filter((s) => s.group === "ai");
  const transferable = Object.values(found).filter((s) => s.group === "transferable" && s.shown).sort((a, b) => b.confidence - a.confidence);
  const aiShown = ai.filter((s) => s.shown).sort((a, b) => b.confidence - a.confidence);
  const aiMissing = ai.filter((s) => !s.shown);

  // capabilities
  const cap = (name, ids) => {
    const hits = ids.map((id) => found[id]).filter((s) => s?.shown);
    const count = hits.reduce((a, s) => a + s.count, 0);
    const numeric = hits.reduce((a, s) => a + s.numeric, 0);
    const level = count >= 4 || (count >= 2 && numeric >= 2) ? "Strong" : count >= 1 ? "Moderate" : "Not shown";
    const evidence = hits.flatMap((s) => s.quotes).slice(0, 2);
    return { name, level, evidence };
  };
  const capabilities = [
    cap("Leadership / responsibility", ["leadership", "mentoring"]),
    cap("Analytical ability", ["data-analysis", "critical"]),
    cap("Communication strength", ["communication", "writing"]),
    cap("Research experience", ["research"]),
    cap("Quality / review experience", ["qa", "ai-eval", "content-review"]),
    cap("Decision-making experience", ["decision", "ranking"]),
  ];

  // domain expertise
  const domains = DOMAINS.map(([name, re]) => {
    const roleMonths = mergeIntervals(jobs.filter((j) => re.test(j.text)));
    const eduHit = qualifications.some((q) => re.test(q)) || roles.some((r) => r.education && re.test(r.text));
    const mentions = units.filter((u) => re.test(u.text)).length;
    if (!roleMonths && !(eduHit && mentions >= 2) && mentions < 3) return null;
    const ev = jobs.filter((j) => re.test(j.text)).map((j) => j.title).filter(Boolean).slice(0, 3);
    return {
      name, months: roleMonths, years: yrs(roleMonths) || "Years unclear",
      detail: ev.length ? `Roles: ${ev.join("; ")}.` : eduHit ? "Shown through your qualifications and project work." : "Mentioned in your CV, but not tied to a dated role.",
      weight: Math.min(1, (roleMonths / 60) + (eduHit ? 0.25 : 0) + Math.min(mentions, 6) * 0.04),
    };
  }).filter(Boolean).sort((a, b) => b.weight - a.weight).slice(0, 6);

  // role alignment
  const has = (id) => found[id]?.shown || tools.some((t) => t.name.toLowerCase().startsWith(id));
  const w = (id) => (found[id]?.shown ? found[id].weight : 0);
  const toolHas = (re) => tools.some((t) => re.test(t.name));
  const ROLES = [
    { name: "Data Annotator", needs: ["annotation", "classification", "detail"], nice: ["instruction", "transcription", "qa"], tools: /label studio|cvat|labelbox|prodigy/i },
    { name: "AI Response Evaluator (LLM Rater)", needs: ["ai-eval", "rubric", "writing"], nice: ["instruction", "fact-check", "critical", "content-review"] },
    { name: "Preference Ranking Specialist (RLHF)", needs: ["ranking", "ai-eval"], nice: ["rubric", "writing", "critical", "decision"] },
    { name: "Data Quality Analyst", needs: ["qa", "data-analysis", "detail"], nice: ["communication", "research"], tools: /sql|excel|sheets|looker|power bi|tableau/i },
    { name: "Audio Annotator / Transcriber", needs: ["transcription", "detail"], nice: ["annotation", "instruction"], langs: 2 },
    { name: "AI Coding Evaluator", needs: ["tech-eval"], nice: ["ai-eval", "critical", "writing"], tools: /python|javascript|git/i },
    { name: "Prompt Writer / Engineer", needs: ["prompt", "writing"], nice: ["ai-eval", "red-team", "critical"] },
    { name: "Content Moderator (Trust & Safety)", needs: ["moderation", "decision"], nice: ["instruction", "qa", "detail"] },
    { name: "Translator / Multilingual AI Trainer", needs: ["translation"], nice: ["writing", "annotation", "ai-eval"], langs: 2 },
    { name: "Research Analyst", needs: ["research", "data-analysis"], nice: ["writing", "critical", "fact-check"] },
  ];
  for (const d of domains) {
    if (/Healthcare|Law|Finance|Education/.test(d.name) && d.months >= 6) ROLES.push({ name: `Subject-Matter Expert: ${d.name.split(" and ")[0]}`, needs: ["ai-eval"], nice: ["writing", "fact-check", "critical"], domain: d });
  }
  const label = (id) => SKILLS.find((s) => s.id === id)?.name || id;
  const alignment = ROLES.map((r) => {
    const needHit = r.needs.filter(has);
    const niceHit = r.nice.filter(has);
    let extra = 0, extraMax = 0;
    const demo = [...needHit, ...niceHit].map(label);
    const gaps = r.needs.filter((id) => !has(id)).map(label);
    if (r.tools) { extraMax++; if (toolHas(r.tools)) { extra++; demo.push(`Tools: ${tools.filter((t) => r.tools.test(t.name)).map((t) => t.name).join(", ")}`); } else gaps.push("Relevant tools named in the CV"); }
    if (r.langs) { extraMax++; if (languages.length >= r.langs) { extra++; demo.push(`Languages: ${languages.map((l) => l.name).join(", ")}`); } else gaps.push("A second language with a stated level"); }
    if (r.domain) { extraMax++; extra++; demo.push(`${r.domain.name} (${r.domain.years})`); }
    const needW = r.needs.reduce((a, id) => a + w(id), 0) / r.needs.length;
    const niceW = r.nice.reduce((a, id) => a + w(id), 0) / r.nice.length;
    const score = r.domain
      ? Math.round(100 * (0.5 * Math.min(1, (r.domain.months || 12) / 36) + 0.3 * needW + 0.2 * niceW))
      : Math.round(100 * (0.62 * needW + 0.25 * niceW + (extraMax ? 0.13 * (extra / extraMax) : 0.13 * needW)));
    return { name: r.name, score, demonstrate: demo, gaps };
  }).filter((r) => r.score >= 25).sort((a, b) => b.score - a.score).slice(0, 6);

  // quality bands
  const bulletUnits = units.filter((u) => u.section === "experience" || u.section === "achievements" || u.section === "projects");
  const workUnits = bulletUnits.length >= 4 ? bulletUnits : units;
  const actionShare = workUnits.filter((u) => ACTION.test(u.text)).length / Math.max(1, workUnits.length);
  const numShare = workUnits.filter((u) => hasNumber(u.text)).length / Math.max(1, workUnits.length);
  const avgWords = workUnits.reduce((a, u) => a + words(u.text), 0) / Math.max(1, workUnits.length);
  const longUnits = workUnits.filter((u) => words(u.text) > 40).length;
  const totalWords = words(text);
  const coreSections = ["summary", "experience", "education", "skills"];
  const relevanceShare = units.filter((u) => SKILLS.some((s) => s.group !== "transferable" && (s.explicit.test(u.text) || s.evidence.test(u.text))) || TOOLS.some(([, re]) => re.test(u.text))).length / Math.max(1, units.length);
  const clamp = (n) => Math.max(20, Math.min(99, Math.round(n)));
  const bands = [
    { name: "Clarity", score: clamp(55 + actionShare * 30 + (avgWords >= 8 && avgWords <= 28 ? 12 : 0) + (headline ? 4 : 0)), note: actionShare > 0.5 ? "Most points start with a clear action verb and say what you did." : "Many points don't start with an action verb; lead with what you did (Evaluated, Built, Audited…)." },
    { name: "Structure", score: clamp(45 + coreSections.filter((s) => sections.has(s)).length * 11 + (reverseChrono ? 8 : 0) + (email ? 3 : 0)), note: `${coreSections.filter((s) => sections.has(s)).length} of 4 core sections found (summary, experience, education, skills)${reverseChrono ? ", in reverse-chronological order" : ""}.` },
    { name: "Relevance", score: clamp(40 + relevanceShare * 75), note: relevanceShare > 0.5 ? "Most content supports AI-training, data and evaluation work." : "A lot of the content isn't connected to the roles you're targeting. Highlight transferable evidence." },
    { name: "Measurable achievements", score: clamp(35 + numShare * 90), note: numShare > 0.4 ? "Strong use of numbers: volumes, accuracy rates and improvements." : "Few results are measured. Add numbers (tasks per week, accuracy %, people trained)." },
    { name: "Skills visibility", score: clamp(45 + (sections.has("skills") ? 20 : 0) + Math.min(tools.length, 6) * 4 + Math.min(aiShown.length, 6) * 2), note: sections.has("skills") ? "There is a skills section, backed up by evidence in your experience." : "There's no clear skills section, so recruiters must hunt for your skills." },
    { name: "Consistency", score: clamp(92 - overlaps.length * 6 - (jobs.some((j) => j.start == null) ? 8 : 0) - (reverseChrono ? 0 : 8)), note: overlaps.length ? "Some roles overlap in time. Make it clear which were part-time or concurrent." : "Dates and roles are consistent." },
    { name: "Readability", score: clamp(90 - longUnits * 5 - (totalWords > 1400 ? 12 : 0) - (totalWords < 250 ? 15 : 0) - (avgWords > 30 ? 10 : 0)), note: longUnits ? `${longUnits} point(s) are over 40 words; split them into shorter bullets.` : "Points are concise and easy to scan." },
    { name: "AI relevance", score: clamp(30 + Math.min(aiShown.length, 10) * 7), note: aiShown.length >= 6 ? `Direct evidence of ${aiShown.slice(0, 4).map((s) => s.name.toLowerCase()).join(", ")} and more.` : aiShown.length ? `Some AI-relevant evidence (${aiShown.map((s) => s.name.toLowerCase()).slice(0, 3).join(", ")}). Add more task-specific detail.` : "No AI-training work is shown yet. Use practice tasks and courses here to build evidence." },
  ];
  const overall = Math.round(bands.reduce((a, b) => a + b.score, 0) / bands.length);

  // improvements
  const improvements = [];
  const add = (title, detail) => improvements.push({ title, detail });
  if (overlaps.length) add("Clarify concurrent employment", `State whether ${overlaps[0][0].title || "one role"} and ${overlaps[0][1].title || "another"} overlapped as part-time or contract work, and the weekly hours.`);
  if (numShare < 0.4) add("Add measurable results", "Turn duties into results: how many tasks you completed, your accuracy or agreement rate, how much time or rework you saved.");
  if (!sections.has("summary")) add("Add a short profile summary", "Two or three lines at the top: your target role, years of experience and two strongest skills.");
  if (!sections.has("skills")) add("Add a skills section", "List tools (e.g. Label Studio, Excel, SQL) and core skills (annotation, rubric scoring) under a clear heading.");
  if (actionShare < 0.5) add("Start bullets with action verbs", "Begin each point with a strong verb: Evaluated, Labelled, Audited, Trained, Improved.");
  if (longUnits) add("Shorten long bullet points", "Keep each point to one line or two, around 15–25 words.");
  if (!languages.length) add("List your languages", "Many AI projects need multilingual raters. Add each language with an honest level (native, fluent, professional).");
  if (aiMissing.some((s) => ["ai-eval", "annotation", "ranking", "rubric"].includes(s.id))) add("Show AI-training evidence", `Your CV doesn't yet show ${aiMissing.filter((s) => ["ai-eval", "annotation", "ranking", "rubric"].includes(s.id)).map((s) => s.name.toLowerCase()).join(", ")}. Complete practice tasks and modules here, then describe them honestly.`);
  if (!email) add("Add contact details", "Include a professional email and phone number near your name.");
  if (totalWords > 1400) add("Make it shorter", "Aim for 1–2 pages. Remove older or unrelated duties and keep the strongest evidence.");
  if (qualifications.length && !units.some((u) => (u.section === "education" || u.section === "projects") && /(dissertation|project|thesis)/i.test(u.text) && hasNumber(u.text))) add("Add project outcomes where available", "If you list a degree project or dissertation, add one factual line about its method or finding.");
  if (!improvements.length) add("Keep it updated", "Your CV is in strong shape. Add new projects and results as you complete them.");

  // profile suggestions
  const suggestions = [];
  const levelOf = (s) => (s.strength === "Strong" ? "Advanced" : "Intermediate");
  const seenProfile = new Set();
  for (const s of aiShown) if (s.profile && !seenProfile.has(s.profile)) { seenProfile.add(s.profile); suggestions.push({ id: `skill:${s.profile}`, kind: "skill", skill: s.profile, level: levelOf(s), title: s.name, detail: `The CV supports this: “${s.quotes[0]}”` }); }
  for (const t of tools) if (t.profile && !seenProfile.has(t.profile)) { seenProfile.add(t.profile); suggestions.push({ id: `skill:${t.profile}`, kind: "skill", skill: t.profile, level: t.usedInWork ? "Intermediate" : "Beginner", title: t.name, detail: `Named in your CV: “${t.quote}”` }); }
  for (const j of jobs.slice(0, 6)) suggestions.push({ id: `role:${j.title}`, kind: "experience", title: j.title || "Role", detail: `The CV records this role${j.start != null ? ` from ${fmt(j.start)} to ${j.current ? "the present" : fmt(j.end)}` : ""}.`, value: `${j.title}${j.start != null ? ` (${fmt(j.start)} – ${j.current ? "Present" : fmt(j.end)})` : ""}` });
  for (const q of qualifications.slice(0, 4)) suggestions.push({ id: `edu:${q.slice(0, 40)}`, kind: "education", title: q.length > 70 ? q.slice(0, 67) + "…" : q, detail: "The CV records this qualification.", value: q });
  if (languages.length) suggestions.push({ id: "langs", kind: "languages", title: "Languages", detail: languages.map((l) => `${l.name}: ${l.level}`).join(", "), value: languages.map((l) => `${l.name} (${l.level})`).join(", ") });

  // overview paragraph
  const aiJobs = jobs.filter((j) => DOMAINS[0][1].test(j.text));
  const aiMonths = mergeIntervals(aiJobs);
  const metricUnits = units.filter((u) => !u.aspiration && ["experience", "achievements", "summary", "projects"].includes(u.section) && !/@|\+?\d{3}[\s-]?\d{3}[\s-]?\d{4}/.test(u.text) && /\d+\s?%|\bfrom \d|\b\d{1,3}(,\d{3})+\b|\b\d{2,}\s+(tasks|hours|raters|people|students|patients|items|responses|records|messages|images)/i.test(u.text)).slice(0, 3).map((u) => quoteOf(u.text).replace(/\.$/, ""));
  const top = aiShown.slice(0, 5).map((s) => s.name.toLowerCase());
  const overview = [
    headline ? `${headline.split("|")[0].trim()}.` : nameLine ? `CV of ${nameLine}.` : "",
    totalMonths ? ` The CV shows about ${Math.round(totalMonths / 12) || "<1"} year(s) of work experience across ${jobs.length} role(s)${aiMonths ? `, including ${yrs(aiMonths)} in AI-training or annotation work` : ""}.` : jobs.length ? ` ${jobs.length} role(s) are listed.` : " No dated work history was found.",
    top.length ? ` The strongest evidence is for ${top.join(", ")}.` : " There is little direct evidence of AI-training work yet.",
    metricUnits.length ? ` Measurable results include: ${metricUnits.join("; ")}.` : " Adding measurable results would strengthen it.",
    ` Overall CV quality is ${overall}/100; the main improvement is “${improvements[0].title.toLowerCase()}”.`,
  ].join("");

  return {
    version: 1, generatedAt: Date.now(), engine: "local",
    person: { name: nameLine || null, headline, email: !!email, phone: !!phone },
    stats: { roles: jobs.length, qualifications: qualifications.length, words: totalWords, years: totalMonths ? +(totalMonths / 12).toFixed(1) : null, languages },
    overview,
    strengths: capabilities.filter((c) => c.level !== "Not shown").map((c) => ({ name: c.name, text: `${c.level} evidence: ${c.evidence.join(" ")}` })),
    transferable: transferable.slice(0, 8).map((s) => ({ name: s.name, explicit: s.explicit, confidence: s.confidence, quote: s.quotes[0] })),
    technical: tools.map((t) => ({ name: t.name, explicit: true, confidence: t.confidence, quote: t.quote })),
    aiSkills: aiShown.map((s) => ({ name: s.name, explicit: s.explicit, confidence: s.confidence, quote: s.quotes[0] })),
    capabilities,
    relevance: [...aiShown.map((s) => ({ name: s.name, shown: true, explicit: s.explicit, text: s.quotes[0] })), ...aiMissing.map((s) => ({ name: s.name, shown: false, text: "Not demonstrated: the CV doesn't show this yet." }))],
    domains,
    alignment,
    quality: { overall, bands, summary: overall >= 85 ? "A strong, evidence-rich CV for AI-training and data roles." : overall >= 70 ? "A solid CV with clear room to add evidence and polish." : "A CV that needs more structure and evidence before applying to AI-training platforms." },
    improvements: improvements.slice(0, 7),
    suggestions,
  };
}

function fmt(m) {
  const names = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
  return `${names[m % 12]} ${Math.floor(m / 12)}`;
}
