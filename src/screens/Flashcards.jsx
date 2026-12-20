// Flashcards: every key word from the lessons and the introduction, practised with spaced review.
// Cards you know come back less often (box 1 = every day … box 5 = every 2 weeks).
import { useMemo, useState } from "react";
import { Layers, RotateCcw, Check, X, ArrowRight, Shuffle } from "lucide-react";
import { PARTS, PY_PARTS } from "../data/catalog.js";
import { DEEP } from "../data/deep/index.js";
import { GLOSSARY as INTRO_WORDS } from "../data/intro.js";
import { useStore, setKit, getState } from "../lib/store.js";
import Rich from "../components/Rich.jsx";

const GAP = [0, 1, 2, 4, 7, 14]; // days before a card in box n comes back
const DAY = 86400000;
const slug = (s) => s.toLowerCase().replace(/[^a-z0-9]+/g, "-").slice(0, 40);

function buildDecks() {
  const decks = [{ id: "intro", title: "Introduction: AI words", cards: INTRO_WORDS.map(([t, d]) => ({ id: `intro~${slug(t)}`, term: t, meaning: d, from: "Introduction", href: "#/intro/glossary" })) }];
  const fromSkills = (id, title, skills) => {
    const cards = skills.flatMap((s) => (DEEP[s.id]?.terms || []).map(([t, d]) => ({ id: `${s.id}~${slug(t)}`, term: t, meaning: d, from: s.title, href: `#/skill/${s.id}` })));
    if (cards.length) decks.push({ id, title, cards });
  };
  PARTS.forEach((p) => fromSkills(p.id, `Part ${p.number}: ${p.title}`, p.skills));
  fromSkills("python", "Python Programming", PY_PARTS.flatMap((p) => p.skills));
  return decks;
}

function due(box, at, now) { return !box || now - (at || 0) >= GAP[box] * DAY; }

export default function Flashcards() {
  const st = useStore();
  const prog = st.kit?.flash || {};
  const decks = useMemo(buildDecks, []);
  const [deckId, setDeckId] = useState(null);
  const [queue, setQueue] = useState([]);
  const [flip, setFlip] = useState(false);
  const [done, setDone] = useState({ right: 0, wrong: 0 });
  const now = Date.now();

  const stats = (d) => {
    const known = d.cards.filter((c) => (prog[c.id]?.b || 0) >= 4).length;
    const toDo = d.cards.filter((c) => due(prog[c.id]?.b, prog[c.id]?.t, now)).length;
    return { known, toDo };
  };
  const start = (d, all = false) => {
    const list = d.cards.filter((c) => all || due(prog[c.id]?.b, prog[c.id]?.t, now));
    const mixed = [...list].sort(() => Math.random() - 0.5).slice(0, 20);
    setDeckId(d.id); setQueue(mixed); setFlip(false); setDone({ right: 0, wrong: 0 });
  };
  const answer = (ok) => {
    const c = queue[0];
    const cur = getState().kit?.flash || {};
    const b = ok ? Math.min(5, (cur[c.id]?.b || 0) + 1) : 1;
    setKit("flash", { ...cur, [c.id]: { b, t: Date.now() } });
    setDone((x) => ({ right: x.right + (ok ? 1 : 0), wrong: x.wrong + (ok ? 0 : 1) }));
    // a missed card comes back once more at the end of this round
    setQueue((q) => (ok ? q.slice(1) : [...q.slice(1), c]));
    setFlip(false);
  };

  const deck = decks.find((d) => d.id === deckId);
  if (deck) {
    const c = queue[0];
    return (
      <div className="page narrow fc">
        <button className="btn sm ghost" onClick={() => setDeckId(null)}>← All decks</button>
        <h1 style={{ fontSize: "1.4rem", margin: "10px 0 4px" }}>{deck.title}</h1>
        {c ? (
          <>
            <p className="muted small">{queue.length} card{queue.length === 1 ? "" : "s"} left · ✓ {done.right} · ✗ {done.wrong}</p>
            <button className={`fc-card${flip ? " flipped" : ""}`} onClick={() => setFlip(!flip)} aria-label={flip ? "Show the word" : "Show the meaning"}>
              {!flip ? <><span className="fc-hint">What does this mean?</span><b className="fc-term">{c.term}</b><span className="fc-hint">Tap to see the meaning</span></>
                : <><b className="fc-term sm">{c.term}</b><span className="fc-meaning"><Rich text={c.meaning} /></span><span className="fc-from">From: {c.from}</span></>}
            </button>
            {flip ? (
              <div className="fc-btns">
                <button className="btn" onClick={() => answer(false)}><X size={16} /> Didn't know</button>
                <button className="btn primary" onClick={() => answer(true)}><Check size={16} /> I knew it</button>
              </div>
            ) : <p className="faint small" style={{ textAlign: "center" }}>Say the meaning out loud first, then tap the card to check.</p>}
          </>
        ) : (
          <div className="card fc-end">
            <h2>Round finished 🎉</h2>
            <p>You knew {done.right} and missed {done.wrong}. Missed words come back tomorrow; words you know come back later and later.</p>
            <div className="row" style={{ gap: 8, flexWrap: "wrap" }}>
              <button className="btn primary" onClick={() => start(deck, true)}><Shuffle size={16} /> Another round (any cards)</button>
              <button className="btn" onClick={() => setDeckId(null)}>Choose another deck</button>
            </div>
          </div>
        )}
      </div>
    );
  }

  const total = decks.reduce((n, d) => n + d.cards.length, 0);
  const knownAll = decks.reduce((n, d) => n + stats(d).known, 0);
  return (
    <div className="page fc">
      <div className="row" style={{ gap: 10, alignItems: "center" }}><Layers size={26} color="var(--c-violet)" /><h1 style={{ margin: 0 }}>Flashcards</h1></div>
      <p className="muted">{total} key words from every lesson. See the word, say what it means, flip to check. Words you know come back less often; words you miss come back tomorrow. Your progress saves to your account.</p>
      <div className="vl-progress card"><b>{knownAll} of {total} words learned</b><div className="bar"><i style={{ width: `${(knownAll / total) * 100}%` }} /></div></div>
      <div className="grid g2 fc-decks">
        {decks.map((d) => {
          const s = stats(d);
          return (
            <div key={d.id} className="card fc-deck">
              <b>{d.title}</b>
              <span className="small muted">{d.cards.length} words · {s.known} learned · {s.toDo} to review</span>
              <div className="bar"><i style={{ width: `${(s.known / d.cards.length) * 100}%` }} /></div>
              <div className="row" style={{ gap: 8, marginTop: 6 }}>
                {s.toDo ? <button className="btn sm primary" onClick={() => start(d)}>Review {Math.min(20, s.toDo)} <ArrowRight size={14} /></button>
                  : <button className="btn sm" onClick={() => start(d, true)}><RotateCcw size={14} /> Practise anyway</button>}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
