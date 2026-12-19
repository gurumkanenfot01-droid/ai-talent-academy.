// Focused, card-by-card lesson player: one idea per screen, quick checks, a final quiz.
import { useEffect, useMemo, useState } from "react";
import { X, ChevronLeft, CheckCircle2, XCircle, Volume2, Lightbulb, RotateCcw, ArrowRight, Trophy, AlertTriangle, Sparkles } from "lucide-react";
import LessonPhoto from "../visual/LessonPhoto.jsx";
import Illustration from "../Illustrations.jsx";
import Flowchart from "../Flowchart.jsx";
import Pip from "../Pip.jsx";
import Rich from "../Rich.jsx";
import { highlight } from "../../lib/highlight.js";
import { speak, stopSpeaking } from "../Walkthrough.jsx";
import { openExplain } from "../ai/bus.js";
import { useBackClose } from "../../lib/history.js";

const LETTERS = "ABCDEFGH";
const textOf = (c) => [c.title, ...(c.parts || []).map((p) => (Array.isArray(p.x) ? p.x.join(". ") : p.x))].join(". ");

function Question({ q, picked, onPick, label, exam }) {
  if (exam) return <ExamQuestion q={q} picked={picked} onPick={onPick} label={label} />;
  const done = picked !== undefined;
  return (
    <div className="lp-q">
      <div className="lp-qtag">{label}</div>
      <h2 className="lp-qtitle"><Rich text={q.q} /></h2>
      {q.context && <div className="lp-context"><Rich text={q.context} /></div>}
      <div className="lp-opts">
        {q.options.map((o, i) => {
          const right = i === q.answer, chosen = i === picked;
          return (
            <button key={i} className={`lp-opt${done && right ? " right" : ""}${done && chosen && !right ? " wrong" : ""}${done && !chosen && !right ? " dim" : ""}`} disabled={done} onClick={() => onPick(i)}>
              <span className="lp-letter">{done && right ? <CheckCircle2 size={18} /> : done && chosen ? <XCircle size={18} /> : LETTERS[i]}</span>
              <span className="grow"><Rich text={o} />{done && q.whyEach?.[i] && <span className={`lp-why${right ? " ok" : chosen ? " bad" : ""}`}><b>{right ? "Correct answer: " : chosen ? "Why your answer is wrong: " : "Why not this: "}</b>{String(q.whyEach[i]).replace(/^(Why (not )?[^:]{1,40}:\s*)/, "")}</span>}</span>
            </button>
          );
        })}
      </div>
      {done && !q.whyEach && q.why && <div className={`lp-feedback ${picked === q.answer ? "ok" : "bad"}`}>
        <b>{picked === q.answer ? "Correct! " : `Not quite. The answer is ${LETTERS[q.answer]}. `}</b><Rich text={q.why} />
      </div>}
      {done && q.whyEach && <div className={`lp-feedback ${picked === q.answer ? "ok" : "bad"}`}><b>{picked === q.answer ? "Correct!" : `Not quite. The answer is ${LETTERS[q.answer]}.`}</b></div>}
    </div>
  );
}

// Assessment mode: pick an answer (you can change it), no right/wrong until the end.
function ExamQuestion({ q, picked, onPick, label }) {
  return (
    <div className="lp-q">
      <div className="lp-qtag">{label}</div>
      <h2 className="lp-qtitle"><Rich text={q.q} /></h2>
      {q.context && <div className="lp-context"><Rich text={q.context} /></div>}
      <div className="lp-opts">
        {q.options.map((o, i) => (
          <button key={i} className={`lp-opt${picked === i ? " chosen" : ""}`} onClick={() => onPick(i)}>
            <span className="lp-letter">{LETTERS[i]}</span><span className="grow"><Rich text={o} /></span>
          </button>
        ))}
      </div>
    </div>
  );
}

const mmss = (s) => `${Math.floor(s / 60)}:${String(s % 60).padStart(2, "0")}`;

