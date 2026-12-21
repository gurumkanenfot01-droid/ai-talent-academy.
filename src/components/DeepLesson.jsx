import Illustration from "./Illustrations.jsx";
// The full lesson for an AI skill: one clear structure for every lesson, with diagrams and one real photo of the work.
// Content lives in src/data/deep/*.js. Shape of a lesson:
//   what, why[], terms[[term, meaning]], steps[[title, detail]], example{title, task, parts[[label, text]], scores[[dimension, 1-5, reason]], verdict, explain},
//   compare{title, weak, strong, why}, mistakes[[mistake, fix]], tips[[tag, tip]], tryIt{task, context, model, points[]}, cheat[], recap[],
//   plus extras (data/deep/extras*.js): easy, like, story[[emoji, caption]], more[{t, s, weak, strong, why}], tf[[statement, bool, why]]
import { useState } from "react";
import { speak, stopSpeaking } from "./Walkthrough.jsx";
import Diagram from "./Diagram.jsx";
import LessonPhoto from "./visual/LessonPhoto.jsx";
import { Lightbulb, Briefcase, BookA, ListOrdered, FlaskConical, Scale, AlertTriangle, Sparkles, PencilLine, ClipboardList, Flag, Check, X, Eye, Copy, ArrowRight, Smile, Layers, HelpCircle, Volume2, Square } from "lucide-react";

const SECTIONS = [["dl-what", "Plain English"], ["dl-easy", "Easy version"], ["dl-terms", "Key words"], ["dl-steps", "Method"], ["dl-example", "Worked example"], ["dl-more", "More examples"], ["dl-compare", "Weak vs strong"], ["dl-mistakes", "Mistakes"], ["dl-tips", "Pro tips"], ["dl-tf", "True or false"], ["dl-try", "Try it"], ["dl-cheat", "Cheat sheet"]];

function Sec({ id, n, icon: I, title, tone = "learn", children }) {
  return (
    <section id={id} className={`dl-sec tone-${tone}`}>
      <div className="dl-sec-head"><span className="dl-num">{n}</span><span className="dl-sec-ico"><I size={18} /></span><h2>{title}</h2></div>
      {children}
    </section>
  );
}

// Numbered method as a connected flow diagram
function StepsDiagram({ steps }) {
  return (
    <ol className="dl-flow">
      {steps.map(([t, d], i) => (
        <li key={i}><span className="dl-flow-n">{i + 1}</span><div><b>{t}</b><p>{d}</p></div></li>
      ))}
    </ol>
  );
}

// Expert scorecard: one bar per dimension, coloured by score
function Scorecard({ scores }) {
  return (
    <div className="dl-score" role="table" aria-label="Expert scores">
      {scores.map(([dim, s, why]) => (
        <div key={dim} className="dl-score-row" role="row">
          <span className="dl-score-dim" role="cell">{dim}</span>
          <span className="dl-score-bar" role="cell" aria-label={`${s} out of 5`}><i className={`s${s}`} style={{ width: `${s * 20}%` }} /></span>
          <b className="dl-score-n" role="cell">{s}/5</b>
          <span className="dl-score-why" role="cell">{why}</span>
        </div>
      ))}
    </div>
  );
}

function TryIt({ t }) {
  const [text, setText] = useState("");
  const [show, setShow] = useState(false);
  const [ticks, setTicks] = useState({});
  const got = Object.values(ticks).filter(Boolean).length;
  return (
    <div className="dl-try">
      <p className="dl-try-task"><PencilLine size={16} /> {t.task}</p>
      {t.context && <pre className="dl-quote">{t.context}</pre>}
      <label className="small muted" htmlFor={`try-${t.task.length}`}>Your answer</label>
      <textarea id={`try-${t.task.length}`} className="input" rows={4} value={text} onChange={(e) => setText(e.target.value)} placeholder="Write your answer, then compare." />
      {!show ? <button className="btn primary" style={{ width: "fit-content" }} onClick={() => setShow(true)}><Eye size={15} /> Compare with the model answer</button> : (
        <>
          <div className="dl-model"><b>Model answer</b><p>{t.model}</p></div>
          <div className="dl-check"><b>Did your answer…</b>
            {t.points.map((p, i) => <label key={i} className="check"><input type="checkbox" checked={!!ticks[i]} onChange={(e) => setTicks({ ...ticks, [i]: e.target.checked })} /><span>{p}</span></label>)}
            <span className="small muted">{got}/{t.points.length} {got === t.points.length ? "· excellent!" : got >= t.points.length - 1 ? "· nearly there" : "· re-read the method above and try again"}</span>
          </div>
        </>
      )}
    </div>
  );
}


