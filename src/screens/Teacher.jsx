import { useEffect, useState } from "react";
import { Download, Loader2, ArrowLeft, Search } from "lucide-react";
import { supa } from "../lib/supa.js";
import { useAuth } from "../lib/auth.js";
import { PARTS, SKILLS, PY_MODULES, PY_PARTS } from "../data/catalog.js";
import { skillResult, overall, partResult } from "../lib/store.js";
import { overallPractice } from "../practice/index.js";
import { bootcampProgress } from "./Bootcamp.jsx";
import { DAYS } from "../bootcamp/days.js";
import { QA } from "../bootcamp/qa.js";

const pct = (x) => `${Math.round(x * 100)}%`;
const blank = { tasks: {}, cv: {}, days: [], practice: { answers: {}, sessions: [] } };

export default function Teacher() {
  const auth = useAuth();
  const [rows, setRows] = useState(null);
  const [err, setErr] = useState(null);
  const [q, setQ] = useState("");
  const [open, setOpen] = useState(null);

  useEffect(() => {
    if (auth.profile?.role !== "teacher") return;
    (async () => {
      const [{ data: profiles, error: e1 }, { data: progress, error: e2 }] = await Promise.all([
        supa.from("profiles").select("*").order("created_at", { ascending: false }),
        supa.from("progress").select("*"),
      ]);
      if (e1 || e2) return setErr((e1 || e2).message);
      const byUser = Object.fromEntries(progress.map((p) => [p.user_id, p]));
      setRows(profiles.filter((p) => p.role !== "teacher").map((p) => {
        const st = { ...blank, ...(byUser[p.id]?.data || {}) };
        return { ...p, st, o: overall(st), py: overall(st, PY_MODULES), pr: overallPractice({ answers: {}, sessions: [], ...(st.practice || {}) }), bc: bootcampProgress({ path: {}, ...st }), last: byUser[p.id]?.updated_at };
      }));
    })();
  }, [auth.profile]);

  if (auth.loading) return <div className="page muted"><Loader2 size={18} className="spin" /> Loading…</div>;
  if (auth.profile?.role !== "teacher") return <div className="page card">This page is for teachers. <a href="#/account" style={{ color: "var(--brand)" }}>Sign in</a> with a teacher account.</div>;
  if (err) return <div className="page notice bad">Could not load the class: {err}</div>;
  if (!rows) return <div className="page muted"><Loader2 size={18} className="spin" /> Loading class…</div>;

  const shown = rows.filter((r) => `${r.full_name} ${r.email}`.toLowerCase().includes(q.toLowerCase()));
  const active7 = rows.filter((r) => r.last && Date.now() - new Date(r.last) < 7 * 864e5).length;
  // Hardest modules: lowest average score among learners who attempted them
  const hardest = [...SKILLS, ...PY_MODULES].map((s) => {
    const tried = rows.map((r) => skillResult(s, r.st)).filter((x) => x.attempted > 0);
    return { s, n: tried.length, avg: tried.length ? tried.reduce((a, x) => a + x.score, 0) / tried.length : null };
  }).filter((x) => x.n > 0).sort((a, b) => a.avg - b.avg).slice(0, 5);

  const exportCsv = () => {
    const head = ["Name", "Email", "Bootcamp days complete", "Modules passed", "Average score", "Python modules passed", "Practice tasks mastered", "Practice accuracy", "Last active", ...PARTS.map((p) => `Part ${p.number} passed`), ...SKILLS.map((s) => `M${s.number} ${s.title}`), ...PY_MODULES.map((s) => `Python ${s.number} ${s.title}`)];
    const lines = rows.map((r) => [r.full_name, r.email, `${r.bc.done}/7`, r.o.passed, pct(r.o.score), `${r.py.passed}/${r.py.total}`, r.pr.correct, r.pr.accuracy === null ? "" : pct(r.pr.accuracy), r.last ? new Date(r.last).toLocaleString() : "", ...PARTS.map((p) => partResult(p, r.st).passed), ...[...SKILLS, ...PY_MODULES].map((s) => { const x = skillResult(s, r.st); return x.attempted ? pct(x.score) : ""; })]);
    const csv = [head, ...lines].map((l) => l.map((v) => `"${String(v ?? "").replace(/"/g, '""')}"`).join(",")).join("\n");
    const a = document.createElement("a");
    a.href = URL.createObjectURL(new Blob([csv], { type: "text/csv" }));
    a.download = `class-progress-${new Date().toISOString().slice(0, 10)}.csv`;
    a.click();
  };

  if (open) {
    const r = rows.find((x) => x.id === open);
    return (
      <div className="page narrow">
        <button className="btn sm ghost" style={{ paddingLeft: 0 }} onClick={() => setOpen(null)}><ArrowLeft size={16} /> Class</button>
        <h1 style={{ fontSize: "2rem", marginTop: 8 }}>{r.full_name || r.email}</h1>
        <p className="muted">{r.email} · AI skills {r.o.passed}/{r.o.total} passed · average {pct(r.o.score)} · Python {r.py.passed}/{r.py.total}</p>
        {[...PARTS, ...PY_PARTS].map((p) => (
          <div key={p.id} className="card" style={{ marginTop: 14 }}>
            <strong>{p.course === "python" ? "Python · " : ""}Part {p.number}: {p.title}</strong>
            {p.skills.map((s) => {
              const x = skillResult(s, r.st);
              return (
                <div key={s.id} className="row" style={{ padding: "8px 0", borderBottom: "1px solid var(--line)" }}>
                  <span className="grow">{s.number}. {s.title}</span>
                  {r.st.cv?.levels?.[s.id] && <span className="chip">{r.st.cv.levels[s.id]}</span>}
                  <span className={`chip ${x.passed ? "ok" : ""}`}>{x.attempted ? `${pct(x.score)} (${x.attempted}/${x.total})` : "not started"}</span>
                </div>
              );
            })}
          </div>
        ))}
      </div>
    );
  }

  return (
    <div className="page">
      <div className="eyebrow">Teacher dashboard</div>
      <h1 style={{ fontSize: "2.1rem", marginTop: 6 }}>Your class</h1>
      <div className="grid g4" style={{ marginTop: 20 }}>
        <div className="card stat"><div className="num">{rows.length}</div><div className="lbl">Learners</div></div>
        <div className="card stat"><div className="num">{active7}</div><div className="lbl">Active this week</div></div>
        <div className="card stat"><div className="num">{rows.length ? pct(rows.reduce((a, r) => a + r.o.score, 0) / rows.length) : "–"}</div><div className="lbl">Class average</div></div>
        <div className="card stat"><div className="num">{rows.filter((r) => r.o.passed === r.o.total).length}</div><div className="lbl">Finished all 40</div></div>
      </div>

      <BootcampOverview rows={rows} />

      {hardest.length > 0 && (
        <div className="card" style={{ marginTop: 20 }}>
          <h3>Hardest modules</h3>
          {hardest.map(({ s, n, avg }) => (
            <div key={s.id} className="row" style={{ padding: "8px 0", borderBottom: "1px solid var(--line)" }}>
              <span className="grow">{s.course === "python" ? "Python " : ""}{s.number}. {s.title}</span><span className="faint small">{n} tried</span><span className="chip coral">{pct(avg)}</span>
            </div>
          ))}
        </div>
      )}

      <div className="card" style={{ marginTop: 20 }}>
        <div className="row wrap" style={{ marginBottom: 12 }}>
          <div className="row grow" style={{ gap: 8, minWidth: 200 }}><Search size={16} className="faint" /><input className="input" placeholder="Search learners" value={q} onChange={(e) => setQ(e.target.value)} /></div>
          <button className="btn sm" onClick={exportCsv}><Download size={15} /> Export CSV</button>
        </div>
        <div className="table-wrap">
          <table className="data">
            <thead><tr><th>Learner</th><th>Bootcamp</th><th>AI skills</th><th>Average</th><th>Python</th><th>Practice</th><th>Progress</th><th>Last active</th></tr></thead>
            <tbody>
              {shown.map((r) => (
                <tr key={r.id} onClick={() => setOpen(r.id)} style={{ cursor: "pointer" }}>
                  <td><strong>{r.full_name || "(no name)"}</strong><div className="faint small">{r.email}</div></td>
                  <td>{r.bc.done}/7 days</td>
                  <td>{r.o.passed}/{r.o.total}</td>
                  <td>{pct(r.o.score)}</td>
                  <td>{r.py.passed}/{r.py.total}</td>
                  <td>{r.pr.correct} mastered{r.pr.accuracy !== null ? ` · ${pct(r.pr.accuracy)}` : ""}</td>
                  <td style={{ minWidth: 120 }}><div className="bar"><i style={{ width: `${(r.o.passed / r.o.total) * 100}%` }} /></div></td>
                  <td className="faint">{r.last ? new Date(r.last).toLocaleDateString() : "never"}</td>
                </tr>
              ))}
              {!shown.length && <tr><td colSpan={8} className="faint">No learners yet. Share the site link and ask them to create an account.</td></tr>}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}

// Bootcamp class overview: per day, how many learners started and finished, the class average on the
// task bank, and the question most learners got wrong (a good topic for the next live session).
function BootcampOverview({ rows }) {
  const [open, setOpen] = useState(null);
  if (!rows.length) return null;
  const days = DAYS.map((d) => {
    const stats = rows.map((r) => r.bc.days[d.n - 1]);
    const started = stats.filter((x) => x.read || x.tried > 0).length;
    const done = stats.filter((x) => x.done).length;
    const tried = stats.filter((x) => x.tried > 0);
    const avg = tried.length ? tried.reduce((a, x) => a + x.right / x.tried, 0) / tried.length : null;
    const qs = QA[d.n] || [];
    const missed = qs.map((q, i) => ({ q: q.q, i, wrong: rows.filter((r) => r.st.path?.[`boot:${d.n}:q${i}`] === 0).length }))
      .filter((x) => x.wrong > 0).sort((a, b) => b.wrong - a.wrong).slice(0, 3);
    const stuck = rows.filter((r) => { const x = r.bc.days[d.n - 1]; return (x.read || x.tried > 0) && !x.done; });
    return { d, started, done, avg, missed, stuck };
  });
  return (
    <div className="card" style={{ marginTop: 20 }}>
      <h2 style={{ fontSize: "1.2rem" }}>7-Day Bootcamp: class overview</h2>
      <p className="small muted" style={{ margin: "4px 0 10px" }}>Per day: who started, who finished (read + 70% on the task bank), the class average and the questions missed most. Click a day for details. To add your own recording or notes to a day, create a course in Classroom and choose "Show on a 7-Day Bootcamp day".</p>
      <div className="table-wrap">
        <table className="data">
          <thead><tr><th>Day</th><th>Started</th><th>Finished</th><th>Task-bank average</th><th>Most missed</th></tr></thead>
          <tbody>{days.map(({ d, started, done, avg, missed }) => (
            <tr key={d.n} style={{ cursor: "pointer" }} onClick={() => setOpen(open === d.n ? null : d.n)}>
              <td><button className="btn ghost sm" aria-expanded={open === d.n}>{d.n}. {d.short}</button></td>
              <td>{started}/{rows.length}</td><td>{done}/{rows.length}</td>
              <td>{avg == null ? "–" : <span className={`chip ${avg >= 0.7 ? "ok" : "coral"}`}>{pct(avg)}</span>}</td>
              <td className="small">{missed[0] ? `${missed[0].q.slice(0, 70)}${missed[0].q.length > 70 ? "…" : ""} (${missed[0].wrong})` : "–"}</td>
            </tr>))}</tbody>
        </table>
      </div>
      {open && (() => { const x = days[open - 1]; return (
        <div className="stack" style={{ marginTop: 12 }}>
          <h3>Day {open}: {x.d.title}</h3>
          <div><b className="small">Questions missed most</b>{x.missed.length ? <ol className="small" style={{ margin: "4px 0" }}>{x.missed.map((m) => <li key={m.i}>{m.q} <span className="faint">({m.wrong} wrong)</span></li>)}</ol> : <p className="small faint" style={{ margin: 0 }}>No wrong answers yet.</p>}</div>
          <div><b className="small">Started but not finished ({x.stuck.length})</b><p className="small" style={{ margin: "4px 0" }}>{x.stuck.length ? x.stuck.map((r) => r.full_name || r.email).join(", ") : "Nobody is stuck on this day."}</p></div>
          <a className="btn sm" href={`#/bootcamp/${open}`} style={{ width: "fit-content" }}>Open Day {open}</a>
        </div>); })()}
    </div>
  );
}
