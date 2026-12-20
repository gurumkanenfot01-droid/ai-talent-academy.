// Teacher / Admin page: see every student and their progress, add or remove students, pause accounts,
// reset progress, keep private notes, add videos to any lecture, and control site settings.
// Routes: #/teacher, #/teacher/students[/<id>], #/teacher/add, #/teacher/videos[/<lectureKey>], #/teacher/settings
import { useEffect, useMemo, useState } from "react";
import { supa } from "../lib/supa.js";
import { Download, Loader2, ArrowLeft, Search, Users, UserPlus, Video, Settings as Cog, LayoutDashboard, Pause, Play, RotateCcw, Trash2, Mail, Copy, Check, ArrowUp, ArrowDown, Pencil, Upload, ExternalLink, ShieldCheck, Megaphone, Lock, X, CheckCircle2, XCircle, AlertCircle, Stethoscope } from "lucide-react";
import { useAuth } from "../lib/auth.js";
import { PARTS, SKILLS, PY_MODULES, PY_PARTS } from "../data/catalog.js";
import { skillResult, overall, partResult } from "../lib/store.js";
import { overallPractice } from "../practice/index.js";
import { bootcampProgress } from "./Bootcamp.jsx";
import { DAYS } from "../bootcamp/days.js";
import { QA } from "../bootcamp/qa.js";
import { CORE } from "../core/index.js";
import { pathwayProgress } from "../pathway/progress.js";
import { LECTURE_GROUPS, ALL_LECTURES, lectureByKey } from "../admin/lectures.js";
import { DEMO, useAdminData, loadClass, updateStudents, resetProgress, removeStudents, saveNote, addToRoster, removeFromRoster, sendInvites, parsePeople, isEmail, serverStatus, setSetting, listVideos, saveVideo, deleteVideo, moveVideo, uploadVideo, resetAdminDemo, MAX_UPLOAD_MB } from "../admin/api.js";
import { VideoPlayer } from "../components/LectureVideos.jsx";
import { certificatesOf, setRevoked } from "../social/api.js";

const pct = (x) => `${Math.round(x * 100)}%`;
const blank = { tasks: {}, cv: {}, days: [], path: {}, kit: {}, practice: { answers: {}, sessions: [] } };
const ago = (iso) => { if (!iso) return "never"; const d = (Date.now() - new Date(iso)) / 864e5; return d < 1 ? "today" : d < 2 ? "yesterday" : d < 30 ? `${Math.floor(d)} days ago` : new Date(iso).toLocaleDateString(); };
const STATUS = { active: ["Active", "ok"], suspended: ["Paused", "coral"], removed: ["Removed", ""] };
const coreDone = (st) => CORE.filter((s) => (st.path?.[s.id]?.best ?? 0) >= 1).length;

function enrich(s) {
  const st = { ...blank, ...(s.data || {}), path: { ...(s.data?.path || {}) } };
  return { ...s, st, o: overall(st), py: overall(st, PY_MODULES), pr: overallPractice({ answers: {}, sessions: [], ...(st.practice || {}) }), bc: bootcampProgress(st), core: coreDone(st), pw: pathwayProgress(st), last: s.updated_at };
}

const TABS = [["", "Overview", LayoutDashboard], ["students", "Students", Users], ["add", "Add students", UserPlus], ["videos", "Lecture videos", Video], ["settings", "Settings", Cog]];

export default function Teacher({ route = ["teacher"] }) {
  const auth = useAuth();
  const allowed = DEMO || auth.profile?.role === "teacher";
  const tab = route[1] || "";
  const { data, error, loading } = useAdminData(() => (allowed ? loadClass() : Promise.resolve(null)), [allowed]);
  const rows = useMemo(() => (data?.students || []).map(enrich), [data]);

  if (!DEMO && auth.loading) return <div className="page muted"><Loader2 size={18} className="spin" /> Loading…</div>;
  if (!allowed) return <div className="page card">This page is for teachers. <a href="#/account">Sign in</a> with a teacher account. (To make an account a teacher, see "Make yourself a teacher" in HOW_TO_GO_LIVE.md.)</div>;

  return (
    <div className="page adm">
      <div className="eyebrow">Teacher admin</div>
      <h1 style={{ fontSize: "2rem", marginTop: 6 }}>Manage your academy</h1>
      {DEMO && <div className="notice" style={{ marginTop: 10 }}>Demo mode: this preview has no database, so these are sample students stored on this device. On the live site you see your real students.</div>}
      {data?.setupNeeded && <div className="notice bad" style={{ marginTop: 10 }}>Some admin features need a one-time database update. In Supabase open <b>SQL Editor → New query</b>, paste <code>supabase/admin.sql</code> and press <b>Run</b>.</div>}
      <nav className="adm-tabs" aria-label="Admin sections">
        {TABS.map(([id, name, Icon]) => <a key={id} href={`#/teacher${id ? `/${id}` : ""}`} className={tab === id ? "on" : ""} aria-current={tab === id ? "page" : undefined}><Icon size={16} /> {name}</a>)}
      </nav>
      {error && <div className="notice bad">Could not load the class: {error}</div>}
      {loading && !data && <div className="muted"><Loader2 size={18} className="spin" /> Loading class…</div>}
      {data && tab === "" && <Overview rows={rows} data={data} />}
      {data && tab === "students" && (route[2] ? <StudentDetail r={rows.find((x) => x.id === route[2])} /> : <Students rows={rows} />)}
      {data && tab === "add" && <AddStudents rows={rows} roster={data.roster} />}
      {tab === "videos" && <Videos selected={route[2] ? decodeURIComponent(route[2]) : ""} />}
      {data && tab === "settings" && <SettingsTab settings={data.settings} />}
    </div>
  );
}

