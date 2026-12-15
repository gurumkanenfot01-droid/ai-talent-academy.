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
  { id: "content-review", name: "Content review", group: "ai", explicit: /content review/i, evidence: /review(ed|ing)? [^.]*(content|responses|posts|outputs|records) [^.]*(accuracy|safety|tone|quality|policy|compliance)/i, profile: "response-evaluation" },
  { id: "moderation", name: "Moderation (trust & safety)", group: "ai", explicit: /moderat\w*|trust (and|&) safety/i, evidence: /policy violation|harmful content|flag(ged|ging) (content|posts)/i, profile: "ai-safety" },
  { id: "prompt", name: "Prompt writing", group: "ai", explicit: /prompt (engineering|writing|design|creation|testing|evaluation|optimi[sz]ation)/i, evidence: /\b(wrote|writing|created|designed|authored|authoring) [^.]*prompts?\b|prompts? for |prompt-testing/i, profile: "prompt-engineering" },
  { id: "red-team", name: "Red-teaming & safety testing", group: "ai", explicit: /red[- ]team\w*/i, evidence: /adversarial|jailbreak|safety test/i, profile: "ai-safety" },
  { id: "fact-check", name: "Fact-checking", group: "ai", explicit: /fact[- ]check\w*/i, evidence: /check(ed|ing) sources|verif(ied|y|ying) [^.]*(facts|claims|sources|citations|accuracy|information)|fabricated citation|unsupported claim|hallucinat\w*|factual (accuracy|errors?|inconsisten\w*)|supported by (available|the) (information|evidence|sources)/i, profile: "fact-checking" },
  { id: "transcription", name: "Transcription", group: "ai", explicit: /transcri\w*/i, evidence: /audio (segments|files|data)|speech data/i, profile: "data-annotation" },
  { id: "translation", name: "Translation & localisation", group: "ai", explicit: /translat\w*|locali[sz]\w*/i, evidence: /interpret(er|ing)/i, profile: "translation" },
  { id: "instruction", name: "Instruction following", group: "ai", explicit: /instruction[- ]following/i, evidence: /\b(follow(ed|ing|s)?|appl(ied|ying)|adher\w*|compl(y|ied|iance) with|strict\w*) [^.]*(guidelines?|written rules|style guide|instructions|standards|requirements|rubrics?|frameworks?)|hidden constraints|guideline adherence/i, profile: "guidelines" },
  { id: "research", name: "Research", group: "ai", explicit: /\bresearch\w*/i, evidence: /dissertation|thesis|literature review|survey (data|design|research)|study (design|on)/i, profile: "research" },
  { id: "data-analysis", name: "Data analysis", group: "ai", explicit: /data analy\w*|statistical analy\w*/i, evidence: /\b(analy[sz](ed|ing)|statistic\w*|regression|sampling|dashboard|cohen'?s kappa|inter[- ]annotator agreement|pivot table)/i, profile: "data-analysis" },
  { id: "tech-eval", name: "Technical / code evaluation", group: "ai", explicit: /code review|technical evaluation/i, evidence: /review(ed)? [^.]*code|debug\w*|unit test|pull request/i, profile: "code-evaluation" },
  { id: "writing", name: "Written communication", group: "ai", explicit: /written communication|technical writing|copywrit\w*/i, evidence: /\b(wrote|writing|drafted|authored|published|delivered|prepared|developing|developed|generated|documented) [^.]*(rationale|report|guideline|ruling|article|documentation|notes|examples|content|feedback|justification|solution|course materials|publication)|written (rationales?|justifications?|feedback)|academic writing|scientific (writing|reporting)|detailed (written )?justifications?/i, profile: "technical-writing" },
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
  ["Biology and life sciences", /\b(biolog\w*|life sciences?|biochem\w*|genetic\w*|genomic\w*|microbiolog\w*|ecolog\w*|zoolog\w*|botan\w*|molecular)\b/i],
  ["Chemistry", /\bchemist(ry|s)?\b|chemical (analysis|engineering)/i],
  ["Physics", /\bphysic(s|ist)\b/i],
  ["Mathematics", /\b(mathemat\w*|maths\b|calculus|algebra)/i],
  ["Engineering", /\b(civil|mechanical|electrical|electronic|chemical|structural|petroleum|aerospace) engineer\w*/i],
  ["Healthcare and medicine", /\b(nurs\w*|clinic\w*|patients?|hospital|medic\w*|pharmac\w*|health ?care|midwi\w*|physician|doctor)\b/i],
  ["Law and legal", /\b(legal|lawyers?|paralegal|court|litigation|attorney|solicitor|barrister|contract law|regulatory compliance)\b/i],
  ["Finance and accounting", /\b(accounting|accountant|financial analy\w*|finance (team|department|officer|manager)|bank(ing|er)|bookkeep\w*|ican|acca|audit(or|ing) (firm|firms))\b/i],
  ["Education and teaching", /\b(teach(?!ing hospital)\w*|tutor\w*|lectur\w*|curriculum|classroom|pupils|undergraduate)\b/i],
  ["Software development", /\b(software|developer|programm\w*|web develop\w*|frontend|front-end|backend|full[- ]stack|react|next\.js|typescript)\b/i],
  ["Customer support", /customer (service|support)|call cent(re|er)|helpdesk|support agent/i],
  ["Writing and editing", /\b(writer|editor|editing|journalis\w*|copywrit\w*|proofread\w*|content writ\w*)\b/i],
  ["Languages and translation", /translat\w*|interpret(er|ing)\b|locali[sz]\w*/i],
];
const COMPANYISH = /\b(remote|ltd|limited|inc|plc|llc|university|college|institute|school|hospital|bank|projects?|company|group|agency|foundation|ministry|council|platform|labs?)\b|—|–/i;
const BULLET_ONLY = /^[•●▪◦\-*–·>■□➢✓✔]+$/;
const SENSITIVE = /\b(marital status|married|single|divorced|religion|christian|muslim|date of birth|d\.o\.b|dob:|nationality:|passport (no|number)|national id|\bnin\b|gender:|sex:|state of origin|lga)\b/i;


const LANGS = ["English", "Hausa", "Yoruba", "Igbo", "Pidgin", "French", "Arabic", "Swahili", "Spanish", "Portuguese", "German", "Chinese", "Mandarin", "Hindi", "Amharic", "Zulu", "Twi", "Fula", "Fulfulde", "Kanuri", "Tiv", "Efik", "Ibibio", "Urdu", "Italian", "Russian", "Japanese", "Korean", "Dutch", "Turkish"];
const LEVELS = /(native|mother tongue|first language|fluent|proficient|professional( working)?|advanced|intermediate|conversational|basic|beginner|elementary)/i;
const DEGREES = /\b(ph\.?d|doctorate|m\.?sc|m\.?a\b|mba|m\.?eng|master'?s?|b\.?sc|b\.?a\b|b\.?eng|b\.?ed|llb|mbbs|b\.?pharm|bachelor'?s?|hnd|ond|nce|diploma|certificate|certification|certified|licen[cs]e|registered nurse|chartered)\b/i;
const ACTION = /^(led|built|managed|evaluated|reviewed|audited|labell?ed|annotated|wrote|written|designed|developed|created|improved|reduced|increased|trained|mentored|analy[sz]ed|ranked|scored|compared|validated|prepared|coordinated|delivered|transcribed|classified|introduced|raised|ran|tracked|used|completed|identified|investigated|supervised|achieved|launched|implemented|maintained|conducted|translated|taught|tested|performed|collaborated|partnered|generated|supported|authored|assisted|guided|documented|extracted|adapted|assessed|curated|verified|checked|organi[sz]ed|handled|resolved|streamlined|automated|established|drafted|edited|proofread|researched|presented|monitored|ensured|corrected|optimi[sz]ed|contributed|served|worked|successfully|helped|provided|oversaw|spearheaded|executed|produced|calibrated|flagged|labelled|labeled|rated|graded|crafted|refined|interpreted|modelled|modeled|published)\b/i;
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

// PDFs break bullets across lines and put bullet symbols on lines of their own.
// Join wrapped lines back into whole points so each bullet is analysed as one unit.
const isHeading = (l) => { const bare = l.replace(/[:\s]+$/, ""); return bare.length < 45 && Object.values(HEADINGS).some((re) => re.test(bare)); };
const RANGE1 = new RegExp(RANGE.source, "i");
const isDateLine = (l) => RANGE1.test(l);
function reflow(raw) {
  const out = [];
  let bulletNext = false;
  for (const line of raw) {
    if (BULLET_ONLY.test(line)) { bulletNext = true; continue; }
    const bulleted = /^[•●▪◦*–·>■□➢✓✔]\s*|^-\s+/.test(line);
    const content = clean(line);
    if (!content) continue;
    const prev = out[out.length - 1];
    const startsLower = /^[a-z(&,;]/.test(content);
    const prevOpen = prev && !/[.!?:;]$/.test(prev.text) && prev.text.length >= 55;
    const canJoin = prev && !prev.head && !prev.date && !isHeading(content) && !isDateLine(content);
    if (canJoin && (startsLower || (prevOpen && !bulleted && !bulletNext && !ACTION.test(content) && !/\|/.test(content)))) {
      prev.text = `${prev.text} ${content}`;
    } else {
      out.push({ text: content, head: isHeading(content), date: isDateLine(content), bullet: bulleted || bulletNext });
    }
    bulletNext = false;
  }
  return out.map((o) => o.text);
}

// ---------------- main ----------------
export function analyseCv(rawText) {
  const text = rawText.replace(/\r/g, "").replace(/[ \t]/g, " ");
  const lines = reflow(text.split("\n").map((l) => l.trim()).filter(Boolean));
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
    for (const part of line.replace(/([.;])\s+(?=[A-Z])/g, "$1\u0001").split("\u0001")) {
      const t = clean(part);
      if (t.length > 2) units.push({ text: t, section, line: i, aspiration: ASPIRATION.test(t) });
    }
  });

  // contact + name
  const email = (text.match(/[\w.+-]+@[\w-]+\.[\w.]+/) || [])[0];
  const phone = (text.match(/(\+?\d[\d\s()-]{8,}\d)/) || [])[0];
  const linkedin = (text.match(/linkedin\.com\/in\/[\w-]+/i) || [])[0] || null;
  const github = (text.match(/github\.com\/[\w-]+/i) || [])[0] || null;
  const firstHead = lines.findIndex((l) => isHeading(l));
  const topBlock = lines.slice(0, firstHead > 0 ? Math.min(firstHead, 6) : 5);
  const nameLine = topBlock.find((l) => !isHeading(l) && !/[\d@|:]/.test(l) && l.length <= 40 && !DEGREES.test(l)
    && (/^[A-Z][a-zA-Z'’-]+(\s+[A-Z][a-zA-Z'’.-]+){1,3}$/.test(l) || /^[A-Z][A-Z'’.-]+(\s+[A-Z][A-Z'’.-]+){0,3}$/.test(l))) || null;
  const ROLE_WORDS = /\b(trainer|specialist|analyst|engineer|evaluator|annotator|developer|scientist|researcher|writer|editor|nurse|doctor|teacher|lecturer|manager|consultant|expert|reviewer|tutor|accountant|lawyer|designer|translator)\b/i;
  const headline = topBlock.find((l) => ROLE_WORDS.test(l) && !/[@]|\d{5,}|phone|email/i.test(l) && l.length < 160 && (l.includes("|") || l.split(/\s+/).length <= 10) && !isHeading(l)) || null;
  const location = (lines.slice(0, 6).join(" | ").match(/\b([A-Z][a-zA-Z]+(?:\s[A-Z][a-zA-Z]+)?),\s*([A-Z][a-zA-Z]+(?:\s[A-Z][a-zA-Z]+)?)\b/) || [])[0] || null;

  // experience: date ranges → roles
  const roles = [];
  lines.forEach((line, i) => {
    RANGE.lastIndex = 0;
    let m;
    while ((m = RANGE.exec(line))) {
      const start = toMonth([m[1], m[2], m[3], m[4], m[5]]);
      const end = m[6] ? NOW.getFullYear() * 12 + NOW.getMonth() : toMonth([m[7], m[8], m[9], m[10], m[11]]);
      const rest = clean(line.replace(m[0], "").replace(/[|,–—.-]+\s*$/, "").replace(/\s*[|,]\s*$/, ""));
      const prevLine = lines[i - 1] || "";
      const prevIsTitle = prevLine && !isHeading(prevLine) && !isDateLine(prevLine) && prevLine.length <= 90 && !/[.;]$/.test(prevLine) && !ACTION.test(prevLine);
      // "Title | dates" → title; "Company | dates" under a title line → "Title · Company"; bare dates → the line above
      let title = rest;
      if (!rest && prevIsTitle) title = prevLine;
      else if (rest && prevIsTitle && COMPANYISH.test(rest) && !ROLE_WORDS.test(rest)) title = `${prevLine} · ${rest}`;
      const titleLine = title === rest ? i : i - 1;
      roles.push({ line: i, titleLine, start, end, current: !!m[6], title: title.replace(/\s*[|,]\s*$/, "").slice(0, 140) });
    }
  });
  // Single-date roles in the experience section ("Data Entry Intern, Jumia, 2020" or "Intern | June 2020")
  const SINGLE = new RegExp(`(?:^|[\\s,|–—(-])${POINT}\\s*\\)?\\s*$`, "i");
  lines.forEach((line, i) => {
    if (roles.some((r) => r.line === i)) return;
    const u = units.find((x) => x.line === i);
    if (!u || u.section !== "experience" || isHeading(line) || BULLET_ONLY.test(line) || /^[•●▪◦\-*–·>■□➢✓✔]/.test(line) || line.length > 140) return;
    const m = line.match(SINGLE);
    if (!m) return;
    const start = toMonth([m[1], m[2], m[3], m[4], m[5]]);
    if (start == null) return;
    const title = clean(line.slice(0, m.index).replace(/[|,–—(-]+\s*$/, ""));
    if (title.length < 3 || ACTION.test(title)) return;
    const yearOnly = !m[1] && !m[3];
    roles.push({ line: i, titleLine: i, start, end: yearOnly ? start + 11 : start, current: false, title: title.slice(0, 140) });
  });
  roles.sort((a, b) => a.line - b.line);
  roles.forEach((r, k) => {
    const nextRole = roles[k + 1]?.titleLine ?? lines.length;
    const nextHead = headingLines.find((h) => h > r.line) ?? lines.length;
    const titleOnDateLine = clean(lines[r.line].replace(RANGE, "")).length > 3;
    r.text = lines.slice(Math.min(r.titleLine, titleOnDateLine ? r.line : Math.max(0, r.line - 1)), Math.max(r.line + 1, Math.min(nextRole, nextHead))).join(" ");
    r.months = r.start != null && r.end != null ? Math.max(1, r.end - r.start + 1) : 0;
    r.bullets = lines.slice(r.line + 1, Math.max(r.line + 1, Math.min(nextRole, nextHead))).map(clean).filter((l) => l.length > 3 && !isDateLine(l) && !isHeading(l));
    const isEdu = DEGREES.test(r.title) && !/(analyst|officer|annotator|evaluator|manager|engineer|developer|assistant|intern|nurse|teacher)/i.test(r.title);
    r.education = isEdu || units.some((u) => u.line === r.line && u.section === "education");
  });
  const jobs = roles.filter((r) => !r.education);
  const totalMonths = mergeIntervals(jobs);
  // concurrent roles
  const overlaps = [];
  for (let a = 0; a < jobs.length; a++) for (let b = a + 1; b < jobs.length; b++) {
    const x = jobs[a], y = jobs[b];
    const flexible = (j) => /freelance|contract|independent|part[- ]time|volunteer|self[- ]employed|remote|research|tutor|consult/i.test(j.title || "");
    if (x.start != null && y.start != null && x.start <= y.end && y.start <= x.end && Math.min(x.end, y.end) - Math.max(x.start, y.start) >= 2 && !(flexible(x) || flexible(y))) overlaps.push([x, y]);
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
  const bulletUnits = units.filter((u) => (u.section === "experience" || u.section === "achievements" || u.section === "projects") && words(u.text) >= 6 && !isDateLine(u.text) && !roles.some((r) => r.titleLine === u.line || r.line === u.line));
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
    { name: "Measurable achievements", score: clamp(40 + Math.min(1, numShare / 0.45) * 57), note: numShare > 0.3 ? "Strong use of numbers: volumes, accuracy rates and improvements." : "Few results are measured. Add numbers (tasks per week, accuracy %, people trained)." },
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
  if (numShare < 0.25) add("Add measurable results", "Turn duties into results: how many tasks you completed, your accuracy or agreement rate, how much time or rework you saved.");
  if (!sections.has("summary")) add("Add a short profile summary", "Two or three lines at the top: your target role, years of experience and two strongest skills.");
  if (!sections.has("skills")) add("Add a skills section", "List tools (e.g. Label Studio, Excel, SQL) and core skills (annotation, rubric scoring) under a clear heading.");
  if (actionShare < 0.5) add("Start bullets with action verbs", "Begin each point with a strong verb: Evaluated, Labelled, Audited, Trained, Improved.");
  if (longUnits) add("Shorten long bullet points", "Keep each point to one line or two, around 15–25 words.");
  if (!languages.length) add("List your languages", "Many AI projects need multilingual raters. Add each language with an honest level (native, fluent, professional).");
  if (aiMissing.some((s) => ["ai-eval", "annotation", "ranking", "rubric"].includes(s.id))) add("Show AI-training evidence", `Your CV doesn't yet show ${aiMissing.filter((s) => ["ai-eval", "annotation", "ranking", "rubric"].includes(s.id)).map((s) => s.name.toLowerCase()).join(", ")}. Complete practice tasks and modules here, then describe them honestly.`);
  if (!email && !phone && !linkedin) add("Add contact details", "Put a professional email, a phone number with country code, your city and country, and LinkedIn under your name.");
  else if (!email) add("Add a professional email address", "Reviewers contact you by email. Add one near your name (firstname.lastname@… works well).");
  else if (!phone && !linkedin) add("Add a phone number or LinkedIn", "Include a phone number with country code, or a LinkedIn profile link, next to your email.");
  const sensitive = units.find((u) => SENSITIVE.test(u.text));
  if (sensitive) add("Remove personal details reviewers don't need", `Take out details like marital status, religion, date of birth, ID or passport numbers: “${quoteOf(sensitive.text)}”.`);
  if (totalWords > 1400) add("Make it shorter", "Aim for 1–2 pages. Remove older or unrelated duties and keep the strongest evidence.");
  if (jobs.length <= 1 && qualifications.length && !units.some((u) => (u.section === "education" || u.section === "projects") && /(dissertation|project|thesis)/i.test(u.text) && hasNumber(u.text))) add("Add project outcomes where available", "If you list a degree project or dissertation, add one factual line about its method or finding.");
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

  // ---- weak bullets → concrete rewrites (placeholders where the CV doesn't give the number)
  const WEAK = /^(responsible for|duties (included|include)|worked on|helped( to)?|assisted (with|in)|involved in|tasked with|in charge of|participated in)\s+/i;
  const STRONG = { "responsible for": "Managed", "duties included": "Handled", "duties include": "Handled", "worked on": "Delivered", helped: "Supported", "helped to": "Supported", "assisted with": "Supported", "assisted in": "Supported", "involved in": "Contributed to", "tasked with": "Delivered", "in charge of": "Led", "participated in": "Contributed to" };
  const hintFor = (t) => /annotat|label|evaluat|rat(ed|ing)|rank|review|task|prompt|rubric|comparison/i.test(t) ? " across [number] tasks, keeping [quality score or agreement, e.g. 97%]"
    : /train|mentor|teach|lectur|tutor|guid/i.test(t) ? " for [number] students or colleagues, [what improved]"
    : /built|develop|design|implement|code|software|app|api/i.test(t) ? ", used by [number] users and cutting [time or errors] by [x]%"
    : /research|stud|analy/i.test(t) ? " using [dataset or sample size], leading to [finding or decision]" : " ([how many, how often or how much])";
  const rewriteFrom = bulletUnits.filter((u) => !hasNumber(u.text) || WEAK.test(u.text))
    .sort((a, b) => (/\b(ai|llm|model|annotat|evaluat|prompt|rubric)/i.test(b.text) - /\b(ai|llm|model|annotat|evaluat|prompt|rubric)/i.test(a.text)))
    .slice(0, 4);
  const rewrites = rewriteFrom.map((u) => {
    const m = u.text.match(WEAK);
    let better = m ? `${STRONG[m[1].toLowerCase()] || "Delivered"} ${u.text.slice(m[0].length)}` : u.text;
    better = better.replace(/[.;]\s*$/, "");
    if (!hasNumber(better)) better += hintFor(u.text);
    return { original: quoteOf(u.text), better: `${better}.`, why: m ? "Starts with a duty phrase. Lead with what you did, then add the scale and result." : "No number shows the scale or result. Add one you can honestly back up." };
  });

  // ---- checklist (structure recommended by AI-training platforms' CV guidance)
  const sumUnits = units.filter((u) => u.section === "summary");
  const sumSentences = sumUnits.reduce((a, u) => a + (u.text.match(/[.!?](\s|$)/g) || [1]).length, 0);
  const eduHasYear = units.some((u) => u.section === "education" && /\b(19|20)\d{2}\b/.test(u.text));
  const checklist = [
    { id: "contact", label: "Contact details at the top", ok: !!(email && phone && (location || linkedin)), detail: [email ? "email ✓" : "email missing", phone ? "phone ✓" : "phone missing", location ? "location ✓" : "city and country missing", linkedin ? "LinkedIn ✓" : "LinkedIn (optional)"].join(" · ") },
    { id: "summary", label: "A 3–4 sentence professional summary", ok: sections.has("summary") && sumSentences >= 2 && sumSentences <= 6, detail: sections.has("summary") ? `${sumSentences} sentence(s) found.` : "No summary heading found." },
    { id: "education", label: "Education with institution and year", ok: qualifications.length > 0 && eduHasYear, detail: qualifications.length ? (eduHasYear ? `${qualifications.length} qualification(s) with dates.` : "Add the year of completion (or expected graduation).") : "No degree, diploma or certificate found." },
    { id: "experience", label: "Experience with job titles and dates", ok: jobs.length > 0 && jobs.every((j) => j.start != null), detail: jobs.length ? `${jobs.length} dated role(s).` : "Add jobs, internships, freelance, research or volunteer work with dates." },
    { id: "results", label: "Bullets show numbers and results", ok: numShare >= 0.25, detail: `${Math.round(numShare * 100)}% of your bullet points include a number.` },
    { id: "hard", label: "Hard skills: tools and subject knowledge", ok: tools.length >= 2 || (sections.has("skills") && aiShown.length >= 3), detail: tools.length ? `Tools named: ${tools.map((t) => t.name).join(", ")}.` : "Name the tools you genuinely use (Excel, SQL, Python, annotation tools…)." },
    { id: "soft", label: "Soft skills backed by examples", ok: transferable.length >= 3, detail: transferable.length ? `Evidence of ${transferable.slice(0, 4).map((t) => t.name.toLowerCase()).join(", ")}.` : "Show attention to detail, written communication or time management through examples." },
    { id: "projects", label: "Projects, certifications or training", ok: sections.has("projects") || sections.has("certifications"), detail: sections.has("projects") || sections.has("certifications") ? "Found." : "Add courses, certificates or projects (this academy's certificates count)." },
    { id: "languages", label: "Languages with honest levels", ok: languages.length > 0, detail: languages.length ? languages.map((l) => `${l.name} (${l.level})`).join(", ") : "Add a Languages line, e.g. English (fluent), Yoruba (native)." },
    { id: "length", label: "About 1–2 pages", ok: totalWords >= 250 && totalWords <= 1100, detail: `${totalWords} words (about ${Math.max(1, Math.round(totalWords / 500))} page${totalWords > 750 ? "s" : ""}).` },
    { id: "private", label: "No unnecessary personal details", ok: !sensitive, detail: sensitive ? "Remove marital status, religion, date of birth, ID or passport numbers." : "None found. (Also leave out a photo unless asked.)" },
  ];

  // ---- platform readiness: what each type of platform looks for, from the CV's evidence
  const sk = (id) => (found[id]?.shown ? 1 : 0);
  const best = (re) => Math.max(0, ...alignment.filter((a) => re.test(a.name)).map((a) => a.score));
  const expertDomain = domains.find((d) => !/AI training|annotation|Data quality|Software|Customer/.test(d.name) && d.months >= 12);
  const platforms = [
    { id: "mercor", name: "Mercor-style expert & generalist roles", score: Math.round(100 * (0.3 * Math.min(1, totalMonths / 48) + 0.25 * (expertDomain ? 1 : 0.4) + 0.2 * Math.min(1, numShare / 0.35) + 0.15 * (sk("ai-eval") || sk("rubric")) + 0.1 * (linkedin ? 1 : 0))),
      tip: expertDomain ? `Lead with your ${expertDomain.name.toLowerCase()} depth (${expertDomain.years}) and concrete results.` : "Make your strongest field obvious in the headline and summary, with years and results." },
    { id: "handshake", name: "Handshake AI (students, graduates, experts)", score: Math.round(100 * (0.35 * (qualifications.length ? 1 : 0) + 0.2 * (eduHasYear ? 1 : 0) + 0.2 * Math.min(1, checklist.filter((c) => c.ok).length / checklist.length) + 0.25 * (domains.some((d) => /Biology|Chemistry|Physics|Mathematics|Engineering|Health|Law|Finance|Education|Statistics/.test(d.name)) ? 1 : 0.5))),
      tip: "Put education near the top with relevant coursework, and show the subject you'd evaluate." },
    { id: "outlier", name: "Outlier-style AI trainer / rater", score: Math.max(best(/Evaluator|Preference/), 0), tip: "Show rating, ranking, rubric grading, fact-checking and written justifications." },
    { id: "micro1", name: "micro1-style technical roles", score: Math.round(100 * (0.4 * Math.min(1, tools.length / 4) + 0.3 * sk("tech-eval") + 0.3 * (domains.some((d) => /Software/.test(d.name)) ? 1 : 0))), tip: "List languages and frameworks you've used in real projects, with links (GitHub, portfolio)." },
  ].map((p) => ({ ...p, score: Math.max(5, Math.min(100, p.score)) }));

  // overview paragraph
  const aiJobs = jobs.filter((j) => DOMAINS[0][1].test(j.text));
  const aiMonths = mergeIntervals(aiJobs);
  const metricUnits = units.filter((u) => !u.aspiration && ["experience", "achievements", "summary", "projects"].includes(u.section) && !/@|\+?\d{3}[\s-]?\d{3}[\s-]?\d{4}/.test(u.text) && /\d+\s?%|\bfrom \d|\b\d{1,3}(,\d{3})+\b|\b\d{2,}\s+(tasks|hours|raters|people|students|patients|items|responses|records|messages|images)/i.test(u.text)).slice(0, 3).map((u) => quoteOf(u.text).replace(/\.$/, ""));
  const top = aiShown.slice(0, 5).map((s) => s.name.toLowerCase());
  const overview = [
    headline ? `${headline.split("|")[0].trim()}.` : jobs[0]?.title ? `${nameLine ? `${nameLine}: ` : ""}${jobs.slice().sort((a, b) => (b.current - a.current) || ((b.end ?? 0) - (a.end ?? 0)))[0].title.split(/\s*(?:,|\||·)\s*/)[0]}.` : nameLine ? `CV of ${nameLine}.` : "",
    totalMonths ? ` The CV shows about ${Math.round(totalMonths / 12) || "<1"} year(s) of work experience across ${jobs.length} role(s)${aiMonths ? `, including ${yrs(aiMonths)} in AI-training or annotation work` : ""}.` : jobs.length ? ` ${jobs.length} role(s) are listed.` : " No dated work history was found.",
    top.length ? ` The strongest evidence is for ${top.join(", ")}.` : " There is little direct evidence of AI-training work yet.",
    metricUnits.length ? ` Measurable results include: ${metricUnits.join("; ")}.` : " Adding measurable results would strengthen it.",
    ` Overall CV quality is ${overall}/100; the main improvement is “${improvements[0].title.toLowerCase()}”.`,
  ].join("");

  return {
    version: 2, generatedAt: Date.now(), engine: "local",
    person: { name: nameLine || null, headline, email: !!email, phone: !!phone, linkedin: !!linkedin, github: !!github, location },
    jobs: jobs.map((j) => ({ title: j.title, current: j.current, start: j.start, end: j.end })),
    // For "Study your CV": the CV line by line, grouped by section, plus each role's own bullets and the listed skills.
    study: (() => {
      const secs = []; let cur = { key: "top", title: "Top of your CV", lines: [] };
      lines.forEach((line, i) => {
        const bare = line.replace(/[:\s]+$/, "");
        const key = Object.keys(HEADINGS).find((k) => HEADINGS[k].test(bare));
        if (key && bare.length < 45) { if (cur.lines.length) secs.push(cur); cur = { key, title: bare, lines: [] }; return; }
        const t = clean(line); if (t.length > 1) cur.lines.push({ i, text: t });
      });
      if (cur.lines.length) secs.push(cur);
      const skillItems = [...new Set(secs.filter((x) => x.key === "skills").flatMap((x) => x.lines.flatMap((l) => l.text.replace(/^[^:]{2,30}:\s*/, "").split(/\s*[,;|•·]\s*|\s+and\s+/))).map((x) => x.replace(/[.()]+$/g, "").trim()).filter((x) => x.length >= 2 && x.length <= 40))];
      return {
        sections: secs,
        jobs: jobs.map((j) => ({ title: j.title, current: j.current, start: j.start, end: j.end, months: j.months, bullets: j.bullets || [] })),
        education: qualifications, skillItems, languages,
      };
    })(),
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
    rewrites, checklist, platforms,
    suggestions,
  };
}

function fmt(m) {
  const names = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
  return `${names[m % 12]} ${Math.floor(m / 12)}`;
}
export { reflow, isHeading, isDateLine, HEADINGS, TOOLS, SENSITIVE, ACTION };