// The easy version: a 4-picture story, an everyday comparison and the idea in very simple words, with a listen button.
function EasyVersion({ L }) {
  const [on, setOn] = useState(false);
  const say = () => { if (on) { stopSpeaking(); setOn(false); return; } setOn(true); speak([L.easy, `Think of it like this. ${L.like || ""}`, ...(L.story || []).map(([, c]) => c)].join(" "), () => setOn(false)); };
  return (
    <>
      {L.story?.length > 0 && (
        <ol className="dl-story" aria-label="The idea as a picture story">
          {L.story.map(([e, c], i) => <li key={i}><span className="dl-story-n">{i + 1}</span><span className="dl-story-pic" aria-hidden="true">{e}</span><p>{c}</p></li>)}
        </ol>
      )}
      {L.like && <div className="dl-like"><Smile size={18} /><p><b>Think of it like this: </b>{L.like}</p></div>}
      <p className="dl-easy">{L.easy}</p>
      <button className="btn sm" onClick={say}>{on ? <><Square size={14} /> Stop</> : <><Volume2 size={14} /> Listen to the easy version</>}</button>
    </>
  );
}

// More worked examples: try to spot the problem in the weak answer first, then reveal the better one.
function MoreExamples({ list }) {
  const [open, setOpen] = useState({});
  return (
    <div className="dl-more">
      {list.map((x, i) => (
        <article key={i} className="dl-more-card">
          <h3><span className="dl-more-n">{i + 1}</span>{x.t}</h3>
          <pre className="dl-quote">{x.s}</pre>
          <div className="dl-weak"><span><X size={15} /> A weak answer</span><p className="dl-pre">{x.weak}</p></div>
          {!open[i] ? <button className="btn sm" onClick={() => setOpen((o) => ({ ...o, [i]: true }))}><Eye size={14} /> What's wrong? Show the better answer</button> : (
            <>
              <div className="dl-strong"><span><Check size={15} /> A strong answer</span><p className="dl-pre">{x.strong}</p></div>
              <p className="dl-note"><Lightbulb size={15} /> {x.why}</p>
            </>
          )}
        </article>
      ))}
    </div>
  );
}

// Quick true-or-false check with the reason shown after each answer.
function TrueFalse({ list }) {
  const [ans, setAns] = useState({});
  const right = list.filter(([, t], i) => ans[i] === t).length, done = Object.keys(ans).length;
  return (
    <div className="dl-tf">
      {list.map(([q, t, why], i) => {
        const a = ans[i], got = a !== undefined;
        return (
          <div key={i} className={`dl-tf-q${got ? (a === t ? " ok" : " no") : ""}`}>
            <p><b>{i + 1}.</b> {q}</p>
            <div className="dl-tf-btns">
              {[true, false].map((v) => <button key={String(v)} className={`btn sm${got && v === t ? " primary" : ""}`} aria-pressed={a === v} disabled={got} onClick={() => setAns((o) => ({ ...o, [i]: v }))}>{v ? "True" : "False"}</button>)}
            </div>
            {got && <p className="dl-tf-why">{a === t ? <Check size={15} /> : <X size={15} />} <b>{a === t ? "Right." : `Not quite: it's ${t ? "true" : "false"}.`}</b> {why}</p>}
          </div>
        );
      })}
      {done === list.length && <p className="small muted"><b>{right}/{list.length}</b> {right === list.length ? "· perfect!" : "· read the reasons above, then try the lesson's practice tasks."} <button className="btn sm" onClick={() => setAns({})}>Try again</button></p>}
    </div>
  );
}

