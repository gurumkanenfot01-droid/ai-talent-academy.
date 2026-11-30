// Ask a teacher: members post questions; teachers (and other members) answer. A teacher's answer marks it answered.
import { useState } from "react";
import { HelpCircle, Plus, CheckCircle2, Circle, Loader2, Trash2, Send, MessageCircle } from "lucide-react";
import { HubTabs, NeedsSignIn, Avatar } from "./shared.jsx";
import { listQuestions, askQuestion, answerQuestion, setAnswered, deleteQuestion, DEMO } from "../../social/api.js";
import { useSocial } from "./Groups.jsx";
import { useAuth } from "../../lib/auth.js";

const TOPICS = [["general", "General"], ["platforms", "Platforms & applying"], ["tasks", "Tasks & practice"], ["interviews", "Interviews & tests"], ["cv", "CV & LinkedIn"], ["pay", "Pay & setup"], ["python", "Python & coding"]];
const topicName = (t) => TOPICS.find((x) => x[0] === t)?.[1] || "General";

export default function Ask() {
  return (
    <div className="page">
      <HubTabs on="ask" />
      <NeedsSignIn><AskBody /></NeedsSignIn>
    </div>
  );
}

function AskBody() {
  const auth = useAuth();
  const teacher = DEMO || auth.profile?.role === "teacher";
  const { data, loading, error } = useSocial(listQuestions);
  const [filter, setFilter] = useState("all");
  const [form, setForm] = useState(null);
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState(null);
  const submit = async (e) => { e.preventDefault(); setBusy(true); setErr(null); try { await askQuestion(form); setForm(null); } catch (x) { setErr(x.message); } setBusy(false); };
  const list = (data || []).filter((q) => filter === "all" || (filter === "open" ? !q.answered : filter === "mine" ? q.mine : q.topic === filter));
  const open = (data || []).filter((q) => !q.answered).length;
  return (
    <div className="stack" style={{ marginTop: 18 }}>
      <div className="section-head"><div><div className="eyebrow">Mentors</div><h1 style={{ fontSize: "1.8rem" }}>Ask a teacher</h1>
        <p className="muted small" style={{ margin: "4px 0 0" }}>Stuck on a task, a platform or your CV? Ask here. Teachers answer, and everyone learns from the answers.{teacher && open ? <b> {open} question{open === 1 ? "" : "s"} waiting for an answer.</b> : null}</p></div></div>
      {form ? (
        <form className="card stack" onSubmit={submit}>
          <div className="field"><label htmlFor="q-t">Your question</label><input id="q-t" className="input" required maxLength={200} value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} placeholder="e.g. How do I write a good justification for a preference task?" /></div>
          <div className="field"><label htmlFor="q-b">Details (optional)</label><textarea id="q-b" className="input" rows={3} maxLength={4000} value={form.body} onChange={(e) => setForm({ ...form, body: e.target.value })} placeholder="What you tried, what's confusing, a screenshot description…" /></div>
          <div className="field"><label htmlFor="q-c">Topic</label><select id="q-c" className="input" value={form.topic} onChange={(e) => setForm({ ...form, topic: e.target.value })}>{TOPICS.map(([id, t]) => <option key={id} value={id}>{t}</option>)}</select></div>
          {err && <div className="notice bad">{err}</div>}
          <div className="row" style={{ gap: 8 }}><button className="btn primary" disabled={busy}>{busy && <Loader2 size={15} className="spin" />} Post question</button><button type="button" className="btn ghost" onClick={() => setForm(null)}>Cancel</button></div>
        </form>
      ) : <button className="btn primary" style={{ width: "fit-content" }} onClick={() => setForm({ title: "", body: "", topic: "general" })}><Plus size={15} /> Ask a question</button>}
      <div className="chips ask-filters">
        {[["all", "All"], ["open", "Waiting for answer"], ["mine", "My questions"], ...TOPICS].map(([id, t]) => <button key={id} className={`chip-btn${filter === id ? " on" : ""}`} aria-pressed={filter === id} onClick={() => setFilter(id)}>{t}</button>)}
      </div>
      {loading && <p className="muted"><Loader2 size={16} className="spin" /> Loading…</p>}
      {error && <div className="notice bad">{error}</div>}
      {list.map((q) => <Question key={q.id} q={q} teacher={teacher} />)}
      {!loading && !list.length && <p className="muted small">No questions here yet.</p>}
    </div>
  );
}

function Question({ q, teacher }) {
  const [open, setOpen] = useState(!q.answered && teacher);
  const [text, setText] = useState("");
  const [busy, setBusy] = useState(false);
  const send = async (e) => { e.preventDefault(); setBusy(true); try { await answerQuestion(q.id, text, teacher); setText(""); } catch (x) { alert(x.message); } setBusy(false); };
  return (
    <article className={`card ask-q${q.answered ? " done" : ""}`}>
      <button className="ask-head" onClick={() => setOpen(!open)} aria-expanded={open}>
        {q.answered ? <CheckCircle2 size={20} className="ask-ok" /> : <HelpCircle size={20} className="ask-wait" />}
        <span className="grow"><b>{q.title}</b><span className="small muted">{q.mine ? "You" : q.author.full_name} · {topicName(q.topic)} · {new Date(q.created_at).toLocaleDateString()}</span></span>
        <span className="chip"><MessageCircle size={12} /> {q.answers.length}</span>
      </button>
      {open && (
        <div className="stack" style={{ marginTop: 10 }}>
          {q.body && <p style={{ margin: 0, whiteSpace: "pre-wrap" }}>{q.body}</p>}
          {q.answers.map((a) => (
            <div key={a.id} className={`ask-a${a.author.role === "teacher" ? " teacher" : ""}`}>
              <Avatar name={a.author.full_name} size={30} />
              <div className="grow"><div className="small"><b>{a.mine ? "You" : a.author.full_name}</b>{a.author.role === "teacher" && <span className="chip ok" style={{ marginLeft: 6 }}>Teacher</span>}</div><p style={{ margin: "2px 0 0", whiteSpace: "pre-wrap" }}>{a.body}</p></div>
            </div>
          ))}
          <form className="row" style={{ gap: 8 }} onSubmit={send}>
            <input className="input grow" aria-label="Your answer" maxLength={4000} placeholder={teacher ? "Write an answer…" : "Add a reply or what worked for you…"} value={text} onChange={(e) => setText(e.target.value)} />
            <button className="btn primary" disabled={busy || !text.trim()} aria-label="Send answer"><Send size={16} /></button>
          </form>
          {(q.mine || teacher) && (
            <div className="row wrap" style={{ gap: 6 }}>
              <button className="btn sm" onClick={() => setAnswered(q.id, !q.answered)}>{q.answered ? <><Circle size={14} /> Mark not answered</> : <><CheckCircle2 size={14} /> Mark answered</>}</button>
              <button className="btn sm ghost" style={{ color: "var(--bad)" }} onClick={() => confirm("Delete this question?") && deleteQuestion(q.id)}><Trash2 size={14} /> Delete</button>
            </div>
          )}
        </div>
      )}
    </article>
  );
}
