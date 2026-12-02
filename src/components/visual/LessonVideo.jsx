// Narrated video lesson: colour slides built from the lesson, points appearing as they're
// spoken, captions, speed control and full screen. Uses the device's voice (works offline).
import { useEffect, useMemo, useRef, useState } from "react";
import { Play, Pause, SkipBack, ChevronLeft, ChevronRight, Volume2, VolumeX, Maximize, Captions, Film, X, Check, Lightbulb, AlertTriangle, Star, Sparkles, UserRound } from "lucide-react";
import ConceptArt from "./ConceptArt.jsx";
import Teacher, { PRESENTERS } from "./Teacher.jsx";
import { speak, stopSpeaking, preloadSpeech, speechLevel, isSpeaking } from "../Walkthrough.jsx";
import { highlight } from "../../lib/highlight.js";

const SPEEDS = [0.75, 1, 1.25];

// One cartoon scene per slide: a whiteboard whose layout depends on what's being taught.
const kindOf = (s) => s.kind === "points" && s.points.some((p) => p.includes(" → ")) ? "mistakes" : s.kind === "points" ? (/method|step/i.test(s.title) ? "steps" : /mistake/i.test(s.title) ? "mistakes" : /cheat|recap/i.test(s.title) ? "recap" : /why/i.test(s.title) ? "why" : /example/i.test(s.title) ? "example" : "points") : s.kind;
function Scene({ s, i, shown, k, playing }) {
  const kind = kindOf(s);
  const strip = (p) => p.replace(/^\d+\.\s*/, "").replace(/^✓\s*/, "");
  return (
    <div className={`xp-stage k-${kind}`} key={i}>
      <div className="xp-board">
        <div className="xp-board-h"><span className="xp-tag">{{ title: "Lesson", hook: "Today\u2019s lesson", terms: "Key words", demo: "Worked example", quiz: "Quick check", tip: "Pro tip", warn: "Careful!", code: "In code", example: "Example", recap: "Recap", steps: "The method", mistakes: "Mistakes → fixes", why: "Why it matters" }[kind] || "The big idea"}</span><p className="xp-h">{s.title}</p></div>
        {kind === "hook" && <div className="xp-hook"><p className="xp-hook-sum">{s.points[0]}</p><ol>{s.points.slice(1).map((p, n) => <li key={n} className={`${n + 1 < shown ? "in" : ""}${playing && n + 1 === k ? " now" : ""}`}><b>{n + 1}</b>{p}</li>)}</ol></div>}
        {kind === "terms" && <div className="xp-terms">{s.items.map(([t, d], n) => <div key={n} className={`xp-term${n < shown ? " in flip" : ""}${playing && n === k ? " now" : ""}`}><div className="xp-term-in"><b>{t}</b><span>{d}</span></div></div>)}</div>}
        {kind === "demo" && <div className="xp-demo">{s.items.map((x, n) => x.t === "part" ? <div key={n} className={`xp-part${n < shown ? " in" : ""}${playing && n === k ? " now" : ""}`}><span>{x.l}</span><p>{x.x}</p></div>
          : x.t === "score" ? <div key={n} className={`xp-score${n < shown ? " in" : ""}${playing && n === k ? " now" : ""}`}><span className="xp-score-l">{x.l}</span><span className="xp-score-bar"><i style={{ width: n < shown ? `${(x.n / 5) * 100}%` : 0, background: x.n >= 4 ? "#16A34A" : x.n >= 3 ? "#F59E0B" : "#DC2626" }} /></span><b>{x.n}/5</b></div>
          : <div key={n} className={`xp-verdict${n < shown ? " in" : ""}`}><Check size={16} /> {x.x}</div>)}</div>}
        {kind === "quiz" && <div className="xp-quiz">{s.items.map((x, n) => n < 2 ? <div key={n} className={`xp-opt${n < shown ? " in" : ""}${n === 1 && shown > 2 ? " right" : ""}${n === 0 && shown > 2 ? " wrong" : ""}`}><b>{x.l}</b><p>{x.x}</p>{n === 1 && shown > 2 && <Check size={20} className="xp-mark" />}{n === 0 && shown > 2 && <X size={20} className="xp-mark" />}</div> : <div key={n} className={`xp-answer${n < shown ? " in" : ""}`}>{playing && shown === 2 ? null : <><Lightbulb size={16} /> {x.x}</>}</div>)}{playing && shown === 2 && <div className="xp-think">🤔 Pause and think…</div>}</div>}
        {kind === "title" && <div className="xp-title-art"><ConceptArt theme={s.theme} compact pip={false} /><p>{s.points[0]}</p></div>}
        {kind === "code" && <pre className="lvideo-code"><code dangerouslySetInnerHTML={{ __html: highlight(s.code) }} /></pre>}
        {kind === "steps" && <ol className="xp-steps">{s.points.map((p, n) => { const [h, ...r] = strip(p).split(": "); return <li key={n} className={`${n < shown ? "in" : ""}${playing && n === k ? " now" : ""}`}><b>{(p.match(/^(\d+)\./) || [])[1] || n + 1}</b><span><strong>{h}</strong>{r.length ? <em>{r.join(": ")}</em> : null}</span></li>; })}</ol>}
        {kind === "mistakes" && <div className="xp-mist">{s.points.map((p, n) => { const [m, f] = p.split(" → "); return <div key={n} className={`xp-mrow${n < shown ? " in" : ""}${playing && n === k ? " now" : ""}`}><span className="bad"><X size={16} /> {m}</span>{f && <span className="good"><Check size={16} /> {f}</span>}</div>; })}</div>}
        {(kind === "tip" || kind === "warn") && <div className={`xp-note ${kind}`}>{kind === "tip" ? <Lightbulb size={34} /> : <AlertTriangle size={34} />}<div>{s.points.map((p, n) => <p key={n} className={n < shown ? "in" : ""}>{p}</p>)}</div></div>}
        {kind === "example" && <div className="xp-chat">{s.points.map((p, n) => <div key={n} className={`xp-msg${n % 2 ? " r" : ""}${n < shown ? " in" : ""}${playing && n === k ? " now" : ""}`}>{p}</div>)}</div>}
        {kind === "recap" && <ul className="xp-check">{s.points.map((p, n) => <li key={n} className={n < shown ? "in" : ""}><span><Check size={15} /></span>{strip(p)}</li>)}</ul>}
        {(kind === "points" || kind === "why") && <ul className="xp-cards">{s.points.map((p, n) => <li key={n} className={`${n < shown ? "in" : ""}${playing && n === k ? " now" : ""}`}><span className="xp-ico">{kind === "why" ? <Star size={16} /> : <Sparkles size={16} />}</span>{p}</li>)}</ul>}
      </div>
    </div>
  );
}


