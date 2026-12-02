// The Introduction (start of Step 1): 8 short chapters on AI, training, roles, tasks, skills, platforms
// and the academy, each with a picture-flow, key terms, a real example and a 3-question check; plus a glossary.
import { useMemo, useState } from "react";
import { Sparkles, Workflow, Users, Briefcase, ListChecks, Target, Building2, Route, ArrowRight, ArrowLeft, CheckCircle2, XCircle, BookOpen, Search, Lightbulb, UserRound, Clock, Volume2, Square } from "lucide-react";
import LessonVideo from "../components/visual/LessonVideo.jsx";
import { teachSlides } from "../visual/slides.js";
import RealVideos from "../components/visual/RealVideos.jsx";
import PageHero from "../components/PageHero.jsx";
import { INTRO, GLOSSARY, introDone, introProgress } from "../data/intro.js";
import { useStore, savePath } from "../lib/store.js";
import { speak, stopSpeaking } from "../components/Walkthrough.jsx";

const ICONS = { Sparkles, Workflow, Users, Briefcase, ListChecks, Target, Building2, Route };
// A fixed, per-question shuffle so the right answer isn't always first.
const order = (n, seed) => { const a = [...Array(n).keys()]; let x = seed + 11; for (let i = n - 1; i > 0; i--) { x = (x * 9301 + 49297) % 233280; const j = x % (i + 1); [a[i], a[j]] = [a[j], a[i]]; } return a; };
const byId = Object.fromEntries(INTRO.map((c) => [c.id, c]));

function Flow({ items, humanFrom }) {
  return (
    <div className="in-flow" role="img" aria-label={items.join(", then ")}>
      {items.map((t, i) => (
        <div key={t} className="in-flow-item">
          <span className={`in-flow-box${humanFrom != null && i >= humanFrom && i < items.length - 1 ? " human" : ""}`}><b>{i + 1}</b>{t}{humanFrom != null && i >= humanFrom && i < items.length - 1 && <em><UserRound size={12} /> people</em>}</span>
          {i < items.length - 1 && <ArrowRight size={18} className="in-flow-arrow" aria-hidden="true" />}
        </div>
      ))}
    </div>
  );
}

function Quiz({ c }) {
  const st = useStore();
  const [pick, setPick] = useState({});
  const [checked, setChecked] = useState(false);
  const right = c.quiz.filter((q, i) => pick[i] != null && q[1][pick[i]][1]).length;
  const check = () => { setChecked(true); const prev = st.path?.[`intro:${c.id}`]?.best ?? 0; const score = right / c.quiz.length; savePath(`intro:${c.id}`, { best: Math.max(prev, score), score, at: Date.now() }); };
  return (
    <section className="card in-quiz">
      <h2 className="h3like">Quick check</h2>
      {c.quiz.map(([q, opts, why], i) => (
        <fieldset key={i} className="in-q">
          <legend><b>{i + 1}. {q}</b></legend>
          {order(opts.length, c.id.length * 7 + i * 3).map((k) => { const [o, ok] = opts[k];
            const on = pick[i] === k;
            const cls = checked ? (ok ? " ok" : on ? " bad" : "") : on ? " on" : "";
            return <label key={k} className={`in-opt${cls}`}><input type="radio" name={`${c.id}-${i}`} checked={on} disabled={checked} onChange={() => setPick({ ...pick, [i]: k })} /> {o} {checked && ok && <CheckCircle2 size={15} />}{checked && on && !ok && <XCircle size={15} />}</label>;
          })}
          {checked && <p className="small muted in-why">{why}</p>}
        </fieldset>
      ))}
      {!checked
        ? <button className="btn primary" disabled={Object.keys(pick).length < c.quiz.length} onClick={check}>Check my answers</button>
        : <div className={`fb-note ${right >= 2 ? "ok" : ""}`}>{right >= 2 ? <CheckCircle2 size={16} /> : <XCircle size={16} />}<span><b>{right}/{c.quiz.length} right.</b> {right >= 2 ? "Chapter complete." : "Read the chapter again, then retry."}</span>{right < 2 && <button className="btn sm" onClick={() => { setPick({}); setChecked(false); }}>Try again</button>}</div>}
    </section>
  );
}

