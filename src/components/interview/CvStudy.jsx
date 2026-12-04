// "Study my CV": learn your own CV before anything else.
//  Step 2 · Study it      → Your roles (each job as a lesson) + Every line (each line explained)
//  Step 3 · Learn skills  → a short course for every skill on the CV, with your evidence, Q&A and a quick check
//  Step 4 · Practise      → answer CV questions one by one and get instant feedback, then the full mock interview
import { useMemo, useState, useRef, useEffect } from "react";
import { Briefcase, Sparkles, ListOrdered, CheckCircle2, Circle, Volume2, Lightbulb, MessageCircleQuestion, Target, BookOpen, ArrowRight, ChevronDown, Quote, GraduationCap, Languages, Mic, MicOff, XCircle, RotateCcw, Dumbbell, ArrowLeft, AlertTriangle, FileText } from "lucide-react";
import { buildStudy } from "../../interview/cvStudy.js";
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
const QA = ({ q, how, n }) => (
  <details className="cs-qa"><summary><span className="cs-qn">{n}</span><span className="grow">{q}</span><ChevronDown size={16} className="faint" /></summary>
    <div className="cs-how"><b>How to answer:</b> {how}</div></details>
);

function LineLesson({ l }) {
  return (
    <div className="cs-lesson">
      <Blk icon={BookOpen} title="What it means"><p className="cs-mean">{l.meaning}</p></Blk>
      {l.terms?.length > 0 && <Blk icon={Lightbulb} title="Words to know"><dl className="cs-terms">{l.terms.map(([t, d]) => <div key={t}><dt>{t}</dt><dd>{d}</dd></div>)}</dl></Blk>}
      {l.asks?.length > 0 && <Blk icon={MessageCircleQuestion} title="Questions they'll ask" tone="ask"><ol className="cs-list">{l.asks.map((q) => <li key={q}>{q}</li>)}</ol></Blk>}
      {l.answer && <Blk icon={Quote} title="How to answer" tone="ans"><p>“<Blanks text={l.answer} />”</p><p className="small muted" style={{ margin: 0 }}>Replace the highlighted parts with your own real details, then say it out loud.</p></Blk>}
      {l.prep?.length > 0 && <Blk icon={Target} title="Prepare before the interview" tone="tip"><ul className="cs-check">{l.prep.map((p) => <li key={p}><CheckCircle2 size={15} /><span>{p}</span></li>)}</ul></Blk>}
    </div>
  );
}