// ---------------------------------------------------------------- overview
function Overview({ rows, data }) {
  const live = rows.filter((r) => r.status !== "removed" && r.role !== "teacher");
  const active7 = live.filter((r) => r.last && Date.now() - new Date(r.last) < 7 * 864e5).length;
  const waiting = data.roster.filter((x) => !rows.some((r) => (r.email || "").toLowerCase() === x.email)).length;
  const hardest = [...SKILLS, ...PY_MODULES].map((s) => {
    const tried = live.map((r) => skillResult(s, r.st)).filter((x) => x.attempted > 0);
    return { s, n: tried.length, avg: tried.length ? tried.reduce((a, x) => a + x.score, 0) / tried.length : null };
  }).filter((x) => x.n > 0).sort((a, b) => a.avg - b.avg).slice(0, 5);
  const recent = [...live].filter((r) => r.last).sort((a, b) => new Date(b.last) - new Date(a.last)).slice(0, 6);
  const quiet = live.filter((r) => r.status === "active" && (!r.last || Date.now() - new Date(r.last) > 7 * 864e5));
  return (
    <>
      <div className="grid g4" style={{ marginTop: 4 }}>
        <Stat n={live.length} l="Students" href="#/teacher/students" />
        <Stat n={active7} l="Active this week" />
        <Stat n={live.filter((r) => r.o.passed > 0).length} l="Passed at least one lesson" />
        <Stat n={live.length ? pct(live.reduce((a, r) => a + r.o.score, 0) / live.length) : "–"} l="Average AI-skills score" />
        <Stat n={live.filter((r) => r.status === "suspended").length} l="Paused accounts" href="#/teacher/students" />
        <Stat n={waiting} l="Added, not joined yet" href="#/teacher/add" />
        <Stat n={live.reduce((a, r) => a + r.pr.correct, 0)} l="Practice tasks mastered (all)" />
        <Stat n={ALL_LECTURES.length} l="Lectures you can add videos to" href="#/teacher/videos" />
      </div>
      <a className="btn sm" href="#/teacher/settings" style={{ marginTop: 14, width: "fit-content" }}><Stethoscope size={15} /> Run the system check (is everything set up?)</a>
      <div className="grid g2" style={{ marginTop: 20 }}>
        <div className="card">
          <h2 className="h3like">Recently active</h2>
          {recent.length ? recent.map((r) => <a key={r.id} href={`#/teacher/students/${r.id}`} className="adm-line"><b>{r.full_name || r.email}</b><span className="faint small">{ago(r.last)} · {r.o.passed} lessons passed</span></a>) : <p className="faint small">Nobody yet.</p>}
        </div>
        <div className="card">
          <h2 className="h3like">Need a nudge (no activity for 7+ days)</h2>
          {quiet.length ? quiet.slice(0, 8).map((r) => <a key={r.id} href={`#/teacher/students/${r.id}`} className="adm-line"><b>{r.full_name || r.email}</b><span className="faint small">last active {ago(r.last)}</span></a>) : <p className="faint small">Everyone has been active this week.</p>}
          {quiet.length > 0 && <a className="btn sm" style={{ marginTop: 8 }} href={`mailto:?bcc=${quiet.map((r) => r.email).filter(Boolean).join(",")}&subject=${encodeURIComponent("Keep going with AI Talent Academy")}`}><Mail size={15} /> Email them</a>}
        </div>
      </div>
      {hardest.length > 0 && (
        <div className="card" style={{ marginTop: 20 }}>
          <h2 className="h3like">Hardest modules (lowest class average)</h2>
          {hardest.map(({ s, n, avg }) => <div key={s.id} className="row" style={{ padding: "8px 0", borderBottom: "1px solid var(--line)" }}><span className="grow">{s.course === "python" ? "Python " : ""}{s.number}. {s.title}</span><span className="faint small">{n} tried</span><span className="chip coral">{pct(avg)}</span></div>)}
        </div>
      )}
    </>
  );
}
const Stat = ({ n, l, href }) => { const In = <><div className="num">{n}</div><div className="lbl">{l}</div></>; return href ? <a className="card stat adm-stat" href={href}>{In}</a> : <div className="card stat">{In}</div>; };

function BootcampOverview({ rows }) {
  const [open, setOpen] = useState(null);
  if (!rows.length) return null;
  const days = DAYS.map((d) => {
    const stats = rows.map((r) => r.bc.days[d.n - 1]);
    const tried = stats.filter((x) => x.tried > 0);
    const qs = QA[d.n] || [];
    const missed = qs.map((q, i) => ({ q: q.q, i, wrong: rows.filter((r) => r.st.path?.[`boot:${d.n}:q${i}`] === 0).length })).filter((x) => x.wrong > 0).sort((a, b) => b.wrong - a.wrong).slice(0, 3);
    const stuck = rows.filter((r) => { const x = r.bc.days[d.n - 1]; return (x.read || x.tried > 0) && !x.done; });
    return { d, started: stats.filter((x) => x.read || x.tried > 0).length, done: stats.filter((x) => x.done).length, avg: tried.length ? tried.reduce((a, x) => a + x.right / x.tried, 0) / tried.length : null, missed, stuck };
  });
  return (
    <div className="card" style={{ marginTop: 20 }}>
      <h2 className="h3like">7-Day Bootcamp: class overview</h2>
      <p className="small muted" style={{ margin: "4px 0 10px" }}>Per day: who started, who finished (read + 70% on the task bank), the class average and the question missed most. Click a day for details.</p>
      <div className="table-wrap"><table className="data">
        <thead><tr><th>Day</th><th>Started</th><th>Finished</th><th>Average</th><th>Most missed</th></tr></thead>
        <tbody>{days.map(({ d, started, done, avg, missed }) => (
          <tr key={d.n} style={{ cursor: "pointer" }} onClick={() => setOpen(open === d.n ? null : d.n)}>
            <td><button className="btn ghost sm" aria-expanded={open === d.n}>{d.n}. {d.short}</button></td>
            <td>{started}/{rows.length}</td><td>{done}/{rows.length}</td>
            <td>{avg == null ? "–" : <span className={`chip ${avg >= 0.7 ? "ok" : "coral"}`}>{pct(avg)}</span>}</td>
            <td className="small">{missed[0] ? `${missed[0].q.slice(0, 70)}${missed[0].q.length > 70 ? "…" : ""} (${missed[0].wrong})` : "–"}</td>
          </tr>))}</tbody>
      </table></div>
      {open && (() => { const x = days[open - 1]; return (
        <div className="stack" style={{ marginTop: 12 }}>
          <h3>Day {open}: {x.d.title}</h3>
          <div><b className="small">Questions missed most</b>{x.missed.length ? <ol className="small" style={{ margin: "4px 0" }}>{x.missed.map((m) => <li key={m.i}>{m.q} <span className="faint">({m.wrong} wrong)</span></li>)}</ol> : <p className="small faint" style={{ margin: 0 }}>No wrong answers yet.</p>}</div>
          <div><b className="small">Started but not finished ({x.stuck.length})</b><p className="small" style={{ margin: "4px 0" }}>{x.stuck.length ? x.stuck.map((r) => r.full_name || r.email).join(", ") : "Nobody is stuck on this day."}</p></div>
          <div className="row wrap"><a className="btn sm" href={`#/bootcamp/${open}`}>Open Day {open}</a><a className="btn sm" href={`#/teacher/videos/${encodeURIComponent(`boot:${open}`)}`}><Video size={15} /> Videos for Day {open}</a></div>
        </div>); })()}
    </div>
  );
}

// ---------------------------------------------------------------- students list
function useRun() {
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState(null);
  const run = async (fn, ok) => { setBusy(true); setMsg(null); try { const r = await fn(); if (ok) setMsg({ ok: true, text: typeof ok === "function" ? ok(r) : ok }); } catch (e) { setMsg({ ok: false, text: e.message }); } setBusy(false); };
  const Msg = () => msg && <div className={`notice ${msg.ok ? "" : "bad"}`} role="status">{msg.text}</div>;
  return { busy, run, Msg };
}

function exportCsv(rows) {
  const head = ["Name", "Email", "Cohort", "Status", "Joined", "Last active", "Core skills passed", "AI modules passed", "AI average", "Python modules passed", "Practice mastered", "Practice accuracy", "Pathway progress", ...PARTS.map((p) => `Part ${p.number} passed`), ...[...SKILLS, ...PY_MODULES].map((s) => `${s.course === "python" ? "Python " : "M"}${s.number} ${s.title}`)];
  const lines = rows.map((r) => [r.full_name, r.email, r.cohort, r.status, r.created_at ? new Date(r.created_at).toLocaleDateString() : "", r.last ? new Date(r.last).toLocaleString() : "", `${r.core}/${CORE.length}`, r.o.passed, pct(r.o.score), `${r.py.passed}/${r.py.total}`, r.pr.correct, r.pr.accuracy === null ? "" : pct(r.pr.accuracy), pct(r.pw.pct), ...PARTS.map((p) => partResult(p, r.st).passed), ...[...SKILLS, ...PY_MODULES].map((s) => { const x = skillResult(s, r.st); return x.attempted ? pct(x.score) : ""; })]);
  const csv = [head, ...lines].map((l) => l.map((v) => `"${String(v ?? "").replace(/"/g, '""')}"`).join(",")).join("\n");
  const a = document.createElement("a");
  a.href = URL.createObjectURL(new Blob([csv], { type: "text/csv" }));
  a.download = `students-${new Date().toISOString().slice(0, 10)}.csv`;
  a.click();
}

