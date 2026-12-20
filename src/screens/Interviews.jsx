// Interviews hub: ways to practise, interviews by domain and by platform, a question bank and tips.
import { Stethoscope, Scale, Landmark, Atom, Languages, PenLine, GraduationCap, BarChart3, Headphones, Briefcase, Mic, MessagesSquare, Building2, ArrowRight, ArrowLeft, Volume2, Lightbulb, CheckCircle2, ListChecks, Star } from "lucide-react";
import NextStep from "../components/NextStep.jsx";
import PageHero from "../components/PageHero.jsx";
import { ROLES, DOMAINS, PLATFORM_ROLES, roleById } from "../interview/roles.js";
import { useInterview, setInterview } from "../interview/storage.js";
import { speak } from "../components/Walkthrough.jsx";
import { openExplain } from "../components/ai/bus.js";
import LessonPhoto from "../components/visual/LessonPhoto.jsx";
import { useEffect, useState } from "react";
import { savePath, getState } from "../lib/store.js";
import { useProgram } from "./Program.jsx";
import { OrderedSteps } from "../components/OrderedSteps.jsx";
import { matchTheme } from "../visual/themes.js";
import LiveInterview from "../components/interview/LiveInterview.jsx";
import { Playbook } from "./CareerKit.jsx";
import { Video } from "lucide-react";
import { MyCvCard } from "./MyCv.jsx";

const ICONS = { Stethoscope, Scale, Landmark, Atom, Languages, PenLine, GraduationCap, BarChart3, Headphones };
const KIND = { intro: "Introduction", story: "Experience (STAR)", knowledge: "Knowledge", scenario: "Scenario", motivation: "Motivation" };

function practise(role) {
  setInterview({ role: role.id, mode: "coach" });
  location.hash = "#/interview";
}
function recruiter(role, iv) {
  const rec = iv.recruiter || {};
  const title = role.domain ? `AI Trainer (${role.name})` : role.name.replace(/-style.*$/, " AI trainer");
  setInterview({ mode: "recruiter", recruiter: { ...rec, setup: { ...(rec.setup || {}), title: rec.setup?.title || title } } });
  location.hash = "#/interview/recruiter";
}

function best(iv, id) {
  const a = (iv.attempts || []).filter((x) => x.role === id);
  return a.length ? Math.max(...a.map((x) => x.score)) : null;
}

function RoleCard({ r, iv }) {
  const I = ICONS[r.icon] || (r.domain ? Star : Building2);
  const b = best(iv, r.id);
  return (
    <a className="card iv-hub-card" href={`#/interviews/${r.id}`}>
      <span className="iv-hub-ico"><I size={22} /></span>
      <span className="grow">
        <b>{r.name}</b>
        <span className="small muted">{r.blurb}</span>
        <span className="iv-hub-meta small">{r.pool.length} questions{b != null ? ` · best ${b}/100` : ""}</span>
      </span>
      <ArrowRight size={18} className="faint" />
    </a>
  );
}

// The four interview-prep steps from the learning path, in order.
function InterviewOrder() {
  const p = useProgram();
  const ids = ["cv", "iv-study", "iv-coached", "iv-recruiter"];
  const steps = p.stages.flatMap((x) => x.steps).filter((x) => ids.includes(x.id));
  return <OrderedSteps title="Prepare in this order" steps={steps} />;
}

function Hub() {
  const iv = useInterview();
  const [tab, setTab] = useState("start");
  return (
    <div className="page">
      <PageHero eyebrow="Step 4 of 5 · Interview" title="Interview preparation, by domain and platform" photo="language" accent="violet"
        text="Practise the interviews AI-training platforms run: a live AI video interview from your CV, question banks for your field, and model answers."
        stats={[[DOMAINS.length, "domain interviews"], [PLATFORM_ROLES.length, "platform interviews"], [(iv.attempts || []).length, "mocks done"]]} />

      <MyCvCard />
      <a className="card li-promo" href="#/interviews/live">
        <span className="li-promo-orb" aria-hidden="true"><i /></span>
        <span className="grow"><span className="eyebrow">New · most realistic</span><b>AI recruiter video interview, built from your CV</b><span className="small muted">Upload your CV; an AI interviewer asks about your roles and skills out loud, on camera. Every answer is graded with reasons.</span></span>
        <span className="btn primary"><Video size={16} /> Start</span>
      </a>
      <nav className="seg-tabs" aria-label="Interview sections">
        {[["start", "Start here"], ["field", `By field (${DOMAINS.length})`], ["platform", `By platform (${PLATFORM_ROLES.length})`]].map(([id, name]) => <button key={id} aria-pressed={tab === id} className={tab === id ? "on" : ""} onClick={() => setTab(id)}>{name}</button>)}
      </nav>
      {tab === "start" && <>
      <a className="card li-promo li-promo-light" href="#/interviews/playbook"><span className="grow"><span className="eyebrow">Before you interview</span><b>Interview playbook</b><span className="small muted">The answer method, bridge phrases, 10 common questions and questions for 12 roles, all with model answers.</span></span><span className="btn"><ArrowRight size={16} /></span></a>
      <InterviewOrder />

      <section className="section card iv-tips">
        <h2>Answer any interview question well</h2>
        <div className="grid g2" style={{ marginTop: 12 }}>
          <div><div className="lbl">The STAR method</div><ol className="small">
            <li><b>Situation</b>: where and when, in one sentence.</li>
            <li><b>Task</b>: what you had to do.</li>
            <li><b>Action</b>: what <i>you</i> did. Spend most of your time here.</li>
            <li><b>Result</b>: what happened, with a number if you can.</li>
          </ol></div>
          <div><div className="lbl">Before, during and after</div><ul className="small">
            <li>Prepare 5 stories from your CV that show accuracy, judgement and learning.</li>
            <li>Test your camera, microphone and a quiet room for recorded or AI interviews.</li>
            <li>Answer in 60 to 120 seconds. Pause to think; it's fine.</li>
            <li>Never invent experience. Say what you'd do and how you'd learn it.</li>
          </ul></div>
        </div>
      </section>
      </>}

      {tab === "field" && <>
        <p className="small muted" style={{ margin: "0 0 10px" }}>Expert interviews for your field: questions with tips and model answers, then practise out loud.</p>
        <div className="grid g2">{DOMAINS.map((r) => <RoleCard key={r.id} r={r} iv={iv} />)}</div>
      </>}

      {tab === "platform" && <>
        <p className="small muted" style={{ margin: "0 0 10px" }}>What each platform's interview is like, with its questions and model answers.</p>
        <div className="grid g2">{PLATFORM_ROLES.map((r) => <RoleCard key={r.id} r={r} iv={iv} />)}</div>
      </>}
      <div className="section"><NextStep n={5} /></div>
    </div>
  );
}

