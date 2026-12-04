// Interview Prep: add your CV -> choose the interview -> your plan -> live mock interview -> report.
import { useEffect, useMemo, useRef, useState } from "react";
import { FileText, Upload, Loader2, CheckCircle2, ArrowRight, ArrowLeft, Mic, MicOff, Volume2, Timer, RotateCcw, Sparkles, ShieldCheck, Lightbulb, Play, Square, Trophy } from "lucide-react";
import Pip from "../components/Pip.jsx";
import { speak, stopSpeaking } from "../components/Walkthrough.jsx";
import { useDictation, MicHelp } from "../components/pathway/Tools.jsx";
import { openExplain } from "../components/ai/bus.js";
import { extractText } from "../cvlab/extract.js";
import { analyseCv } from "../cvlab/analyse.js";
import { useCvLab } from "../cvlab/storage.js";
import { ROLES, roleById } from "../interview/roles.js";
import { buildPlan } from "../interview/plan.js";
import { scoreAnswer, band } from "../interview/score.js";
import { useInterview, setInterview, saveNote, addAttempt } from "../interview/storage.js";
import { aiStatus, interviewWithAi } from "../ai/client.js";
import { useAuth } from "../lib/auth.js";
import Recruiter from "../components/interview/Recruiter.jsx";
import CvStudy from "../components/interview/CvStudy.jsx";
import { Briefcase, GraduationCap } from "lucide-react";

const STEPS = ["Your CV", "Study your CV", "Choose interview", "Your plan", "Live interview", "Report"];

function Stepper({ at, can, go }) {
  const ref = useRef(null);
  useEffect(() => { ref.current?.querySelector("li.on")?.scrollIntoView({ block: "nearest", inline: "center", behavior: "smooth" }); }, [at]);
  return (
    <ol className="iv-steps" ref={ref}>
      {STEPS.map((s, i) => (
        <li key={s} className={i === at ? "on" : i < at ? "done" : ""}>
          <button disabled={!can(i)} onClick={() => go(i)}><span>{i < at ? <CheckCircle2 size={16} /> : i + 1}</span>{s}</button>
        </li>
      ))}
    </ol>
  );
}

// ---------- 1. CV
export function CvStep({ iv, next }) {
  const lab = useCvLab();
  const [mode, setMode] = useState(iv.cv ? "have" : "upload");
  const [text, setText] = useState("");
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState(null);
  const primary = (lab.versions || []).find((v) => v.primary) || lab.versions?.[lab.versions.length - 1];
  const use = (name, report, text) => { setInterview({ cv: { name, report, text: text ? text.slice(0, 15000) : undefined, at: Date.now() } }); next(); };
  const analyse = async (src, name) => {
    setBusy(true); setErr(null);
    try {
      const t = typeof src === "string" ? src : await extractText(src);
      if (!t || t.trim().split(/\s+/).length < 40) throw new Error("We couldn't read enough text. Try pasting your CV instead.");
      use(name, analyseCv(t), t);
    } catch (e) { setErr(e.message); }
    setBusy(false);
  };
  return (
    <div className="stack">
      <div className="notice ok small"><ShieldCheck size={14} /> Your CV stays on this device. It's analysed in your browser and never shared with teachers or other members.</div>
      {iv.cv && <div className="card row wrap"><FileText size={20} /><span className="grow"><b>Using: {iv.cv.name}</b><br /><span className="small muted">Added {new Date(iv.cv.at).toLocaleDateString()}</span></span><button className="btn primary" onClick={next}>Continue <ArrowRight size={16} /></button></div>}
      {primary && <div className="card row wrap"><Sparkles size={20} color="var(--brand)" /><span className="grow"><b>Use my CV from the CV Lab</b><br /><span className="small muted">{primary.name}</span></span><button className="btn" onClick={() => use(primary.name, primary.report, primary.text)}>Use this CV</button></div>}
      <div className="hub-tabs" style={{ width: "fit-content" }}>
        <a className={mode !== "paste" ? "on" : ""} onClick={() => setMode("upload")} role="button" tabIndex={0}><Upload size={16} /> Upload a file</a>
        <a className={mode === "paste" ? "on" : ""} onClick={() => setMode("paste")} role="button" tabIndex={0}><FileText size={16} /> Paste text</a>
      </div>
      {mode !== "paste" ? (
        <label className="dropzone card">
          <Upload size={28} /><b>Choose your CV</b><span className="small muted">PDF, Word (.docx) or text file</span>
          <input type="file" accept=".pdf,.docx,.txt,.md,image/jpeg,image/png,image/webp,application/pdf,application/vnd.openxmlformats-officedocument.wordprocessingml.document,text/plain" hidden onChange={(e) => { const f = e.target.files[0]; e.target.value = ""; if (f) analyse(f, f.name); }} />
        </label>
      ) : (
        <div className="stack">
          <textarea className="input" rows={10} value={text} onChange={(e) => setText(e.target.value)} placeholder="Paste your whole CV here…" aria-label="Your CV text" />
          <button className="btn primary" disabled={busy || text.trim().length < 200} onClick={() => analyse(text, "Pasted CV")}>Analyse my CV <ArrowRight size={16} /></button>
        </div>
      )}
      {busy && <div className="muted row"><Loader2 size={16} className="spin" /> Reading your CV…</div>}
      {err && <div className="notice bad">{err}</div>}
      <button className="btn ghost sm" style={{ width: "fit-content" }} onClick={() => { setInterview({ cv: { name: "No CV (general questions)", report: null, at: Date.now() } }); next(); }}>Continue without a CV</button>
    </div>
  );
}

