// Interview-ready report: one honest score from what the learner has actually done
// (timetable, answer practice, mock interviews, screening tests, CV proof), what's ready,
// what's left, and a printable certificate once they reach 80%.
import { useMemo, useState } from "react";
import { Award, CheckCircle2, Circle, Printer, Target, TrendingUp } from "lucide-react";
import { useAuth } from "../../lib/auth.js";
import { TESTS as ALL_TESTS } from "../../assess/tests.js";

const pct = (x) => Math.max(0, Math.min(100, Math.round(x)));
export function readiness(study, iv, st, tt) {
  const notes = iv.notes || {}, path = st.path || {};
  const ans = Object.entries(notes).filter(([k, v]) => k.startsWith("ans:") && v && typeof v.score === "number").map(([, v]) => v.score);
  const nailed = Object.entries(notes).filter(([k, v]) => k.startsWith("drill:") && v === "good").length;
  const mocks = (iv.attempts || []).map((a) => a.score).filter((n) => typeof n === "number");
  const testIds = tt.tasks.filter((t) => t.id.startsWith("test-") && t.id !== "test-generalist").map((t) => t.id.slice(5));
  const tests = testIds.map((id) => { const v = path[`assess:${id}`]; const b = v && typeof v === "object" ? (v.best ?? v.score ?? 0) : 0; return { id, title: ALL_TESTS.find((t) => t.id === id)?.title || id, best: Math.round(b * 100), pass: b >= 0.7 }; });
  const gaps = study.skills.filter((s) => !s.evidence.length);
  const parts = [
    { key: "plan", name: "Timetable done", w: 30, v: (tt.done / Math.max(1, tt.total)) * 100, note: `${tt.done} of ${tt.total} tasks` },
    { key: "answers", name: "Answer practice", w: 25, v: ans.length ? (ans.reduce((a, b) => a + b, 0) / ans.length) * Math.min(1, ans.length / 5) : nailed * 10, note: ans.length ? `${ans.length} answers checked · average ${Math.round(ans.reduce((a, b) => a + b, 0) / ans.length)}%` : "No answers checked yet" },
    { key: "mock", name: "Mock interviews", w: 20, v: mocks.length ? Math.max(...mocks) : 0, note: mocks.length ? `${mocks.length} done · best ${Math.max(...mocks)}%` : "None yet" },
    { key: "tests", name: "Screening tests", w: 20, v: tests.length ? (tests.filter((t) => t.pass).length / tests.length) * 100 : 0, note: tests.length ? `${tests.filter((t) => t.pass).length} of ${tests.length} passed` : "None matched" },
    { key: "cv", name: "Every CV skill has proof", w: 5, v: gaps.length && !notes["study:fixcv"] ? (1 - gaps.length / Math.max(1, study.skills.length)) * 100 : 100, note: gaps.length && !notes["study:fixcv"] ? `${gaps.length} skill${gaps.length > 1 ? "s" : ""} without an example` : "Done" },
  ];
  const score = pct(parts.reduce((a, p) => a + (pct(p.v) * p.w) / 100, 0));
  const todo = [];
  if (!notes["study:story"]) todo.push(["Learn your “Tell me about yourself” answer", "plan"]);
  if (ans.length < 5) todo.push([`Check ${5 - ans.length} more answer${5 - ans.length > 1 ? "s" : ""} in Practise`, "practise"]);
  if (!mocks.length) todo.push(["Do one full mock interview", "#/interview"]);
  else if (Math.max(...mocks) < 75) todo.push(["Get a mock interview to 75%+", "#/interview"]);
  tests.filter((t) => !t.pass).slice(0, 3).forEach((t) => todo.push([`Pass the ${t.title} test (70%+)`, "#/assessments"]));
  if (gaps.length && !notes["study:fixcv"]) todo.push(["Fix my CV: add proof for every skill", "skills"]);
  return { score, parts, tests, ans, mocks, nailed, gaps, todo, ready: score >= 80 };
}

