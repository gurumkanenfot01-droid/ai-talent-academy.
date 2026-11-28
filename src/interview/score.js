// Offline feedback for a spoken or typed interview answer.
const has = (text, w) => {
  const re = /^\/(.+)\/([a-z]*)$/.exec(w);
  return re ? new RegExp(re[1], re[2] || "i").test(text) : text.toLowerCase().includes(w.toLowerCase());
};
const FILLERS = /\b(um+|uh+|erm|you know|kind of|sort of|basically|literally)\b/gi;
const HEDGES = /\b(i guess|i'm not sure|i am not sure|maybe|probably|i don't know)\b/gi;

export function scoreAnswer(answer, q) {
  const text = String(answer || "").trim();
  const words = text ? text.split(/\s+/).length : 0;
  const good = [], improve = [];

  // 1. length (spoken answers: ~60–220 words is 30 s – 1.5 min)
  let len = words < 25 ? 0.2 : words < 60 ? 0.6 : words <= 220 ? 1 : words <= 320 ? 0.75 : 0.5;
  if (words < 25) improve.push("Too short. Aim for about 1 minute (60–200 words) so you can give real detail.");
  else if (words < 60) improve.push("A bit short. Add one concrete example or a result.");
  else if (words > 320) improve.push("Quite long. Keep to 1–2 minutes: your main point, one example, the result.");
  else good.push(`Good length (${words} words, about ${Math.max(1, Math.round(words / 130))} min spoken).`);

  // 2. structure
  const situation = /\b(when|while|during|at my|in my (role|job)|last (year|month)|in (19|20)\d\d|once)\b/i.test(text);
  const action = /\bI\s+(?:\w+\s+)?(led|built|checked|reviewed|wrote|found|created|taught|designed|managed|noticed|fixed|trained|analy[sz]ed|explained|handled|worked|spotted|asked|raised|used|made|started|helped|tested|compared|organi[sz]ed|improved|reported|decided|read|followed)\b/i.test(text);
  const result = /\b(result|so that|which meant|led to|improved|reduced|increased|saved|prevented|as a result|in the end|finally|now)\b|\d+\s?%/i.test(text);
  let structure;
  if (q.kind === "story" || q.kind === "intro") {
    structure = (situation + action + result) / 3;
    if (situation && action && result) good.push("Clear story: the situation, what you did, and the result.");
    else {
      const miss = [!situation && "the situation (when/where)", !action && "what YOU did (\"I checked…\", \"I wrote…\")", !result && "the result or impact"].filter(Boolean);
      improve.push(`Add ${miss.join(", ")}. Use STAR: Situation → Task → Action → Result.`);
    }
  } else {
    const steps = /\b(first|then|next|finally|after that|step)\b/i.test(text);
    const example = /\b(for example|e\.g|such as|for instance|like when)\b/i.test(text);
    structure = (steps + example + action) / 3;
    if (steps) good.push("You explained it in clear steps."); else improve.push("Give your answer in steps: \"First…, then…, finally…\".");
    if (example) good.push("You gave an example."); else improve.push("Add a short example (\"For example, …\").");
  }

  // 3. specific details
  const numbers = /\d/.test(text);
  if (numbers) good.push("You used numbers. That makes it believable.");
  else if (q.kind !== "knowledge") improve.push("Add a number if you honestly can (how many, how often, how much).");

  // 4. question-specific points
  const found = (q.checks || []).map((c) => ({ label: c.label, ok: c.any.some((w) => has(text, w)) }));
  const cover = found.length ? found.filter((f) => f.ok).length / found.length : 1;
  found.filter((f) => !f.ok).forEach((f) => improve.push(`Missing: ${f.label.toLowerCase()}.`));

  // 5. delivery
  const fillers = (text.match(FILLERS) || []).length;
  const hedges = (text.match(HEDGES) || []).length;
  if (fillers >= 3) improve.push(`Try to cut filler words (${fillers}× "um", "you know", "kind of"…). A short pause sounds more confident.`);
  if (hedges >= 2) improve.push("Sound more confident: replace \"I guess / maybe\" with a clear statement.");

  const raw = 0.2 * len + 0.3 * structure + 0.1 * (numbers ? 1 : 0) + 0.4 * cover;
  const score = Math.max(0, Math.min(100, Math.round(raw * 100 - Math.min(10, fillers * 2) - Math.min(6, hedges * 2))));
  return { score, words, good, improve, found };
}

export const band = (s) => (s >= 75 ? ["Ready", "ok"] : s >= 55 ? ["Almost ready", "mid"] : ["Keep practising", "bad"]);
