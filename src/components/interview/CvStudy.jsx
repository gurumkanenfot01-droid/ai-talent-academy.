// Interview step 2: "Study your CV". Teaches the learner their own CV first: every role, every skill and
// every line, with what it means, what interviewers will ask and how to answer. Then the mock interview.
import { useMemo, useState } from "react";
import { Briefcase, Sparkles, ListOrdered, CheckCircle2, Circle, Volume2, Lightbulb, MessageCircleQuestion, Target, BookOpen, ArrowRight, ChevronDown, Quote, GraduationCap, Languages } from "lucide-react";
import { buildStudy } from "../../interview/cvStudy.js";
import { saveNote } from "../../interview/storage.js";
import { speak } from "../Walkthrough.jsx";
import { openExplain } from "../ai/bus.js";

const isOk = (iv, k) => !!iv.notes?.[`study:${k}`];
function Got({ iv, k, label = "I can explain this" }) {
  const on = isOk(iv, k);
  return <button className={`btn sm cs-got${on ? " on" : ""}`} aria-pressed={on} onClick={() => saveNote(`study:${k}`, !on)}>{on ? <CheckCircle2 size={15} /> : <Circle size={15} />} {on ? "Got it" : label}</button>;
}
const Hear = ({ text }) => <button className="btn sm ghost" onClick={() => speak(text)}><Volume2 size={15} /> Hear it</button>;
const AskAi = ({ text }) => <button className="btn sm ghost" onClick={() => openExplain(text)}><Lightbulb size={15} /> Explain with AI</button>;

// Fill-in blanks like [your score] are highlighted so the learner sees what to prepare.
const Blanks = ({ text }) => <>{text.split(/(\[[^\]]+\])/).map((p, i) => (p.startsWith("[") ? <mark key={i} className="cs-blank">{p.slice(1, -1)}</mark> : p))}</>;
function LineLesson({ l }) {
  return (
    <div className="cs-lesson">
      <div className="cs-blk"><h5><BookOpen size={15} /> What it means</h5><p className="cs-mean">{l.meaning}</p></div>
      {l.terms?.length > 0 && <div className="cs-blk"><h5><Lightbulb size={15} /> Words to know</h5><dl className="cs-terms">{l.terms.map(([t, d]) => <div key={t}><dt>{t}</dt><dd>{d}</dd></div>)}</dl></div>}
      {l.asks?.length > 0 && <div className="cs-blk ask"><h5><MessageCircleQuestion size={15} /> Questions they'll ask</h5><ol className="cs-list">{l.asks.map((q) => <li key={q}>{q}</li>)}</ol></div>}
      {l.answer && <div className="cs-blk ans"><h5><Quote size={15} /> How to answer</h5><p>“<Blanks text={l.answer} />”</p><p className="small muted" style={{ margin: 0 }}>Replace the highlighted parts with your own real details, then say it out loud.</p></div>}
      {l.prep?.length > 0 && <div className="cs-blk tip"><h5><Target size={15} /> Prepare before the interview</h5><ul className="cs-check">{l.prep.map((p) => <li key={p}><CheckCircle2 size={15} /><span>{p}</span></li>)}</ul></div>}
    </div>
  );
}

function RoleCard({ r, iv, open, onToggle }) {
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
        <section><h4>What this role is</h4><p>{g.what}</p>
          <div className="small muted"><b>A normal day:</b></div>
          <ul className="cs-list">{g.day.map((d) => <li key={d}>{d}</li>)}</ul></section>
        {r.bullets.length > 0 && <section><h4>What you wrote, line by line</h4>
          {r.bullets.map((b, i) => (
            <div key={i} className="cs-bullet">
              <div className="cs-quote"><Quote size={14} /> {b.text}</div>
              <LineLesson l={b} />
            </div>
          ))}</section>}
        {r.skills.length > 0 && <section><h4>Skills this role proves</h4><div className="chips">{r.skills.map((s) => <span key={s} className="chip">{s}</span>)}</div></section>}
        <section className="cs-pitch"><h4>Your 30-second answer</h4><p>“{r.pitch}”</p>
          <p className="small muted">Say it out loud in your own words. Change anything that isn't exactly true.</p>
          <div className="row wrap" style={{ gap: 6 }}><Hear text={r.pitch} /></div></section>
        <section><h4>Questions to expect</h4><ol className="cs-list">{r.asks.map((q) => <li key={q}>{q}</li>)}</ol>
          <div className="cs-row tip"><Target size={16} /><span><b>Prove it:</b> {g.prove}</span></div></section>
        <div className="row wrap cs-actions"><Got iv={iv} k={r.key} label="I can explain this role" /><AskAi text={`Teach me this job from my CV in simple words, and how to talk about it in an interview:\n${r.title}\n${r.bullets.map((b) => `- ${b.text}`).join("\n")}`} /></div>
      </div>}
    </article>
  );
}

