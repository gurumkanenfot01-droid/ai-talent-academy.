import { useEffect, useMemo, useRef, useState } from "react";
import { Play, Pause, SkipBack, SkipForward, ChevronLeft, ChevronRight, Volume2, VolumeX, X, Loader2 } from "lucide-react";
import { runPython } from "../lib/python.js";
import { highlight } from "../lib/highlight.js";
import { narrate, explainLines } from "../lib/explain.js";
import Pip from "./Pip.jsx";
import Rich from "./Rich.jsx";

// ---- speaking (device voice, free and offline) ----
const plain = (t) => t.replace(/`/g, "").replace(/\*\*/g, "").replace(/[“”]/g, "\"");
// The most natural English voice on this device (Edge "Natural"/"Online", Google, Apple premium/enhanced voices).
export function bestVoice() {
  const vs = ("speechSynthesis" in window && window.speechSynthesis.getVoices()) || [];
  const en = vs.filter((x) => /^en[-_]/i.test(x.lang));
  const rank = (x) => (/natural|neural/i.test(x.name) ? 60 : 0) + (/online/i.test(x.name) ? 25 : 0) + (/premium|enhanced|siri/i.test(x.name) ? 30 : 0) + (/google (us|uk) english/i.test(x.name) ? 22 : 0)
    + (/aria|jenny|ava|emma|sonia|libby|michelle|samantha|serena|karen|guy|ryan/i.test(x.name) ? 12 : 0) + (/en[-_](US|GB)/i.test(x.lang) ? 3 : 0) - (/compact|espeak|robot/i.test(x.name) ? 50 : 0);
  return en.sort((a, b) => rank(b) - rank(a))[0] || vs.find((x) => /^en/i.test(x.lang)) || null;
}
// ---- Human-quality voice (/api/tts: ElevenLabs or OpenAI) when the site has one switched on ----
let cloud = null; // null = unknown yet, true / false once checked
if (typeof window !== "undefined") {
  fetch("/api/tts?status=1").then((r) => (r.ok && (r.headers.get("content-type") || "").includes("json") ? r.json() : { enabled: false }))
    .then((j) => { cloud = !!j.enabled; }).catch(() => { cloud = false; });
}
export const cloudVoice = () => cloud === true;
let audio = null, token = 0;
// Lip-sync: route the cloud voice through an analyser so the presenter's mouth can follow its loudness.
let actx = null, analyser = null, abuf = null;
function hookAnalyser(a) {
  try {
    if (!actx) { const C = window.AudioContext || window.webkitAudioContext; if (!C) return; actx = new C(); analyser = actx.createAnalyser(); analyser.fftSize = 512; abuf = new Uint8Array(analyser.fftSize); analyser.connect(actx.destination); }
    if (actx.state !== "running") { actx.resume().catch(() => {}); return; } // route from the next line on, never risk a silent line
    if (!a.__src) { a.__src = actx.createMediaElementSource(a); a.__src.connect(analyser); }
  } catch { /* no lip-sync, audio still plays normally */ }
}
// 0..1 loudness of the voice right now; -1 when it can't be measured (device voice).
export function speechLevel() {
  if (!analyser || !audio || audio.paused || !audio.__src) return -1;
  analyser.getByteTimeDomainData(abuf);
  let sum = 0; for (const v of abuf) { const x = (v - 128) / 128; sum += x * x; }
  return Math.min(1, Math.sqrt(sum / abuf.length) * 5);
}
export const isSpeaking = () => !!(audio && !audio.paused) || ("speechSynthesis" in window && window.speechSynthesis.speaking);
const cache = new Map();
function deviceSpeak(text, onEnd, rate, voiceIdx) {
  if (!("speechSynthesis" in window)) { onEnd?.(); return; }
  window.speechSynthesis.cancel();
  const u = new SpeechSynthesisUtterance(plain(text));
  u.rate = rate;
  const en = bestVoice();
  if (en) u.voice = en;
  if (voiceIdx === "b") u.pitch = 0.8;
  if (voiceIdx === "m") u.pitch = 0.82;
  u.onend = () => onEnd?.();
  u.onerror = () => onEnd?.();
  window.speechSynthesis.speak(u);
}
// speak(text, onEnd, rate, voice "a" | "b"): the cloud voice if available, otherwise the device's best voice.
export function speak(text, onEnd, rate = 0.95, voice = "a") {
  stopSpeaking();
  const my = ++token;
  if (!cloudVoice()) return deviceSpeak(text, onEnd, rate, voice);
  const url = `/api/tts?v=${voice}&text=${encodeURIComponent(plain(text).slice(0, 700))}`;
  const a = cache.get(url) || new Audio(url);
  cache.set(url, a);
  if (cache.size > 60) cache.delete(cache.keys().next().value);
  hookAnalyser(a);
  audio = a; a.currentTime = 0; a.playbackRate = Math.max(0.6, Math.min(1.6, rate / 0.95));
  let done = false;
  const fin = () => { if (done || my !== token) return; done = true; onEnd?.(); };
  a.onended = fin;
  a.onerror = () => { if (my === token && !done) { done = true; deviceSpeak(text, onEnd, rate, voice); } };
  a.play().catch(() => { if (my === token && !done) { done = true; deviceSpeak(text, onEnd, rate, voice); } });
}
// Fetch the next lines in the background so the voice starts instantly.
export function preloadSpeech(lines, voice = "a") {
  if (!cloudVoice()) return;
  for (const t of lines.slice(0, 4)) { const url = `/api/tts?v=${voice}&text=${encodeURIComponent(plain(String(t)).slice(0, 700))}`; if (!cache.has(url)) { const a = new Audio(); a.preload = "auto"; a.src = url; cache.set(url, a); } }
}
export function stopSpeaking() {
  token++;
  if (audio) { try { audio.pause(); } catch { /* ignore */ } audio = null; }
  if ("speechSynthesis" in window) window.speechSynthesis.cancel();
}
export function SpeakButton({ text }) {
  return <button className="icon-btn sm" aria-label="Read aloud" title="Read aloud" onClick={() => speak(text)}><Volume2 size={15} /></button>;
}

const SPEEDS = { slow: 4200, normal: 2600, fast: 1300 };

function MemoryBox({ name, value, kind, changed }) {
  return (
    <div className={`mem-box kind-${kind} ${changed ? "changed" : ""}`}>
      <div className="mem-name">{name}</div>
      <div className="mem-val">{value}</div>
      <div className="mem-kind">{kind === "none" ? "None" : kind}</div>
    </div>
  );
}

export default function Walkthrough({ code, stdin, onClose }) {
  const [data, setData] = useState(null);
  const [i, setI] = useState(0);
  const [playing, setPlaying] = useState(false);
  const [speed, setSpeed] = useState("normal");
  const [voice, setVoice] = useState(false);
  const timer = useRef(null);

  useEffect(() => {
    let live = true;
    runPython(code, { trace: true, stdin }).then((r) => {
      if (!live) return;
      const steps = (r.steps || []).filter((s, k, a) => !(s.event === "return" && k === a.length - 1 && s.frames.length === 1));
      steps.push({ event: "done", line: steps.at(-1)?.line || 1, frames: steps.at(-1)?.frames || [], out: (r.output || "").length });
      setData({ ...r, steps });
    });
    return () => { live = false; clearTimeout(timer.current); stopSpeaking(); };
  }, [code, stdin]);

  const steps = data?.steps || [];
  const step = steps[i];
  const prev = steps[i - 1];
  const text = useMemo(() => {
    if (!step) return "";
    if (step.event === "done") return data.error ? `The program stopped with an error: ${data.error}` : "Finished! That's the whole program. The full output is below. Press ⏮ to watch it again.";
    return narrate(step, code, prev);
  }, [step, prev, code, data]);

  // autoplay: wait, or wait for the voice to finish
  useEffect(() => {
    clearTimeout(timer.current);
    if (!playing || !step) return;
    if (i >= steps.length - 1) { setPlaying(false); if (voice) speak(text); return; }
    const next = () => setI((k) => Math.min(k + 1, steps.length - 1));
    if (voice) {
      let done = false;
      const go = () => { if (!done) { done = true; timer.current = setTimeout(next, 350); } };
      speak(text, go);
      timer.current = setTimeout(go, Math.max(9000, text.length * 85));
    } else {
      timer.current = setTimeout(next, SPEEDS[speed]);
    }
  }, [playing, i, speed, voice, text, step, steps.length]);

  const go = (k) => { stopSpeaking(); setI(Math.max(0, Math.min(steps.length - 1, k))); };
  useEffect(() => {
    const onKey = (e) => {
      if (e.target.tagName === "TEXTAREA" || e.target.tagName === "INPUT") return;
      if (e.key === "ArrowRight") go(i + 1);
      if (e.key === "ArrowLeft") go(i - 1);
    };
    addEventListener("keydown", onKey);
    return () => removeEventListener("keydown", onKey);
  });

  if (!data) return <div className="walk card"><Loader2 className="spin" size={18} /> Pip is getting ready to run your code…</div>;
  if (steps.length <= 1 && data.error) return <div className="walk card"><div className="notice bad">{data.error}</div><button className="btn sm" onClick={onClose}>Close</button></div>;

  const lines = code.split("\n");
  const mood = step.event === "exception" || (step.event === "done" && data.error) ? "oops" : step.event === "return" || step.event === "done" ? "wow" : i % 3 === 2 ? "think" : "point";
  const before = Object.fromEntries((prev?.frames || []).flatMap(([f, vars]) => vars.map(([k, v]) => [`${f}.${k}`, v])));
  const shownOut = step.event === "done" ? data.output : data.output.slice(0, step.out);

  return (
    <div className="walk card" role="region" aria-label="Step-by-step walkthrough">
      <div className="walk-head">
        <strong>▶ Watch it run</strong>
        <span className="faint small">Step {i + 1} of {steps.length}</span>
        <span className="grow" />
        <button className="icon-btn sm" onClick={() => { stopSpeaking(); onClose(); }} aria-label="Close walkthrough"><X size={16} /></button>
      </div>
      <div className="walk-grid">
        <div className="walk-code" aria-label="Code">
          {lines.map((l, k) => {
            const n = k + 1;
            const cls = step.line === n && step.event !== "done" ? "cur" : prev && prev.line === n ? "prev" : "";
            return (
              <div key={k} className={`wl ${cls}`}>
                <span className="wl-n">{cls === "cur" ? "▶" : n}</span>
                <code dangerouslySetInnerHTML={{ __html: highlight(l) || " " }} />
              </div>
            );
          })}
        </div>
        <div className="walk-stage">
          <div className="pip-say">
            <Pip size={64} mood={mood} />
            <div className="say-bubble" aria-live="polite"><Rich text={text} /></div>
          </div>
          <div className="mem">
            <div className="lbl">Memory (variables)</div>
            {step.frames.every(([, v]) => !v.length) && <div className="faint small">Empty so far. Boxes appear here when variables are created.</div>}
            {step.frames.map(([fname, vars]) => vars.length > 0 && (
              <div key={fname} className="mem-frame">
                <div className="mem-frame-name">{fname === "Main program" ? "Main program" : `Inside ${fname}`}</div>
                <div className="mem-boxes">
                  {vars.map(([k, v, kind]) => <MemoryBox key={k} name={k} value={v} kind={kind} changed={before[`${fname}.${k}`] !== v} />)}
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
      <div className="walk-out">
        <div className="lbl">Screen (output)</div>
        <pre>{shownOut || <span className="faint">Nothing printed yet</span>}{step.event === "done" && data.error && <span className="err">{"\n"}{data.error}</span>}</pre>
      </div>
      <div className="walk-controls">
        <button className="icon-btn" onClick={() => { go(0); setPlaying(false); }} aria-label="Restart"><SkipBack size={17} /></button>
        <button className="icon-btn" onClick={() => go(i - 1)} aria-label="Previous step"><ChevronLeft size={18} /></button>
        <button className="btn primary play-btn" onClick={() => { if (i >= steps.length - 1) go(0); setPlaying(!playing); }}>
          {playing ? <><Pause size={16} /> Pause</> : <><Play size={16} /> {i === 0 ? "Play" : "Continue"}</>}
        </button>
        <button className="icon-btn" onClick={() => go(i + 1)} aria-label="Next step"><ChevronRight size={18} /></button>
        <button className="icon-btn" onClick={() => go(steps.length - 1)} aria-label="Skip to the end"><SkipForward size={17} /></button>
        <input type="range" className="grow" min="0" max={steps.length - 1} value={i} onChange={(e) => go(+e.target.value)} aria-label="Scrub through the steps" />
        <select className="input" style={{ width: "auto", padding: "6px 8px" }} value={speed} onChange={(e) => setSpeed(e.target.value)} aria-label="Speed">
          <option value="slow">Slow</option><option value="normal">Normal</option><option value="fast">Fast</option>
        </select>
        <button className={`icon-btn ${voice ? "on" : ""}`} onClick={() => { setVoice(!voice); if (voice) stopSpeaking(); else speak(text); }} aria-label={voice ? "Turn voice off" : "Turn voice on"} title="Pip reads each step aloud">
          {voice ? <Volume2 size={17} /> : <VolumeX size={17} />}
        </button>
      </div>
    </div>
  );
}

// Every line with a simple explanation next to it.
export function LineByLine({ code, lang = "auto", explain = {} }) {
  const rows = explainLines(code, lang, explain);
  return (
    <div className="lbl-table" role="table" aria-label="Line by line explanation">
      {rows.map((r, k) => r.text && (
        <div key={k} className="lbl-row" role="row">
          <span className="wl-n">{k + 1}</span>
          <code dangerouslySetInnerHTML={{ __html: lang === "sql" ? r.line.replace(/</g, "&lt;") : highlight(r.line.trim()) }} />
          <div className="lbl-text"><Rich text={r.text} /></div>
          <SpeakButton text={r.text} />
        </div>
      ))}
    </div>
  );
}