// ---------- 2. Role
function RoleStep({ iv, next }) {
  return (
    <div className="stack">
      {[["Platform interviews", ROLES.filter((r) => !r.domain)], ["Domain (expert) interviews", ROLES.filter((r) => r.domain)]].map(([label, list]) => (
        <div key={label} className="stack">
          <div className="lbl">{label}</div>
          <div className="grid g2">
            {list.map((r) => (
              <button key={r.id} className={`card iv-role${iv.role === r.id ? " on" : ""}`} onClick={() => setInterview({ role: r.id })} aria-pressed={iv.role === r.id}>
                <b>{r.name}</b><span className="small muted">{r.blurb}</span>
              </button>
            ))}
          </div>
        </div>
      ))}
      <div className="row wrap">
        <b>Length:</b>
        {[[5, "Quick: 5 questions"], [8, "Full: 8 questions"]].map(([n, l]) => <button key={n} className={`pick${iv.length === n ? " on" : ""}`} onClick={() => setInterview({ length: n })}>{l}</button>)}
      </div>
      <button className="btn primary" disabled={!iv.role} onClick={next} style={{ width: "fit-content" }}>See my plan <ArrowRight size={16} /></button>
    </div>
  );
}

// ---------- 3. Plan
function PlanStep({ iv, plan, next }) {
  return (
    <div className="stack">
      <div className="card">
        <h3>What this interview looks for</h3>
        <ul className="iv-list">{plan.role.focus.map((f) => <li key={f}>{f}</li>)}</ul>
      </div>
      {plan.selling.length > 0 && <div className="card">
        <h3>Your selling points (from your CV)</h3>
        <div className="stack" style={{ marginTop: 10 }}>{plan.selling.map((s, i) => <div key={i} className="iv-sell"><b>{s.title}</b><span className="small muted">{s.text}</span></div>)}</div>
        {plan.noNumbers && <div className="notice small" style={{ marginTop: 10 }}>Your CV has few numbers. Prepare 2–3 honest numbers (how many, how often, how much) to use in your answers.</div>}
      </div>}
      {plan.stories.length > 0 && <div className="card">
        <h3>Prepare these stories</h3>
        <p className="small muted" style={{ margin: "4px 0 10px" }}>Turn each CV line into a short STAR story: Situation → Task → Action → Result. Write quick notes; they're saved on this device.</p>
        <div className="stack">{plan.stories.map((s, i) => (
          <div key={i} className="iv-story">
            <div className="small"><b>{s.skill}:</b> "{s.quote}"</div>
            <textarea className="input" rows={3} value={iv.notes[s.quote] || ""} onChange={(e) => saveNote(s.quote, e.target.value)} placeholder="Situation… Task… What I did… Result (with a number)…" aria-label={`Notes for ${s.skill}`} />
          </div>
        ))}</div>
      </div>}
      <div className="card">
        <h3>The questions you'll practise</h3>
        <ol className="iv-qs">{plan.questions.map((q, i) => (
          <li key={i}><b>{q.text}</b>{q.cv && <span className="chip" style={{ marginLeft: 6 }}>From your CV</span>}<div className="small muted"><Lightbulb size={12} /> {q.tip}</div></li>
        ))}</ol>
        <button className="btn sm ghost" onClick={() => openExplain(plan.questions.map((q) => `${q.text} ${q.tip}`).join("\n"))}><Lightbulb size={14} /> Explain line by line</button>
      </div>
      <div className="card">
        <h3>Before the real interview</h3>
        <ul className="iv-list">
          <li>Quiet room, good light on your face, camera at eye level.</li>
          <li>Stable internet; close other apps and notifications.</li>
          <li>Answer in your own words. Don't read a script or use another person or tool to answer: platforms detect it.</li>
          <li>Be honest. Never claim a skill or qualification you can't show.</li>
          <li>About 1–2 minutes per answer: your point → one real example → the result.</li>
        </ul>
      </div>
      <button className="btn primary big-next" onClick={next}><Play size={16} /> Start the live mock interview</button>
    </div>
  );
}