function SkillCard({ s, iv }) {
  const g = s.guide;
  const answer = s.proof ? `I used ${/^[A-Z]{2,}|\//.test(s.name) ? s.name : s.name.toLowerCase()} in my work. For example: ${s.proof.replace(/^[•\-*]\s*/, "").replace(/\.$/, "")}.` : null;
  return (
    <article className={`card cs-skill${isOk(iv, s.key) ? " ok" : ""}`}>
      <div className="row" style={{ gap: 10, alignItems: "flex-start" }}>
        <span className="cs-ico sm" style={{ background: "linear-gradient(135deg,#0F766E,#0891B2)" }}><Sparkles size={16} /></span>
        <div className="grow"><b>{s.name}</b>{s.listedAs.toLowerCase() !== s.name.toLowerCase() && <div className="small faint">On your CV as “{s.listedAs}”</div>}</div>
        {isOk(iv, s.key) && <CheckCircle2 size={18} className="lp-ok" />}
      </div>
      {g ? <>
        <p className="small"><b>What it is:</b> {g.what}</p>
        <p className="small"><b>Why platforms care:</b> {g.why}</p>
        <div className="cs-row ask small"><MessageCircleQuestion size={15} /><span><b>They may ask:</b> {g.ask}</span></div>
      </> : <p className="small muted">A skill from your CV. Tap “Explain with AI” to learn what interviewers expect for it.</p>}
      {s.proof ? <div className="cs-row tip small"><Target size={15} /><span><b>Your proof from the CV:</b> “{s.proof}”</span></div>
        : <div className="cs-row warn small"><Target size={15} /><span><b>No example on your CV yet.</b> Prepare one real story, or add a bullet that shows it.</span></div>}
      {answer && <p className="small cs-ans"><b>Start your answer like this:</b> “{answer}”</p>}
      <div className="row wrap cs-actions">
        <Got iv={iv} k={s.key} />
        {g?.lesson && <a className="btn sm" href={`#/skill/${g.lesson}`}><BookOpen size={15} /> Lesson</a>}
        {g?.core && <a className="btn sm ghost" href={`#/core/${g.core}`}>Core skill {g.core}</a>}
        {!g && <AskAi text={`Teach me the skill "${s.listedAs}" simply: what it is, how it's used in AI-training or data work, and how to answer interview questions about it.`} />}
      </div>
    </article>
  );
}