export default function LessonVideo({ slides, title = "Video lesson" }) {
  const [i, setI] = useState(0);
  const [k, setK] = useState(-1); // which line is being spoken (-1 = the title)
  const [playing, setPlaying] = useState(false);
  const [voice, setVoice] = useState(true);
  const [cc, setCc] = useState(true);
  const [speed, setSpeed] = useState(1);
  const [started, setStarted] = useState(false);
  const box = useRef(null);
  const presenter = useRef(null);
  const [who, setWho] = useState(() => { try { return localStorage.getItem("ata-presenter") || "ada"; } catch { return "ada"; } });
  const P = PRESENTERS.find((x) => x.id === who) || PRESENTERS[0];
  const switchWho = () => { const n = PRESENTERS[(PRESENTERS.indexOf(P) + 1) % PRESENTERS.length].id; setWho(n); try { localStorage.setItem("ata-presenter", n); } catch { /* ignore */ } stopSpeaking(); };
  // Mouth follows the real voice loudness (cloud voice) or a natural talking rhythm (device voice).
  useEffect(() => {
    let raf, m = 0;
    const tick = () => {
      const lvl = speechLevel();
      const target = lvl >= 0 ? lvl : isSpeaking() ? 0.25 + 0.45 * Math.abs(Math.sin(performance.now() / 85)) * (0.6 + 0.4 * Math.sin(performance.now() / 410)) : 0;
      m += (target - m) * 0.45;
      presenter.current?.style.setProperty("--mouth", Math.max(0, m).toFixed(3));
      raf = requestAnimationFrame(tick);
    };
    tick();
    return () => cancelAnimationFrame(raf);
  }, []);
  const timer = useRef(null);
  const s = slides[i];
  const queue = useMemo(() => [s.sayTitle || s.title, ...(s.say || s.points)], [s]);

  useEffect(() => {
    clearTimeout(timer.current);
    if (!playing) return undefined;
    const line = queue[k + 1];
    let done = false;
    const next = () => {
      if (done) return;
      done = true;
      if (k + 1 < queue.length - 1) setK(k + 1);
      else if (i < slides.length - 1) timer.current = setTimeout(() => { setI(i + 1); setK(-1); }, 700 / speed);
      else { setPlaying(false); setK(queue.length - 2); }
    };
    const wait = Math.max(1800, line.length * 75) / speed;
    preloadSpeech([...queue.slice(k + 2), ...(slides[i + 1] ? [slides[i + 1].sayTitle || slides[i + 1].title] : [])], P.voice);
    if (voice) { speak(line, () => setTimeout(next, 250), 0.95 * speed, P.voice); timer.current = setTimeout(next, wait + 4000); }
    else timer.current = setTimeout(next, wait);
    return () => { clearTimeout(timer.current); done = true; };
  }, [playing, i, k, voice, speed, who]); // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => () => { clearTimeout(timer.current); stopSpeaking(); }, []);
  // keep the item being explained in view on the board
  useEffect(() => {
    const el = box.current?.querySelector(".xp-board .now") || [...(box.current?.querySelectorAll(".xp-board .in") || [])].pop();
    const sc = el?.closest(".xp-demo, .xp-cards, .xp-steps, .xp-mist, .xp-terms, .xp-chat, .xp-quiz");
    if (el && sc && sc.scrollHeight > sc.clientHeight) sc.scrollTo({ top: Math.max(0, el.offsetTop - sc.offsetTop - sc.clientHeight / 3), behavior: "smooth" });
  }, [i, k]);

  const goto = (n) => { stopSpeaking(); setI(Math.max(0, Math.min(slides.length - 1, n))); setK(-1); };
  const toggle = () => { if (playing) { stopSpeaking(); setPlaying(false); } else { setStarted(true); if (k >= queue.length - 2 && i === slides.length - 1) { setI(0); setK(-1); } setPlaying(true); } };
  const shown = playing ? Math.max(0, k + 1) : s.points.length; // points visible so far (all of them when paused)
  const caption = k < 0 ? (s.sayTitle || s.title) : (s.say?.[k] ?? s.points[k]);
  const [c1, c2] = s.theme.colors;

  return (
    <div className="lvideo" ref={box} aria-label={title}>
      <div className="lvideo-screen" style={{ "--c1": c1, "--c2": c2 }}>
        <div className="xvideo-progress">{slides.map((_, n) => <i key={n} className={n < i ? "done" : n === i ? "on" : ""} />)}</div>
        <Scene s={s} i={i} shown={shown} k={k} playing={playing} />
        <div ref={presenter} className={`xp-presenter${playing ? " talking" : ""}`} aria-hidden="true">
          {cc && (playing || started) && caption && <div className="xp-bubble" key={`${i}-${k}`}>{caption}</div>}
          <Teacher size={150} variant={P.id} />
          <span className="xp-shadow" />
        </div>

        {!started && (
          <button className="lvideo-big" onClick={toggle} aria-label="Play the video lesson"><span className="lvideo-big-kind">Video lesson · {slides.length} parts</span><strong className="lvideo-big-title">{(title || "").replace(/^Video lesson:\s*/, "")}</strong><Play size={34} /><span>Watch now</span></button>
        )}
      </div>
      <div className="walk-controls">
        <button className="icon-btn" onClick={() => { goto(0); setPlaying(false); }} aria-label="Restart"><SkipBack size={17} /></button>
        <button className="icon-btn" onClick={() => goto(i - 1)} aria-label="Previous slide"><ChevronLeft size={18} /></button>
        <button className="btn primary play-btn" onClick={toggle}>{playing ? <><Pause size={16} /> Pause</> : <><Play size={16} /> {started ? "Continue" : "Play"}</>}</button>
        <button className="icon-btn" onClick={() => goto(i + 1)} aria-label="Next slide"><ChevronRight size={18} /></button>
        <span className="faint small grow"><Film size={13} style={{ verticalAlign: -2 }} /> {i + 1} / {slides.length}</span>
        <button className="btn sm ghost lv-who" onClick={switchWho} aria-label={`Teacher: ${P.name}. Switch teacher`} title="Switch teacher"><UserRound size={15} /> {P.name}</button>
        <button className="btn sm ghost" onClick={() => setSpeed(SPEEDS[(SPEEDS.indexOf(speed) + 1) % SPEEDS.length])} aria-label="Change speed">{speed}×</button>
        <button className={`icon-btn ${cc ? "on" : ""}`} onClick={() => setCc(!cc)} aria-label={cc ? "Hide captions" : "Show captions"}><Captions size={17} /></button>
        <button className={`icon-btn ${voice ? "on" : ""}`} onClick={() => { setVoice(!voice); stopSpeaking(); }} aria-label={voice ? "Turn voice off" : "Turn voice on"}>{voice ? <Volume2 size={17} /> : <VolumeX size={17} />}</button>
        <button className="icon-btn" onClick={() => (document.fullscreenElement ? document.exitFullscreen() : box.current?.requestFullscreen?.())} aria-label="Full screen"><Maximize size={16} /></button>
      </div>
    </div>
  );
}