export default function LessonPlayer({ deck, onClose, onAnswer, onFinish, nextHref, nextLabel, onPractice, onRetake }) {
  const [i, setI] = useState(0);
  const [picks, setPicks] = useState({}); // card index -> option
  const [retry, setRetry] = useState(null); // list of quiz card indexes to retry
  const cards = deck.cards;
  useBackClose(true, () => { stopSpeaking(); onClose(); });
  const quizIdx = useMemo(() => cards.map((c, k) => (c.kind === "quiz" ? k : -1)).filter((k) => k >= 0), [cards]);
  const order = retry ? [...retry, cards.length - 1] : cards.map((_, k) => k);
  const pos = order.indexOf(i) === -1 ? 0 : order.indexOf(i);
  const card = cards[i];
  const right = quizIdx.filter((k) => picks[k] === cards[k].question.answer).length;
  const passed = right >= deck.need;
  const exam = !!deck.exam;
  const [left, setLeft] = useState(exam ? deck.exam.minutes * 60 : null);
  const started = exam && (card.kind === "quiz" || card.kind === "result");
  useEffect(() => {
    if (!exam || !started || card.kind === "result") return undefined;
    const t = setInterval(() => setLeft((s) => {
      if (s <= 1) { clearInterval(t); setI(cards.length - 1); return 0; }
      return s - 1;
    }), 1000);
    return () => clearInterval(t);
  }, [started, card.kind === "result"]); // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => {
    document.body.style.overflow = "hidden";
    const key = (e) => { if (e.key === "Escape") close(); };
    addEventListener("keydown", key);
    return () => { document.body.style.overflow = ""; removeEventListener("keydown", key); stopSpeaking(); };
  }, []); // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => { stopSpeaking(); document.querySelector(".lp-body")?.scrollTo(0, 0); }, [i]);
  useEffect(() => { if (card.kind === "result") onFinish?.({ right, total: quizIdx.length, passed: quizIdx.length ? passed : true }); }, [i]); // eslint-disable-line react-hooks/exhaustive-deps

  const close = () => { stopSpeaking(); onClose(); };
  const isQ = card.kind === "check" || card.kind === "quiz";
  const canGo = !isQ || picks[i] !== undefined || !!deck.exam;
  const go = (d) => { const n = order[pos + d]; if (n !== undefined) setI(n); };
  const pick = (opt) => { if (exam) { setPicks({ ...picks, [i]: opt }); return; } setPicks({ ...picks, [i]: opt }); onAnswer?.(card.question, opt === card.question.answer); };
  const progress = (pos + 1) / order.length;

  let body;
  if (card.kind === "intro") body = (
    <div className="lp-intro">
      <div className="lp-meta">{card.meta}</div>
      <div className="lp-hero"><LessonPhoto theme={card.theme || { id: "default", hero: "📘", around: ["💡", "⭐", "✅"], colors: ["#99F6E4", "#0E8C83"], label: "Lesson" }} seed={card.title} compact /></div>
      <h1>{card.title}</h1>
      {card.learn?.length > 0 && <><div className="lp-sub">In this lesson you'll learn</div><ul>{card.learn.map((l, k) => <li key={k}>{l}</li>)}</ul></>}
    </div>
  );
  else if (card.kind === "content" || card.kind === "example" || card.kind === "tip" || card.kind === "warn") body = (
    <div className={`lp-card ${card.kind}`}>
      {card.photo && <div className="lp-hero"><LessonPhoto theme={card.theme} seed={card.title} compact /></div>}
      <h2 className="lp-title"><span className="lp-emoji">{card.kind === "tip" ? "💡" : card.kind === "warn" ? "⚠️" : card.kind === "example" ? "🌍" : card.theme?.hero}</span>{card.title}</h2>
      <div className="lp-text">{card.parts.map((p, k) => p.t === "list" ? <ul key={k}>{p.x.map((x, j) => <li key={j}><Rich text={x} /></li>)}</ul> : <p key={k}><Rich text={p.x} /></p>)}</div>
      <div className="lp-tools">
        <button className="chip-btn" onClick={() => speak(textOf(card))}><Volume2 size={15} /> Read aloud</button>
        <button className="chip-btn" onClick={() => openExplain(card.parts.map((p) => (Array.isArray(p.x) ? p.x.join("\n") : p.x)).join("\n"))}><Lightbulb size={15} /> Explain simply</button>
      </div>
    </div>
  );
  else if (card.kind === "code") body = (
    <div className="lp-card">
      <h2 className="lp-title"><span className="lp-emoji">💻</span>{card.title}: in code</h2>
      <pre className="code-static lp-code"><code dangerouslySetInnerHTML={{ __html: card.lang === "sql" ? card.code.replace(/</g, "&lt;") : highlight(card.code) }} /></pre>
      <div className="lp-tools"><button className="chip-btn" onClick={() => openExplain(card.code, { code: true })}><Lightbulb size={15} /> Explain line by line</button></div>
    </div>
  );
  else if (card.kind === "illus") body = <div className="lp-card"><Illustration name={card.illus.name} caption={card.illus.caption} /></div>;
  else if (card.kind === "flow") body = <div className="lp-card"><Flowchart title={card.flow.title} steps={card.flow.steps} note={card.flow.note} /></div>;
  else if (card.kind === "check") body = <Question q={card.question} picked={picks[i]} onPick={pick} label="Quick check" />;
  else if (card.kind === "quiz-intro") body = (
    <div className="lp-center"><Pip size={110} mood="point" /><h1>{exam ? "Ready?" : "Quiz time"}</h1><p className="muted">{exam ? `${card.count} questions in ${deck.exam.minutes} minutes. Get ${card.need} or more right to pass. You'll see the answers at the end.` : `${card.count} questions. Get ${card.need} or more right to pass. There's no limit on tries.`}</p></div>
  );
  else if (card.kind === "quiz") body = <Question q={card.question} picked={picks[i]} onPick={pick} exam={exam} label={`${exam ? "Question" : "Quiz"} · ${card.n} of ${card.of}`} />;
  else body = (
    <div className="lp-center">
      <Pip size={120} mood={passed || !quizIdx.length ? "wow" : "oops"} />
      {quizIdx.length ? <>
        <h1>{passed ? "Passed! 🎉" : "Not passed yet"}</h1>
        <p className="muted">{right} of {quizIdx.length} right{passed ? "" : ` · you need ${deck.need}`}</p>
        <p className="small muted">{exam ? (left === 0 ? "Time ran out. Unanswered questions count as wrong." : `Finished with ${mmss(left)} to spare.`) : passed ? "Great work. Your result has been saved." : "Your right answers count already. There is no limit on tries."}</p>
        {exam && <div className="lp-review">{quizIdx.map((k, n) => {
          const qq = cards[k].question, ok = picks[k] === qq.answer;
          return (
            <details key={k} className={`lp-rev ${ok ? "ok" : "bad"}`}>
              <summary>{ok ? <CheckCircle2 size={16} /> : <XCircle size={16} />}<span className="grow">{n + 1}. <Rich text={qq.q} /></span></summary>
              {qq.context && <div className="lp-context small"><Rich text={qq.context} /></div>}
              <p className="small"><b>Your answer:</b> {picks[k] === undefined ? "No answer" : <Rich text={qq.options[picks[k]]} />}</p>
              {!ok && <p className="small"><b>Correct:</b> <Rich text={qq.options[qq.answer]} /></p>}
              {!ok && picks[k] !== undefined && qq.whyEach?.[picks[k]] && <p className="small"><b>Why your answer is wrong:</b> <Rich text={qq.whyEach[picks[k]]} /></p>}
              {(qq.whyEach?.[qq.answer] || qq.why) && <p className="small muted"><b>Why the correct answer is right:</b> <Rich text={qq.whyEach?.[qq.answer] || qq.why} /></p>}
              {qq.whyEach && <details className="lp-rev-all"><summary className="small">Explain every option</summary><ul className="small">{qq.options.map((o, j) => <li key={j}><b>{LETTERS[j]}.</b> <Rich text={o} /> — {qq.whyEach[j]}</li>)}</ul></details>}
            </details>
          );
        })}</div>}
      </> : <><h1>Lesson complete! 🎉</h1><p className="muted">Nice work. Keep going.</p></>}
    </div>
  );

  const missed = quizIdx.filter((k) => picks[k] !== cards[k].question.answer);
  const footer = card.kind === "result" ? (
    <div className="lp-foot col">
      {exam && onRetake && <button className="btn primary lp-cta" onClick={onRetake}><RotateCcw size={16} /> Take a new set of questions</button>}
      {exam && <button className="btn ghost lp-cta" onClick={close}>Close</button>}
      {!exam && quizIdx.length > 0 && !passed && <button className="btn primary lp-cta" onClick={() => { const p = { ...picks }; missed.forEach((k) => delete p[k]); setPicks(p); setRetry(missed); setI(missed[0]); }}><RotateCcw size={16} /> Retry the {missed.length} you missed</button>}
      {passed && nextHref && <a className="btn primary lp-cta" href={nextHref} onClick={close}>{nextLabel || "Next"} <ArrowRight size={16} /></a>}
      {!exam && onPractice && <button className="btn lp-cta" onClick={() => { close(); onPractice(); }}><Sparkles size={16} /> Practice tasks for this lesson</button>}
      {!exam && <button className="btn ghost lp-cta" onClick={() => { setRetry(null); setI(0); }}>Review lesson</button>}
      {!exam && !nextHref && passed && <button className="btn ghost lp-cta" onClick={close}>Close</button>}
    </div>
  ) : (
    <div className="lp-foot">
      <button className="icon-btn lp-back" onClick={() => go(-1)} disabled={pos === 0} aria-label="Back"><ChevronLeft size={20} /></button>
      <button className="btn primary lp-cta" disabled={!canGo} onClick={() => go(1)}>{card.kind === "intro" ? "Start" : card.kind === "quiz-intro" ? "Start quiz" : isQ && !canGo ? "Choose an answer" : deck.exam && isQ && picks[i] === undefined ? "Skip for now" : deck.exam && card.n === card.of ? "Finish test" : "Continue"}</button>
    </div>
  );

  return (
    <div className="lp" role="dialog" aria-modal="true" aria-label={deck.cards[0].title}>
      <div className="lp-top">
        <button className="icon-btn sm lp-x" onClick={close} aria-label="Close lesson"><X size={18} /></button>
        <div className="lp-bar"><i style={{ width: `${progress * 100}%` }} /></div>
        {exam && started && card.kind !== "result" ? <span className={`lp-timer${left <= 60 ? " low" : ""}`}>⏱ {mmss(left)}</span> : card.kind === "result" && quizIdx.length > 0 ? <Trophy size={18} color={passed ? "var(--c-amber)" : "var(--faint)"} /> : <span className="lp-count">{pos + 1}/{order.length}</span>}
      </div>
      <div className="lp-body"><div className="lp-inner fadeup" key={i}>{body}</div></div>
      {footer}
    </div>
  );
}

export { AlertTriangle };
