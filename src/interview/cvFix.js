// "Fix my CV": proof bullets for skills the CV lists but never shows, inserted under the chosen job.
// Suggestions use [brackets] for details only the learner knows — nothing is invented.
const B = {
  "Medical knowledge": "Used clinical knowledge to [check / review] [what, e.g. medication charts or AI health answers], catching [number] errors in [period]",
  "Legal knowledge": "Reviewed [contracts / cases / policies] for [team or client], spotting [number] issues before [result]",
  "Finance & accounting": "Reconciled [accounts / reports] worth [amount] each [month], finding and fixing [number] errors",
  "STEM reasoning": "Solved and checked [number] [maths / science] problems step by step for [students / projects]",
  "Data annotation & labelling": "Labelled [number] [images / texts / audio clips] against project guidelines with [accuracy]% accuracy",
  "Ranking / RLHF": "Compared and ranked [number] pairs of AI responses with written justifications for RLHF training",
  "AI response evaluation": "Rated [number] AI responses for accuracy, instruction-following and safety against a [number]-point rubric",
  "Prompt writing": "Wrote [number] prompts to test AI models on [topic], finding [number] failure cases",
  "Rubric-based grading": "Graded [number] [answers / essays / tasks] against a [number]-point rubric, keeping scores consistent with reviewers",
  "Fact-checking": "Fact-checked [number] [articles / AI answers] against official sources, correcting [number] errors",
  "Spotting hallucinations": "Caught [number] made-up facts or sources in AI answers and wrote corrections",
  "Bias & safety": "Flagged [number] unsafe or biased AI responses and wrote safer alternatives following the safety policy",
  "Following guidelines": "Followed a [number]-page project guideline across [number] tasks with a [score]% quality score",
  "Python": "Wrote a Python script to [automate / clean / analyse] [what], saving [time] each [week]",
  "SQL & databases": "Wrote SQL queries to [find / report] [what] from a [number]-row database for [team]",
  "Spreadsheets": "Built an Excel / Google Sheets tracker for [what], using [formulas, e.g. COUNTIF, XLOOKUP, pivot tables] to [result]",
  "Statistics": "Calculated [averages / agreement rates / trends] for [what] to support [decision]",
  "Data analysis": "Analysed [what data] to find [insight], which led to [decision or result]",
  "Data quality & cleaning": "Cleaned [number] records by removing duplicates and fixing formats, improving [what] by [number]%",
  "Git & GitHub": "Used Git and GitHub to manage [project] code with [number] collaborators through pull requests",
  "Coding": "Built [what] in [language] that [result]",
  "Debugging": "Found and fixed [number] bugs in [project / AI-generated code], including [one example]",
  "Quality assurance": "Reviewed [number] [tasks / items] from [number] colleagues each [week], cutting errors by [number]%",
  "Research": "Researched [topic] using [number] reliable sources and wrote a [summary / report] for [who]",
  "Writing": "Wrote [number] [reports / articles / ideal AI responses] for [audience], [result or feedback]",
  "Editing & proofreading": "Edited [number] [documents / AI answers] for clarity, grammar and tone",
  "Translation": "Translated [number] [documents / AI answers] between [language] and [language] with [accuracy / feedback]",
  "Summarising": "Summarised [number] [documents / meetings] into short briefs for [who]",
  "Transcription": "Transcribed [number] hours of audio at [accuracy]% accuracy following a style guide",
  "Teaching & explaining": "Taught [number] [students / new staff] [what], [result, e.g. all passed their assessment]",
  "Attention to detail": "Checked [what] for errors before [delivery], catching [number] mistakes others missed",
  "Communication": "Explained [what] to [who] in [writing / meetings], [result]",
  "Time management": "Managed [number] [tasks / projects] a [week] to tight deadlines, delivering [percentage] on time",
  "Critical thinking": "Questioned [claim / process] and checked the evidence, leading to [better decision / result]",
  "Teamwork & collaboration": "Worked with a team of [number] to [goal], [result]",
  "Remote work": "Worked fully remotely across [time zones / platforms], delivering [what] on schedule",
  "RAG & embeddings": "Built a retrieval (RAG) prototype over [number] documents so answers cite sources",
  "AI tools & models": "Used [ChatGPT / Claude / Gemini] to [task], checking outputs and catching [number] errors",
  "Customer service": "Resolved [number] customer [queries / complaints] a [day] with [satisfaction score]",
  "Leadership": "Led a team of [number] to [goal], achieving [result]",
};
export const bulletFor = (name) => B[name] || `Used ${name.toLowerCase()} to [task] for [who], resulting in [result]`;

// Insert bullets under each chosen job heading (after that job's last bullet). jobs: [{ title, add: [bullet] }]
export function insertBullets(text, jobs) {
  const lines = text.split(/\r?\n/);
  for (const j of jobs.filter((x) => x.add.length)) {
    const head = lines.findIndex((l) => l.trim() && l.includes(j.title.split(/\s*[|·]\s*|,\s+/)[0].trim()));
    if (head < 0) continue;
    let end = head;
    for (let i = head + 1; i < lines.length; i++) {
      const t = lines[i].trim();
      if (/^[•●▪◦\-*–]/.test(t)) end = i;
      else if (t && end > head) break;
      else if (t && i > head + 2) break;
    }
    const bullet = (lines[end].trim().match(/^[•●▪◦\-*–]/) || ["-"])[0];
    lines.splice(end + 1, 0, ...j.add.map((b) => `${bullet} ${b}`));
  }
  return lines.join("\n");
}
