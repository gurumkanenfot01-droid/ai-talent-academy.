// The 30 core skills checklist: learn each skill line by line, self-rate, and pass a quick check.
import { useMemo, useState } from "react";
import { Play, ArrowLeft, ArrowRight, CheckCircle2, Circle, XCircle, Volume2, Lightbulb, AlertTriangle, Download, ListChecks, RotateCcw, Route } from "lucide-react";
import Pip from "../components/Pip.jsx";
import { speak } from "../components/Walkthrough.jsx";
import { openExplain } from "../components/ai/bus.js";
import { CORE, GROUPS, INTRO, ORDER, RATINGS, coreById } from "../core/index.js";
import { stepById } from "../pathway/steps.js";
import { useStore, savePath } from "../lib/store.js";
import LessonVideo from "../components/visual/LessonVideo.jsx";
import LessonPhoto from "../components/visual/LessonPhoto.jsx";
import SimpleExample from "../components/visual/SimpleExample.jsx";
import { lessonSlides, deepSlides } from "../visual/slides.js";
import DeepLesson from "../components/DeepLesson.jsx";
import { coreLesson } from "../core/deep.js";
import { moduleById } from "../data/catalog.js";
import { matchTheme } from "../visual/themes.js";
import { useLocks } from "../lib/useLocks.js";
import { ContinueCard } from "./Program.jsx";
import Locked, { NextStep } from "../components/Locked.jsx";
import LessonPlayer from "../components/lesson/LessonPlayer.jsx";
import { coreDeck } from "../lesson/decks.js";
import { Lock } from "lucide-react";
import LectureVideos from "../components/LectureVideos.jsx";

const passed = (st, s) => (st.path?.[s.id]?.best ?? 0) >= 1;
const rating = (st, s) => st.path?.[`rate:${s.id}`] || null;

function RateButtons({ s, st }) {
  const r = rating(st, s);
  return (
    <div className="rate-btns" role="radiogroup" aria-label={`My level in ${s.title}`}>
      {RATINGS.map(([id, name]) => <button key={id} role="radio" aria-checked={r === id} className={`rate-btn ${id}${r === id ? " on" : ""}`} onClick={() => savePath(`rate:${s.id}`, r === id ? "" : id)}>{name}</button>)}
    </div>
  );
}

function downloadChecklist(st) {
  const rows = [["No.", "Group", "Skill", "My level", "Quick check"], ...CORE.map((s) => [s.n, s.group, s.title, RATINGS.find((r) => r[0] === rating(st, s))?.[1] || "", passed(st, s) ? "Passed" : "Not yet"])];
  const csv = rows.map((r) => r.map((c) => `"${String(c).replace(/"/g, '""')}"`).join(",")).join("\n");
  const a = document.createElement("a");
  a.href = URL.createObjectURL(new Blob([csv], { type: "text/csv" }));
  a.download = "my-core-skills-checklist.csv";
  a.click();
}