export default function DeepLesson({ lesson: L, diagram, illus, photo }) {
  const [copied, setCopied] = useState(false);
  let n = 0;
  const has = { "dl-what": 1, "dl-easy": L.easy, "dl-more": L.more?.length, "dl-tf": L.tf?.length, "dl-terms": L.terms?.length, "dl-steps": L.steps?.length, "dl-example": L.example, "dl-compare": L.compare, "dl-mistakes": L.mistakes?.length, "dl-tips": L.tips?.length, "dl-try": L.tryIt, "dl-cheat": L.cheat?.length };
  return (
    <div className="dl">
      <nav className="dl-toc" aria-label="In this lesson">
        {SECTIONS.filter(([id]) => has[id]).map(([id, t]) => <a key={id} href={`#${id}`} onClick={(e) => { e.preventDefault(); document.getElementById(id)?.scrollIntoView({ behavior: "smooth", block: "start" }); }}>{t}</a>)}
      </nav>

      <Sec id="dl-what" n={++n} icon={Lightbulb} title="In plain English" tone="learn">
        <p className="dl-lead">{L.what}</p>
        {illus && <Illustration name={illus.name} caption={illus.caption} />}
        {diagram && <Diagram d={diagram} />}
        {L.why?.length > 0 && <div className="dl-why"><b><Briefcase size={15} /> Why platforms pay for this</b><ul>{L.why.map((w, i) => <li key={i}>{w}</li>)}</ul></div>}
      </Sec>

      {L.easy && (
        <Sec id="dl-easy" n={++n} icon={Smile} title="The easy version" tone="learn">
          <EasyVersion L={L} />
        </Sec>
      )}

      {L.terms?.length > 0 && (
        <Sec id="dl-terms" n={++n} icon={BookA} title="Key words" tone="learn">
          <dl className="dl-terms">{L.terms.map(([t, d]) => <div key={t}><dt>{t}</dt><dd>{d}</dd></div>)}</dl>
        </Sec>
      )}

      {L.steps?.length > 0 && (
        <Sec id="dl-steps" n={++n} icon={ListOrdered} title="The method, step by step" tone="practice">
          {photo && <LessonPhoto theme={photo} title={photo.label} seed={L.what?.slice(0, 40)} height={180} />}
          <StepsDiagram steps={L.steps} />
        </Sec>
      )}

      {L.example && (
        <Sec id="dl-example" n={++n} icon={FlaskConical} title={`Worked example: ${L.example.title}`} tone="interview">
          {L.example.task && <p className="small muted" style={{ margin: "0 0 8px" }}><b>The task:</b> {L.example.task}</p>}
          <div className="dl-parts">{L.example.parts.map(([label, text], i) => <div key={i} className="dl-part"><span className="dl-part-label">{label}</span><pre className="dl-quote">{text}</pre></div>)}</div>
          {L.example.scores?.length > 0 && <><b className="dl-sub">How an expert scores it</b><Scorecard scores={L.example.scores} /></>}
          {L.example.verdict && <div className="dl-verdict"><Flag size={16} /><span><b>Verdict: </b>{L.example.verdict}</span></div>}
          {L.example.explain && <div className="dl-model"><b>{L.example.explainLabel || "The written justification"}</b><p>{L.example.explain}</p></div>}
        </Sec>
      )}

      {L.more?.length > 0 && (
        <Sec id="dl-more" n={++n} icon={Layers} title="More examples, step by step" tone="interview">
          <p className="small muted" style={{ margin: "0 0 10px" }}>Read the situation and the weak answer. Spot the problem yourself, then open the better answer.</p>
          <MoreExamples list={L.more} />
        </Sec>
      )}

      {L.compare && (
        <Sec id="dl-compare" n={++n} icon={Scale} title={L.compare.title || "Weak vs strong"} tone="tests">
          <div className="dl-compare">
            <div className="dl-weak"><span><X size={15} /> Weak</span><p>{L.compare.weak}</p></div>
            <div className="dl-strong"><span><Check size={15} /> Strong</span><p>{L.compare.strong}</p></div>
          </div>
          {L.compare.why && <p className="dl-note"><Lightbulb size={15} /> {L.compare.why}</p>}
        </Sec>
      )}

      {L.mistakes?.length > 0 && (
        <Sec id="dl-mistakes" n={++n} icon={AlertTriangle} title="Common mistakes and how to fix them" tone="tests">
          <div className="dl-mistakes">{L.mistakes.map(([m, f], i) => <div key={i} className="dl-mistake"><p className="dl-m"><X size={15} /> {m}</p><p className="dl-f"><ArrowRight size={15} /> {f}</p></div>)}</div>
        </Sec>
      )}

      {L.tips?.length > 0 && (
        <Sec id="dl-tips" n={++n} icon={Sparkles} title="Pro tips" tone="hired">
          <ul className="dl-tips">{L.tips.map(([tag, t], i) => <li key={i}>{tag && <span className="dl-tag">{tag}</span>}<span>{t}</span></li>)}</ul>
        </Sec>
      )}

      {L.tf?.length > 0 && (
        <Sec id="dl-tf" n={++n} icon={HelpCircle} title="Quick check: true or false?" tone="tests">
          <TrueFalse list={L.tf} />
        </Sec>
      )}

      {L.tryIt && (
        <Sec id="dl-try" n={++n} icon={PencilLine} title="Try it yourself" tone="practice">
          <TryIt t={L.tryIt} />
        </Sec>
      )}

      {L.cheat?.length > 0 && (
        <Sec id="dl-cheat" n={++n} icon={ClipboardList} title="Cheat sheet" tone="mission">
          <ul className="dl-cheat">{L.cheat.map((c, i) => <li key={i}><Check size={15} /> {c}</li>)}</ul>
          <button className="btn sm" onClick={() => { navigator.clipboard?.writeText(L.cheat.map((c) => `☐ ${c}`).join("\n")); setCopied(true); setTimeout(() => setCopied(false), 1500); }}>{copied ? <Check size={14} /> : <Copy size={14} />} Copy checklist</button>
          {L.recap?.length > 0 && <div className="dl-recap"><b>Remember</b><ol>{L.recap.map((r, i) => <li key={i}>{r}</li>)}</ol></div>}
        </Sec>
      )}
    </div>
  );
}
