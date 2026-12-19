// "Study my CV": learn your own CV before anything else.
//  Step 2 · Study it      → Your roles (each job as a lesson) + Every line (each line explained)
//  Step 3 · Learn skills  → a short course for every skill on the CV, with your evidence, Q&A and a quick check
//  Step 4 · Practise      → answer CV questions one by one and get instant feedback, then the full mock interview
import { useMemo, useState, useRef, useEffect } from "react";
import { Briefcase, Sparkles, ListOrdered, CheckCircle2, Circle, Volume2, Lightbulb, MessageCircleQuestion, Target, BookOpen, ArrowRight, ChevronDown, Quote, GraduationCap, Languages, Mic, MicOff, XCircle, RotateCcw, Dumbbell, ArrowLeft, AlertTriangle, FileText, Wand2, Loader2, Star, Eye, CalendarDays, Clock, CalendarPlus, PlayCircle, PartyPopper, Bell, BellOff } from "lucide-react";
import { buildStudy } from "../../interview/cvStudy.js";
import { useAiStudy } from "../../interview/aiStudy.js";
import { buildTimetable, timetableIcs, phaseById, dayKey as dayKeyOf } from "../../interview/timetable.js";
import { setInterview } from "../../interview/storage.js";
import { useStore } from "../../lib/store.js";
import { interviewWithAi } from "../../ai/client.js";
import CvFixer from "./CvFixer.jsx";
import ReadyReport from "./ReadyReport.jsx";
import { ROLE_TEACH } from "../../interview/roleTeach.js";
import { lineExtras } from "../../interview/lineLesson.js";
import { QUIZ_EX } from "../../interview/quizExplain.js";
import PlatformMatch from "./PlatformMatch.jsx";
import { canNotify, enableReminder, disableReminder } from "../../interview/reminder.jsx";
import { saveNote } from "../../interview/storage.js";
import { speak } from "../Walkthrough.jsx";
import { openExplain } from "../ai/bus.js";