function certHtml({ name, score, roles, tests, mocks, date }) {
  const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]);
  return `<!doctype html><html><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Interview-ready — ${esc(name)}</title><style>
  @page{size:A4 landscape;margin:0}@media print{.c{width:297mm!important;height:210mm}}body{margin:0;min-height:100vh;display:grid;place-items:center;font-family:Georgia,serif;color:#1e1b4b;background:#fff}
  .c{box-sizing:border-box;width:min(297mm,100vw);aspect-ratio:297/210;margin:auto;padding:clamp(12px,6vw,18mm);border:10px solid #6D28D9;outline:2px solid #F59E0B;outline-offset:-22px;display:flex;flex-direction:column;align-items:center;justify-content:center;text-align:center;gap:6mm}
  .e{letter-spacing:.3em;text-transform:uppercase;font:600 11pt system-ui;color:#6D28D9}h1{font-size:clamp(22pt,5vw,34pt);margin:0}.n{font-size:clamp(18pt,4vw,28pt);font-style:italic;border-bottom:1px solid #c4b5fd;padding:0 12mm 2mm}
  p{font-size:13pt;max-width:200mm;margin:0;line-height:1.5}.s{font:600 11pt system-ui;color:#555}.b{display:inline-block;background:#6D28D9;color:#fff;border-radius:99px;padding:2mm 6mm;font:700 13pt system-ui}
  </style></head><body><div class="c"><div class="e">AI Talent Academy</div><h1>Interview-ready</h1><div>This is to show that</div><div class="n">${esc(name)}</div>
  <p>has studied every line of their CV, learned and practised its skills, prepared for the roles that fit them${roles.length ? ` (${esc(roles.join(", "))})` : ""}, and reached an interview readiness score of</p>
  <div class="b">${score}%</div><p class="s">${mocks ? `${mocks} mock interview${mocks > 1 ? "s" : ""} · ` : ""}${tests.length ? `Tests passed: ${esc(tests.join(", "))} · ` : ""}${esc(date)}</p></div>
  <script>window.onload=()=>setTimeout(()=>print(),300)</script></body></html>`;
}

export default function ReadyReport({ study, iv, st, tt, onGo }) {
  const r = useMemo(() => readiness(study, iv, st, tt), [study, iv, st, tt]);
  const auth = useAuth();
  const [name, setName] = useState(auth.profile?.full_name || "");
  const print = () => {
    const w = window.open("", "_blank"); if (!w) return;
    w.document.write(certHtml({ name: name.trim() || "Learner", score: r.score, roles: tt.roles.map((x) => x.name), tests: r.tests.filter((t) => t.pass).map((t) => t.title), mocks: r.mocks.length, date: new Date().toLocaleDateString(undefined, { day: "numeric", month: "long", year: "numeric" }) }));
    w.document.close();
  };
  return (
    <section className="card rr" id="ready-report">
      <div className="row" style={{ gap: 12, alignItems: "center" }}>
        <div className={`rr-ring${r.ready ? " ok" : ""}`} style={{ "--p": r.score }}><b>{r.score}%</b></div>
        <div className="grow"><div className="eyebrow"><TrendingUp size={14} /> Interview-ready report</div>
          <h3 style={{ margin: "2px 0" }}>{r.ready ? "You're interview-ready!" : r.score >= 50 ? "Getting there — keep going" : "Your readiness so far"}</h3>
          <p className="small muted" style={{ margin: 0 }}>Worked out from what you've really done, not from ticking boxes. Reach 80% to unlock your certificate.</p></div>
      </div>
      <ul className="rr-parts">{r.parts.map((p) => (
        <li key={p.key}><span className="rr-n">{p.name} <span className="faint">· {p.w}%</span></span><span className="rr-bar"><i style={{ width: `${pct(p.v)}%` }} /></span><span className="small muted">{p.note}</span></li>
      ))}</ul>
      {r.todo.length > 0 && <><div className="small"><b><Target size={14} style={{ verticalAlign: -2 }} /> To be ready, do next</b></div>
        <ul className="rr-todo">{r.todo.slice(0, 5).map(([t, go]) => <li key={t}><Circle size={14} /><button className="linkish" onClick={() => onGo(go)}>{t}</button></li>)}</ul></>}
      {r.tests.some((t) => t.pass) && <p className="small" style={{ margin: 0 }}><CheckCircle2 size={14} className="lp-ok" style={{ verticalAlign: -2 }} /> Passed: {r.tests.filter((t) => t.pass).map((t) => `${t.title} (${t.best}%)`).join(", ")}</p>}
      <div className="rr-cert">
        <Award size={20} />
        {r.ready ? <>
          <label className="grow small">Name on certificate<input value={name} onChange={(e) => setName(e.target.value)} placeholder="Your full name" /></label>
          <button className="btn primary" onClick={print}><Printer size={16} /> Print / save my certificate</button>
        </> : <span className="small muted grow">Your <b>Interview-ready certificate</b> unlocks at 80%. You're {80 - r.score} points away.</span>}
      </div>
    </section>
  );
}