function Chapter({ c }) {
  const [reading, setReading] = useState(false);
  const idx = INTRO.indexOf(c), prev = INTRO[idx - 1], next = INTRO[idx + 1];
  const I = ICONS[c.icon] || BookOpen;
  const text = [c.title, c.lead, ...(c.sections || []).map(([h, t]) => `${h}. ${t}`)].join(" ");
  return (
    <div className="page narrow in-page">
      <header className="in-head">
        <span className="in-ico"><I size={26} /></span>
        <div className="grow">
          <div className="eyebrow">Introduction · Chapter {c.n} of {INTRO.length} · <Clock size={12} style={{ verticalAlign: -1 }} /> {c.minutes} min</div>
          <h1>{c.title}</h1>
        </div>
        <button className="btn sm" onClick={() => { if (reading) { stopSpeaking(); setReading(false); } else { setReading(true); speak(text, () => setReading(false)); } }}>{reading ? <><Square size={14} /> Stop</> : <><Volume2 size={15} /> Listen</>}</button>
      </header>
      <p className="in-lead">{c.lead}</p>
      {c.flow && <Flow items={c.flow} humanFrom={c.humanFrom} />}
      <LessonVideo key={c.id} title={`Video lesson: ${c.title}`} slides={teachSlides(c.title, c.lead, { what: c.lead, terms: c.terms, steps: (c.sections || []).slice(0, 6), tips: c.example ? [["", `In real life: ${c.example[1]}`]] : null, recap: (c.sections || []).map(([h]) => h.replace(/^\d+\.\s*/, "")).slice(0, 5), compare: null }, { sections: true, sectionsTitle: c.title, plan: (c.sections || []).slice(0, 3).map(([h]) => h.replace(/^\d+\.\s*/, "")) })} />
      <RealVideos id={`intro:${c.id}`} />

      {c.sections?.map(([h, t]) => <section key={h} className="in-sec"><h2>{h}</h2><p>{t}</p></section>)}

      {c.roles && <div className="in-grid">{c.roles.map(([r, what, who]) => <div key={r} className="card in-card"><b>{r}</b><span>{what}</span><span className="small muted"><UserRound size={12} /> {who}</span></div>)}</div>}
      {c.tasks && <div className="in-grid">{c.tasks.map(([t, what, h]) => <a key={t} href={h} className="card in-card link"><b>{t}</b><span>{what}</span><span className="small in-go">Practise it <ArrowRight size={13} /></span></a>)}</div>}
      {c.skillMap && <div className="in-map">{c.skillMap.map(([g, list, h], k) => <a key={g} href={h} className={`card in-mapcol k${k}`}><b>{g}</b><ul>{list.map((x) => <li key={x}>{x}</li>)}</ul><span className="small in-go">Open <ArrowRight size={13} /></span></a>)}</div>}
      {c.platforms && <div className="in-grid">{c.platforms.map(([p, d]) => <div key={p} className="card in-card"><b>{p}</b><span>{d}</span></div>)}</div>}
      {c.steps && <ol className="in-steps">{c.steps.map(([s, d, h], i) => <li key={s}><a href={h} className={`in-step s${i + 1}`}><span className="in-step-n">{i + 1}</span><span className="grow"><b>{s}</b><span className="small muted">{d}</span></span><ArrowRight size={16} /></a></li>)}</ol>}

      {c.example && <aside className="in-example"><div className="in-ex-h"><Lightbulb size={16} /> In real life: {c.example[0]}</div><p>{c.example[1]}</p></aside>}

      {c.terms && <section className="in-terms"><h2>Key terms</h2><dl>{c.terms.map(([t, d]) => <div key={t}><dt>{t}</dt><dd>{d}</dd></div>)}</dl><a className="small" href="#/intro/glossary">Full glossary ({GLOSSARY.length} terms) →</a></section>}
      {c.link && <a className="btn" href={c.link[1]} style={{ width: "fit-content" }}>{c.link[0]} <ArrowRight size={15} /></a>}

      <Quiz key={c.id} c={c} />

      <nav className="in-nav">
        {prev ? <a className="btn" href={`#/intro/${prev.id}`}><ArrowLeft size={15} /> {prev.title}</a> : <span />}
        {next ? <a className="btn primary" href={`#/intro/${next.id}`}>Next: {next.title} <ArrowRight size={15} /></a> : <a className="btn primary" href="#/classroom">Start Step 1: Learn <ArrowRight size={15} /></a>}
      </nav>
    </div>
  );
}