function RolePage({ id }) {
  const iv = useInterview();
  const r = roleById[id];
  useEffect(() => { if (r && !getState().path?.[`seen:interview-${id}`]) savePath(`seen:interview-${id}`, Date.now()); }, [id]); // eslint-disable-line react-hooks/exhaustive-deps
  if (!r) return <div className="page card">That interview doesn't exist. <a href="#/interviews" style={{ color: "var(--brand)" }}>All interviews</a></div>;
  const I = ICONS[r.icon] || (r.domain ? Star : Building2);
  const tries = (iv.attempts || []).filter((x) => x.role === r.id).slice(-5);
  return (
    <div className="page narrow">
      <div className="row" style={{ marginTop: 10, alignItems: "flex-start" }}>
        <span className="iv-hub-ico big"><I size={28} /></span>
        <div className="grow"><div className="eyebrow">{r.domain ? "Domain interview" : "Platform interview"}</div><h1 style={{ marginTop: 6, fontSize: "clamp(1.7rem, 5vw, 2.4rem)" }}>{r.name}</h1></div>
      </div>
      <p className="muted">{r.blurb}</p>
      {r.who && <p className="small"><b>Who it's for:</b> {r.who}</p>}
      <LessonPhoto theme={matchTheme(r.name, `${r.blurb} ${r.focus.join(" ")}`)} title={r.name} seed={r.id} height={200} />

      <div className="row wrap" style={{ marginTop: 16, gap: 10 }}>
        <a className="btn primary" href={`#/interviews/live/${r.id}`}><Video size={16} /> Live AI video interview</a>
        <button className="btn" onClick={() => practise(r)}><Mic size={16} /> Practise question by question</button>
        <button className="btn" onClick={() => recruiter(r, iv)}><MessagesSquare size={16} /> Recruiter mock for this field</button>
      </div>

      <section className="section card">
        <h2>What the interviewer is looking for</h2>
        <ul style={{ marginTop: 10 }}>{r.focus.map((f) => <li key={f}><CheckCircle2 size={15} color="var(--ok)" style={{ verticalAlign: -2, marginRight: 6 }} />{f}</li>)}</ul>
      </section>

      <section className="section">
        <div className="section-head"><h2>Question bank</h2><span className="small muted">Tap a question for the tip and a model answer</span></div>
        <div className="stack">
          {r.pool.map((qq, k) => (
            <details key={k} className="card iv-q">
              <summary><span className="iv-q-n">{k + 1}</span><span className="grow"><span className="iv-q-kind">{KIND[qq.kind] || qq.kind}</span>{qq.text}</span></summary>
              <div className="stack" style={{ marginTop: 12 }}>
                <div className="callout tip"><Lightbulb size={18} /><div><b>How to answer:</b> {qq.tip}</div></div>
                {qq.checks?.length > 0 && <div><div className="lbl">A strong answer includes</div><ul className="small">{qq.checks.map((c) => <li key={c.label}>{c.label}</li>)}</ul></div>}
                {qq.model && <div><div className="lbl">Model answer</div><p className="model-text">{qq.model}</p></div>}
                <div className="row wrap" style={{ gap: 8 }}>
                  <button className="chip-btn" onClick={() => speak(qq.text)}><Volume2 size={15} /> Hear the question</button>
                  {qq.model && <button className="chip-btn" onClick={() => speak(qq.model)}><Volume2 size={15} /> Hear the model answer</button>}
                  <button className="chip-btn" onClick={() => openExplain(`${qq.text}\n${qq.tip}`)}><Lightbulb size={15} /> Explain simply</button>
                </div>
              </div>
            </details>
          ))}
        </div>
      </section>

      {tries.length > 0 && <section className="section card">
        <h2>Your attempts</h2>
        <div className="iv-history" style={{ marginTop: 12 }}>{tries.map((h) => <div key={h.at} className="iv-bar"><i style={{ height: `${Math.max(6, h.score)}%` }} /><span className="small">{h.score}</span></div>)}</div>
      </section>}

      <div className="row wrap section" style={{ gap: 10 }}>
        <button className="btn primary" onClick={() => practise(r)}><Mic size={16} /> Practise now</button>
        <a className="btn" href="#/assessments">Take a screening test <ArrowRight size={16} /></a>
      </div>
    </div>
  );
}

export default function Interviews({ route }) {
  if (route[1] === "live") return <LiveInterview roleId={route[2]} />;
  if (route[1] === "playbook") return <Playbook />;
  return route[1] ? <RolePage id={route[1]} /> : <Hub />;
}
export { ROLES };