export default function CvStudy({ iv, next }) {
  const study = useMemo(() => buildStudy(iv.cv), [iv.cv]);
  const [tab, setTab] = useState("roles");
  const [openRole, setOpenRole] = useState(0);
  if (!study) return (
    <div className="card stack">
      <b>No CV to study</b>
      <p className="muted small" style={{ margin: 0 }}>{iv.cv?.report === null ? "You chose general questions without a CV." : "We couldn't read the lines of this CV. Upload it again on step 1 (Your CV) to get your study guide."}</p>
      <button className="btn primary" style={{ width: "fit-content" }} onClick={next}>Continue to the interview <ArrowRight size={16} /></button>
    </div>
  );
  const allLines = study.lines.flatMap((s) => s.lines);
  const groups = [["roles", "Your roles", Briefcase, study.roles], ["skills", "Your skills", Sparkles, study.skills], ["lines", "Line by line", ListOrdered, allLines]];
  const total = groups.reduce((a, g) => a + g[3].length, 0);
  const got = groups.reduce((a, g) => a + g[3].filter((x) => isOk(iv, x.key)).length, 0);
  return (
    <div className="stack">
      <div className="card cs-top">
        <div className="grow">
          <div className="eyebrow">Study your CV first</div>
          <h2 style={{ margin: "4px 0 6px" }}>Know every word on your CV</h2>
          <p className="small muted" style={{ margin: 0 }}>Interviewers ask about what's on your CV. Learn your {study.roles.length} role{study.roles.length === 1 ? "" : "s"} and {study.skills.length} skills first, then every line. Mark each one when you can explain it. Explore other skills later.</p>
          <div className="row" style={{ gap: 10, marginTop: 10 }}><span className="bar grow"><i style={{ width: `${total ? (got / total) * 100 : 0}%` }} /></span><b className="small">{got}/{total} ready</b></div>
        </div>
      </div>
      <div className="cs-tabs" role="tablist">
        {groups.map(([id, label, I, items]) => (
          <button key={id} role="tab" aria-selected={tab === id} className={tab === id ? "on" : ""} onClick={() => setTab(id)}>
            <I size={17} /><span><b>{label}</b><span className="small">{items.filter((x) => isOk(iv, x.key)).length}/{items.length}</span></span>
          </button>
        ))}
      </div>

      {tab === "roles" && <div className="stack">
        {study.roles.length ? study.roles.map((r, k) => <RoleCard key={r.key} r={r} iv={iv} open={openRole === k} onToggle={() => setOpenRole(openRole === k ? -1 : k)} />)
          : <div className="card muted small">No dated roles were found on your CV. Add jobs, internships, volunteer or freelance work with dates, then upload it again.</div>}
        {(study.education.length > 0 || study.languages.length > 0) && <div className="card cs-extra">
          {study.education.length > 0 && <div><h4><GraduationCap size={16} /> Education</h4><ul className="cs-list">{study.education.map((e) => <li key={e}>{e}</li>)}</ul><p className="small muted">Expect: “What did you study, and how does it help you here?” Pick one topic or project to talk about.</p></div>}
          {study.languages.length > 0 && <div><h4><Languages size={16} /> Languages</h4><p className="small">{study.languages.map((l) => `${l.name} (${l.level})`).join(" · ")}</p><p className="small muted">Platforms may test each language you list. Rate yourself honestly.</p></div>}
        </div>}
      </div>}

      {tab === "skills" && <div className="cs-grid">{study.skills.map((s) => <SkillCard key={s.key} s={s} iv={iv} />)}</div>}

      {tab === "lines" && <div className="stack">
        {study.lines.map((sec) => (
          <section key={sec.key} className="card cs-sec">
            <h3>{sec.title}</h3>{sec.note && <p className="small muted">{sec.note}</p>}
            <ol className="cs-lines">{sec.lines.map((l) => (
              <li key={l.key}><details>
                <summary>{isOk(iv, l.key) ? <CheckCircle2 size={16} className="lp-ok" /> : <Circle size={16} className="faint" />}<span className="grow">{l.text}</span><ChevronDown size={16} className="faint" /></summary>
                <LineLesson l={l} />
                <div className="row wrap cs-actions"><Got iv={iv} k={l.key} label="I understand this line" /><Hear text={`${l.meaning} ${(l.asks || []).join(" ")} ${l.answer ? `You could answer: ${l.answer.replace(/[[\]]/g, "")}` : ""}`} /><AskAi text={`Explain this line from my CV simply, and how I should talk about it in an interview: "${l.text}"`} /></div>
              </details></li>
            ))}</ol>
          </section>
        ))}
      </div>}

      <div className="card cs-next">
        <div className="grow"><b>{got >= total * 0.6 ? "You know your CV. Time to practise." : "Ready when you are"}</b>
          <p className="small muted" style={{ margin: "2px 0 0" }}>Next: a mock interview built from your CV. Later, explore other skills in Learn.</p></div>
        <button className="btn primary" onClick={next}>Practise my interview <ArrowRight size={16} /></button>
      </div>
    </div>
  );
}