function Students({ rows }) {
  const [q, setQ] = useState("");
  const [cohort, setCohort] = useState("all");
  const [status, setStatus] = useState("current");
  const [sort, setSort] = useState("last");
  const [sel, setSel] = useState([]);
  const { busy, run, Msg } = useRun();
  const cohorts = [...new Set(rows.map((r) => r.cohort).filter(Boolean))].sort();
  const shown = rows.filter((r) => r.role !== "teacher" || status === "teachers")
    .filter((r) => status === "all" || status === "teachers" ? (status === "teachers" ? r.role === "teacher" : true) : status === "current" ? r.status !== "removed" : r.status === status)
    .filter((r) => cohort === "all" || (cohort === "none" ? !r.cohort : r.cohort === cohort))
    .filter((r) => `${r.full_name} ${r.email} ${r.cohort}`.toLowerCase().includes(q.toLowerCase()))
    .sort((a, b) => sort === "name" ? (a.full_name || a.email || "").localeCompare(b.full_name || b.email || "") : sort === "boot" ? b.bc.done - a.bc.done : sort === "score" ? b.o.score - a.o.score : sort === "joined" ? new Date(b.created_at) - new Date(a.created_at) : new Date(b.last || 0) - new Date(a.last || 0));
  const allOn = shown.length > 0 && shown.every((r) => sel.includes(r.id));
  const toggle = (id) => setSel(sel.includes(id) ? sel.filter((x) => x !== id) : [...sel, id]);
  const names = (ids) => `${ids.length} student${ids.length === 1 ? "" : "s"}`;
  const bulk = {
    cohort: () => { const c = prompt("Cohort or class name for the selected students (leave empty to clear):", ""); if (c !== null) run(() => updateStudents(sel, { cohort: c }), `Cohort set for ${names(sel)}.`); },
    pause: () => confirm(`Pause ${names(sel)}? They can sign in but can't use the site or save progress until you activate them again.`) && run(() => updateStudents(sel, { status: "suspended" }), `${names(sel)} paused.`),
    activate: () => run(() => updateStudents(sel, { status: "active" }), `${names(sel)} active again.`),
    reset: () => confirm(`Reset ALL progress for ${names(sel)}? Their answers, scores and progress are deleted. This can't be undone.`) && run(() => resetProgress(sel), `Progress reset for ${names(sel)}.`),
    remove: () => confirm(`Remove ${names(sel)} from the academy? ${DEMO ? "" : "If the admin server is set up their accounts are deleted for good; otherwise they are blocked."}`) && run(async () => { const how = await removeStudents(sel); setSel([]); return how; }, (how) => `${names(sel)} ${how === "deleted" ? "deleted" : "removed (blocked)"}.`),
  };
  return (
    <div className="card" style={{ marginTop: 4 }}>
      <div className="adm-filters">
        <div className="row grow" style={{ gap: 8, minWidth: 200 }}><Search size={16} className="faint" aria-hidden /><input className="input" aria-label="Search students" placeholder="Search name, email or cohort" value={q} onChange={(e) => setQ(e.target.value)} /></div>
        <select className="input" aria-label="Cohort" value={cohort} onChange={(e) => setCohort(e.target.value)}><option value="all">All cohorts</option>{cohorts.map((c) => <option key={c}>{c}</option>)}<option value="none">No cohort</option></select>
        <select className="input" aria-label="Status" value={status} onChange={(e) => setStatus(e.target.value)}><option value="current">Active + paused</option><option value="active">Active</option><option value="suspended">Paused</option><option value="removed">Removed</option><option value="teachers">Teachers</option><option value="all">Everyone</option></select>
        <select className="input" aria-label="Sort by" value={sort} onChange={(e) => setSort(e.target.value)}><option value="last">Last active</option><option value="name">Name</option><option value="joined">Newest</option><option value="score">AI-skills average</option></select>
        <button className="btn sm" onClick={() => exportCsv(shown)}><Download size={15} /> Export CSV</button>
      </div>
      {sel.length > 0 && (
        <div className="adm-bulk" role="toolbar" aria-label="Actions for selected students">
          <b>{names(sel)} selected</b>
          <button className="btn sm" disabled={busy} onClick={bulk.cohort}><Users size={15} /> Set cohort</button>
          <button className="btn sm" disabled={busy} onClick={bulk.pause}><Pause size={15} /> Pause</button>
          <button className="btn sm" disabled={busy} onClick={bulk.activate}><Play size={15} /> Activate</button>
          <button className="btn sm" disabled={busy} onClick={bulk.reset}><RotateCcw size={15} /> Reset progress</button>
          <button className="btn sm" disabled={busy} style={{ color: "var(--bad)" }} onClick={bulk.remove}><Trash2 size={15} /> Remove</button>
          <a className="btn sm" href={`mailto:?bcc=${rows.filter((r) => sel.includes(r.id)).map((r) => r.email).filter(Boolean).join(",")}`}><Mail size={15} /> Email</a>
          <button className="btn sm ghost" onClick={() => setSel([])}><X size={15} /> Clear</button>
        </div>
      )}
      <Msg />
      <div className="table-wrap">
        <table className="data adm-table">
          <thead><tr>
            <th><input type="checkbox" aria-label="Select all shown students" checked={allOn} onChange={() => setSel(allOn ? sel.filter((id) => !shown.some((r) => r.id === id)) : [...new Set([...sel, ...shown.map((r) => r.id)])])} /></th>
            <th>Student</th><th>Cohort</th><th>Status</th><th>Core</th><th>AI skills</th><th>Python</th><th>Practice</th><th>Path</th><th>Last active</th>
          </tr></thead>
          <tbody>
            {shown.map((r) => (
              <tr key={r.id} className={sel.includes(r.id) ? "sel" : ""}>
                <td><input type="checkbox" aria-label={`Select ${r.full_name || r.email}`} checked={sel.includes(r.id)} onChange={() => toggle(r.id)} /></td>
                <td><a href={`#/teacher/students/${r.id}`} className="adm-name"><strong>{r.full_name || "(no name)"}</strong><span className="faint small">{r.email}</span></a></td>
                <td className="small">{r.cohort || <span className="faint">–</span>}</td>
                <td><span className={`chip ${STATUS[r.status]?.[1] || ""}`}>{r.role === "teacher" ? "Teacher" : STATUS[r.status]?.[0] || r.status}</span></td>
                <td>{r.core}/{CORE.length}</td>
                <td>{r.o.passed}/{r.o.total} <span className="faint small">{r.o.score ? pct(r.o.score) : ""}</span></td>
                <td>{r.py.passed}/{r.py.total}</td>
                <td>{r.pr.correct}{r.pr.accuracy !== null ? <span className="faint small"> · {pct(r.pr.accuracy)}</span> : ""}</td>
                <td style={{ minWidth: 90 }}><div className="bar" title={pct(r.pw.pct)}><i style={{ width: pct(r.pw.pct) }} /></div></td>
                <td className="faint small">{ago(r.last)}</td>
              </tr>
            ))}
            {!shown.length && <tr><td colSpan={11} className="faint">No students match. Add students in <a href="#/teacher/add">Add students</a>, or share the site link so they can sign up.</td></tr>}
          </tbody>
        </table>
      </div>
      <p className="small faint" style={{ marginBottom: 0 }}>Showing {shown.length} of {rows.filter((r) => r.role !== "teacher").length}. Click a name to see everything that student has done.</p>
    </div>
  );
}