// ---------- 4. Live interview
function LiveStep({ iv, plan, onDone }) {
  const auth = useAuth();
  const [i, setI] = useState(0);
  const [phase, setPhase] = useState("ask"); // ask -> answer -> feedback
  const [answer, setAnswer] = useState("");
  const [left, setLeft] = useState(120);
  const [limit, setLimit] = useState(120);
  const [results, setResults] = useState([]);
  const [ai, setAi] = useState(null);
  const [aiOn, setAiOn] = useState(false);
  const timer = useRef(null);
  const q = plan.questions[i];
  const dict = useDictation((t) => setAnswer((a) => (a ? `${a} ${t}` : t)));
  const res = results[i];

  useEffect(() => { aiStatus().then((s) => setAiOn(s.enabled && (!s.signin || !!auth.session))); }, [auth.session]);
  useEffect(() => { if (phase === "ask") speak(`Question ${i + 1}. ${q.text}`); return () => stopSpeaking(); }, [i, phase === "ask"]); // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => {
    clearInterval(timer.current);
    if (phase !== "answer") return undefined;
    timer.current = setInterval(() => setLeft((s) => {
      if (s <= 1) { clearInterval(timer.current); dict?.stop(); return 0; }
      return s - 1;
    }), 1000);
    return () => clearInterval(timer.current);
  }, [phase]); // eslint-disable-line react-hooks/exhaustive-deps

  const start = () => { stopSpeaking(); setAnswer(""); setLeft(limit); setPhase("answer"); if (dict && !dict.on) dict.toggle(); };
  const finish = async () => {
    dict?.stop();
    clearInterval(timer.current);
    const r = { q: q.text, answer, ...scoreAnswer(answer, q), secs: limit - left };
    const next = [...results]; next[i] = r; setResults(next);
    setPhase("feedback"); setAi(null);
    if (aiOn && answer.trim()) {
      setAi({ loading: true });
      const cv = iv.cv?.report ? `${iv.cv.report.overview}\nRoles: ${plan.titles.join("; ")}` : "No CV provided.";
      try {
        const data = await interviewWithAi({ role: plan.role.name, cv, question: q.text, answer });
        setAi(data);
        if (typeof data.score === "number") setResults((prev) => { const c = [...prev]; c[i] = { ...c[i], aiScore: data.score }; return c; });
      } catch (e) { setAi({ error: e.message }); }
    }
  };
  const nextQ = () => {
    if (i + 1 < plan.questions.length) { setI(i + 1); setPhase("ask"); setAnswer(""); setAi(null); window.scrollTo(0, 0); }
    else {
      const final = results.map((r) => ({ ...r, score: typeof r.aiScore === "number" ? Math.round((r.score + r.aiScore) / 2) : r.score }));
      const score = Math.round(final.reduce((a, r) => a + r.score, 0) / final.length);
      addAttempt({ at: Date.now(), role: plan.role.id, score, items: final.map(({ q, answer, score, good, improve }) => ({ q, answer, score, good, improve })) });
      onDone();
    }
  };
  const mm = (s) => `${Math.floor(s / 60)}:${String(s % 60).padStart(2, "0")}`;
  const [label, cls] = res ? band(res.score) : [];

  return (
    <div className="stack">
      <div className="iv-progress">{plan.questions.map((_, k) => <i key={k} className={k < i ? "done" : k === i ? "on" : ""} />)}</div>
      <div className="interviewer iv-card">
        <div className="interviewer-face"><Pip size={70} mood={phase === "feedback" ? (res?.score >= 75 ? "wow" : "point") : "think"} /></div>
        <div className="grow">
          <div className="sim-label">AI interviewer · Question {i + 1} of {plan.questions.length}{q.cv ? " · from your CV" : ""}</div>
          <div className="interviewer-q">{q.text}</div>
          <div className="row wrap" style={{ gap: 8, marginTop: 10 }}>
            <button className="btn sm" onClick={() => speak(q.text)}><Volume2 size={15} /> Hear it again</button>
            {phase === "ask" && <button className="btn sm ghost" onClick={() => openExplain(q.text)}><Lightbulb size={15} /> Explain the question</button>}
          </div>
        </div>
      </div>

      {phase === "ask" && <div className="card stack">
        <p style={{ margin: 0 }}><b>Take a moment to think.</b> When you're ready, press Start: the timer begins{dict ? " and your microphone listens (your words appear as text)" : ""}.</p>
        <div className="row wrap"><span className="small muted">Time to answer:</span>{[90, 120, 180].map((s) => <button key={s} className={`pick${limit === s ? " on" : ""}`} onClick={() => setLimit(s)}>{mm(s)}</button>)}</div>
        <button className="btn primary big-next" onClick={start}><Mic size={18} /> Start answering</button>
        {!dict && <MicHelp dict={null} />}
      </div>}

      {phase === "answer" && <div className="card stack">
        <div className="row wrap">
          <span className={`timer-chip${left <= 15 ? " over" : left <= 30 ? " near" : ""}`}><Timer size={15} /> {mm(left)}</span>
          {dict && <button className={`btn sm${dict.on ? " coral" : ""}`} onClick={dict.toggle}>{dict.on ? <><MicOff size={15} /> Pause mic</> : <><Mic size={15} /> Speak</>}</button>}
          {dict?.on && <span className="iv-rec"><span /> Listening…</span>}
        </div>
        <MicHelp dict={dict} />
        {left === 0 && <div className="notice small">Time's up. Finish your sentence, then press "Finish answer".</div>}
        <textarea className="input" rows={8} value={answer} onChange={(e) => setAnswer(e.target.value)} placeholder={dict ? "Speak, or type here…" : "Type your answer here…"} aria-label="Your answer" />
        <div className="row"><span className="small faint grow">{answer.trim() ? answer.trim().split(/\s+/).length : 0} words</span>
          <button className="btn primary" onClick={finish} disabled={!answer.trim()}><Square size={14} /> Finish answer</button></div>
      </div>}

      {phase === "feedback" && res && <div className="stack fadeup">
        <div className={`card result-head ${cls === "ok" ? "pass" : "fail"}`}>
          <div className="result-score">{res.score}</div>
          <div className="grow"><b>{label}</b><div className="small muted">{res.words} words · {mm(res.secs)} used</div></div>
        </div>
        <div className="grid g2">
          <div className="card"><div className="lbl">What went well</div>{res.good.length ? res.good.map((g, k) => <div key={k} className="fb-note ok"><CheckCircle2 size={16} /><span>{g}</span></div>) : <p className="small muted">Keep going: the tips will help.</p>}</div>
          <div className="card"><div className="lbl">To improve</div>{res.improve.length ? res.improve.map((g, k) => <div key={k} className="fb-note mid"><Lightbulb size={16} /><span>{g}</span></div>) : <p className="small muted">Nothing major. Well done!</p>}</div>
        </div>
        {ai?.loading && <div className="card muted row"><Loader2 size={16} className="spin" /> The AI coach is reading your answer…</div>}
        {ai && !ai.loading && !ai.error && <div className="card stack">
          <div className="lbl"><Sparkles size={12} /> AI coach</div>
          {ai.good?.map((g, k) => <div key={"g" + k} className="fb-note ok"><CheckCircle2 size={16} /><span>{g}</span></div>)}
          {ai.improve?.map((g, k) => <div key={"i" + k} className="fb-note mid"><Lightbulb size={16} /><span>{g}</span></div>)}
          {ai.better_answer && <><div className="lbl">A stronger version of your answer</div><p className="model-text">{ai.better_answer}</p><button className="btn sm" style={{ width: "fit-content" }} onClick={() => speak(ai.better_answer)}><Volume2 size={14} /> Read aloud</button></>}
          {ai.follow_up && <p className="small"><b>Follow-up you might get:</b> {ai.follow_up}</p>}
        </div>}
        {q.model && <details className="card"><summary><b>See an example of a strong answer</b></summary><p className="model-text">{q.model}</p><button className="btn sm" onClick={() => speak(q.model)}><Volume2 size={14} /> Read aloud</button></details>}
        <div className="card small"><b>Your answer:</b> <span className="muted">{res.answer}</span></div>
        <div className="row wrap">
          <button className="btn" onClick={() => { setPhase("ask"); setAnswer(""); setAi(null); }}><RotateCcw size={15} /> Try this question again</button>
          <span className="grow" />
          <button className="btn primary" onClick={nextQ}>{i + 1 < plan.questions.length ? <>Next question <ArrowRight size={16} /></> : <>See my report <Trophy size={16} /></>}</button>
        </div>
      </div>}
    </div>
  );
}

