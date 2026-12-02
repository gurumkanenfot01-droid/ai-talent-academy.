// Media for multimodal tasks: image (drawn scene), chart, document image, audio clip and video clip.
// task.scene  {bg, objects[{key,x,y,size}]}         task.chart {title, kind:'bar'|'line', labels[], values[], unit}
// task.doc    {title, lines[[label, value]], stamp?}  task.audio  text (played with the device voice) or {text, voices}
// task.video  {title, frames[{t, scene:{bg, objects[{id,key,x,y,size}]}, say?, caption?}]}
import { useEffect, useRef, useState } from "react";
import { Volume2, Play, Pause, RotateCcw, Square } from "lucide-react";
import EmojiScene from "../practice/EmojiScene.jsx";
import { itemEmoji } from "../../practice/images.js";
import { speak, stopSpeaking, cloudVoice } from "../Walkthrough.jsx";

function Chart({ c }) {
  const max = Math.max(...c.values) * 1.15 || 1;
  const W = 320, H = 180, P = 30, bw = (W - P - 10) / c.values.length;
  const y = (v) => H - P - (v / max) * (H - P - 14);
  return (
    <svg className="mm-chart" viewBox={`0 0 ${W} ${H}`} role="img" aria-label={`${c.title}: ${c.labels.map((l, i) => `${l} ${c.values[i]}${c.unit || ""}`).join(", ")}`}>
      <text x={W / 2} y="12" textAnchor="middle" fontSize="11" fontWeight="700" fill="currentColor">{c.title}</text>
      <line x1={P} y1={H - P} x2={W - 6} y2={H - P} stroke="currentColor" opacity=".4" />
      {c.kind === "line"
        ? <polyline fill="none" stroke="#6C47FF" strokeWidth="2.5" points={c.values.map((v, i) => `${P + bw * i + bw / 2},${y(v)}`).join(" ")} />
        : c.values.map((v, i) => <rect key={i} x={P + bw * i + 6} y={y(v)} width={bw - 12} height={H - P - y(v)} rx="3" fill={["#6C47FF", "#14B8A6", "#F97316", "#EC4899", "#3B82F6", "#22C55E"][i % 6]} />)}
      {c.values.map((v, i) => <text key={`v${i}`} x={P + bw * i + bw / 2} y={y(v) - 4} textAnchor="middle" fontSize="9" fill="currentColor">{v}{c.unit || ""}</text>)}
      {c.labels.map((l, i) => <text key={`l${i}`} x={P + bw * i + bw / 2} y={H - P + 13} textAnchor="middle" fontSize="9" fill="currentColor" opacity=".8">{l}</text>)}
    </svg>
  );
}

function Doc({ d }) {
  return (
    <div className="mm-doc" role="img" aria-label={`Document image: ${d.title}`}>
      <b>{d.title}</b>
      {d.lines.map(([k, v], i) => <div key={i} className="mm-doc-row"><span>{k}</span><span>{v}</span></div>)}
      {d.stamp && <span className="mm-stamp">{d.stamp}</span>}
    </div>
  );
}

// Two (or more) speakers: each line is spoken in turn with a different voice/pitch.
function speakLines(lines, rate, onLine, onEnd) {
  if (cloudVoice()) {
    const who = [...new Set(lines.map((l) => l.who))];
    let k = 0;
    const next = () => { if (k >= lines.length) { onLine(-1); onEnd(); return; } onLine(k); const l = lines[k]; k += 1; speak(l.text, next, rate, who.indexOf(l.who) % 2 ? "b" : "a"); };
    next(); return;
  }
  if (!("speechSynthesis" in window)) { onEnd(); return; }
  const synth = window.speechSynthesis; synth.cancel();
  const en = synth.getVoices().filter((v) => /^en/i.test(v.lang));
  const who = [...new Set(lines.map((l) => l.who))];
  let k = 0;
  const next = () => {
    if (k >= lines.length) { onLine(-1); onEnd(); return; }
    const l = lines[k], w = who.indexOf(l.who);
    const u = new SpeechSynthesisUtterance(l.text);
    u.rate = rate; u.pitch = w % 2 ? 0.75 : 1.2;
    if (en.length) u.voice = en[w % en.length];
    onLine(k);
    u.onend = () => { k += 1; next(); }; u.onerror = () => { onLine(-1); onEnd(); };
    synth.speak(u);
  };
  next();
}

