// Checks all content: unique ids, valid answers, runnable examples, and
// code tasks whose solutions pass and starters fail.
import { loadPyodide } from "pyodide";
import { runSql, sameRows } from "../src/lib/sql.js";
import { PARTS, SKILLS as AI, PY_PARTS, PY_MODULES } from "../src/data/catalog.js";
const SKILLS = [...AI, ...PY_MODULES];

const py = await loadPyodide();
let out = [];
py.setStdout({ batched: (s) => out.push(s) });
py.setStderr({ batched: (s) => out.push(s) });
async function run(src, tests = [], stdin = "") {
  out = [];
  const lines = stdin.split("\n"); let li = 0;
  py.setStdin({ stdin: () => (li < lines.length ? lines[li++] : "") });
  const ns = py.globals.get("dict")();
  let error = null;
  try { await py.runPythonAsync(src, { globals: ns }); } catch (e) { error = String(e.message).trim().split("\n").pop(); }
  ns.set("__output__", out.join("\n"));
  const res = [];
  for (const t of tests) {
    if (error) { res.push(false); continue; }
    try { await py.runPythonAsync(t.code, { globals: ns }); res.push(true); } catch { res.push(false); }
  }
  ns.destroy();
  return { error, res };
}

const bad = [];
const ids = new Set();
for (const s of SKILLS) {
  if (process.env.VERBOSE) console.log('…', s.id);
  if (ids.has(s.id)) bad.push(`duplicate id ${s.id}`);
  ids.add(s.id);
  if (!s.tasks.length) bad.push(`${s.id}: no tasks`);
  for (const b of s.blocks) if (b.lang === "sql" && !b.expectError) { const r = await runSql(b.setup, b.x); if (r.error) bad.push(`${s.id} sql example: ${r.error}`); }
  for (const b of s.blocks) if (b.t === "code" && b.run !== false && !b.expectError && !b.online && b.lang !== "sql") {
    const r = await run(b.x, [], b.stdin || ""); if (out.join("\n").includes("NO TESTS RAN")) bad.push(`${s.id} example ran no tests`); if (r.error) bad.push(`${s.id} example: ${r.error}`);
  }
  for (const t of s.tasks) {
    const where = `${s.id} task ${t.id}`;
    if (t.type === "choice" && !(t.answer >= 0 && t.answer < t.options.length)) bad.push(`${where}: answer out of range`);
    if (t.type === "rank" && [...t.order].sort().join() !== Object.keys(t.items).sort().join()) bad.push(`${where}: order/items mismatch`);
    if (t.type === "label") for (const it of t.items) if (!t.labels.includes(it.answer)) bad.push(`${where}: bad label ${it.answer}`);
    if (t.type === "rate" && !(t.ok[0] >= 1 && t.ok[1] <= 5 && t.ok[0] <= t.ok[1])) bad.push(`${where}: bad range`);
    if (t.type === "written" && !(t.model && t.points?.length)) bad.push(`${where}: needs model + points`);
    if (t.type === "sql") {
      const want = await runSql(t.setup, t.verify ? `${t.solution};${t.verify}` : t.solution);
      if (want.error || !want.rows?.length) bad.push(`${where}: solution error ${want.error || "no rows"}`);
      const st = await runSql(t.setup, t.verify ? `${t.starter || "SELECT 1"};${t.verify}` : (t.starter || "SELECT 1"));
      if (!st.error && sameRows(st.rows, want.rows, t.ordered)) bad.push(`${where}: starter already correct`);
    }
    if (t.type === "code" && !t.online) {
      const sol = await run(t.solution, t.tests, t.stdin || "");
      if (sol.error || sol.res.includes(false)) bad.push(`${where}: solution fails ${sol.error || sol.res}`);
      const st = await run(t.starter, t.tests, t.stdin || "");
      if (!st.res.includes(false)) bad.push(`${where}: starter already passes`);
    }
  }
}
console.log(`${PARTS.length + PY_PARTS.length} parts, ${SKILLS.length} skills, ${SKILLS.reduce((a, s) => a + s.tasks.length, 0)} tasks`);
bad.forEach((b) => console.log("✗", b));
console.log(bad.length ? `${bad.length} problem(s)` : "all good");
process.exit(bad.length ? 1 : 0);
