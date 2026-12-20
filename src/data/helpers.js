// Small helpers to write lessons compactly.
// Code uses String.raw so Python backslashes (\n) stay as typed.
const trim = (s) => s.replace(/^\n/, "").replace(/\s+$/, "");
export const py = (strings, ...vals) => trim(String.raw({ raw: strings.raw }, ...vals));
export const p = (x) => ({ t: "p", x });
export const h = (x) => ({ t: "h", x });
export const code = (x, opts = {}) => ({ t: "code", x, ...opts });
export const tip = (x) => ({ t: "tip", x });
export const warn = (x) => ({ t: "warn", x });
export const list = (...x) => ({ t: "list", x });
export const test = (name, code) => ({ name, code: trim(code) });
export const q = (q, options, answer, why) => ({ q, options, answer, why });

// ---- practice task builders ----
// context: optional text shown above the question (a prompt, an AI response...)
export const choice = (q, options, answer, why, context) => ({ type: "choice", q, options, answer, why, context });
// items: { A: "text", B: "text" }, order: best-to-worst ids, e.g. ["B", "A"]
export const rank = (q, items, order, why, context) => ({ type: "rank", q, items, order, why, context });
// ok: [lowest, highest] acceptable score on a 1-5 scale
export const rate = (q, ok, why, context, scale = "1 = very poor · 5 = excellent") => ({ type: "rate", q, ok, why, context, scale });
// items: [[text, correctLabel], ...]
export const label = (q, labels, items, why) => ({ type: "label", q, labels, items: items.map(([text, answer, note]) => (note ? { text, answer, note } : { text, answer })), why });
// free writing, self-checked against a model answer and key points
export const written = (q, model, points, context) => ({ type: "written", q, model, points, context });
export const codeTask = (o) => ({ type: "code", ...o });
// flowchart: steps = [[shape, text], ...]; shape: start | end | process | io | decision
export const flow = (title, steps, note) => ({ t: "flow", title, steps, note });
// SQL: runnable example (with setup tables) and a query task checked against the solution's result
export const sql = (x, setup) => ({ t: "code", lang: "sql", x, setup });
export const sqlTask = (o) => ({ type: "sql", ...o });
// A cartoon illustration (see components/Illustrations.jsx) or a YouTube video
export const illus = (name, caption) => ({ t: "illus", name, caption });
export const video = (youtubeId, title) => ({ t: "video", id: youtubeId, title });