// ---------- 5. Report
function ReportStep({ iv, again }) {
  const a = iv.attempts[iv.attempts.length - 1];
  if (!a) return <div className="card muted">Finish a mock interview to see your report.</div>;
  const [label, cls] = band(a.score);
  const tips = {};
  a.items.forEach((it) => it.improve?.forEach((t) => { tips[t] = (tips[t] || 0) + 1; }));
  const top = Object.entries(tips).sort((x, y) => y[1] - x[1]).slice(0, 3);
  const history = iv.attempts.slice(-6);
  return (
    <div className="stack">
      <div className={`card result-head ${cls === "ok" ? "pass" : "fail"}`}>
        <Pip size={64} mood={cls === "ok" ? "wow" : "point"} />
        <div className="grow"><div className="result-score">{a.score}/100</div><b>{label}</b>
          <div className="small muted">{roleById[a.role]?.name} · {new Date(a.at).toLocaleString()}</div></div>
      </div>
      {top.length > 0 && <div className="card"><h3>Practise these next</h3>{top.map(([t, n]) => <div key={t} className="fb-note mid"><Lightbulb size={16} /><span>{t}{n > 1 ? ` (in ${n} answers)` : ""}</span></div>)}</div>}
      <div className="card"><h3>Question by question</h3>
        <div className="stack" style={{ marginTop: 10 }}>{a.items.map((it, k) => (
          <details key={k} className="iv-item"><summary><span className={`iv-score ${band(it.score)[1]}`}>{it.score}</span><span className="grow">{it.q}</span></summary>
            <p className="small"><b>Your answer:</b> {it.answer}</p>
            {it.improve?.map((t, j) => <div key={j} className="fb-note mid small"><Lightbulb size={14} /><span>{t}</span></div>)}
          </details>
        ))}</div>
      </div>
      {history.length > 1 && <div className="card"><h3>Your progress</h3>
        <div className="iv-history">{history.map((h) => <div key={h.at} className="iv-bar"><i style={{ height: `${Math.max(6, h.score)}%` }} /><span className="small">{h.score}</span></div>)}</div></div>}
      <div className="row wrap">
        <button className="btn primary" onClick={again}><RotateCcw size={15} /> Practise again</button>
        <a className="btn" href="#/cvlab">Improve my CV</a>
      </div>
    </div>
  );
}