// ---------------------------------------------------------------- one student
function StudentDetail({ r }) {
  const [edit, setEdit] = useState(null);
  const [note, setNote] = useState(null);
  const { busy, run, Msg } = useRun();
  if (!r) return <div className="card">This student was not found. <a href="#/teacher/students">Back to students</a></div>;
  const st = r.st;
  const name = r.full_name || r.email;
  const noteVal = note ?? r.note ?? "";
  return (
    <div className="stack" style={{ marginTop: 4 }}>
      <a className="btn sm ghost" style={{ paddingLeft: 0, width: "fit-content" }} href="#/teacher/students"><ArrowLeft size={16} /> All students</a>
      <div className="card stack">
        <div className="row wrap" style={{ alignItems: "flex-start" }}>
          <div className="grow">
            <h2 style={{ fontSize: "1.6rem" }}>{name}</h2>
            <p className="muted" style={{ margin: "4px 0 0" }}>{r.email}{r.cohort ? ` · ${r.cohort}` : ""} · joined {r.created_at ? new Date(r.created_at).toLocaleDateString() : "–"} · last active {ago(r.last)}</p>
          </div>
          <span className={`chip ${STATUS[r.status]?.[1] || ""}`}>{r.role === "teacher" ? "Teacher" : STATUS[r.status]?.[0]}</span>
        </div>
        {st.kit?.cvstudy?.summary && (() => { const c = st.kit.cvstudy, m = c.summary; return (
          <div className="card" style={{ background: "var(--surface)" }}>
            <b>Study my CV</b>{c.cv?.name && <span className="small muted"> · {c.cv.name}</span>}
            <p className="small" style={{ margin: "4px 0" }}>{m.done}/{m.total} timetable tasks done · {m.daysLeft ? `${m.daysLeft} day${m.daysLeft > 1 ? "s" : ""} left (finish ${m.finish})` : "plan finished"} · {c.attempts || 0} mock interview{c.attempts === 1 ? "" : "s"}</p>
            {m.roles?.length > 0 && <p className="small muted" style={{ margin: "0 0 4px" }}>Roles that fit: {m.roles.join(", ")}</p>}
            <div className="chips">{(m.phases || []).map(([n, d, t]) => <span key={n} className={`chip${d === t ? " ok" : ""}`}>{n}: {d}/{t}</span>)}</div>
          </div>); })()}
        {edit ? (
          <form className="adm-edit" onSubmit={(e) => { e.preventDefault(); run(() => updateStudents([r.id], edit), "Saved."); setEdit(null); }}>
            <div className="field"><label htmlFor="se-n">Name</label><input id="se-n" className="input" value={edit.full_name} onChange={(e) => setEdit({ ...edit, full_name: e.target.value })} /></div>
            <div className="field"><label htmlFor="se-c">Cohort / class</label><input id="se-c" className="input" value={edit.cohort} onChange={(e) => setEdit({ ...edit, cohort: e.target.value })} placeholder="e.g. January 2027" /></div>
            <div className="row"><button className="btn primary sm" disabled={busy}>Save</button><button type="button" className="btn sm ghost" onClick={() => setEdit(null)}>Cancel</button></div>
          </form>
        ) : (
          <div className="row wrap" style={{ gap: 8 }}>
            <button className="btn sm" onClick={() => setEdit({ full_name: r.full_name || "", cohort: r.cohort || "" })}><Pencil size={15} /> Edit name / cohort</button>
            {r.status === "active"
              ? <button className="btn sm" disabled={busy} onClick={() => confirm(`Pause ${name}? They can't use the site until you activate them.`) && run(() => updateStudents([r.id], { status: "suspended" }), "Paused.")}><Pause size={15} /> Pause account</button>
              : <button className="btn sm" disabled={busy} onClick={() => run(() => updateStudents([r.id], { status: "active" }), "Active again.")}><Play size={15} /> Activate</button>}
            <button className="btn sm" disabled={busy} onClick={() => confirm(r.role === "teacher" ? `Make ${name} a student again?` : `Make ${name} a teacher? Teachers can see every student and change everything on this page.`) && run(() => updateStudents([r.id], { role: r.role === "teacher" ? "student" : "teacher" }), "Role changed.")}><ShieldCheck size={15} /> {r.role === "teacher" ? "Make student" : "Make teacher"}</button>
            <button className="btn sm" disabled={busy} onClick={() => confirm(`Reset ALL of ${name}'s progress? This can't be undone.`) && run(() => resetProgress([r.id]), "Progress reset.")}><RotateCcw size={15} /> Reset progress</button>
            {r.email && <a className="btn sm" href={`mailto:${r.email}`}><Mail size={15} /> Email</a>}
            <button className="btn sm" disabled={busy} style={{ color: "var(--bad)" }} onClick={() => confirm(`Remove ${name} from the academy?`) && run(async () => { await removeStudents([r.id]); location.hash = "#/teacher/students"; })}><Trash2 size={15} /> Remove</button>
          </div>
        )}
        <Msg />
        <div className="field"><label htmlFor="se-note">Private teacher note (only teachers see this)</label>
          <textarea id="se-note" className="input" rows={2} value={noteVal} onChange={(e) => setNote(e.target.value)} placeholder="e.g. Strong writer; needs help with Python. Called on 12 March." />
          {note !== null && note !== (r.note || "") && <button className="btn sm primary" style={{ width: "fit-content", marginTop: 6 }} disabled={busy} onClick={() => run(() => saveNote(r.id, note), "Note saved.")}>Save note</button>}
        </div>
      </div>

      <StudentCerts id={r.id} />

      <div className="grid g4">
        <Stat n={`${r.core}/${CORE.length}`} l="Core skills passed" /><Stat n={`${r.py.passed}/${r.py.total}`} l="Python modules" />
        <Stat n={`${r.o.passed}/${r.o.total}`} l={`AI modules · avg ${pct(r.o.score)}`} /><Stat n={pct(r.pw.pct)} l="Platform pathway" />
      </div>

      <div className="grid g2">
        <div className="card">
          <h2 className="h3like">Practice</h2>
          <p className="small" style={{ margin: "6px 0" }}>{r.pr.correct} tasks mastered{r.pr.accuracy !== null ? ` · accuracy ${pct(r.pr.accuracy)}` : ""} · {(st.practice?.sessions || []).length} sessions</p>
          <h2 className="h3like" style={{ marginTop: 14 }}>Platform pathway</h2>
          {r.pw.steps.map((s) => <div key={s.step.id} className="row small" style={{ padding: "4px 0" }}><span className="grow">Step {s.step.number}: {s.step.name}</span><span className={`chip ${s.ready ? "ok" : ""}`}>{pct(s.pct)}</span></div>)}
        </div>
        <div className="card">
          <h2 className="h3like">Core skills ({r.core}/{CORE.length})</h2>
          <div className="adm-dots">{CORE.map((s) => { const b = st.path?.[s.id]?.best; return <span key={s.id} title={`${s.n}. ${s.title}: ${b == null ? "not tried" : pct(b)}`} className={`adm-dot${b >= 1 ? " ok" : b != null ? " part" : ""}`}>{s.n}</span>; })}</div>
          <p className="small faint">Green = passed, amber = tried, grey = not started. Hover for the name.</p>
          {st.cv?.name && <p className="small" style={{ marginTop: 10 }}><b>CV profile:</b> {st.cv.name}{st.cv.headline ? ` · ${st.cv.headline}` : ""}</p>}
        </div>
      </div>

      {[...PARTS, ...PY_PARTS].map((p) => {
        const res = partResult(p, st);
        const anyTried = p.skills.some((s) => skillResult(s, st).attempted);
        return (
          <details key={p.id} className="card" open={anyTried}>
            <summary className="row"><strong className="grow">{p.course === "python" ? "Python · " : ""}Part {p.number}: {p.title}</strong><span className="chip">{res.passed}/{res.total} passed</span></summary>
            {p.skills.map((s) => { const x = skillResult(s, st); return (
              <div key={s.id} className="row" style={{ padding: "8px 0", borderBottom: "1px solid var(--line)" }}>
                <span className="grow">{s.number}. {s.title}</span>
                <span className={`chip ${x.passed ? "ok" : ""}`}>{x.attempted ? `${pct(x.score)} (${x.attempted}/${x.total})` : "not started"}</span>
              </div>); })}
          </details>
        );
      })}
    </div>
  );
}