function Overview({ st, locks }) {
  const done = CORE.filter((s) => passed(st, s)).length;
  const rated = CORE.filter((s) => rating(st, s)).length;
  const overclaim = CORE.filter((s) => rating(st, s) === "confident" && !passed(st, s));
  return (
    <div className="page">
      <div className="row" style={{ alignItems: "flex-end" }}>
        <Pip size={70} mood="point" />
        <div className="grow"><div className="eyebrow">Skills checklist</div><h1 style={{ fontSize: "2.1rem", marginTop: 6 }}>{INTRO.title}</h1><p className="muted" style={{ margin: "6px 0 0" }}>{INTRO.sub}</p></div>
      </div>
      <div className="card stack" style={{ marginTop: 20 }}>
        <p style={{ margin: 0 }}>{INTRO.text}</p>
        <div className="callout warn"><AlertTriangle size={18} /><span><b>Important:</b> {INTRO.important}</span></div>
        <div className="row wrap" style={{ gap: 8 }}>
          <button className="btn sm" onClick={() => openExplain(`${INTRO.text}\n${INTRO.important}`)}><Lightbulb size={15} /> Explain line by line</button>
          <button className="btn sm" onClick={() => speak(`${INTRO.text} Important: ${INTRO.important}`)}><Volume2 size={15} /> Read aloud</button>
        </div>
      </div>

      <div className="grid g4 section" style={{ marginTop: 20 }}>
        <div className="card stat"><div className="num">{done}<span className="faint" style={{ fontSize: "1rem" }}>/30</span></div><div className="lbl">Quick checks passed</div></div>
        <div className="card stat"><div className="num">{rated}<span className="faint" style={{ fontSize: "1rem" }}>/30</span></div><div className="lbl">Skills self-rated</div></div>
        <div className="card stat"><div className="num">{CORE.filter((s) => rating(st, s) === "confident").length}</div><div className="lbl">Rated confident</div></div>
        <button className="card stat" onClick={() => downloadChecklist(st)} style={{ textAlign: "left" }}><div className="num"><Download size={24} /></div><div className="lbl">Download my checklist</div></button>
      </div>
      {overclaim.length > 0 && <div className="notice" style={{ marginTop: 14 }}><b>Check your claims:</b> you rated {overclaim.map((s) => s.title).join(", ")} as Confident but haven't passed the quick check yet. The guide says: do not claim a skill you cannot demonstrate.</div>}

      <p className="small muted" style={{ margin: "8px 0 0" }}>All 30 skills are open. Start with any one, or go in order. Pass a skill's quick check to mark it done.</p>

      <section className="section">
        <div className="section-head"><div><div className="eyebrow">Recommended learning order</div><h2>Five stages</h2></div><a className="btn sm" href="#/pathway"><Route size={15} /> Follow it step by step in the Pathway</a></div>
        <ol className="order-list">
          {ORDER.map(([h, t, ns], i) => (
            <li key={i} className="card">
              <span className="order-n">{i + 1}</span>
              <div className="grow"><b>{h}:</b> {t}
                <div className="chips" style={{ marginTop: 8 }}>{ns.map((n) => { const s = coreById[`core-${n}`]; return <a key={n} href={`#/core/${n}`} className={`pick${passed(st, s) ? " on" : ""}`}>{passed(st, s) ? "✓ " : ""}{n}. {s.title}</a>; })}</div>
              </div>
            </li>
          ))}
        </ol>
      </section>

      {GROUPS.map((g) => (
        <section key={g.id} className="section">
          <div className="section-head"><div><div className="eyebrow">Group {g.id}</div><h2>{g.title}</h2><p className="muted" style={{ margin: "4px 0 0" }}>{g.blurb}</p></div></div>
          <div className="stack">
            {CORE.filter((s) => s.group === g.id).map((s) => (
              <div key={s.id} className={`card core-row${locks.coreOpen(s.n) ? "" : " is-locked"}`}>
                <a href={`#/core/${s.n}`} className="core-n">{passed(st, s) ? <CheckCircle2 size={20} /> : locks.coreOpen(s.n) ? s.n : <Lock size={15} />}</a>
                <a href={`#/core/${s.n}`} className="grow" style={{ minWidth: 0 }}>
                  <b>{s.n}. {s.title}</b>
                  <div className="small muted">{s.def}</div>
                  <div className="small faint">Pathway: Step {stepById[s.step].number} {stepById[s.step].name}</div>
                </a>
                <RateButtons s={s} st={st} />
              </div>
            ))}
          </div>
        </section>
      ))}

      <section className="card section stack">
        <h3 className="row"><ListChecks size={18} /> How to use this checklist</h3>
        <p style={{ margin: 0 }}>{INTRO.howTo}</p>
        <button className="btn sm" style={{ width: "fit-content" }} onClick={() => openExplain(INTRO.howTo)}><Lightbulb size={15} /> Explain line by line</button>
      </section>
    </div>
  );
}

function QuickCheck({ s, st }) {
  const order = useMemo(() => s.quiz.map((q) => q.options.map((_, i) => i).sort(() => Math.random() - 0.5)), [s.id]); // eslint-disable-line react-hooks/exhaustive-deps
  const [picks, setPicks] = useState({});
  const [round, setRound] = useState(0);
  const answered = Object.keys(picks).length;
  const right = s.quiz.filter((q, i) => picks[i] !== undefined && q.options[picks[i]][1]).length;
  const pick = (qi, oi) => {
    if (picks[qi] !== undefined) return;
    const next = { ...picks, [qi]: oi };
    setPicks(next);
    if (Object.keys(next).length === s.quiz.length) {
      const score = s.quiz.filter((q, i) => q.options[next[i]][1]).length / s.quiz.length;
      savePath(s.id, { score, at: Date.now() });
    }
  };
  return (
    <div className="stack" key={round}>
      {s.quiz.map((q, qi) => (
        <div key={qi} className="card">
          <div className="task-head"><span className="task-num">{qi + 1}</span><span className="task-q" style={{ whiteSpace: "pre-wrap" }}>{q.q}</span></div>
          <div className="opts">
            {order[qi].map((oi) => {
              const [text, ok, why] = q.options[oi];
              const chosen = picks[qi] === oi, done = picks[qi] !== undefined;
              return (
                <button key={oi} className={`opt${done && ok ? " right" : ""}${chosen && !ok ? " wrong" : ""}`} disabled={done} onClick={() => pick(qi, oi)}>
                  <div className="row" style={{ gap: 8, alignItems: "flex-start" }}>
                    {done && (ok ? <CheckCircle2 size={18} color="var(--ok)" /> : chosen ? <XCircle size={18} color="var(--bad)" /> : <Circle size={18} className="faint" />)}
                    <span style={{ whiteSpace: "pre-wrap" }}>{text}</span>
                  </div>
                  {done && <div className="why">{chosen ? (ok ? "Your answer is right. " : "Your answer: ") : ok ? "Correct answer: " : "Also not right: "}{why}</div>}
                </button>
              );
            })}
          </div>
        </div>
      ))}
      {answered === s.quiz.length && (
        <div className={`fb ${right === s.quiz.length ? "ok" : "bad"}`}>
          {right === s.quiz.length ? <CheckCircle2 size={20} /> : <XCircle size={20} />}
          <div className="grow"><b>{right} of {s.quiz.length} right.</b> {right === s.quiz.length ? "Quick check passed. This counts towards your Pathway step." : "Read the explanations above, then try again. You need all of them right."}</div>
          <button className="btn sm" onClick={() => { setPicks({}); setRound(round + 1); }}><RotateCcw size={14} /> Try again</button>
        </div>
      )}
      {passed(st, s) && answered < s.quiz.length && <div className="notice ok small">You've already passed this quick check. Practise again any time.</div>}
    </div>
  );
}

function CoreStart({ s, next }) {
  const [open, setOpen] = useState(false);
  const deck = useMemo(() => coreDeck(s), [s]);
  return (
    <>
      <div className="lesson-start" style={{ marginTop: 0, marginBottom: 14 }}>
        <span style={{ fontSize: "2rem" }} aria-hidden="true">📖</span>
        <div className="grow"><b>Start skill {s.n}: {s.title}</b><div className="small">Short cards, then a 3-question quiz · about 4 min</div></div>
        <button className="btn" onClick={() => setOpen(true)}><Play size={16} /> Start</button>
      </div>
      {open && <LessonPlayer deck={deck} onClose={() => setOpen(false)}
        onFinish={({ right, total }) => total && savePath(s.id, { score: right / total, at: Date.now() })}
        nextHref={next ? `#/core/${next.n}` : "#/core"} nextLabel={next ? `Next skill: ${next.title}` : "Back to the checklist"} />}
    </>
  );
}

function SkillPage({ s, st, locks }) {
  const i = CORE.indexOf(s);
  if (!locks.coreOpen(s.n)) {
    const b = CORE[i - 1];
    return (
      <div className="page narrow">
        <Locked title={`Skill ${s.n}: ${s.title} is locked`} reason={`Core skills open one at a time. Pass the quick check for skill ${b.n}, "${b.title}", first. Or follow your Pathway: it opens each skill when you need it.`} href={`#/core/${b.n}`} action={`Go to skill ${b.n}`} />
        <div style={{ marginTop: 14 }}><ContinueCard title="Or continue your path" /></div>
      </div>
    );
  }
  const prev = CORE[i - 1], next = CORE[i + 1];
  const step = stepById[s.step];
  const r = rating(st, s);
  const deep = coreLesson(s.n);
  return (
    <div className="page narrow">
      <CoreStart s={s} next={next} />
      <a href="#/core" className="btn ghost sm"><ArrowLeft size={16} /> All 30 skills</a>
      <div className="eyebrow" style={{ marginTop: 12 }}>Group {s.group} · Skill {s.n} of 30 · Pathway Step {step.number}: {step.name}</div>
      <h1 style={{ fontSize: "2rem", marginTop: 6 }}>{s.title}</h1>
      <div style={{ marginTop: 16 }}>
        <LectureVideos lectureKey={`core:${s.n}`} />
        <LessonVideo key={s.id} title={`Video lesson: ${s.title}`} slides={deep ? deepSlides(s.title, s.def, deep.lesson) : lessonSlides({
          title: s.title, summary: s.def,
          sections: [
            { title: "In simple words", blocks: [{ t: "list", x: s.simple }] },
            { title: "In a real task", blocks: [{ t: "p", x: s.example }] },
            { title: "Common mistakes", blocks: [{ t: "warn", x: s.mistakes.join(" ") }] },
          ],
        })} />
      </div>

      {deep ? (
        <>
          {deep.shared && <div className="notice small" style={{ marginTop: 16 }}>This core skill is taught in full in the lesson <a href={`#/skill/${deep.shared}`}>{moduleById[deep.shared]?.title}</a>. Here's that lesson; its tasks are on the lesson page.</div>}
          <DeepLesson lesson={deep.lesson} diagram={deep.diagram} />
          <details className="dl-extra"><summary>The short version</summary>
      <div className="card stack" style={{ marginTop: 16 }}>
          <div className="lbl">What the skill means</div>
          <p className="core-def">{s.def}</p>
          <div className="row wrap" style={{ gap: 8 }}>
            <button className="btn sm" onClick={() => speak(`${s.title}. ${s.def}`)}><Volume2 size={15} /> Read aloud</button>
            <button className="btn sm" onClick={() => openExplain(s.def)}><Lightbulb size={15} /> Explain with AI</button>
          </div>
        </div>
  
        <div style={{ marginTop: 14 }}><LessonPhoto theme={matchTheme(s.title, `${s.def} ${s.example}`)} title={s.title} seed={s.title} height={190} /></div>
        <div className="card" style={{ marginTop: 14 }}>
          <div className="row"><h2 className="grow h3like">Line by line, in simple words</h2><button className="btn sm ghost" onClick={() => speak(s.simple.join(" "))}><Volume2 size={15} /> Read all</button></div>
          <ol className="simple-lines">{s.simple.map((l, k) => <li key={k}>{l}</li>)}</ol>
        </div>
  
        <div className="grid g2" style={{ marginTop: 14 }}>
          <div className="card"><div className="lbl">What it looks like in a task</div><p style={{ margin: "6px 0 0", whiteSpace: "pre-wrap" }}>{s.example}</p></div>
          <div className="card"><div className="lbl">Common mistakes</div><ul style={{ margin: "6px 0 0", paddingLeft: 20 }}>{s.mistakes.map((m, k) => <li key={k}>{m}</li>)}</ul></div>
        </div>
  
        <div style={{ marginTop: 14 }}><SimpleExample theme={matchTheme(s.title, `${s.def} ${s.example}`)} title={s.title} text={`${s.def}\n${s.example}`} /></div>
            </details>
        </>
      ) : (<>
      <div className="card stack" style={{ marginTop: 16 }}>
        <div className="lbl">What the skill means</div>
        <p className="core-def">{s.def}</p>
        <div className="row wrap" style={{ gap: 8 }}>
          <button className="btn sm" onClick={() => speak(`${s.title}. ${s.def}`)}><Volume2 size={15} /> Read aloud</button>
          <button className="btn sm" onClick={() => openExplain(s.def)}><Lightbulb size={15} /> Explain with AI</button>
        </div>
      </div>

      <div style={{ marginTop: 14 }}><LessonPhoto theme={matchTheme(s.title, `${s.def} ${s.example}`)} title={s.title} seed={s.title} height={190} /></div>
      <div className="card" style={{ marginTop: 14 }}>
        <div className="row"><h2 className="grow h3like">Line by line, in simple words</h2><button className="btn sm ghost" onClick={() => speak(s.simple.join(" "))}><Volume2 size={15} /> Read all</button></div>
        <ol className="simple-lines">{s.simple.map((l, k) => <li key={k}>{l}</li>)}</ol>
      </div>

      <div className="grid g2" style={{ marginTop: 14 }}>
        <div className="card"><div className="lbl">What it looks like in a task</div><p style={{ margin: "6px 0 0", whiteSpace: "pre-wrap" }}>{s.example}</p></div>
        <div className="card"><div className="lbl">Common mistakes</div><ul style={{ margin: "6px 0 0", paddingLeft: 20 }}>{s.mistakes.map((m, k) => <li key={k}>{m}</li>)}</ul></div>
      </div>

      <div style={{ marginTop: 14 }}><SimpleExample theme={matchTheme(s.title, `${s.def} ${s.example}`)} title={s.title} text={`${s.def}\n${s.example}`} /></div>
      </>)}
      <div className="card" style={{ marginTop: 14 }}>
        <div className="lbl">Practise it here until you're confident</div>
        <div className="chips" style={{ marginTop: 8 }}>{s.practise.map(([label, href]) => <a key={href} href={href} className="pick">{label} →</a>)}</div>
      </div>

      <h2 style={{ marginTop: 28 }}>Quick check</h2>
      <p className="muted" style={{ margin: "4px 0 12px" }}>Two questions. Every answer is explained, the right one and the wrong ones.</p>
      <QuickCheck s={s} st={st} />

      <div className="card" style={{ marginTop: 20 }}>
        <div className="row wrap"><b className="grow" style={{ minWidth: 200 }}>How confident are you in this skill?</b><RateButtons s={s} st={st} /></div>
        {r === "confident" && !passed(st, s) && <div className="notice small" style={{ marginTop: 10 }}>Pass the quick check first. The guide says: do not claim a skill you cannot demonstrate.</div>}
      </div>

      <div className="row" style={{ marginTop: 20 }}>
        {prev && <a className="btn ghost" href={`#/core/${prev.n}`}><ArrowLeft size={16} /> {prev.n}. {prev.title}</a>}
        <span className="grow" />
        {next ? (passed(st, s) || locks.coreOpen(next.n)
          ? <a className="btn primary" href={`#/core/${next.n}`}>{next.n}. {next.title} <ArrowRight size={16} /></a>
          : <span className="btn locked-next" title="Pass this quick check to unlock the next skill"><Lock size={15} /> {next.n}. {next.title}</span>)
          : <a className="btn primary" href="#/core">Back to the checklist</a>}
      </div>
    </div>
  );
}

export default function Core({ route }) {
  const st = useStore();
  const locks = useLocks();
  const s = route[1] && coreById[`core-${route[1]}`];
  return s ? <SkillPage key={s.id} s={s} st={st} locks={locks} /> : <Overview st={st} locks={locks} />;
}