// ---------------- Step 2a: each role as a lesson ----------------
function RoleCard({ r, iv, open, onToggle, goSkill }) {
  const g = r.guide;
  return (
    <article className={`card cs-card${open ? " open" : ""}${isOk(iv, r.key) ? " ok" : ""}`}>
      <button className="cs-head" onClick={onToggle} aria-expanded={open}>
        <span className="cs-ico" style={{ background: "linear-gradient(135deg,#5B3FE0,#2563EB)" }}><Briefcase size={20} /></span>
        <span className="grow cs-head-t"><span className="cs-sub">{g.name}{r.dates.trim() ? ` · ${r.dates}` : ""}</span><b>{r.roleName}</b>{r.org && <span className="small muted">{r.org}</span>}</span>
        {isOk(iv, r.key) && <CheckCircle2 size={18} className="lp-ok" />}
        <ChevronDown size={20} className="ll-chev" />
      </button>
      {open && <div className="cs-body">
        <Blk icon={BookOpen} title="1 · What this job is">
          <p>{g.what}</p>
          <div className="small muted"><b>What a normal day looks like:</b></div>
          <ul className="cs-list">{g.day.map((d) => <li key={d}>{d}</li>)}</ul>
        </Blk>
        <Blk icon={Quote} title="2 · Your story for this role" tone="ans">
          <p>“{r.pitch}”</p>
          {r.numbers?.length > 0 && <div className="cs-nums">{r.numbers.map((n) => <span key={n}>{n}</span>)}</div>}
          <p className="small muted" style={{ margin: "6px 0" }}>Built from your own lines. Learn it, then say it in your own words in under a minute. Change anything that isn't exactly true.</p>
          <div className="row wrap" style={{ gap: 6 }}><Hear text={r.pitch} label="Hear my story" /></div>
        </Blk>
        <Blk icon={MessageCircleQuestion} title={`3 · ${r.asks.length} questions to expect — tap for how to answer`} tone="ask">
          {r.asks.map((a, i) => <QA key={a.q} n={i + 1} q={a.q} how={a.how} />)}
        </Blk>
        {r.bullets.length > 0 && <Blk icon={ListOrdered} title="4 · What you wrote, line by line">
          {r.bullets.map((b, i) => (
            <details key={i} className="cs-bline"><summary><Quote size={14} /><span className="grow">{b.text}</span><ChevronDown size={16} className="faint" /></summary><LineLesson l={b} /></details>
          ))}
        </Blk>}
        {r.skills.length > 0 && <Blk icon={Sparkles} title="5 · Skills this role proves — tap to learn each">
          <div className="chips">{r.skills.map((s) => <button key={s} className="chip cs-chipbtn" onClick={() => goSkill(s)}>{s} <ArrowRight size={12} /></button>)}</div>
        </Blk>}
        <div className="row wrap cs-actions"><Got iv={iv} k={r.key} label="I can talk about this role" /><AskAi text={`Teach me this job from my CV in simple words, and how to talk about it in an interview:\n${r.title}\n${r.bullets.map((b) => `- ${b.text}`).join("\n")}`} /></div>
      </div>}
    </article>
  );
}