// ---------------------------------------------------------------- add students
function AddStudents({ rows, roster }) {
  const [one, setOne] = useState({ full_name: "", email: "", cohort: "" });
  const [bulk, setBulk] = useState("");
  const [bulkCohort, setBulkCohort] = useState("");
  const [invite, setInvite] = useState(true);
  const [copied, setCopied] = useState(false);
  const { busy, run, Msg } = useRun();
  const { data: srv } = useAdminData(serverStatus, []);
  const canInvite = !!srv?.enabled;
  const joined = (email) => rows.find((r) => (r.email || "").toLowerCase() === email);
  const link = `${location.origin}${location.pathname}#/account`;
  const message = `Hi! You're invited to AI Talent Academy, free training for paid AI-training work (Mercor, micro1, Handshake AI, Outlier and more).\n\n1. Open ${link}\n2. Choose "Create account" and use this email address.\n3. Start with the 7-Day Bootcamp on the Home page.\n\nSee you in class!`;
  const add = (people) => run(async () => {
    const added = await addToRoster(people);
    let sent = null;
    if (invite && canInvite) sent = await sendInvites(added);
    setOne({ full_name: "", email: "", cohort: one.cohort }); setBulk("");
    const fails = (sent || []).filter((x) => !x.ok);
    return `${added.length} added to your class list.${sent ? ` Invite emails sent: ${sent.length - fails.length}.${fails.length ? ` Not sent: ${fails.map((f) => `${f.email} (${f.error})`).join(", ")}.` : ""}` : " Send them the sign-up link below."}`;
  }, (t) => t);
  const parsed = parsePeople(bulk, bulkCohort);
  return (
    <div className="stack" style={{ marginTop: 4 }}>
      <div className="grid g2">
        <form className="card stack" onSubmit={(e) => { e.preventDefault(); add([one]); }}>
          <h2 className="h3like">Add one student</h2>
          <div className="field"><label htmlFor="as-n">Full name</label><input id="as-n" className="input" value={one.full_name} onChange={(e) => setOne({ ...one, full_name: e.target.value })} /></div>
          <div className="field"><label htmlFor="as-e">Email</label><input id="as-e" type="email" required className="input" value={one.email} onChange={(e) => setOne({ ...one, email: e.target.value })} /></div>
          <div className="field"><label htmlFor="as-c">Cohort / class (optional)</label><input id="as-c" className="input" value={one.cohort} onChange={(e) => setOne({ ...one, cohort: e.target.value })} placeholder="e.g. January 2027" /></div>
          <button className="btn primary" disabled={busy || !isEmail(one.email.trim())}>{busy && <Loader2 size={16} className="spin" />}<UserPlus size={16} /> Add student</button>
        </form>
        <form className="card stack" onSubmit={(e) => { e.preventDefault(); add(parsed); }}>
          <h2 className="h3like">Add many at once</h2>
          <div className="field"><label htmlFor="as-b">One student per line: name, email (copy from a spreadsheet works too)</label>
            <textarea id="as-b" className="input" rows={6} value={bulk} onChange={(e) => setBulk(e.target.value)} placeholder={"Amara Okafor, amara@gmail.com\nKofi Mensah, kofi@yahoo.com"} /></div>
          <div className="field"><label htmlFor="as-bc">Cohort for all of them (optional)</label><input id="as-bc" className="input" value={bulkCohort} onChange={(e) => setBulkCohort(e.target.value)} /></div>
          <p className="small faint" style={{ margin: 0 }}>{parsed.filter((p) => isEmail(p.email)).length} valid emails found{parsed.some((p) => !isEmail(p.email)) ? `, ${parsed.filter((p) => !isEmail(p.email)).length} lines without a valid email (skipped)` : ""}.</p>
          <button className="btn primary" disabled={busy || !parsed.some((p) => isEmail(p.email))}><UserPlus size={16} /> Add all</button>
        </form>
      </div>
      <label className="check"><input type="checkbox" checked={invite && canInvite} disabled={!canInvite} onChange={(e) => setInvite(e.target.checked)} /><span>Send each new student an invite email {canInvite ? "" : <span className="faint">(needs SUPABASE_SERVICE_ROLE_KEY in Vercel; until then, share the link below)</span>}</span></label>
      <Msg />
      <div className="card stack">
        <h2 className="h3like">Sign-up link and message to share</h2>
        <p className="small muted" style={{ margin: 0 }}>Students added here get their name and cohort filled in automatically when they create an account with the same email. Turn on <a href="#/teacher/settings">invite-only</a> to stop anyone else from signing up.</p>
        <textarea className="input" rows={6} readOnly value={message} aria-label="Invitation message" />
        <div className="row wrap"><button className="btn sm" onClick={() => { navigator.clipboard?.writeText(message); setCopied(true); setTimeout(() => setCopied(false), 1500); }}>{copied ? <Check size={15} /> : <Copy size={15} />} Copy message</button>
          <a className="btn sm" href={`https://wa.me/?text=${encodeURIComponent(message)}`} target="_blank" rel="noreferrer">Share on WhatsApp</a></div>
      </div>
      <div className="card">
        <h2 className="h3like">Class list ({roster.length})</h2>
        <div className="table-wrap"><table className="data"><thead><tr><th>Name</th><th>Email</th><th>Cohort</th><th>Status</th><th><span className="sr-only">Actions</span></th></tr></thead>
          <tbody>{roster.map((x) => { const j = joined(x.email); return (
            <tr key={x.email}><td>{x.full_name || "–"}</td><td className="small">{x.email}</td><td className="small">{x.cohort || "–"}</td>
              <td>{j ? <a className="chip ok" href={`#/teacher/students/${j.id}`}>Joined</a> : <span className="chip">Waiting to sign up</span>}</td>
              <td className="row" style={{ gap: 4, justifyContent: "flex-end" }}>
                {!j && canInvite && <button className="btn sm ghost" disabled={busy} onClick={() => run(() => sendInvites([x]), "Invite sent again.")}><Mail size={14} /> Re-send</button>}
                <button className="btn sm ghost" aria-label={`Remove ${x.email} from the class list`} disabled={busy} onClick={() => confirm(`Remove ${x.email} from the class list?${j ? " (Their account stays; remove it on the Students tab.)" : ""}`) && run(() => removeFromRoster(x.email))}><Trash2 size={14} /></button>
              </td></tr>); })}
            {!roster.length && <tr><td colSpan={5} className="faint">No one added yet.</td></tr>}</tbody>
        </table></div>
      </div>
    </div>
  );
}