export default function Interview() {
  const iv = useInterview();
  const [at, setAt] = useState(() => (iv.cv ? (iv.role ? 3 : iv.studied ? 2 : 1) : 0));
  const plan = useMemo(() => (iv.role ? buildPlan(iv.cv?.report || null, iv.role, iv.length) : null), [iv.cv, iv.role, iv.length]);
  const can = (k) => k === 0 || ((k === 1 || k === 2) && !!iv.cv) || (k === 3 && !!iv.cv && !!iv.role) || (k === 4 && !!plan) || (k === 5 && iv.attempts.length > 0);
  const go = (k) => { stopSpeaking(); setAt(k); window.scrollTo(0, 0); };
  const [mode, setMode] = useState(() => (location.hash.includes("recruiter") ? "recruiter" : iv.mode || "coach"));
  const pickMode = (m) => { stopSpeaking(); setMode(m); setInterview({ mode: m }); };
  return (
    <div className="page narrow">
      <div className="row" style={{ alignItems: "flex-end" }}>
        <Pip size={64} mood="point" />
        <div className="grow"><div className="eyebrow">Interview Prep</div><h1 style={{ fontSize: "2rem", marginTop: 6 }}>Practise your interview before the real one</h1></div>
      </div>
      <div className="hub-tabs iv-modes" role="tablist">
        <a role="tab" tabIndex={0} aria-selected={mode === "coach"} className={mode === "coach" ? "on" : ""} onClick={() => pickMode("coach")}><GraduationCap size={16} /> Coached practice</a>
        <a role="tab" tabIndex={0} aria-selected={mode === "recruiter"} className={mode === "recruiter" ? "on" : ""} onClick={() => pickMode("recruiter")}><Briefcase size={16} /> Recruiter mock interview</a>
      </div>
      {mode === "recruiter" ? <>
        <p className="muted">Practise for a real job: paste the job ad and your CV, and a recruiter interviews you in character, with follow-ups and real pressure. Say "End the interview" for your debrief.</p>
        <Recruiter iv={iv} />
      </> : <>
      <p className="muted">Add your CV and study it line by line (your roles, your skills, every bullet), then practise a live interview built from it, by voice or typing, with feedback after every answer.</p>
      <Stepper at={at} can={can} go={go} />
      <div style={{ marginTop: 18 }}>
        {at === 0 && <CvStep iv={iv} next={() => go(iv.cv?.report === null ? 2 : 1)} />}
        {at === 1 && <CvStudy iv={iv} next={() => go(2)} />}
        {at === 2 && <RoleStep iv={iv} next={() => go(3)} />}
        {at === 3 && plan && <PlanStep iv={iv} plan={plan} next={() => go(4)} />}
        {at === 4 && plan && <LiveStep key={iv.attempts.length} iv={iv} plan={plan} onDone={() => go(5)} />}
        {at === 5 && <ReportStep iv={iv} again={() => go(4)} />}
        {at > 0 && at < 5 && <button className="btn ghost sm" style={{ marginTop: 16 }} onClick={() => go(at - 1)}><ArrowLeft size={15} /> Back</button>}
      </div>
      </>}
    </div>
  );
}
