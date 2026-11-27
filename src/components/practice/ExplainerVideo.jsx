import { useEffect, useRef, useState } from "react";
import { Play, Pause, SkipBack, ChevronLeft, ChevronRight, Volume2, VolumeX } from "lucide-react";
import Pip from "../Pip.jsx";
import { speak, stopSpeaking } from "../Walkthrough.jsx";

// A narrated "video lesson": slides with Pip, auto-advancing, read aloud by the device's voice.
export default function ExplainerVideo({ slides, title }) {
  const [i, setI] = useState(0);
  const [playing, setPlaying] = useState(false);
  const [voice, setVoice] = useState(true);
  const timer = useRef(null);
  const s = slides[i];

  useEffect(() => {
    clearTimeout(timer.current);
    if (!playing) return;
    const next = () => { if (i < slides.length - 1) setI(i + 1); else setPlaying(false); };
    if (voice) {
      let done = false;
      const go = () => { if (!done) { done = true; timer.current = setTimeout(next, 600); } };
      speak(`${s.title}. ${s.text}`, go);
      timer.current = setTimeout(go, Math.max(8000, s.text.length * 90));
    } else timer.current = setTimeout(next, Math.max(5000, s.text.length * 55));
    return () => clearTimeout(timer.current);
  }, [playing, i, voice]);
  useEffect(() => () => stopSpeaking(), []);

  const go = (k) => { stopSpeaking(); setI(Math.max(0, Math.min(slides.length - 1, k))); };
  return (
    <div className="xvideo" aria-label={title}>
      <div className="xvideo-screen">
        <div className="xvideo-progress">{slides.map((_, k) => <i key={k} className={k < i ? "done" : k === i ? "on" : ""} />)}</div>
        <div className="xvideo-slide" key={i}>
          <Pip size={96} mood={s.pip} />
          <div>
            <div className="xvideo-title">{s.title}</div>
            <p>{s.text}</p>
          </div>
        </div>
        {!playing && i === 0 && (
          <button className="xvideo-big" onClick={() => setPlaying(true)} aria-label="Play video lesson"><Play size={34} /></button>
        )}
      </div>
      <div className="walk-controls">
        <button className="icon-btn" onClick={() => { go(0); setPlaying(false); }} aria-label="Restart"><SkipBack size={17} /></button>
        <button className="icon-btn" onClick={() => go(i - 1)} aria-label="Previous slide"><ChevronLeft size={18} /></button>
        <button className="btn primary play-btn" onClick={() => { if (playing) stopSpeaking(); setPlaying(!playing); }}>
          {playing ? <><Pause size={16} /> Pause</> : <><Play size={16} /> {i === 0 ? "Play lesson" : "Continue"}</>}
        </button>
        <button className="icon-btn" onClick={() => go(i + 1)} aria-label="Next slide"><ChevronRight size={18} /></button>
        <span className="faint small grow">{i + 1} / {slides.length}</span>
        <button className={`icon-btn ${voice ? "on" : ""}`} onClick={() => { setVoice(!voice); stopSpeaking(); }} aria-label={voice ? "Turn voice off" : "Turn voice on"}>{voice ? <Volume2 size={17} /> : <VolumeX size={17} />}</button>
      </div>
    </div>
  );
}