// ---------------------------------------------------------------- lecture videos
function Videos({ selected }) {
  const [q, setQ] = useState("");
  const { data: all } = useAdminData(() => listVideos().catch(() => []), []);
  const count = {};
  for (const v of all || []) count[v.lecture_key] = (count[v.lecture_key] || 0) + 1;
  const lec = lectureByKey[selected];
  const match = (t) => t.toLowerCase().includes(q.toLowerCase());
  return (
    <div className="adm-vid" style={{ marginTop: 4 }}>
      <aside className={`card adm-lec${lec ? " has-sel" : ""}`} aria-label="Lectures">
        <input className="input" aria-label="Find a lecture" placeholder={`Find a lecture (${ALL_LECTURES.length})`} value={q} onChange={(e) => setQ(e.target.value)} />
        <p className="small faint" style={{ margin: "8px 2px" }}>{(all || []).length} videos on {Object.keys(count).length} lectures</p>
        {LECTURE_GROUPS.map((g) => {
          const items = g.items.filter((i) => match(i.title) || match(g.name));
          if (!items.length) return null;
          const n = g.items.reduce((a, i) => a + (count[i.key] || 0), 0);
          return (
            <details key={g.id} open={!!q || g.items.some((i) => i.key === selected) || g.id === "boot"}>
              <summary><b>{g.name}</b> <span className="faint small">{n ? `${n} videos` : ""}</span></summary>
              <ul>{items.map((i) => <li key={i.key}><a href={`#/teacher/videos/${encodeURIComponent(i.key)}`} className={i.key === selected ? "on" : ""} aria-current={i.key === selected ? "true" : undefined}><span>{i.title}</span>{count[i.key] ? <span className="chip">{count[i.key]}</span> : null}</a></li>)}</ul>
            </details>
          );
        })}
      </aside>
      <div className="stack">
        {lec ? <LectureEditor key={lec.key} lec={lec} /> : (
          <div className="card stack">
            <h2 className="h3like">Add videos to any lecture</h2>
            <p className="muted" style={{ margin: 0 }}>Pick a lecture on the left: any of the {SKILLS.length} AI skill modules, the {PY_MODULES.length} Python modules, the {CORE.length} core skills, a role track, a practice type, a how-to guide or a platform step. Then paste a YouTube, Vimeo, Loom or Google Drive link, or upload a video file. Students see the videos at the top of that lecture under "Videos from your teacher".</p>
            <ul className="small muted">
              <li><b>YouTube tip:</b> upload as <b>Unlisted</b> so only people with the link (your students) can find it.</li>
              <li><b>Google Drive:</b> set sharing to "Anyone with the link can view".</li>
              <li><b>Uploading a file:</b> MP4 works everywhere; up to {MAX_UPLOAD_MB} MB per file on Supabase's free plan.</li>
            </ul>
            {(all || []).length > 0 && <>
              <h3>Recently added</h3>
              {[...all].sort((a, b) => new Date(b.created_at) - new Date(a.created_at)).slice(0, 8).map((v) => <a key={v.id} className="adm-line" href={`#/teacher/videos/${encodeURIComponent(v.lecture_key)}`}><b>{v.title}</b><span className="faint small">{lectureByKey[v.lecture_key]?.title || v.lecture_key}</span></a>)}
            </>}
          </div>
        )}
      </div>
    </div>
  );
}