const isOk = (iv, k) => !!iv.notes?.[`study:${k}`];
function Got({ iv, k, label = "I can explain this" }) {
  const on = isOk(iv, k);
  return <button className={`btn sm cs-got${on ? " on" : ""}`} aria-pressed={on} onClick={() => saveNote(`study:${k}`, !on)}>{on ? <CheckCircle2 size={15} /> : <Circle size={15} />} {on ? "Done" : label}</button>;
}
const Hear = ({ text, label = "Hear it" }) => <button className="btn sm ghost" onClick={() => speak(text)}><Volume2 size={15} /> {label}</button>;
const AskAi = ({ text, label = "Explain with AI" }) => <button className="btn sm ghost" onClick={() => openExplain(text)}><Lightbulb size={15} /> {label}</button>;
// [blanks] in model answers are highlighted: that's what the learner must fill in with their own details
const Blanks = ({ text }) => <>{text.split(/(\[[^\]]+\])/).map((p, i) => (p.startsWith("[") ? <mark key={i} className="cs-blank">{p.slice(1, -1)}</mark> : p))}</>;
const Blk = ({ icon: I, title, tone = "", children }) => <div className={`cs-blk ${tone}`}><h5><I size={15} /> {title}</h5>{children}</div>;
const QA = ({ q, how, why, answer, n }) => (
  <details className="cs-qa"><summary><span className="cs-qn">{n}</span><span className="grow">{q}</span><ChevronDown size={16} className="faint" /></summary>
    <div className="cs-how">
      {why && <p className="cs-why"><Eye size={14} /> <span><b>What they're checking:</b> {why}</span></p>}
      {how && <p><b>How to answer:</b> {how}</p>}
      {answer && <div className="cs-model"><div className="cs-model-t"><Quote size={13} /> Your answer</div><p>“<Blanks text={answer} />”</p><Hear text={answer.replace(/[[\]]/g, "")} label="Hear it" /></div>}
    </div></details>
);

function TermCards({ terms, note }) {
  return <>{note && <p className="small muted" style={{ marginTop: 0 }}>{note}</p>}
    <dl className="sk-terms">{terms.map(([w, m, e]) => <div key={w} className="sk-term"><dt>{w}</dt><dd>{m}{e && <span className="sk-eg"><b>Example:</b> {e}</span>}</dd></div>)}</dl></>;
}
function Example({ x }) {
  return <><p style={{ marginTop: 0 }}>{x.intro}</p>
    {x.table && <div className="sk-tbl-wrap"><table className="sk-tbl"><thead><tr>{x.table.head.map((h) => <th key={h}>{h}</th>)}</tr></thead><tbody>{x.table.rows.map((r, i) => <tr key={i}>{r.map((c, j) => <td key={j}>{c}</td>)}</tr>)}</tbody></table></div>}
    <ol className="sk-steps">{x.steps.map((st) => <li key={st}>{st}</li>)}</ol>
    <p className="sk-result"><CheckCircle2 size={15} /> <span>{x.result}</span></p></>;
}
const Mistakes = ({ list }) => <ul className="cs-check">{list.map((x) => <li key={x}><XCircle size={15} className="cs-x" /><span>{x}</span></li>)}</ul>;
function LineLesson({ l, ai, section = "experience" }) {
  const x = useMemo(() => lineExtras(l, section), [l, section]);
  let n = 0; const N = () => ++n;
  return (
    <div className="cs-lesson">
      <Blk icon={BookOpen} title={`${N()} · What it means, in plain words`}><p className="cs-mean">{ai?.meaning || l.meaning}</p><Hear text={ai?.meaning || l.meaning} label="Hear it" /></Blk>
      {x.parts.length > 0 && <Blk icon={ListOrdered} title={`${N()} · Break it down: what each part tells a recruiter`} tone="tip">
        <div className="sk-tbl-wrap"><table className="sk-tbl ln-parts"><thead><tr><th>Part</th><th>In your line</th><th>What it shows</th></tr></thead><tbody>{x.parts.map(([a, b, c]) => <tr key={a + b}><td><b>{a}</b></td><td>{b}</td><td>{c}</td></tr>)}</tbody></table></div>
      </Blk>}
      {x.terms.length > 0 && <Blk icon={Languages} title={`${N()} · Words you need to know`}><TermCards terms={x.terms} note="Interviewers may ask you to explain these. Learn the simple meaning and the example." /></Blk>}
      {ai?.question && <Blk icon={Wand2} title="The question this line invites — and your answer" tone="ans">
        <p><b>“{ai.question}”</b></p><p>“<Blanks text={ai.answer} />”</p><Hear text={ai.answer.replace(/[[\]]/g, "")} label="Hear my answer" /></Blk>}
      {l.asks?.length > 0 && <Blk icon={MessageCircleQuestion} title={`${N()} · Questions they'll ask about this line`} tone="ask"><ol className="cs-list">{l.asks.map((q) => <li key={q}>{q}</li>)}</ol></Blk>}
      {x.tryit && <Blk icon={Dumbbell} title={`${N()} · Try it yourself`} tone="ask"><TryIt t={x.tryit} blanks /></Blk>}
      {l.prep?.length > 0 && <Blk icon={Target} title={`${N()} · Prepare before the interview`} tone="tip"><ul className="cs-check">{l.prep.map((p) => <li key={p}><CheckCircle2 size={15} /><span>{p}</span></li>)}</ul></Blk>}
      {x.mistakes.length > 0 && <Blk icon={AlertTriangle} title={`${N()} · Common mistakes to avoid`} tone="warn"><Mistakes list={x.mistakes} /></Blk>}
      {x.quiz.length > 0 && <Blk icon={Target} title={`${N()} · Quick check`}><p className="small muted" style={{ marginTop: 0 }}>Pick an answer — then every option is explained.</p><Quiz quiz={x.quiz} k={l.key || l.text.slice(0, 30)} /></Blk>}
    </div>
  );
}

// ---------------- Step 2a: each role as a lesson ----------------
function RoleCard({ r, iv, open, onToggle, goSkill, ai }) {
  const g = r.guide, rt = ROLE_TEACH[g.name];
  let n = 0; const N = () => ++n;
  const aiLine = (b, i) => ai?.lines?.find((x) => x.text.trim().toLowerCase() === b.text.trim().toLowerCase()) || ai?.lines?.[i];
  return (
    <article className={`card cs-card${open ? " open" : ""}${isOk(iv, r.key) ? " ok" : ""}`}>
      <button className="cs-head" onClick={onToggle} aria-expanded={open}>
        <span className="cs-ico" style={{ background: "linear-gradient(135deg,#5B3FE0,#2563EB)" }}><Briefcase size={20} /></span>
        <span className="grow cs-head-t"><span className="cs-sub">{g.name}{r.dates.trim() ? ` · ${r.dates}` : ""}</span><b>{r.roleName}</b>{r.org && <span className="small muted">{r.org}</span>}</span>
        {isOk(iv, r.key) && <CheckCircle2 size={18} className="lp-ok" />}
        <ChevronDown size={20} className="ll-chev" />
      </button>
      {open && <div className="cs-body">
        <div className="sk-part">Part A · Understand this kind of job</div>
        <Blk icon={BookOpen} title={`${N()} · ${g.name}, in plain words`}>
          <p className="sk-plain">{rt?.plain || ai?.plain || g.what}</p>
          {rt?.like && <p className="sk-like"><Lightbulb size={15} /> <span><b>Think of it like this:</b> {rt.like}</span></p>}
          {ai?.plain && rt && <p className="small" style={{ margin: "6px 0 0" }}><b>About your job specifically:</b> {ai.plain}</p>}
          <div className="small muted" style={{ marginTop: 8 }}><b>What a normal day looks like:</b></div>
          <ul className="cs-list">{g.day.map((d) => <li key={d}>{d}</li>)}</ul>
          <Hear text={`${rt?.plain || g.what} ${rt?.like || ""}`} label="Hear this explained" />
        </Blk>
        {rt?.terms?.length > 0 && <Blk icon={Languages} title={`${N()} · Words you need to know`}><TermCards terms={rt.terms} note="Words used in this job and in interviews about it." /></Blk>}
        {rt?.example && <Blk icon={PlayCircle} title={`${N()} · See it in action: ${rt.example.title}`} tone="tip"><Example x={rt.example} /></Blk>}
        {rt?.mistakes?.length > 0 && <Blk icon={AlertTriangle} title={`${N()} · Mistakes people make talking about this job`} tone="warn"><Mistakes list={rt.mistakes} /></Blk>}
        {rt?.quiz?.length > 0 && <Blk icon={Target} title={`${N()} · Quick check`}><p className="small muted" style={{ marginTop: 0 }}>Pick an answer — then every option is explained.</p><Quiz quiz={rt.quiz} k={r.key} /></Blk>}
        <div className="sk-part">Part B · Your version of this job</div>
        <Blk icon={Quote} title={`${N()} · Your story for this role`} tone="ans">
          <p>“<Blanks text={ai?.story || r.pitch} />”</p>
          {r.numbers?.length > 0 && <div className="cs-nums">{r.numbers.map((n) => <span key={n}>{n}</span>)}</div>}
          <p className="small muted" style={{ margin: "6px 0" }}>Built from your own lines. Learn it, then say it in your own words in under a minute. Change anything that isn't exactly true.</p>
          <div className="row wrap" style={{ gap: 6 }}><Hear text={(ai?.story || r.pitch).replace(/[[\]]/g, "")} label="Hear my story" /></div>
        </Blk>
        <Blk icon={MessageCircleQuestion} title={`${N()} · Questions to expect — tap to see your answer`} tone="ask">
          {(ai?.questions || []).map((a, i) => <QA key={a.q} n={i + 1} q={a.q} why={a.why} answer={a.answer} />)}
          {r.asks.filter((a) => !ai?.questions || /gap|change|leav|looking|short|move/i.test(a.q)).map((a, i) => <QA key={a.q} n={(ai?.questions?.length || 0) + i + 1} q={a.q} how={a.how} />)}
        </Blk>
        {r.bullets.length > 0 && <Blk icon={ListOrdered} title={`${N()} · What you wrote, line by line — tap each to learn it`}>
          {r.bullets.map((b, i) => (
            <details key={i} className="cs-bline"><summary><Quote size={14} /><span className="grow">{b.text}</span><ChevronDown size={16} className="faint" /></summary><LineLesson l={{ ...b, key: `${r.key}-b${i}` }} ai={aiLine(b, i)} section="experience" /></details>
          ))}
        </Blk>}
        {r.skills.length > 0 && <Blk icon={Sparkles} title={`${N()} · Skills this role proves — tap to learn each`}>
          <div className="chips">{r.skills.map((s) => <button key={s} className="chip cs-chipbtn" onClick={() => goSkill(s)}>{s} <ArrowRight size={12} /></button>)}</div>
        </Blk>}
        <div className="row wrap cs-actions"><Got iv={iv} k={r.key} label="I can talk about this role" /><AskAi text={`Teach me this job from my CV in simple words, and how to talk about it in an interview:\n${r.title}\n${r.bullets.map((b) => `- ${b.text}`).join("\n")}`} /></div>
      </div>}
    </article>
  );
}

// ---------------- Step 3: a course for each skill ----------------
const CATS = [["domain", "Your field"], ["ai", "AI-training skills"], ["tech", "Tools & tech"], ["work", "Work skills"]];
function Quiz({ quiz, k, ex }) {
  const [pick, setPick] = useState({});
  return quiz.map((x, i) => {
    const show = pick[i] != null, why = ex?.[i] || x.ex;
    return (
      <div key={`${k}-${i}`} className="cs-quiz">
        <b className="small">{i + 1}. {x.q}</b>
        <div className="cs-opts">{x.opts.map((o, j) => {
          const chosen = pick[i] === j, right = j === x.ans;
          return (
            <div key={o} className={`cs-optwrap${show ? (right ? " right" : chosen ? " wrong" : " other") : ""}`}>
              <button disabled={show} className={`cs-opt${show && right ? " right" : ""}${chosen && !right ? " wrong" : ""}`} onClick={() => { setPick({ ...pick, [i]: j }); saveNote(`quiz:${k}-${i}`, right); }}>
                {show && right ? <CheckCircle2 size={15} /> : show && chosen ? <XCircle size={15} /> : <Circle size={15} />} <span className="grow">{o}</span>
                {show && chosen && <span className="cs-you">Your answer</span>}
              </button>
              {show && why?.[j] && <p className="cs-optwhy">{right ? <b>Correct answer. </b> : <b>Why it's wrong: </b>}{why[j].replace(/^Right\.\s*/, "")}</p>}
            </div>
          );
        })}</div>
        {show && <p className={`small ${pick[i] === x.ans ? "cs-good" : "cs-bad"}`} style={{ margin: "4px 0 0" }}>{pick[i] === x.ans ? "Well done! " : "Not quite — read why above. "}{!why && x.why}
          {pick[i] !== x.ans && <button className="linkish cs-retry" onClick={() => { const p = { ...pick }; delete p[i]; setPick(p); }}>Try again</button>}</p>}
      </div>
    );
  });
}
function TryIt({ t, blanks }) {
  const [open, setOpen] = useState(false);
  return <><p style={{ marginTop: 0 }}><b>Your turn:</b> {t.task}</p>
    <p className="small muted">Think of your answer first (say it out loud or write it down), then check.</p>
    {open ? <div className="sk-try-ans"><CheckCircle2 size={15} /><span>{blanks ? <>“<Blanks text={t.answer} />” <span className="small muted">— fill the highlighted parts with your real details.</span></> : t.answer}</span></div>
      : <button className="btn sm" onClick={() => setOpen(true)}><Eye size={15} /> Show the answer</button>}</>;
}
function SkillLesson({ s, iv, onNext, hasNext, ai }) {
  const g = s.guide, d = s.deep, t = s.teach;
  const qs = [...(ai ? [{ q: ai.question, answer: ai.answer }] : []),...(d?.qs || []).map(([q, how]) => ({ q, how })), ...(g?.ask && !(d?.qs || []).some(([q]) => q === g.ask) ? [{ q: g.ask, how: "Use the answer pattern below: a real situation, what you did, the result." }] : [])];
  let n = 0; const N = () => ++n;
  const plain = t?.plain || ai?.simple || (g ? g.what : `${s.name}: a skill you listed. Tap “Explain with AI” for a full explanation.`);
  return (
    <article className="card sk-lesson">
      <header className="sk-head">
        <span className="cs-ico" style={{ background: "linear-gradient(135deg,#0F766E,#0891B2)" }}><Sparkles size={20} /></span>
        <div className="grow"><h3 style={{ margin: 0 }}>{s.name}</h3>
          <div className="small muted">{s.listed ? `On your CV as “${s.listedAs}”` : "Found in your experience"}{s.level ? ` · you rated yourself ${s.level}` : ""}</div></div>
        {s.evidence.length ? <span className="sk-badge ok">Proven on your CV</span> : <span className="sk-badge warn">No example yet</span>}
      </header>
      <div className="sk-part">Part A · Learn the skill</div>
      <Blk icon={BookOpen} title={`${N()} · In plain words`}>
        <p className="sk-plain">{plain}</p>
        {t?.like && <p className="sk-like"><Lightbulb size={15} /> <span><b>Think of it like this:</b> {t.like}</span></p>}
        {ai?.simple && t && <p className="small" style={{ margin: "6px 0 0" }}><b>Your AI tutor adds:</b> {ai.simple}</p>}
        <div className="row wrap" style={{ gap: 6, marginTop: 8 }}><Hear text={`${plain} ${t?.like || ""}`} label="Hear this explained" /></div>
      </Blk>
      {t?.terms?.length > 0 && <Blk icon={Languages} title={`${N()} · Words you need to know`}>
        <p className="small muted" style={{ marginTop: 0 }}>Every word used in this lesson and the quick check, explained simply.</p>
        <dl className="sk-terms">{t.terms.map(([w, m, e]) => <div key={w} className="sk-term"><dt>{w}</dt><dd>{m}{e && <span className="sk-eg"><b>Example:</b> {e}</span>}</dd></div>)}</dl>
      </Blk>}
      {t?.example && <Blk icon={PlayCircle} title={`${N()} · See it in action: ${t.example.title}`} tone="tip">
        <p style={{ marginTop: 0 }}>{t.example.intro}</p>
        {t.example.table && <div className="sk-tbl-wrap"><table className="sk-tbl"><thead><tr>{t.example.table.head.map((h) => <th key={h}>{h}</th>)}</tr></thead><tbody>{t.example.table.rows.map((r, i) => <tr key={i}>{r.map((c, j) => <td key={j}>{c}</td>)}</tr>)}</tbody></table></div>}
        <ol className="sk-steps">{t.example.steps.map((x) => <li key={x}>{x}</li>)}</ol>
        <p className="sk-result"><CheckCircle2 size={15} /> <span>{t.example.result}</span></p>
      </Blk>}
      <Blk icon={Briefcase} title={`${N()} · How it's used in AI-training work`}>
        {d ? <p style={{ marginTop: 0 }}>{d.use}</p> : g?.what && t ? <p style={{ marginTop: 0 }}>{g.what}</p> : null}
        {(d || ai?.key_points?.length) && <><div className="small"><b>Key points to remember</b></div><ul className="cs-check">{[...(ai?.key_points || []), ...(d?.ideas || [])].slice(0, 6).map((x) => <li key={x}><CheckCircle2 size={15} /><span>{x}</span></li>)}</ul></>}
        {g?.why && <p className="small muted" style={{ margin: 0 }}><b>Why platforms care:</b> {g.why}</p>}
      </Blk>
      {t?.tryit && <Blk icon={Dumbbell} title={`${N()} · Try it yourself`} tone="ask"><TryIt t={t.tryit} /></Blk>}
      {t?.mistakes?.length > 0 && <Blk icon={AlertTriangle} title={`${N()} · Common mistakes to avoid`} tone="warn"><ul className="cs-check">{t.mistakes.map((x) => <li key={x}><XCircle size={15} className="cs-x" /><span>{x}</span></li>)}</ul></Blk>}
      {d?.quiz && <Blk icon={Target} title={`${N()} · Quick check`}><p className="small muted" style={{ marginTop: 0 }}>Everything here was explained above. Pick an answer — then every option is explained.</p><Quiz quiz={d.quiz} k={s.key} ex={QUIZ_EX[g?.name]} /></Blk>}

      <div className="sk-part">Part B · Use it in your interview</div>
      {ai?.how_you_used && <Blk icon={Star} title="How YOU used it" tone="tip"><p style={{ margin: 0 }}>{ai.how_you_used}</p></Blk>}
      <Blk icon={FileText} title={`${N()} · Your evidence on your CV`} tone={s.evidence.length ? "tip" : "warn"}>
        {s.evidence.length ? <ul className="sk-ev">{s.evidence.map((e) => <li key={e.text}><Quote size={13} /><span>“{e.text}”{e.role && <span className="small muted"> — {e.role}{e.org ? `, ${e.org}` : ""}</span>}</span></li>)}</ul>
          : <><p style={{ margin: 0 }}><AlertTriangle size={14} /> Your CV lists this skill but no line shows you using it. Interviewers notice.</p>
            {ai?.gap && <p className="small" style={{ margin: "6px 0 0" }}><b>How to build evidence:</b> {ai.gap}</p>}
            <p className="small" style={{ margin: "6px 0 0" }}><b>Fix it:</b> add one bullet that proves it, e.g. “Used {s.name.toLowerCase()} to [task], resulting in [number/result]”. If you can't, learn it above before claiming it.</p></>}
      </Blk>
      {qs.length > 0 && <Blk icon={MessageCircleQuestion} title={`${N()} · Interview questions — tap for how to answer`} tone="ask">{qs.map((x, i) => <QA key={x.q} n={i + 1} q={x.q} how={x.how} answer={x.answer} />)}</Blk>}
      {!ai && <Blk icon={Quote} title={`${N()} · Your answer, ready to use`} tone="ans">
        <p>“<Blanks text={s.answer} />”</p>
        <p className="small muted" style={{ margin: 0 }}>Fill the highlighted parts with your real details and practise it out loud.</p>
      </Blk>}
      <div className="row wrap cs-actions">
        <Got iv={iv} k={s.key} label="I can explain this skill" />
        {g?.lesson && <a className="btn sm" href={`#/skill/${g.lesson}`}><GraduationCap size={15} /> Full lesson</a>}
        {g?.core && <a className="btn sm ghost" href={`#/core/${g.core}`}>Core skill {g.core}</a>}
        <AskAi text={`Teach me the skill "${s.listedAs}" simply: what it is, how it's used in AI-training or data work, and how to answer interview questions about it.${s.evidence[0] ? ` My CV says: "${s.evidence[0].text}".` : ""}`} />
        {hasNext && <button className="btn sm primary" onClick={onNext}>Next skill <ArrowRight size={15} /></button>}
      </div>
    </article>
  );
}
function SkillsCourse({ study, iv, sel, setSel, aiSkills }) {
  const list = CATS.flatMap(([c]) => study.skills.filter((s) => s.cat === c));
  const i = Math.max(0, list.findIndex((s) => s.name === sel));
  const cur = list[i];
  const top = useRef(null);
  const go = (name) => { setSel(name); setTimeout(() => top.current?.scrollIntoView({ behavior: "smooth", block: "start" }), 30); };
  if (!list.length) return <div className="card muted small">No skills were found on your CV. Add a Skills section and upload it again.</div>;
  return (
    <div className="sk-wrap" ref={top}>
      <nav className="sk-nav" aria-label="Skills on your CV">
        {CATS.map(([c, label]) => {
          const items = list.filter((s) => s.cat === c);
          return items.length ? <div key={c} className="sk-grp"><div className="sk-grp-t">{label}</div>
            {items.map((s) => <button key={s.key} className={`sk-item${s === cur ? " on" : ""}`} onClick={() => go(s.name)}>
              {isOk(iv, s.key) ? <CheckCircle2 size={15} className="lp-ok" /> : <Circle size={15} className="faint" />}
              <span className="grow">{s.name}</span>{!s.evidence.length && <AlertTriangle size={13} className="sk-warn" />}</button>)}
          </div> : null;
        })}
      </nav>
      {cur && <SkillLesson key={cur.key} s={cur} iv={iv} ai={aiSkills?.[cur.name.toLowerCase()]} hasNext={i < list.length - 1} onNext={() => go(list[i + 1].name)} />}
    </div>
  );
}

// ---------------- Step 4: practise answering ----------------
function useMic(onText) {
  const SR = typeof window !== "undefined" && (window.SpeechRecognition || window.webkitSpeechRecognition);
  const rec = useRef(null); const [on, setOn] = useState(false); const cb = useRef(onText); cb.current = onText;
  useEffect(() => () => rec.current?.stop(), []);
  if (!SR) return null;
  return { on, toggle: () => {
    if (on) { rec.current?.stop(); setOn(false); return; }
    const r = new SR(); r.lang = navigator.language || "en-US"; r.continuous = true; r.interimResults = false;
    r.onresult = (e) => { const t = [...e.results].slice(e.resultIndex).map((x) => x[0].transcript).join(" "); cb.current(t); };
    r.onend = () => setOn(false); r.start(); rec.current = r; setOn(true);
  } };
}
function checkAnswer(text, item) {
  const t = text.trim(), w = t.split(/\s+/).filter(Boolean).length;
  const keys = item.keys || [];
  const hit = keys.filter((k) => new RegExp(`\\b${k.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}`, "i").test(t));
  return [
    [w >= 40 && w <= 220, w < 40 ? `Too short (${w} words). Aim for 60–150 words: situation, action, result.` : w > 220 ? `Long (${w} words). Cut to the key story — under 2 minutes spoken.` : `Good length (${w} words).`],
    [/\b(I|I've|I'm|my)\b/.test(t), /\b(I|I've|I'm|my)\b/.test(t) ? "You talk about what YOU did." : "Say “I”, not “we” or “the team” — they're hiring you."],
    [/\d/.test(t), /\d/.test(t) ? "You included a number — that makes it believable." : "Add a number: how many, how often, what %, how long."],
    [/for example|for instance|once|one time|when i|in one|a case/i.test(t), /for example|for instance|once|one time|when i|in one|a case/i.test(t) ? "You gave a specific example." : "Give one specific example (“For example, once…”)."],
    [/result|so that|which meant|led to|reduc|improv|increas|saved|kept|achiev|score|%/i.test(t), /result|so that|which meant|led to|reduc|improv|increas|saved|kept|achiev|score|%/i.test(t) ? "You ended with a result." : "Finish with the result: what changed because of you."],
    ...(keys.length ? [[hit.length >= Math.min(2, keys.length), hit.length ? `You used key details from your CV: ${hit.slice(0, 4).join(", ")}.` : `Use details from your CV, e.g. ${keys.slice(0, 3).join(", ")}.`]] : []),
  ];
}
function Practise({ study, iv, next, guide, aiOn }) {
  const items = useMemo(() => {
    const kw = (s) => [...new Set((s.match(/\d[\d,.]*%?\+?|\b[A-Za-z][A-Za-z-]{5,}\b/g) || []).filter((x) => !/^(responses?|projects?|questions?|using|across|through|working)$/i.test(x)))].slice(0, 6);
    const out = [];
    const latest = study.roles.find((r) => r.current) || study.roles[0];
    if (latest) out.push({ key: "tmay", q: "Tell me about yourself.", from: "Opening question", how: "Present → past → future: who you are now, your strongest proof from your CV, and why this job is your next step. About 60–90 seconds.", model: guide?.overview?.tell_me || `${latest.pitch} I'm now looking for [the kind of role you're applying for] because [why it fits you].`, keys: kw(latest.pitch) });
    (guide?.overview?.probes || []).forEach((p, i) => out.push({ key: `probe-${i}`, q: p.q, from: "They'll dig into this", how: p.why, model: p.answer, keys: [] }));
    study.roles.forEach((r) => {
      const ar = guide?.roles?.[r.key];
      if (ar?.questions?.length) { ar.questions.slice(0, 3).forEach((a, i) => out.push({ key: `${r.key}-a${i}`, q: a.q, from: r.roleName, how: a.why, model: a.answer, keys: kw(r.bullets.map((b) => b.text).join(" ")) })); return; }
      r.asks.slice(0, 3).forEach((a, i) => out.push({ key: `${r.key}-q${i}`, q: a.q, from: r.roleName, how: a.how, model: i === 0 ? r.pitch : null, keys: kw(r.bullets.map((b) => b.text).join(" ")) }));
      r.asks.slice(3).filter((a) => /gap|change|leav|looking|short|move/i.test(a.q)).forEach((a, i) => out.push({ key: `${r.key}-t${i}`, q: a.q, from: `${r.roleName} · tricky`, how: a.how, model: null, keys: [] }));
    });
    study.skills.filter((s) => s.deep || guide?.skills?.[s.name.toLowerCase()]).slice(0, 8).forEach((s) => { const a = guide?.skills?.[s.name.toLowerCase()]; out.push({ key: `${s.key}-p`, q: a?.question || s.deep.qs[0][0], from: s.name, how: a ? a.key_points?.join(" ") : s.deep.qs[0][1], model: a?.answer || s.answer, keys: kw(s.evidence.map((e) => e.text).join(" ")) }); });
    return out;
  }, [study, guide]);
  const [fb, setFb] = useState(null);
  const [i, setI] = useState(0);
  const [text, setText] = useState("");
  const [res, setRes] = useState(null);
  const mic = useMic((t) => setText((x) => `${x}${x && !x.endsWith(" ") ? " " : ""}${t}`));
  const item = items[i];
  const done = items.filter((x) => iv.notes?.[`drill:${x.key}`] === "good").length;
  const go = (n) => { setI(n); setText(""); setRes(null); setFb(null); };
  const check = () => {
    const r = checkAnswer(text, item);
    setRes(r);
    if (r.length) saveNote(`ans:${item.key}`, { score: Math.round((r.filter(([ok]) => ok).length / r.length) * 100), at: Date.now() });
    if (!aiOn) return;
    setFb("loading");
    const latest = study.roles.find((r) => r.current) || study.roles[0];
    interviewWithAi({ role: latest?.roleName || "AI trainer", cv: (iv.cv?.text || "").slice(0, 1500), question: item.q, answer: text })
      .then((f) => { setFb(f); if (typeof f?.score === "number") saveNote(`ans:${item.key}`, { score: f.score, ai: true, at: Date.now() }); }).catch((e) => setFb({ error: e.message }));
  };
  if (!item) return null;
  const score = res ? res.filter(([ok]) => ok).length : 0;
  return (
    <div className="stack">
      <div className="card pr-top">
        <div className="row" style={{ gap: 10 }}><Dumbbell size={20} /><b className="grow">Practise answering — question {i + 1} of {items.length}</b><span className="small muted">{done} nailed</span></div>
        <div className="pr-dots">{items.map((x, k) => <button key={x.key} aria-label={`Question ${k + 1}`} className={`${k === i ? "on " : ""}${iv.notes?.[`drill:${x.key}`] === "good" ? "good" : iv.notes?.[`drill:${x.key}`] === "again" ? "again" : ""}`} onClick={() => go(k)} />)}</div>
      </div>
      <article className="card pr-card">
        <span className="chip">{item.from}</span>
        <h3 className="pr-q">“{item.q}”</h3>
        <div className="row wrap" style={{ gap: 6 }}><Hear text={item.q} label="Hear the question" /></div>
        <label className="small muted" htmlFor="pr-ans">Your answer (type it{mic ? ", or tap the mic and speak" : ""})</label>
        <textarea id="pr-ans" className="pr-ta" rows={6} value={text} onChange={(e) => setText(e.target.value)} placeholder="Start with the situation, then what you did, then the result…" />
        <div className="row wrap" style={{ gap: 8 }}>
          {mic && <button className={`btn${mic.on ? " danger" : ""}`} onClick={mic.toggle}>{mic.on ? <><MicOff size={16} /> Stop</> : <><Mic size={16} /> Speak</>}</button>}
          <button className="btn primary" disabled={text.trim().length < 5} onClick={check}>{aiOn ? "Check my answer with AI" : "Check my answer"}</button>
          <button className="btn ghost" onClick={() => setRes([])}>Show me how</button>
        </div>
        {res && <div className="stack" style={{ gap: 10 }}>
          {res.length > 0 && <div className={`pr-score s${Math.round((score / res.length) * 3)}`}><b>{score}/{res.length}</b> {score === res.length ? "Excellent — that's an interview-ready answer." : score >= res.length - 2 ? "Good. Fix the points below and try again." : "Keep going. Use the points below and the model answer."}</div>}
          {fb === "loading" && <div className="pr-ai"><Loader2 size={16} className="spin" /> The AI coach is reading your answer…</div>}
          {fb && fb !== "loading" && !fb.error && <div className="pr-ai">
            <div className="row" style={{ gap: 10, alignItems: "center" }}><span className={`pr-ring s${fb.score >= 80 ? 3 : fb.score >= 60 ? 2 : 1}`}>{fb.score}</span><b className="grow">AI coach feedback</b></div>
            {fb.good?.length > 0 && <><div className="small muted"><b>What worked</b></div><ul className="cs-check">{fb.good.map((x) => <li key={x}><CheckCircle2 size={15} /><span>{x}</span></li>)}</ul></>}
            {fb.improve?.length > 0 && <><div className="small muted"><b>Make it stronger</b></div><ul className="cs-check">{fb.improve.map((x) => <li key={x}><Target size={15} className="cs-x" /><span>{x}</span></li>)}</ul></>}
            {fb.better_answer && <Blk icon={Wand2} title="Your answer, improved" tone="ans"><p>“<Blanks text={fb.better_answer} />”</p></Blk>}
            {fb.follow_up && <p className="small" style={{ margin: 0 }}><b>They might follow up with:</b> “{fb.follow_up}”</p>}
          </div>}
          {fb?.error && <p className="small muted">AI feedback isn't available right now ({fb.error}). The quick checks below still work.</p>}
          {res.length > 0 && <div className="small muted"><b>Quick checks</b></div>}
          {res.length > 0 && <ul className="cs-check">{res.map(([ok, msg]) => <li key={msg}>{ok ? <CheckCircle2 size={15} /> : <XCircle size={15} className="cs-x" />}<span>{msg}</span></li>)}</ul>}
          <Blk icon={Lightbulb} title="How to answer" tone="ask"><p style={{ margin: 0 }}>{item.how}</p></Blk>
          {item.model && <Blk icon={Quote} title={guide ? "Model answer written from your CV" : "Model answer from your CV"} tone="ans"><p>“<Blanks text={item.model} />”</p></Blk>}
          <div className="row wrap" style={{ gap: 8 }}>
            <button className="btn" onClick={() => { saveNote(`drill:${item.key}`, "again"); setRes(null); }}><RotateCcw size={15} /> Try again</button>
            <button className="btn primary" onClick={() => { saveNote(`drill:${item.key}`, "good"); if (i < items.length - 1) go(i + 1); }}><CheckCircle2 size={15} /> I've got this — next</button>
          </div>
        </div>}
        <div className="row" style={{ gap: 8, justifyContent: "space-between" }}>
          <button className="btn sm ghost" disabled={i === 0} onClick={() => go(i - 1)}><ArrowLeft size={15} /> Previous</button>
          <button className="btn sm ghost" disabled={i === items.length - 1} onClick={() => go(i + 1)}>Skip <ArrowRight size={15} /></button>
        </div>
      </article>
      <div className="card cs-next">
        <div className="grow"><b>Ready for the real thing?</b><p className="small muted" style={{ margin: "2px 0 0" }}>Next: a full mock interview built from your CV, with a score and a report.</p></div>
        <button className="btn primary" onClick={next}>Start my mock interview <ArrowRight size={16} /></button>
      </div>
    </div>
  );
}

// ---------------- AI status + "your interview story" ----------------
function AiBanner({ ai }) {
  const m = {
    checking: null,
    loading: [<Loader2 key="i" size={18} className="spin" />, "Writing your personal study guide…", "The AI is reading your whole CV and writing your stories and answers from your real experience. This takes about 30 seconds — you can start studying meanwhile."],
    ready: [<Wand2 key="i" size={18} />, "Your personal study guide is ready", "Stories, answers and explanations below are written from your own CV. Check every detail is true and fill any highlighted gaps."],
    partial: [<Wand2 key="i" size={18} />, "Most of your personal guide is ready", `Some parts couldn't be written (${ai.msg}).`],
    off: [<Lightbulb key="i" size={18} />, "Built-in study guide", "The AI isn't switched on for this site, so you're seeing the built-in guide. It still covers every role, line and skill."],
    signin: [<Lightbulb key="i" size={18} />, "Sign in for your personal AI guide", "Sign in (Account) and the AI will write your stories and answers from your CV. The built-in guide is below."],
    error: [<AlertTriangle key="i" size={18} />, "The AI guide couldn't be made right now", `${ai.msg} You're seeing the built-in guide.`],
  }[ai.status];
  if (!m) return null;
  return (
    <div className={`cs-ai ${ai.status}`}>
      <span className="cs-ai-ico">{m[0]}</span>
      <div className="grow"><b>{m[1]}</b><p className="small" style={{ margin: "2px 0 0" }}>{m[2]}</p></div>
      {(ai.status === "error" || ai.status === "partial") && <button className="btn sm" onClick={ai.start}><RotateCcw size={14} /> Try again</button>}
      {ai.status === "ready" && <button className="btn sm ghost" onClick={ai.reset} title="Write the guide again"><RotateCcw size={14} /> Rewrite</button>}
    </div>
  );
}
function StoryCard({ study, guide, iv }) {
  const o = guide?.overview;
  const latest = study.roles.find((r) => r.current) || study.roles[0];
  const tell = o?.tell_me || (latest ? `${latest.pitch} I'm now looking for [the kind of role you want] because [why it's the right next step for you].` : null);
  const probes = o?.probes?.length ? o.probes : study.roles.flatMap((r) => r.asks.filter((a) => /gap|change|looking|short/i.test(a.q))).slice(0, 4);
  if (!tell) return null;
  return (
    <article className="card cs-story">
      <div className="eyebrow">Start here · the first question in every interview</div>
      <h3 style={{ margin: "4px 0 8px" }}>“Tell me about yourself”</h3>
      <p className="cs-story-txt">“<Blanks text={tell} />”</p>
      <div className="row wrap" style={{ gap: 6 }}><Got iv={iv} k="story" label="I can say this" /><Hear text={tell.replace(/[[\]]/g, "")} label="Hear it" />{o?.pitch_30 && <Hear text={o.pitch_30} label="Hear the 30-second version" />}</div>
      {o?.strengths?.length > 0 && <div className="cs-strengths">{o.strengths.map((x) => <div key={x.title}><Star size={15} /><span><b>{x.title}</b><span className="small muted"> — {x.proof}</span></span></div>)}</div>}
      {probes.length > 0 && <div className="cs-probes"><h5><AlertTriangle size={15} /> What they'll dig into on your CV</h5>
        {probes.map((p, i) => <QA key={p.q} n={i + 1} q={p.q} why={p.why} how={p.how} answer={p.answer} />)}</div>}
    </article>
  );
}

// ---------------- My timetable: made instantly from the CV, 7 days max ----------------
const dayName = (d, i) => (i === 0 ? "Today" : i === 1 ? "Tomorrow" : d.toLocaleDateString(undefined, { weekday: "long" }));
const dateStr = (d) => d.toLocaleDateString(undefined, { day: "numeric", month: "short" });
const hm = (m) => (m >= 60 ? `${Math.floor(m / 60)} h${m % 60 ? ` ${m % 60} min` : ""}` : `${m} min`);
function TaskRow({ t, onStart, iv, study }) {
  const ph = phaseById[t.phase];
  const auto = /^drill-|^mock$|^prac-(preference|text|image|code|data)|^track-|^iv-|^test-/.test(t.id);
  const mark = () => {
    if (t.id.startsWith("lines-")) { const sec = study.lines.find((x) => t.id.startsWith(`lines-${x.key}-`)); const k = Number(t.id.split("-").pop()); const ls = sec ? sec.lines.slice(k * 6, k * 6 + 6) : []; setInterview({ notes: { ...iv.notes, ...Object.fromEntries(ls.map((l) => [`study:${l.key}`, true])) } }); }
    else saveNote(`study:${t.id}`, true);
  };
  return (
    <li className={`tt-task${t.done ? " done" : ""}`}>
      <span className="tt-dot" style={{ background: ph.color }} />
      <div className="grow"><div className="tt-kind" style={{ color: ph.color }}>{ph.name} · <Clock size={11} /> {t.mins} min</div><b>{t.label}</b><div className="small muted">{t.sub}</div></div>
      <div className="tt-acts">
        {t.done ? <span className="tt-done"><CheckCircle2 size={16} /> Done</span> : <>
          <button className="btn sm primary" onClick={() => onStart(t)}><PlayCircle size={15} /> Start</button>
          {!auto && <button className="btn sm ghost" onClick={mark} title="Mark as done">Done</button>}
        </>}
      </div>
    </li>
  );
}
function DayTasks({ d, onStart, iv, study }) {
  return d.phases.map((p) => (
    <div key={p} className="tt-phase-grp">
      <div className="tt-phase-h" style={{ color: phaseById[p].color }}>{phaseById[p].name}</div>
      <ul className="tt-list">{d.tasks.filter((t) => t.phase === p).map((t) => <TaskRow key={t.id} t={t} onStart={onStart} iv={iv} study={study} />)}</ul>
    </div>
  ));
}
function Timetable({ study, iv, onStart }) {
  const plan = iv.plan || {};
  const setPlan = (p) => setInterview({ plan: { ...plan, ...p } });
  const st = useStore();
  const tt = buildTimetable(study, iv, plan, st);
  const [time, setTime] = useState(plan.time || "18:00");
  const [remMsg, setRemMsg] = useState("");
  useEffect(() => { if (plan.remind && time !== plan.time) setPlan({ time }); }, [time]); // eslint-disable-line react-hooks/exhaustive-deps
  const today = tt.days[0];
  const pct = Math.round((tt.done / tt.total) * 100);
  // a small summary saved with the account (shown to the learner's teacher)
  const sum = `${tt.done}/${tt.total}/${tt.days.length}`;
  useEffect(() => {
    if (iv.summary?.key === sum) return;
    setInterview({ summary: { key: sum, done: tt.done, total: tt.total, daysLeft: tt.days.length, finish: dayKeyOf(tt.finish), roles: tt.roles.map((r) => r.name), phases: tt.phases.map((p) => [p.name, p.done, p.total]), today: today ? today.tasks.map((t) => t.label) : [], at: Date.now() } });
  }, [sum]); // eslint-disable-line react-hooks/exhaustive-deps
  const ics = () => {
    const blob = new Blob([timetableIcs(tt, time)], { type: "text/calendar" });
    const a = document.createElement("a"); a.href = URL.createObjectURL(blob); a.download = "study-my-cv-timetable.ics"; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 2000);
    setPlan({ time });
  };
  return (
    <div className="stack">
      <section className="card tt-hero">
        <div className="tt-hero-l">
          <div className="eyebrow"><CalendarDays size={14} /> Your {tt.maxDays}-day timetable, made from your CV</div>
          <h3 style={{ margin: "4px 0" }}>{tt.days.length ? <><b>{tt.days.length} day{tt.days.length > 1 ? "s" : ""}</b> · about {hm(tt.mins)} a day · done by {tt.finish.toLocaleDateString(undefined, { weekday: "short", day: "numeric", month: "short" })}</> : "You've finished your CV plan!"}</h3>
          <p className="small muted" style={{ margin: 0 }}>First you study everything on your CV, then learn its skills, practise them, study the roles that fit you ({tt.roles.map((r) => r.name).join(", ")}), prepare for the interview, and take the assessments. Missed a day? Everything moves forward and still fits.</p>
          {tt.daysToDate != null && tt.daysToDate < 1 && <p className="small tt-warn"><AlertTriangle size={14} /> Your interview is today or has passed — do your story, your jobs and the answer practice first.</p>}
        </div>
        <div className="tt-ring" style={{ "--p": pct }}><b>{pct}%</b><span className="small">{tt.done}/{tt.total} done</span></div>
        <ol className="tt-phases">{tt.phases.map((p, i) => (
          <li key={p.id} className={p.done === p.total ? "full" : ""} style={{ "--c": p.color }}>
            <span className="tt-ph-n">{p.done === p.total ? <CheckCircle2 size={14} /> : i + 1}</span>
            <span className="tt-ph-t"><b>{p.name}</b><span className="small">{p.done}/{p.total}</span></span>
            <span className="tt-ph-bar"><i style={{ width: `${(p.done / p.total) * 100}%` }} /></span>
          </li>
        ))}</ol>
        <div className="tt-set">
          <label>Finish in<select value={Math.min(plan.days || 7, 7)} onChange={(e) => setPlan({ days: Number(e.target.value) })}>{[3, 4, 5, 6, 7].map((n) => <option key={n} value={n}>{n} days</option>)}</select></label>
          <label>Interview date (optional)<input type="date" value={plan.by || ""} min={new Date().toISOString().slice(0, 10)} onChange={(e) => setPlan({ by: e.target.value || null })} /></label>
          <label>Study time<input type="time" value={time} onChange={(e) => setTime(e.target.value)} /></label>
          <button className="btn" onClick={ics} disabled={!tt.days.length}><CalendarPlus size={16} /> Add to my calendar</button>
          {canNotify() && (plan.remind && Notification.permission === "granted"
            ? <button className="btn ghost" onClick={() => disableReminder(plan)}><BellOff size={16} /> Stop daily reminder</button>
            : <button className="btn" onClick={async () => { const r = await enableReminder(plan, time); setRemMsg(r === "granted" ? `Reminder on: every day at ${time} while the app is open or installed.` : r === "denied" ? "Notifications are blocked. Allow them for this site in your browser settings, then try again." : "This browser can't show reminders — use Add to my calendar."); }}><Bell size={16} /> Remind me daily</button>)}
        </div>
        {remMsg && <p className="small muted" style={{ margin: "6px 0 0" }}>{remMsg}</p>}
      </section>

      {today ? <section className="card tt-today">
        <div className="row" style={{ gap: 8 }}><span className="tt-badge">Day 1 · Today</span><b className="grow">{today.phases.map((p) => phaseById[p].name).join(" + ")}</b><span className="small muted">{today.tasks.length} tasks · {hm(today.mins)}</span></div>
        <DayTasks d={today} onStart={onStart} iv={iv} study={study} />
      </section> : <section className="card tt-today"><PartyPopper size={22} /> <b>All done.</b> <span className="muted">Keep practising, apply, and explore new skills in <a href="#/classroom">Learn</a>.</span></section>}

      {tt.days.length > 1 && <section className="card">
        <h4 style={{ margin: "0 0 8px" }}>The rest of your week</h4>
        <div className="tt-days">{tt.days.slice(1).map((d, i) => (
          <details key={i} className="tt-day">
            <summary><span className="tt-date"><b>Day {i + 2} · {dayName(d.date, i + 1)}</b><span className="small muted">{dateStr(d.date)} · {hm(d.mins)}</span></span>
              <span className="grow tt-chips">{d.phases.map((p) => <em key={p} style={{ "--c": phaseById[p].color }}>{phaseById[p].name}</em>)}</span><ChevronDown size={16} className="faint" /></summary>
            <div className="tt-day-body"><DayTasks d={d} onStart={onStart} iv={iv} study={study} /></div>
          </details>
        ))}</div>
      </section>}

      <PlatformMatch roles={tt.roles} />
      <ReadyReport study={study} iv={iv} st={st} tt={tt} onGo={(g) => onStart({ go: g.startsWith("#") ? { href: g } : { tab: g, anchor: g === "skills" ? "fix-cv" : undefined } })} />
      {tt.done > 0 && <details className="card tt-donebox"><summary><CheckCircle2 size={16} className="lp-ok" /> <b>Done so far ({tt.done})</b></summary>
        <ul className="tt-list">{tt.tasks.filter((t) => t.done).map((t) => <TaskRow key={t.id} t={t} onStart={onStart} iv={iv} study={study} />)}</ul></details>}
    </div>
  );
}

// ---------------- the page ----------------
const TAB_KEY = "ata-cvstudy-tab";
export default function CvStudy({ iv, next }) {
  const study = useMemo(() => buildStudy(iv.cv), [iv.cv]);
  // A newly uploaded CV always opens on its timetable; otherwise reopen the tab used last time.
  const [tab, setTab0] = useState(() => {
    try {
      const seen = localStorage.getItem("ata-cvstudy-seen"), at = String(iv.cv?.at || "");
      if (seen !== at) { localStorage.setItem("ata-cvstudy-seen", at); localStorage.setItem(TAB_KEY, "plan"); return "plan"; }
      return localStorage.getItem(TAB_KEY) || "plan";
    } catch { return "plan"; }
  });
  const setTab = (t) => { setTab0(t); try { localStorage.setItem(TAB_KEY, t); } catch { /* ignore */ } };
  const [openRole, setOpenRole] = useState(0);
  const [skill, setSkill] = useState(null);
  const ai = useAiStudy(study, iv.cv?.text);
  const guide = ai.guide;
  const aiOn = !["off", "checking", "signin"].includes(ai.status);
  if (!study) return (
    <div className="card stack">
      <b>No CV to study</b>
      <p className="muted small" style={{ margin: 0 }}>{iv.cv?.report === null ? "You chose general questions without a CV." : "We couldn't read the lines of this CV. Upload it again to get your study guide."}</p>
      <button className="btn primary" style={{ width: "fit-content" }} onClick={next}>Continue to the interview <ArrowRight size={16} /></button>
    </div>
  );
  const allLines = study.lines.flatMap((s) => s.lines);
  const cnt = (arr) => [arr.filter((x) => isOk(iv, x.key)).length, arr.length];
  const drills = Object.entries(iv.notes || {}).filter(([k, v]) => k.startsWith("drill:") && v === "good").length;
  const tabs = [
    ["plan", "1", "My timetable", CalendarDays, [null, null]],
    ["roles", "2", "Study your roles", Briefcase, cnt(study.roles)],
    ["lines", "2", "Every line", ListOrdered, cnt(allLines)],
    ["skills", "3", "Learn your skills", Sparkles, cnt(study.skills)],
    ["practise", "4", "Practise answers", Dumbbell, [drills, null]],
  ];
  const total = study.roles.length + allLines.length + study.skills.length;
  const got = tabs.slice(1, 4).reduce((a, t) => a + t[4][0], 0);
  const onStart = (t) => {
    if (t.go.href) { location.hash = t.go.href; return; }
    if (t.go.role != null) setOpenRole(t.go.role);
    if (t.go.skill) setSkill(t.go.skill);
    setTab(t.go.tab);
    setTimeout(() => {
      const el = t.go.anchor && document.getElementById(t.go.anchor);
      if (el) { el.querySelector(".cf-head:not([aria-expanded=true])")?.click(); el.scrollIntoView({ behavior: "smooth", block: "start" }); }
      else document.querySelector(".cs-tabs")?.scrollIntoView({ behavior: "smooth", block: "start" });
    }, 60);
  };
  const goSkill = (name) => { setSkill(name); setTab("skills"); window.scrollTo({ top: 0, behavior: "smooth" }); };
  return (
    <div className="stack">
      <div className="cs-tabs five" role="tablist">
        {tabs.map(([id, step, label, I, [a, b]]) => (
          <button key={id} role="tab" aria-selected={tab === id} className={tab === id ? "on" : ""} onClick={() => setTab(id)}>
            <span className="cs-step">{id === "plan" ? "Start" : `Step ${step}`}</span>
            <span className="cs-tl"><I size={17} /><b>{label}</b></span><span className="small">{a == null ? "Day by day" : b == null ? `${a} nailed` : `${a}/${b}`}</span>
          </button>
        ))}
      </div>
      {tab !== "plan" && <>
      <div className="card cs-top">
        <div className="grow">
          <div className="eyebrow">Your CV study plan</div>
          <h2 style={{ margin: "4px 0 6px" }}>{study.name ? `${study.name.split(" ")[0]}, know` : "Know"} every word on your CV</h2>
          <p className="small muted" style={{ margin: 0 }}>Work left to right: study your {study.roles.length} role{study.roles.length === 1 ? "" : "s"} and every line, learn your {study.skills.length} skills, then practise answering. Explore other skills in Learn afterwards.</p>
          <div className="row" style={{ gap: 10, marginTop: 10 }}><span className="bar grow"><i style={{ width: `${total ? (got / total) * 100 : 0}%` }} /></span><b className="small">{got}/{total} studied</b></div>
        </div>
      </div>
        <AiBanner ai={ai} />
      </>}

      {tab === "plan" && <Timetable study={study} iv={iv} onStart={onStart} />}

      {tab === "roles" && <div className="stack">
        <StoryCard study={study} guide={guide} iv={iv} />
        <p className="small muted cs-lead">Each job on your CV as a lesson: what the job is, your story, the questions you'll get with your answers, every line explained, and the skills it proves.</p>
        {study.roles.length ? study.roles.map((r, k) => <RoleCard key={r.key} r={r} iv={iv} goSkill={goSkill} ai={guide?.roles?.[r.key]} open={openRole === k} onToggle={() => setOpenRole(openRole === k ? -1 : k)} />)
          : <div className="card muted small">No dated roles were found on your CV. Add jobs, internships, volunteer or freelance work with dates, then upload it again.</div>}
        {(study.education.length > 0 || study.languages.length > 0) && <div className="card cs-extra">
          {study.education.length > 0 && <div><h4><GraduationCap size={16} /> Education</h4><ul className="cs-list">{study.education.map((e) => <li key={e}>{e}</li>)}</ul><p className="small muted">Expect: “What did you study, and how does it help you here?” Pick one topic or project to talk about.</p></div>}
          {study.languages.length > 0 && <div><h4><Languages size={16} /> Languages</h4><p className="small">{study.languages.map((l) => `${l.name} (${l.level})`).join(" · ")}</p><p className="small muted">Platforms may test each language you list. Rate yourself honestly.</p></div>}
        </div>}
        <button className="btn primary" style={{ alignSelf: "flex-start" }} onClick={() => setTab("lines")}>Next: every line <ArrowRight size={16} /></button>
      </div>}

      {tab === "lines" && <div className="stack">
        <p className="small muted cs-lead">Every line of your CV, top to bottom. Tap a line to learn it: what it means in plain words, what each part tells a recruiter, the words to know, the questions it invites, an answer to try, mistakes to avoid and a quick check.</p>
        {study.lines.map((sec) => (
          <section key={sec.key} className="card cs-sec">
            <h3>{sec.title}</h3>{sec.note && <p className="small muted">{sec.note}</p>}
            <ol className="cs-lines">{sec.lines.map((l) => (
              <li key={l.key}><details>
                <summary>{isOk(iv, l.key) ? <CheckCircle2 size={16} className="lp-ok" /> : <Circle size={16} className="faint" />}<span className="grow">{l.text}</span><ChevronDown size={16} className="faint" /></summary>
                <LineLesson l={l} section={sec.key} />
                <div className="row wrap cs-actions"><Got iv={iv} k={l.key} label="I understand this line" /><Hear text={`${l.meaning} ${(l.asks || []).join(" ")}`} /><AskAi text={`Explain this line from my CV simply, and how I should talk about it in an interview: "${l.text}"`} /></div>
              </details></li>
            ))}</ol>
          </section>
        ))}
        <button className="btn primary" style={{ alignSelf: "flex-start" }} onClick={() => setTab("skills")}>Next: learn your skills <ArrowRight size={16} /></button>
      </div>}

      {tab === "skills" && <div className="stack">
        <p className="small muted cs-lead">A short course for every skill on your CV: what it is, how it's used in AI work, the key ideas, your evidence, interview questions with answers, and a quick check. Skills marked <AlertTriangle size={12} className="sk-warn" /> have no example on your CV yet.</p>
        <CvFixer study={study} iv={iv} />
        <SkillsCourse study={study} iv={iv} sel={skill} setSel={setSkill} aiSkills={guide?.skills} />
        <button className="btn primary" style={{ alignSelf: "flex-start" }} onClick={() => setTab("practise")}>Next: practise answering <ArrowRight size={16} /></button>
      </div>}

      {tab === "practise" && <Practise study={study} iv={iv} next={next} guide={guide} aiOn={aiOn} />}
    </div>
  );
}