function Audio({ a }) {
  const lines = typeof a === "object" && a.lines ? a.lines : null;
  const text = typeof a === "string" ? a : a.text;
  const [rate, setRate] = useState(0.95);
  const [on, setOn] = useState(false);
  const [line, setLine] = useState(-1);
  useEffect(() => () => stopSpeaking(), []);
  if (lines) return (
    <div className="mm-audio">
      <button className="btn primary sm" onClick={() => { if (on) { stopSpeaking(); setOn(false); setLine(-1); } else { setOn(true); speakLines(lines, rate, setLine, () => setOn(false)); } }}>{on ? <><Square size={14} /> Stop</> : <><Volume2 size={15} /> Play the conversation</>}</button>
      <div className="mm-speed" role="radiogroup" aria-label="Playback speed">
        {[[0.75, "0.75×"], [0.95, "1×"], [1.2, "1.2×"]].map(([v, l]) => <button key={v} role="radio" aria-checked={rate === v} className={`chip-btn${rate === v ? " on" : ""}`} onClick={() => setRate(v)}>{l}</button>)}
      </div>
      <div className="mm-speakers" aria-live="polite">
        {[...new Set(lines.map((l) => l.who))].map((w, i) => <span key={w} className={`mm-spk s${i % 2}${line >= 0 && lines[line].who === w ? " talking" : ""}`}><span className="mm-wave" aria-hidden="true"><i /><i /><i /></span>{w}</span>)}
      </div>
      <span className="small muted">{lines.length} turns, {[...new Set(lines.map((l) => l.who))].length} speakers. Each speaker has a different voice. (Uses your device's voices; real projects use recordings.)</span>
    </div>
  );
  return (
    <div className="mm-audio">
      <button className="btn primary sm" onClick={() => { if (on) { stopSpeaking(); setOn(false); } else { setOn(true); speak(text, () => setOn(false), rate); } }}>{on ? <><Square size={14} /> Stop</> : <><Volume2 size={15} /> Play the audio</>}</button>
      <div className="mm-speed" role="radiogroup" aria-label="Playback speed">
        {[[0.75, "0.75×"], [0.95, "1×"], [1.2, "1.2×"]].map(([v, l]) => <button key={v} role="radio" aria-checked={rate === v} className={`chip-btn${rate === v ? " on" : ""}`} onClick={() => setRate(v)}>{l}</button>)}
      </div>
      <span className="small muted">Replay as often as you need. (Uses your device's voice; on real projects you'd hear a recording.)</span>
    </div>
  );
}

// A short animated clip: frames of a drawn scene; objects with the same id glide between positions.
function Video({ v }) {
  const [i, setI] = useState(0);
  const [playing, setPlaying] = useState(false);
  const timer = useRef(null);
  const f = v.frames[i];
  const total = v.frames[v.frames.length - 1].t + 3;
  const fmt = (s) => `0:${String(Math.floor(s)).padStart(2, "0")}`;
  useEffect(() => {
    if (!playing) return;
    if (f.say) speak(f.say, undefined, 1);
    const next = v.frames[i + 1];
    timer.current = setTimeout(() => { if (next) setI(i + 1); else setPlaying(false); }, ((next ? next.t : f.t + 3) - f.t) * 1000);
    return () => clearTimeout(timer.current);
  }, [playing, i]); // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => () => { clearTimeout(timer.current); stopSpeaking(); }, []);
  const [sky, ground] = f.scene.bg;
  return (
    <div className="mm-video">
      <div className="mm-screen">
        <svg viewBox="0 0 100 62" role="img" aria-label={`Video frame at ${fmt(f.t)}${f.caption ? `: ${f.caption}` : ""}`}>
          <rect x="0" y="0" width="100" height="62" fill={sky} style={{ transition: "fill .6s" }} />
          <rect x="0" y="30" width="100" height="32" fill={ground} style={{ transition: "fill .6s" }} />
          {f.scene.objects.map((o) => (
            <g key={o.id} style={{ transform: `translate(${o.x}px, ${o.y + 14}px)`, transition: "transform .9s ease" }}>
              <text x="0" y="0" fontSize={o.size} textAnchor="middle" dominantBaseline="middle">{itemEmoji(o.key)}</text>
            </g>
          ))}
        </svg>
        <span className="mm-time">{fmt(f.t)} / {fmt(total)}</span>
        {f.caption && <span className="mm-cap">{f.caption}</span>}
      </div>
      <div className="mm-controls">
        <button className="btn sm primary" onClick={() => { if (!playing && i === v.frames.length - 1) setI(0); setPlaying(!playing); if (playing) stopSpeaking(); }} aria-label={playing ? "Pause" : "Play"}>{playing ? <Pause size={14} /> : <Play size={14} />}</button>
        <button className="btn sm" onClick={() => { setPlaying(false); stopSpeaking(); setI(0); }} aria-label="Restart"><RotateCcw size={14} /></button>
        <div className="mm-track" role="group" aria-label="Jump to a moment">
          {v.frames.map((fr, k) => <button key={k} className={`mm-tick${k === i ? " on" : ""}${k < i ? " past" : ""}`} onClick={() => { setPlaying(false); stopSpeaking(); setI(k); }} aria-label={`Go to ${fmt(fr.t)}`}><span>{fmt(fr.t)}</span></button>)}
        </div>
      </div>
    </div>
  );
}

export default function TaskMedia({ task, noScene = false }) {
  if (!(task.scene && !noScene) && !task.images && !task.chart && !task.doc && !task.audio && !task.video) return null;
  return (
    <div className="mm">
      {task.scene && !noScene && <div className="sim-scene"><div className="sim-label">Image</div><EmojiScene scene={task.scene} label="Image" /></div>}
      {task.images && <div className="mm-images">{task.images.map((im, k) => <div key={k} className="sim-scene"><div className="sim-label">{im.label}</div>{im.scene ? <EmojiScene scene={im.scene} label={im.label} /> : im.chart ? <Chart c={im.chart} /> : <Doc d={im.doc} />}</div>)}</div>}
      {task.chart && <div className="sim-scene"><div className="sim-label">Image: chart</div><Chart c={task.chart} /></div>}
      {task.doc && <div className="sim-scene"><div className="sim-label">Image: scanned document</div><Doc d={task.doc} /></div>}
      {task.audio && <div className="sim-pane"><div className="sim-label">Audio clip</div><Audio a={task.audio} /></div>}
      {task.video && <div className="sim-scene"><div className="sim-label">Video clip{task.video.title ? `: ${task.video.title}` : ""}</div><Video v={task.video} /></div>}
    </div>
  );
}