// ---------------- Step 3: a course for each skill ----------------
const CATS = [["domain", "Your field"], ["ai", "AI-training skills"], ["tech", "Tools & tech"], ["work", "Work skills"]];
function Quiz({ quiz, k }) {
  const [pick, setPick] = useState({});
  return quiz.map((x, i) => (
    <div key={`${k}-${i}`} className="cs-quiz">
      <b className="small">{i + 1}. {x.q}</b>
      <div className="cs-opts">{x.opts.map((o, j) => {
        const chosen = pick[i] === j, show = pick[i] != null;
        return <button key={o} disabled={show} className={`cs-opt${show && j === x.ans ? " right" : ""}${chosen && j !== x.ans ? " wrong" : ""}`} onClick={() => setPick({ ...pick, [i]: j })}>
          {show && j === x.ans ? <CheckCircle2 size={15} /> : chosen ? <XCircle size={15} /> : <Circle size={15} />} {o}</button>;
      })}</div>
      {pick[i] != null && <p className={`small ${pick[i] === x.ans ? "cs-good" : "cs-bad"}`} style={{ margin: "4px 0 0" }}>{pick[i] === x.ans ? "Correct. " : "Not quite. "}{x.why}</p>}
    </div>
  ));
}
function SkillLesson({ s, iv, onNext, hasNext }) {
  const g = s.guide, d = s.deep;
  const qs = [...(d?.qs || []).map(([q, how]) => ({ q, how })), ...(g?.ask && !(d?.qs || []).some(([q]) => q === g.ask) ? [{ q: g.ask, how: "Use the answer pattern below: a real situation, what you did, the result." }] : [])];
  return (
    <article className="card sk-lesson">
      <header className="sk-head">
        <span className="cs-ico" style={{ background: "linear-gradient(135deg,#0F766E,#0891B2)" }}><Sparkles size={20} /></span>
        <div className="grow"><h3 style={{ margin: 0 }}>{s.name}</h3>
          <div className="small muted">{s.listed ? `On your CV as “${s.listedAs}”` : "Found in your experience"}{s.level ? ` · you rated yourself ${s.level}` : ""}</div></div>
        {s.evidence.length ? <span className="sk-badge ok">Proven on your CV</span> : <span className="sk-badge warn">No example yet</span>}
      </header>
      <Blk icon={BookOpen} title="1 · What it is">
        <p>{g ? g.what : `${s.name}: a skill you listed. Tap “Explain with AI” for a full explanation.`}</p>
        {d && <p><b>How it's used in AI-training work:</b> {d.use}</p>}
        {g?.why && <p className="small muted" style={{ margin: 0 }}><b>Why platforms care:</b> {g.why}</p>}
      </Blk>
      {d && <Blk icon={Lightbulb} title="2 · Key ideas to know"><ul className="cs-check">{d.ideas.map((x) => <li key={x}><CheckCircle2 size={15} /><span>{x}</span></li>)}</ul></Blk>}
      <Blk icon={FileText} title="3 · Your evidence on your CV" tone={s.evidence.length ? "tip" : "warn"}>
        {s.evidence.length ? <ul className="sk-ev">{s.evidence.map((e) => <li key={e.text}><Quote size={13} /><span>“{e.text}”{e.role && <span className="small muted"> — {e.role}{e.org ? `, ${e.org}` : ""}</span>}</span></li>)}</ul>
          : <><p style={{ margin: 0 }}><AlertTriangle size={14} /> Your CV lists this skill but no line shows you using it. Interviewers notice.</p>
            <p className="small" style={{ margin: "6px 0 0" }}><b>Fix it:</b> add one bullet that proves it, e.g. “Used {s.name.toLowerCase()} to [task], resulting in [number/result]”. If you can't, learn it below before claiming it.</p></>}
      </Blk>
      {qs.length > 0 && <Blk icon={MessageCircleQuestion} title="4 · Interview questions — tap for how to answer" tone="ask">{qs.map((x, i) => <QA key={x.q} n={i + 1} q={x.q} how={x.how} />)}</Blk>}
      <Blk icon={Quote} title="5 · Your answer, ready to use" tone="ans">
        <p>“<Blanks text={s.answer} />”</p>
        <p className="small muted" style={{ margin: 0 }}>Fill the highlighted parts with your real details and practise it out loud.</p>
      </Blk>
      {d?.quiz && <Blk icon={Target} title="6 · Quick check"><Quiz quiz={d.quiz} k={s.key} /></Blk>}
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
function SkillsCourse({ study, iv, sel, setSel }) {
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
      {cur && <SkillLesson key={cur.key} s={cur} iv={iv} hasNext={i < list.length - 1} onNext={() => go(list[i + 1].name)} />}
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
function Practise({ study, iv, next }) {
  const items = useMemo(() => {
    const kw = (s) => [...new Set((s.match(/\d[\d,.]*%?\+?|\b[A-Za-z][A-Za-z-]{5,}\b/g) || []).filter((x) => !/^(responses?|projects?|questions?|using|across|through|working)$/i.test(x)))].slice(0, 6);
    const out = [];
    const latest = study.roles.find((r) => r.current) || study.roles[0];
    if (latest) out.push({ key: "tmay", q: "Tell me about yourself.", from: "Opening question", how: "Present → past → future: who you are now, your strongest proof from your CV, and why this job is your next step. About 60–90 seconds.", model: `${latest.pitch} I'm now looking for [the kind of role you're applying for] because [why it fits you].`, keys: kw(latest.pitch) });
    study.roles.forEach((r) => {
      r.asks.slice(0, 3).forEach((a, i) => out.push({ key: `${r.key}-q${i}`, q: a.q, from: r.roleName, how: a.how, model: i === 0 ? r.pitch : null, keys: kw(r.bullets.map((b) => b.text).join(" ")) }));
      r.asks.slice(3).filter((a) => /gap|change|leav|looking|short|move/i.test(a.q)).forEach((a, i) => out.push({ key: `${r.key}-t${i}`, q: a.q, from: `${r.roleName} · tricky`, how: a.how, model: null, keys: [] }));
    });
    study.skills.filter((s) => s.deep).slice(0, 8).forEach((s) => out.push({ key: `${s.key}-p`, q: s.deep.qs[0][0], from: s.name, how: s.deep.qs[0][1], model: s.answer, keys: kw(s.evidence.map((e) => e.text).join(" ")) }));
    return out;
  }, [study]);
  const [i, setI] = useState(0);
  const [text, setText] = useState("");
  const [res, setRes] = useState(null);
  const mic = useMic((t) => setText((x) => `${x}${x && !x.endsWith(" ") ? " " : ""}${t}`));
  const item = items[i];
  const done = items.filter((x) => iv.notes?.[`drill:${x.key}`] === "good").length;
  const go = (n) => { setI(n); setText(""); setRes(null); };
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
          <button className="btn primary" disabled={text.trim().length < 5} onClick={() => setRes(checkAnswer(text, item))}>Check my answer</button>
          <button className="btn ghost" onClick={() => setRes([])}>Show me how</button>
        </div>
        {res && <div className="stack" style={{ gap: 10 }}>
          {res.length > 0 && <div className={`pr-score s${Math.round((score / res.length) * 3)}`}><b>{score}/{res.length}</b> {score === res.length ? "Excellent — that's an interview-ready answer." : score >= res.length - 2 ? "Good. Fix the points below and try again." : "Keep going. Use the points below and the model answer."}</div>}
          {res.length > 0 && <ul className="cs-check">{res.map(([ok, msg]) => <li key={msg}>{ok ? <CheckCircle2 size={15} /> : <XCircle size={15} className="cs-x" />}<span>{msg}</span></li>)}</ul>}
          <Blk icon={Lightbulb} title="How to answer" tone="ask"><p style={{ margin: 0 }}>{item.how}</p></Blk>
          {item.model && <Blk icon={Quote} title="Model answer from your CV" tone="ans"><p>“<Blanks text={item.model} />”</p></Blk>}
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

// ---------------- the page ----------------
const TAB_KEY = "ata-cvstudy-tab";
export default function CvStudy({ iv, next }) {
  const study = useMemo(() => buildStudy(iv.cv), [iv.cv]);
  const [tab, setTab0] = useState(() => { try { return localStorage.getItem(TAB_KEY) || "roles"; } catch { return "roles"; } });
  const setTab = (t) => { setTab0(t); try { localStorage.setItem(TAB_KEY, t); } catch { /* ignore */ } };
  const [openRole, setOpenRole] = useState(0);
  const [skill, setSkill] = useState(null);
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
    ["roles", "2", "Study your roles", Briefcase, cnt(study.roles)],
    ["lines", "2", "Every line", ListOrdered, cnt(allLines)],
    ["skills", "3", "Learn your skills", Sparkles, cnt(study.skills)],
    ["practise", "4", "Practise answers", Dumbbell, [drills, null]],
  ];
  const total = study.roles.length + allLines.length + study.skills.length;
  const got = tabs.slice(0, 3).reduce((a, t) => a + t[4][0], 0);
  const goSkill = (name) => { setSkill(name); setTab("skills"); window.scrollTo({ top: 0, behavior: "smooth" }); };
  return (
    <div className="stack">
      <div className="card cs-top">
        <div className="grow">
          <div className="eyebrow">Your CV study plan</div>
          <h2 style={{ margin: "4px 0 6px" }}>{study.name ? `${study.name.split(" ")[0]}, know` : "Know"} every word on your CV</h2>
          <p className="small muted" style={{ margin: 0 }}>Work left to right: study your {study.roles.length} role{study.roles.length === 1 ? "" : "s"} and every line, learn your {study.skills.length} skills, then practise answering. Explore other skills in Learn afterwards.</p>
          <div className="row" style={{ gap: 10, marginTop: 10 }}><span className="bar grow"><i style={{ width: `${total ? (got / total) * 100 : 0}%` }} /></span><b className="small">{got}/{total} studied</b></div>
        </div>
      </div>
      <div className="cs-tabs four" role="tablist">
        {tabs.map(([id, step, label, I, [a, b]]) => (
          <button key={id} role="tab" aria-selected={tab === id} className={tab === id ? "on" : ""} onClick={() => setTab(id)}>
            <span className="cs-step">Step {step}</span>
            <span className="cs-tl"><I size={17} /><b>{label}</b></span><span className="small">{b == null ? `${a} nailed` : `${a}/${b}`}</span>
          </button>
        ))}
      </div>

      {tab === "roles" && <div className="stack">
        <p className="small muted cs-lead">Each job on your CV as a lesson: what the job is, your story, the questions you'll get (with how to answer), every line explained, and the skills it proves.</p>
        {study.roles.length ? study.roles.map((r, k) => <RoleCard key={r.key} r={r} iv={iv} goSkill={goSkill} open={openRole === k} onToggle={() => setOpenRole(openRole === k ? -1 : k)} />)
          : <div className="card muted small">No dated roles were found on your CV. Add jobs, internships, volunteer or freelance work with dates, then upload it again.</div>}
        {(study.education.length > 0 || study.languages.length > 0) && <div className="card cs-extra">
          {study.education.length > 0 && <div><h4><GraduationCap size={16} /> Education</h4><ul className="cs-list">{study.education.map((e) => <li key={e}>{e}</li>)}</ul><p className="small muted">Expect: “What did you study, and how does it help you here?” Pick one topic or project to talk about.</p></div>}
          {study.languages.length > 0 && <div><h4><Languages size={16} /> Languages</h4><p className="small">{study.languages.map((l) => `${l.name} (${l.level})`).join(" · ")}</p><p className="small muted">Platforms may test each language you list. Rate yourself honestly.</p></div>}
        </div>}
        <button className="btn primary" style={{ alignSelf: "flex-start" }} onClick={() => setTab("lines")}>Next: every line <ArrowRight size={16} /></button>
      </div>}

      {tab === "lines" && <div className="stack">
        <p className="small muted cs-lead">Every line of your CV, top to bottom. Tap a line to see what it means, the questions it invites, an answer you can use, and what to prepare.</p>
        {study.lines.map((sec) => (
          <section key={sec.key} className="card cs-sec">
            <h3>{sec.title}</h3>{sec.note && <p className="small muted">{sec.note}</p>}
            <ol className="cs-lines">{sec.lines.map((l) => (
              <li key={l.key}><details>
                <summary>{isOk(iv, l.key) ? <CheckCircle2 size={16} className="lp-ok" /> : <Circle size={16} className="faint" />}<span className="grow">{l.text}</span><ChevronDown size={16} className="faint" /></summary>
                <LineLesson l={l} />
                <div className="row wrap cs-actions"><Got iv={iv} k={l.key} label="I understand this line" /><Hear text={`${l.meaning} ${(l.asks || []).join(" ")}`} /><AskAi text={`Explain this line from my CV simply, and how I should talk about it in an interview: "${l.text}"`} /></div>
              </details></li>
            ))}</ol>
          </section>
        ))}
        <button className="btn primary" style={{ alignSelf: "flex-start" }} onClick={() => setTab("skills")}>Next: learn your skills <ArrowRight size={16} /></button>
      </div>}

      {tab === "skills" && <div className="stack">
        <p className="small muted cs-lead">A short course for every skill on your CV: what it is, how it's used in AI work, the key ideas, your evidence, interview questions with answers, and a quick check. Skills marked <AlertTriangle size={12} className="sk-warn" /> have no example on your CV yet.</p>
        <SkillsCourse study={study} iv={iv} sel={skill} setSel={setSkill} />
        <button className="btn primary" style={{ alignSelf: "flex-start" }} onClick={() => setTab("practise")}>Next: practise answering <ArrowRight size={16} /></button>
      </div>}

      {tab === "practise" && <Practise study={study} iv={iv} next={next} />}
    </div>
  );
}
