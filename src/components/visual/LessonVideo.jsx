// Narrated video lesson: colour slides built from the lesson, points appearing as they're
// spoken, captions, speed control and full screen. Uses the device's voice (works offline).
import { useEffect, useMemo, useRef, useState } from "react";
import { Play, Pause, SkipBack, ChevronLeft, ChevronRight, Volume2, VolumeX, Maximize, Captions, Film } from "lucide-react";
import ConceptArt from "./ConceptArt.jsx";
import Pip from "../Pip.jsx";
import { speak, stopSpeaking } from "../Walkthrough.jsx";
import { highlight } from "../../lib/highlight.js";

const SPEEDS = [0.75, 1, 1.25];

export default function LessonVideo({ slides, title = "Video lesson" }) {
  const [i, setI] = useState(0);
  const [k, setK] = useState(-1); // which line is being spoken (-1 = the title)
  const [playing, setPlaying] = useState(false);
  const [voice, setVoice] = useState(true);
  const [cc, setCc] = useState(true);
  const [speed, setSpeed] = useState(1);
  const [started, setStarted] = useState(false);
  const box = useRef(null);
  const timer = useRef(null);
  const s = slides[i];
  const queue = useMemo(() => [s.title, ...s.points], [s]);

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
    if (voice) { speak(line, () => setTimeout(next, 250), 0.95 * speed); timer.current = setTimeout(next, wait + 4000); }
    else timer.current = setTimeout(next, wait);
    return () => { clearTimeout(timer.current); done = true; };
  }, [playing, i, k, voice, speed]); // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => () => { clearTimeout(timer.current); stopSpeaking(); }, []);

  const goto = (n) => { stopSpeaking(); setI(Math.max(0, Math.min(slides.length - 1, n))); setK(-1); };
  const toggle = () => { if (playing) { stopSpeaking(); setPlaying(false); } else { setStarted(true); if (k >= queue.length - 2 && i === slides.length - 1) { setI(0); setK(-1); } setPlaying(true); } };
  const shown = playing || started ? Math.max(0, k + 1) : s.points.length; // points visible so far
  const caption = k < 0 ? s.title : s.points[k];
  const [c1, c2] = s.theme.colors;

  return (
    <div className="lvideo" ref={box} aria-label={title}>
      <div className="lvideo-screen" style={{ "--c1": c1, "--c2": c2 }}>
        <div className="xvideo-progress">{slides.map((_, n) => <i key={n} className={n < i ? "done" : n === i ? "on" : ""} />)}</div>
        <div className={`lvideo-slide ${s.kind}`} key={i}>
          <div className="lvideo-art">
            {s.kind === "code" ? <pre className="lvideo-code"><code dangerouslySetInnerHTML={{ __html: highlight(s.code) }} /></pre>
              : <ConceptArt theme={s.theme} compact pip={false} />}
          </div>
          <div className="lvideo-text">
            <div className="lvideo-kind">{{ title: "Video lesson", tip: "Tip", warn: "Careful", code: "Code", example: "Simple example", recap: "Recap" }[s.kind] || `Part ${i}`}</div>
            <p className="lvideo-h">{s.title}</p>
            <ul>{s.points.map((p, n) => <li key={n} className={`${n < shown ? "in" : ""}${playing && n === k ? " now" : ""}`}>{p}</li>)}</ul>
          </div>
          <div className="lvideo-pip"><Pip size={64} mood={s.pip} /></div>
        </div>
        {cc && (playing || started) && caption && <div className="lvideo-cc">{caption}</div>}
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
        <button className="btn sm ghost" onClick={() => setSpeed(SPEEDS[(SPEEDS.indexOf(speed) + 1) % SPEEDS.length])} aria-label="Change speed">{speed}×</button>
        <button className={`icon-btn ${cc ? "on" : ""}`} onClick={() => setCc(!cc)} aria-label={cc ? "Hide captions" : "Show captions"}><Captions size={17} /></button>
        <button className={`icon-btn ${voice ? "on" : ""}`} onClick={() => { setVoice(!voice); stopSpeaking(); }} aria-label={voice ? "Turn voice off" : "Turn voice on"}>{voice ? <Volume2 size={17} /> : <VolumeX size={17} />}</button>
        <button className="icon-btn" onClick={() => (document.fullscreenElement ? document.exitFullscreen() : box.current?.requestFullscreen?.())} aria-label="Full screen"><Maximize size={16} /></button>
      </div>
    </div>
  );
}