function Glossary() {
  const [q, setQ] = useState("");
  const list = useMemo(() => GLOSSARY.filter(([t, d]) => `${t} ${d}`.toLowerCase().includes(q.toLowerCase())), [q]);
  return (
    <div className="page narrow in-page">
      <a className="btn sm ghost" href="#/intro" style={{ paddingLeft: 0 }}><ArrowLeft size={15} /> Introduction</a>
      <h1>AI glossary</h1>
      <p className="muted">Every term you'll meet in AI-training work, in plain English.</p>
      <label className="in-search"><Search size={16} /><input className="input" placeholder="Search a term…" value={q} onChange={(e) => setQ(e.target.value)} aria-label="Search the glossary" /></label>
      <dl className="in-gloss">{list.map(([t, d]) => <div key={t}><dt>{t}</dt><dd>{d}</dd></div>)}</dl>
      {!list.length && <p className="muted">No term matches "{q}".</p>}
    </div>
  );
}

export default function Intro({ route = [] }) {
  const st = useStore();
  if (route[1] === "glossary") return <Glossary />;
  if (route[1] && byId[route[1]]) return <Chapter key={route[1]} c={byId[route[1]]} />;
  const p = introProgress(st);
  const next = INTRO.find((c) => !introDone(st, c.id)) || INTRO[0];
  return (
    <div className="page">
      <PageHero eyebrow="Start here · Introduction" title="AI and AI-training work, explained" photo="default" accent="teal"
        text="Eight short chapters (about 45 minutes): what AI is, how it's trained, why it needs people, the jobs, the tasks, the skills to learn and how platforms hire."
        stats={[[`${p.done}/${p.total}`, "chapters"], [GLOSSARY.length, "glossary terms"]]} />
      <div className="row wrap" style={{ gap: 8, marginTop: 14 }}>
        <a className="btn primary" href={`#/intro/${next.id}`}><BookOpen size={16} /> {p.done ? "Continue" : "Start"}: {next.title}</a>
        <a className="btn" href="#/intro/glossary"><Search size={15} /> Glossary</a>
      </div>
      <ol className="in-toc">
        {INTRO.map((c) => { const I = ICONS[c.icon] || BookOpen; const d = introDone(st, c.id); return (
          <li key={c.id}><a href={`#/intro/${c.id}`} className={`card in-toc-item${d ? " done" : ""}`}>
            <span className="in-ico sm"><I size={20} /></span>
            <span className="grow"><span className="small faint">Chapter {c.n} · {c.minutes} min</span><b>{c.title}</b><span className="small muted in-clamp">{c.lead}</span></span>
            {d ? <CheckCircle2 size={20} className="in-done" /> : <ArrowRight size={18} className="faint" />}
          </a></li>
        ); })}
      </ol>
      <a className="card step-next s2 section" href="#/classroom" style={{ "--c": "var(--learn)", "--g": "var(--learn-grad)" }}><span className="grow"><span className="step-next-n">Then · Step 1 lessons</span><b>Learn the skills, one by one</b><span className="small muted">Core skills first, then the AI-training skills for the role you want.</span></span><span className="step-next-go" aria-hidden="true"><ArrowRight size={20} /></span></a>
    </div>
  );
}