function LectureEditor({ lec }) {
  const { data } = useAdminData(() => listVideos(lec.key), [lec.key]);
  const vids = data || [];
  const empty = { title: "", url: "", note: "" };
  const [f, setF] = useState(empty);
  const [editing, setEditing] = useState(null);
  const [preview, setPreview] = useState(null);
  const [up, setUp] = useState(null);
  const { busy, run, Msg } = useRun();
  const submit = (e) => { e.preventDefault(); run(async () => { await saveVideo({ ...f, id: editing, lecture_key: lec.key }); setF(empty); setEditing(null); }, editing ? "Video updated." : "Video added. Students see it on the lecture now."); };
  const upload = (file) => run(async () => { setUp(0.1); try { const url = await uploadVideo(file, setUp); setF((x) => ({ ...x, url, title: x.title || file.name.replace(/\.[^.]+$/, "").replace(/[_-]+/g, " ") })); } finally { setUp(null); } }, "Uploaded. Add a title and press Save.");
  return (
    <>
      <div className="card">
        <a className="btn sm ghost adm-back" style={{ paddingLeft: 0 }} href="#/teacher/videos"><ArrowLeft size={16} /> All lectures</a>
        <div className="eyebrow">{lec.group}</div>
        <div className="row wrap"><h2 className="grow" style={{ fontSize: "1.4rem" }}>{lec.title}</h2><a className="btn sm" href={lec.href}><ExternalLink size={15} /> Open lecture</a></div>
        {vids.length === 0 && <p className="faint small">No videos yet. Add the first one below.</p>}
        {vids.map((v, i) => (
          <div key={v.id} className="adm-vrow">
            <div className="adm-vmove"><button className="icon-btn sm" aria-label="Move up" disabled={i === 0 || busy} onClick={() => run(() => moveVideo(vids, i, -1))}><ArrowUp size={14} /></button><button className="icon-btn sm" aria-label="Move down" disabled={i === vids.length - 1 || busy} onClick={() => run(() => moveVideo(vids, i, 1))}><ArrowDown size={14} /></button></div>
            <div className="grow"><b>{i + 1}. {v.title}</b><div className="faint small adm-url">{v.url}</div>{v.note && <div className="small muted">{v.note}</div>}</div>
            <button className="btn sm ghost" onClick={() => setPreview(preview === v.id ? null : v.id)}>{preview === v.id ? "Hide" : "Watch"}</button>
            <button className="btn sm ghost" aria-label={`Edit ${v.title}`} onClick={() => { setEditing(v.id); setF({ title: v.title, url: v.url, note: v.note || "" }); }}><Pencil size={14} /></button>
            <button className="btn sm ghost" aria-label={`Delete ${v.title}`} style={{ color: "var(--bad)" }} disabled={busy} onClick={() => confirm(`Delete "${v.title}"?`) && run(() => deleteVideo(v.id), "Deleted.")}><Trash2 size={14} /></button>
            {preview === v.id && <div style={{ flexBasis: "100%" }}><VideoPlayer url={v.url} title={v.title} /></div>}
          </div>
        ))}
      </div>
      <form className="card stack" onSubmit={submit}>
        <h2 className="h3like">{editing ? "Edit video" : "Add a video to this lecture"}</h2>
        <div className="field"><label htmlFor="vf-t">Title</label><input id="vf-t" className="input" value={f.title} onChange={(e) => setF({ ...f, title: e.target.value })} placeholder="e.g. Live class recording: writing justifications" /></div>
        <div className="field"><label htmlFor="vf-u">Video link (YouTube, Vimeo, Loom, Google Drive or a direct .mp4 link)</label><input id="vf-u" className="input" value={f.url} onChange={(e) => setF({ ...f, url: e.target.value })} placeholder="https://www.youtube.com/watch?v=…" /></div>
        <div className="row wrap" style={{ gap: 8 }}>
          <span className="small faint">or</span>
          <label className="btn sm"><Upload size={15} /> Upload a video file<input type="file" accept="video/*,audio/*" hidden onChange={(e) => { const file = e.target.files[0]; e.target.value = ""; if (file) upload(file); }} /></label>
          {up != null && <span className="small"><Loader2 size={14} className="spin" /> Uploading…</span>}
        </div>
        <div className="field"><label htmlFor="vf-n">Note for students (optional)</label><textarea id="vf-n" className="input" rows={2} value={f.note} onChange={(e) => setF({ ...f, note: e.target.value })} placeholder="What to focus on, timestamps, homework…" /></div>
        {/^https?:\/\//.test(f.url) && <VideoPlayer url={f.url} title={f.title} />}
        <Msg />
        <div className="row"><button className="btn primary" disabled={busy}>{busy && <Loader2 size={16} className="spin" />}{editing ? "Save changes" : "Save video"}</button>{editing && <button type="button" className="btn ghost" onClick={() => { setEditing(null); setF(empty); }}>Cancel</button>}</div>
      </form>
    </>
  );
}

// ---------------------------------------------------------------- settings
// ---------------------------------------------------------------- system check: everything at once
async function runChecks(auth) {
  const out = [];
  const add = (name, state, detail, fix) => out.push({ name, state, detail, fix });
  try {
    const v = await fetch("/api/tts?status=1").then((r) => (r.ok && (r.headers.get("content-type") || "").includes("json") ? r.json() : { enabled: false }));
    add("Human-quality voice", v.enabled ? "ok" : "warn", v.enabled ? `On (${v.provider === "elevenlabs" ? "ElevenLabs" : "OpenAI"}). Videos, lessons and the interviewer use it.` : "Off: videos use each device's own voice.", "Add OPENAI_API_KEY (about $5–10 to voice the whole course) or ELEVENLABS_API_KEY in Vercel → Settings → Environment Variables, then Redeploy. See HOW_TO_GO_LIVE.md.");
  } catch { /* ignore */ }
  if (DEMO) { add("Database", "warn", "This preview has no database (demo mode). Run the check on your live site.", null); return out; }
  add("Signed in", auth.session ? "ok" : "bad", auth.session ? auth.session.user.email : "Not signed in.", "Open Account and sign in.");
  add("Teacher account", auth.profile?.role === "teacher" ? "ok" : "bad", auth.profile?.role === "teacher" ? "You are a teacher." : "This account is a student.", "In Supabase SQL Editor run: update public.profiles set role = 'teacher' where email = 'your email';");
  const tables = await Promise.all([
    supa.from("profiles").select("status, cohort").limit(1),
    supa.from("roster").select("email").limit(1),
    supa.from("site_settings").select("key").limit(1),
    supa.from("lecture_videos").select("id", { count: "exact", head: true }),
    supa.from("student_notes").select("student_id").limit(1),
  ]);
  const bad = tables.find((t) => t.error);
  add("Database update (admin.sql)", bad ? "bad" : "ok", bad ? `Missing: ${bad.error.message}` : "All admin tables are there.", "Run supabase/admin.sql once in Supabase → SQL Editor → Run.");
  const extra = await Promise.all(["certificates", "public_profiles", "study_groups", "qa_questions", "buddy_board"].map((t) => supa.from(t).select("*", { count: "exact", head: true })));
  const badX = extra.find((t) => t.error);
  add("Database update 2 (features.sql)", badX ? "bad" : "ok", badX ? `Missing: ${badX.error.message}` : "Certificates, portfolios, study groups and Ask a teacher are ready.", "Run supabase/features.sql once in Supabase → SQL Editor → Run.");
  const bucket = await supa.storage.from("lectures").list("", { limit: 1 });
  add("Video upload storage", bucket.error ? "bad" : "ok", bucket.error ? bucket.error.message : "The 'lectures' storage is ready.", "Run supabase/admin.sql (it creates the storage).");
  const pub = String(import.meta.env.VITE_SUPABASE_ANON_KEY || "");
  add("Website uses the new public key", pub.startsWith("sb_publishable_") ? "ok" : "warn", pub.startsWith("sb_publishable_") ? "Using the publishable key." : "Still using the old anon key.", "Redeploy the site in Vercel → Deployments → ⋯ → Redeploy.");
  let srv = null;
  try { const r = await fetch("/api/admin?check=1"); srv = r.ok ? await r.json() : null; } catch { /* offline */ }
  if (!srv) add("Admin server", "bad", "Could not reach /api/admin.", "Redeploy the site in Vercel.");
  else {
    add("Admin server key (invites, delete accounts)", srv.enabled && srv.keyWorks ? "ok" : srv.enabled ? "bad" : "warn",
      !srv.enabled ? "No secret key set: invite emails and permanent deletes are off (everything else works)." : srv.keyWorks ? `Connected with the ${srv.keyType === "secret" ? "new secret" : "old service_role"} key.` : "A key is set but Supabase rejected it.",
      "Vercel needs SUPABASE_SECRET_KEY (added by the Supabase connection). Then redeploy.");
    if (srv.legacyKeyWorks !== null) add("Old leaked key switched off", srv.legacyKeyWorks ? "bad" : "ok", srv.legacyKeyWorks ? "The old service_role key still works." : "The old key no longer works. Good.", "Supabase → Settings → API Keys → View legacy API keys → Disable JWT-based API keys.");
  }
  try {
    const r = await fetch("/api/ai"); const j = r.ok ? await r.json() : {};
    add("AI features", j.enabled ? "ok" : "warn", j.enabled ? `On (${j.provider === "gemini" ? "Google Gemini" : "Claude"}).` : "AI is off.", "Add GEMINI_API_KEY or ANTHROPIC_API_KEY in Vercel, then redeploy.");
  } catch { add("AI features", "warn", "Could not reach /api/ai.", null); }
  const vids = tables[3].count ?? 0;
  add("Lecture videos", vids ? "ok" : "warn", vids ? `${vids} video${vids === 1 ? "" : "s"} added.` : "No videos yet.", "Teacher admin → Lecture videos → pick a lecture → paste a YouTube link → Save.");
  return out;
}

export function SystemCheck() {
  const auth = useAuth();
  const [res, setRes] = useState(null);
  const [busy, setBusy] = useState(false);
  const go = async () => { setBusy(true); try { setRes(await runChecks(auth)); } catch (e) { setRes([{ name: "Check", state: "bad", detail: e.message }]); } setBusy(false); };
  useEffect(() => { go(); }, [auth.session, auth.profile]); // eslint-disable-line react-hooks/exhaustive-deps
  const bad = (res || []).filter((r) => r.state === "bad").length;
  const Icon = { ok: CheckCircle2, bad: XCircle, warn: AlertCircle };
  return (
    <div className="card stack" id="system-check">
      <div className="row wrap"><Stethoscope size={20} color="var(--brand)" /><h2 className="h3like grow">System check</h2>
        <button className="btn sm" onClick={go} disabled={busy}>{busy ? <Loader2 size={15} className="spin" /> : <RotateCcw size={15} />} Check again</button></div>
      {res && <p className={`small ${bad ? "" : "ok-text"}`} style={{ margin: 0 }}><b>{bad ? `${bad} thing${bad === 1 ? " needs" : "s need"} fixing.` : "Everything important is set. ✓"}</b> Green = working, amber = optional or not used yet, red = needs fixing.</p>}
      {busy && !res && <p className="muted small"><Loader2 size={15} className="spin" /> Checking…</p>}
      <ul className="sys-list">{(res || []).map((r) => { const I = Icon[r.state]; return (
        <li key={r.name} className={`sys-${r.state}`}><I size={18} aria-label={r.state === "ok" ? "Working" : r.state === "bad" ? "Needs fixing" : "Optional"} />
          <div><b>{r.name}</b><div className="small muted">{r.detail}</div>{r.state !== "ok" && r.fix && <div className="small"><b>Fix:</b> {r.fix}</div>}</div></li>); })}</ul>
    </div>
  );
}

// Generate the human voice for every lesson video in advance, so students never wait for it.
function VoicePrep() {
  const [st, setSt] = useState({ on: null, done: 0, total: 0, fail: 0, running: false });
  useEffect(() => { fetch("/api/tts?status=1").then((r) => (r.ok && (r.headers.get("content-type") || "").includes("json") ? r.json() : { enabled: false })).then((j) => setSt((x) => ({ ...x, on: !!j.enabled }))).catch(() => setSt((x) => ({ ...x, on: false }))); }, []);
  const run = async (v = "a") => {
    const { teachSlides } = await import("../visual/slides.js");
    const { DEEP } = await import("../data/deep/index.js");
    const { SKILLS } = await import("../data/catalog.js");
    const lines = new Set();
    for (const sk of SKILLS) if (DEEP[sk.id]) for (const sl of teachSlides(sk.title, sk.summary, DEEP[sk.id])) [sl.sayTitle || sl.title, ...(sl.say || sl.points)].forEach((l) => l && lines.add(String(l).replace(/`/g, "").replace(/\*\*/g, "").replace(/[“”]/g, "\"").slice(0, 700)));
    const list = [...lines];
    setSt((x) => ({ ...x, running: true, done: 0, fail: 0, total: list.length }));
    let i = 0, fail = 0;
    const worker = async () => { while (i < list.length) { const t = list[i++]; try { const r = await fetch(`/api/tts?v=${v}&text=${encodeURIComponent(t)}`); if (!r.ok) fail++; } catch { fail++; } setSt((x) => ({ ...x, done: x.done + 1, fail })); } };
    await Promise.all([worker(), worker(), worker()]);
    setSt((x) => ({ ...x, running: false }));
  };
  return (
    <div className="card stack">
      <div className="row"><Megaphone size={20} color="var(--brand)" /><h2 className="h3like grow">Human-quality voice</h2>{st.on === true && <span className="chip ok">On</span>}{st.on === false && <span className="chip">Off</span>}</div>
      {st.on === false && <p className="small muted" style={{ margin: 0 }}>Videos use each device's own voice. To switch on a natural voice, add <code>OPENAI_API_KEY</code> (about $5–10 to voice the whole course) or <code>ELEVENLABS_API_KEY</code> in Vercel → Settings → Environment Variables, then Redeploy.</p>}
      {st.on && <>
        <p className="small muted" style={{ margin: 0 }}>Prepare the voice for all {SKILLS_COUNT} lesson videos now, so students hear it instantly. Each line is generated once and cached; running this again costs nothing for lines already made.</p>
        <div className="row wrap" style={{ gap: 8 }}>
          <button className="btn sm primary" disabled={st.running} onClick={() => run("a")}>{st.running ? <><Loader2 size={15} className="spin" /> Preparing {st.done}/{st.total}…</> : "Prepare Ms Ada's voice (female)"}</button>
          <button className="btn sm" disabled={st.running} onClick={() => run("m")}>Prepare Mr Tunde's voice (male)</button>
        </div>
        <p className="small faint" style={{ margin: 0 }}>Students can switch teacher in any video. Each teacher's voice costs about the same to prepare; lines not prepared are made the first time a student plays them.</p>
        {st.total > 0 && <div className="bar"><i style={{ width: `${(st.done / st.total) * 100}%` }} /></div>}
        {!st.running && st.total > 0 && <p className="small" style={{ margin: 0 }}>{st.fail ? `${st.done - st.fail} of ${st.total} lines ready; ${st.fail} failed (check your voice-service credit), then press Prepare again.` : `All ${st.total} lines are ready.`}</p>}
      </>}
    </div>
  );
}
const SKILLS_COUNT = SKILLS.length;

function SettingsTab({ settings }) {
  const ann = settings.announcement || { text: "", on: false };
  const [text, setText] = useState(ann.text || "");
  const { busy, run, Msg } = useRun();
  const { data: srv } = useAdminData(serverStatus, []);
  return (
    <div className="stack" style={{ marginTop: 4 }}>
      <SystemCheck />
      <VoicePrep />
      <div className="card stack">
        <div className="row"><Lock size={20} color="var(--brand)" /><h2 className="h3like grow">Who can sign up</h2></div>
        <label className="check"><input type="checkbox" checked={settings.invite_only === true} disabled={busy} onChange={(e) => run(() => setSetting("invite_only", e.target.checked), e.target.checked ? "Invite-only is on: only emails on your class list can create an account." : "Anyone with the link can sign up again.")} />
          <span><b>Invite-only</b>: only people you added on the <a href="#/teacher/add">Add students</a> tab can create an account. Existing accounts keep working.</span></label>
      </div>
      <div className="card stack">
        <div className="row"><Megaphone size={20} color="var(--brand)" /><h2 className="h3like grow">Announcement for all students</h2></div>
        <p className="small muted" style={{ margin: 0 }}>Shown at the top of every page, e.g. "Live class Saturday 4 pm on Zoom: link in Calendar".</p>
        <textarea className="input" rows={2} aria-label="Announcement text" value={text} onChange={(e) => setText(e.target.value)} maxLength={300} />
        <div className="row wrap">
          <button className="btn primary sm" disabled={busy || !text.trim()} onClick={() => run(() => setSetting("announcement", { text: text.trim(), on: true, at: Date.now() }), "Announcement is live.")}><Megaphone size={15} /> {ann.on ? "Update" : "Show"} announcement</button>
          {ann.on && <button className="btn sm" disabled={busy} onClick={() => run(() => setSetting("announcement", { ...ann, on: false }), "Announcement hidden.")}>Hide it</button>}
          {ann.on && <span className="chip ok">Showing now</span>}
        </div>
      </div>
      <Msg />
      <div className="card stack">
        <div className="row"><ShieldCheck size={20} color="var(--brand)" /><h2 className="h3like grow">Admin server</h2></div>
        <p className="small" style={{ margin: 0 }}>{DEMO ? "Demo mode (no database)." : srv?.enabled ? "Connected: you can send invite emails and delete accounts for good." : "Not set up: invite emails and permanent deletes are off. Removing a student blocks their account instead."}</p>
        {!DEMO && !srv?.enabled && <ol className="small muted" style={{ margin: 0 }}>
          <li>In Supabase open <b>Project Settings → API</b> and copy the <b>service_role</b> secret key (keep it private; never paste it in chat or the site).</li>
          <li>In Vercel open your project → <b>Settings → Environment Variables</b>, add <code>SUPABASE_SERVICE_ROLE_KEY</code> with that value, then <b>Redeploy</b>.</li>
        </ol>}
      </div>
      {DEMO && <button className="btn sm" style={{ width: "fit-content" }} onClick={() => confirm("Reset the demo students, class list and videos?") && resetAdminDemo()}>Reset demo data</button>}
    </div>
  );
}

// Certificates this student earned, with a revoke switch (the public Verify page then shows "revoked").
function StudentCerts({ id }) {
  const [tick, setTick] = useState(0);
  const { data } = useAdminData(() => certificatesOf(id), [id, tick]);
  const { busy, run, Msg } = useRun();
  if (!data?.length) return null;
  return (
    <div className="card stack">
      <h2 className="h3like">Certificates ({data.length})</h2>
      {data.map((c) => (
        <div key={c.code} className="row wrap" style={{ gap: 8, padding: "6px 0", borderBottom: "1px solid var(--line)" }}>
          <span className="grow"><b>{c.title}</b><span className="small faint"> · {c.code} · {new Date(c.issued_at).toLocaleDateString()}</span></span>
          {c.revoked ? <span className="chip coral">Revoked</span> : <span className="chip ok">Valid</span>}
          <a className="btn sm ghost" href={`#/verify/${c.code}`}>View</a>
          <button className="btn sm" disabled={busy} onClick={() => (c.revoked || confirm(`Revoke "${c.title}"? Its Verify page will say it was withdrawn.`)) && run(async () => { await setRevoked(c.code, !c.revoked); setTick((t) => t + 1); }, c.revoked ? "Certificate restored." : "Certificate revoked.")}>{c.revoked ? "Restore" : "Revoke"}</button>
        </div>
      ))}
      <Msg />
    </div>
  );
}
