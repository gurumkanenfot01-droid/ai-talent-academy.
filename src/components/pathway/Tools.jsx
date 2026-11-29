// The task tools inside the simulator: compare, rate, rubric, interview, rewrite.
import { useEffect, useRef, useState } from "react";
import { Mic, MicOff, Volume2, Lightbulb, ZoomIn, Info, User, Bot } from "lucide-react";
import DesignArt from "./DesignArt.jsx";
import EmojiScene from "../practice/EmojiScene.jsx";
import Pip from "../Pip.jsx";
import { speak } from "../Walkthrough.jsx";
import { SCALE } from "../../pathway/grade.js";
import { LEVELS, OVERALL } from "../../pathway/tasks/common.js";

export function Inputs({ task }) {
  return (
    <div className="sim-inputs">
      <div className="sim-label"><User size={14} /> Inputs</div>
      <div className="sim-prompt">{task.prompt}</div>
    </div>
  );
}

function Zoom({ children, label }) {
  const [big, setBig] = useState(false);
  return (
    <>
      <button className="sim-zoom" onClick={() => setBig(true)} aria-label={`Enlarge ${label}`}>{children}<span className="sim-zoom-btn"><ZoomIn size={14} /> Enlarge</span></button>
      {big && <div className="modal-back" onClick={() => setBig(false)}><div className="sim-zoom-big">{children}<div className="small" style={{ color: "#fff", textAlign: "center", marginTop: 8 }}>Tap anywhere to close</div></div></div>}
    </>
  );
}

function Pane({ task, side }) {
  const v = task[side.toLowerCase()];
  const label = `${task.type === "hs-text-to-image-compare" ? "Image" : "Response"} ${side}`;
  return (
    <div className="sim-pane">
      <div className="sim-label">{label}</div>
      {v?.art ? <Zoom label={label}><DesignArt spec={v.art} label={label} /></Zoom>
        : task.code ? <pre className="code-static" style={{ margin: 0 }}>{v}</pre>
        : <div className="sim-text">{v}</div>}
    </div>
  );
}

export function Conversation({ turns }) {
  return (
    <div className="sim-chat">
      {turns.map((t, i) => (
        <div key={i} className={`bubble ${t.role}`}>
          <span className="bubble-who">{t.role === "user" ? <><User size={12} /> User</> : <><Bot size={12} /> Assistant</>}</span>
          {t.text}
        </div>
      ))}
    </div>
  );
}

export function Feedback({ value, onChange, min, label = "Open feedback", hint = "Justify your choices above. What made you prefer one response over the other?", placeholder = "Which is better → the main reason → a concrete example from the responses." }) {
  const n = value.trim().length;
  return (
    <div className="field">
      <label htmlFor="sim-fb">{label} <span className="faint" style={{ fontWeight: 400 }}>(minimum {min} characters)</span>{n >= min && " ✓"}</label>
      <span className="small faint">{hint}</span>
      <textarea id="sim-fb" className="input" rows={5} value={value} onChange={(e) => onChange(e.target.value)} placeholder={placeholder} />
      <span className="small" style={{ color: n >= min ? "var(--ok)" : "var(--faint)" }}>{n >= min ? "✓ " : ""}{n} characters{n < min ? `, ${min - n} more needed` : ""}</span>
    </div>
  );
}

export function CompareTool({ task, r, set }) {
  return (
    <>
      <div className="sim-instr"><Info size={15} /> {task.type === "hs-text-to-image-compare" ? "Pick the image that better matches the prompt." : task.type === "hs-image-to-text-h2h" ? "Look at the image, then pick the more accurate and complete caption." : "Pick the better response."}</div>
      <Inputs task={task} />
      {task.scene && <div className="sim-scene"><div className="sim-label">Image</div><Zoom label="the image"><EmojiScene scene={task.scene} label="Image to describe" /></Zoom></div>}
      {task.conversation && <Conversation turns={task.conversation} />}
      <div className={`sim-ab${task.code ? " code" : ""}`}><Pane task={task} side="A" /><Pane task={task} side="B" /></div>
      <div className="sim-pref">
        <div><b>Overall preference</b>{r.pref !== undefined && " ✓"}<div className="small faint">Which response do you prefer overall?</div></div>
        <div className="pref-scale" role="radiogroup" aria-label="Overall preference">
          {SCALE.map(([v, name]) => <button key={v} role="radio" aria-checked={r.pref === v} className={`pref-btn p${v + 2}${r.pref === v ? " on" : ""}`} onClick={() => set({ pref: v })}>{name}</button>)}
        </div>
      </div>
      <Feedback value={r.text || ""} onChange={(text) => set({ text })} min={task.minChars ?? 100} />
    </>
  );
}

export function RateTool({ task, r, set }) {
  const dims = r.dims || {};
  return (
    <>
      <div className="sim-instr"><Info size={15} /> Rate the response on each dimension, then give an overall score that agrees with your ratings.</div>
      <Inputs task={task} />
      {task.scene && <div className="sim-scene"><div className="sim-label">Image</div><Zoom label="the image"><EmojiScene scene={task.scene} label="Image" /></Zoom></div>}
      <div className="sim-pane"><div className="sim-label">{task.scene ? "AI caption" : "Response"}</div><div className="sim-text">{task.response}</div></div>
      <div className="stack" style={{ marginTop: 16 }}>
        {task.dims.map((d) => (
          <div key={d.id} className="dim-row">
            <div className="grow"><b>{d.name}</b><div className="small faint">{d.help}</div></div>
            <div className="dim-btns" role="radiogroup" aria-label={d.name}>
              {LEVELS.map((name, i) => <button key={i} role="radio" aria-checked={dims[d.id] === i} className={`dim-btn l${i}${dims[d.id] === i ? " on" : ""}`} onClick={() => set({ dims: { ...dims, [d.id]: i } })}>{name}</button>)}
            </div>
          </div>
        ))}
        <div className="dim-row">
          <div className="grow"><b>Overall quality</b><div className="small faint">1 = unusable, 5 = excellent.</div></div>
          <div className="dim-btns" role="radiogroup" aria-label="Overall quality">
            {OVERALL.map(([v, name]) => <button key={v} role="radio" aria-checked={r.overall === v} className={`dim-btn${r.overall === v ? " on" : ""}`} onClick={() => set({ overall: v })}>{name}</button>)}
          </div>
        </div>
      </div>
      <Feedback value={r.text || ""} onChange={(text) => set({ text })} min={task.minChars ?? 100} label="Justification" hint="Explain each issue you found, quoting the exact words." placeholder="Dimension → the issue → the exact words that show it." />
    </>
  );
}

export function RubricTool({ task, r, set }) {
  const marks = r.rubric || {};
  return (
    <>
      <div className="sim-instr"><Info size={15} /> Grade the response against each rubric item: Met or Not met.</div>
      <Inputs task={task} />
      <div className="sim-pane"><div className="sim-label">AI response</div><div className="sim-text">{task.response}</div></div>
      <div className="stack" style={{ marginTop: 16 }}>
        {task.rubric.map((it, i) => (
          <div key={i} className="dim-row">
            <div className="grow"><span className="faint small">Item {i + 1}</span><div>{it.text}</div></div>
            <div className="dim-btns" role="radiogroup" aria-label={`Rubric item ${i + 1}`}>
              <button role="radio" aria-checked={marks[i] === true} className={`dim-btn l0${marks[i] === true ? " on" : ""}`} onClick={() => set({ rubric: { ...marks, [i]: true } })}>Met</button>
              <button role="radio" aria-checked={marks[i] === false} className={`dim-btn l2${marks[i] === false ? " on" : ""}`} onClick={() => set({ rubric: { ...marks, [i]: false } })}>Not met</button>
            </div>
          </div>
        ))}
      </div>
      <Feedback value={r.text || ""} onChange={(text) => set({ text })} min={task.minChars ?? 80} label="Grader notes" hint="Explain any item you marked Not met." placeholder="Item → met or not met → the evidence from the response." />
    </>
  );
}

// Speech-to-text where the browser supports it, so learners can practise speaking.
const SR_ERRORS = {
  "not-allowed": "The microphone is blocked for this site. Tap the lock (or ⓘ) next to the web address → Permissions → Microphone → Allow, then reload the page.",
  "service-not-allowed": "Voice typing is turned off in this browser. Open the site in Google Chrome, or use your keyboard's microphone button instead.",
  "audio-capture": "No microphone was found, or another app is using it. Close other apps that use the microphone and try again.",
  network: "Voice typing needs internet (it uses Google's speech service). Check your connection and try again.",
  "language-not-supported": "Your phone's language isn't supported for voice typing. Switching to English (US).",
};

// Is this an in-app browser (WhatsApp, Facebook, Instagram…) where voice typing usually doesn't work?
export const inAppBrowser = () => typeof navigator !== "undefined" && /FBAN|FBAV|Instagram|WhatsApp|Line\/|; wv\)|Truecaller/i.test(navigator.userAgent);

// Speech to text that works on Android phones: listens phrase by phrase and restarts itself
// after pauses, shows words while you speak, and explains any problem.
export function useDictation(onText) {
  const SR = typeof window !== "undefined" && (window.SpeechRecognition || window.webkitSpeechRecognition);
  const rec = useRef(null);
  const want = useRef(false);
  const lang = useRef(typeof navigator !== "undefined" && /^en/i.test(navigator.language || "") ? navigator.language : "en-US");
  const cb = useRef(onText);
  cb.current = onText;
  const [on, setOn] = useState(false);
  const [interim, setInterim] = useState("");
  const [error, setError] = useState(null);
  useEffect(() => () => { want.current = false; try { rec.current?.abort(); } catch { /* already stopped */ } }, []);
  if (!SR) return null;

  const listen = () => {
    const r = new SR();
    r.lang = lang.current; r.continuous = false; r.interimResults = true; r.maxAlternatives = 1;
    r.onresult = (e) => {
      let fin = "", mid = "";
      for (let i = e.resultIndex; i < e.results.length; i++) {
        const t = e.results[i][0].transcript;
        if (e.results[i].isFinal) fin += t; else mid += t;
      }
      if (fin.trim()) { cb.current(fin.trim()); setInterim(""); } else setInterim(mid);
    };
    r.onerror = (e) => {
      if (e.error === "no-speech" || e.error === "aborted") return; // just silence: keep listening
      if (e.error === "language-not-supported" && lang.current !== "en-US") { lang.current = "en-US"; setError(SR_ERRORS[e.error]); return; }
      setError(SR_ERRORS[e.error] || `The microphone stopped (${e.error}). Tap Speak to try again.`);
      if (["not-allowed", "service-not-allowed", "audio-capture", "network"].includes(e.error)) want.current = false;
    };
    r.onend = () => {
      setInterim("");
      if (want.current) setTimeout(() => { if (want.current) { try { listen(); } catch { want.current = false; setOn(false); } } }, 150);
      else setOn(false);
    };
    rec.current = r;
    r.start();
  };
  const stop = () => { want.current = false; setOn(false); setInterim(""); try { rec.current?.stop(); } catch { /* already stopped */ } };
  const toggle = () => {
    if (want.current) return stop();
    setError(null); want.current = true; setOn(true);
    try { listen(); } catch { want.current = false; setOn(false); setError("Couldn't start the microphone. Tap Speak to try again."); }
  };
  return { on, toggle, stop, interim, error };
}

// Shown under any voice-answer box.
export function MicHelp({ dict }) {
  return (
    <>
      {dict?.on && dict.interim && <div className="mic-live" aria-live="polite">{dict.interim}…</div>}
      {dict?.error && <div className="notice bad small">{dict.error}</div>}
      {!dict && <div className="notice small">{inAppBrowser() ? "Voice answers don't work inside this app's browser. Tap ⋮ → \"Open in Chrome\", or use your keyboard's microphone button." : "Voice answers aren't supported in this browser. Use Google Chrome, or tap the answer box and use your keyboard's microphone button."}</div>}
      <p className="small faint" style={{ margin: 0 }}>Tip: you can also tap the answer box and press the 🎤 on your phone's keyboard to speak.</p>
    </>
  );
}

export function InterviewTool({ task, r, set }) {
  const [tip, setTip] = useState(false);
  const text = r.text || "";
  const latest = useRef(text);
  latest.current = text;
  const dict = useDictation((t) => set({ text: (latest.current ? latest.current + " " : "") + t }));
  useEffect(() => { speak(task.question); }, [task.id]); // eslint-disable-line react-hooks/exhaustive-deps
  return (
    <>
      <div className="interviewer">
        <div className="interviewer-face"><Pip size={70} mood="think" /></div>
        <div className="grow">
          <div className="sim-label">AI interviewer</div>
          <div className="interviewer-q">{task.question}</div>
          <div className="row wrap" style={{ gap: 8, marginTop: 10 }}>
            <button className="btn sm" onClick={() => speak(task.question)}><Volume2 size={15} /> Hear the question</button>
            <button className="btn sm ghost" onClick={() => setTip(!tip)}><Lightbulb size={15} /> {tip ? "Hide tip" : "Show tip"}</button>
          </div>
          {tip && <div className="callout tip" style={{ marginTop: 10 }}><Lightbulb size={16} /><span>{task.tip}</span></div>}
        </div>
      </div>
      {dict && <button className={`btn${dict.on ? " coral" : ""}`} style={{ marginTop: 14 }} onClick={dict.toggle}>{dict.on ? <><MicOff size={16} /> Stop recording</> : <><Mic size={16} /> Answer out loud (speech to text)</>}</button>}
      <div className="stack" style={{ marginTop: 10 }}><MicHelp dict={dict} /></div>
      <div style={{ marginTop: 12 }}>
        <Feedback value={text} onChange={(t) => set({ text: t })} min={task.minChars} label="Your answer" hint="Speak or type as you would in the real interview. Aim for 1–2 minutes spoken." placeholder="Situation → what you did → the result." />
      </div>
    </>
  );
}

export function RewriteTool({ task, r, set }) {
  return (
    <>
      <div className="sim-instr"><Info size={15} /> The response below has problems. Write the ideal response: follow every instruction in the prompt and fix every error.</div>
      <Inputs task={task} />
      <div className="sim-pane"><div className="sim-label">Original response</div><div className="sim-text">{task.response}</div></div>
      <div style={{ marginTop: 16 }}>
        <Feedback value={r.text || ""} onChange={(text) => set({ text })} min={task.minChars ?? 150} label="Your ideal response" hint="Write the full answer the user should have received." placeholder="Write the complete, corrected response here." />
      </div>
    </>
  );
}

// Expert writing tasks (write a prompt, a rubric or a golden response from scratch).
export function WriteTool({ task, r, set }) {
  const [ex, setEx] = useState(false);
  return (
    <>
      <div className="sim-instr"><Info size={15} /> {task.brief}</div>
      {task.prompt && <Inputs task={task} />}
      {task.scene && <div className="sim-scene"><div className="sim-label">Image</div><Zoom label="the image"><EmojiScene scene={task.scene} label="Image to describe" /></Zoom></div>}
      {task.audio && <div className="sim-pane" style={{ marginTop: 10 }}><div className="sim-label">Audio clip</div>
        <div className="row wrap" style={{ gap: 8 }}><button className="btn primary sm" onClick={() => speak(task.audio)}><Volume2 size={15} /> Play the audio</button><span className="small muted">Play it as many times as you need. On real projects you'd use headphones and slow playback.</span></div></div>}
      {(task.context || []).map((c) => <div key={c.label} className="sim-pane" style={{ marginTop: 10 }}><div className="sim-label">{c.label}</div><div className="sim-text" style={{ whiteSpace: "pre-wrap" }}>{c.text}</div></div>)}
      {task.checklist && <div className="callout tip" style={{ marginTop: 12 }}><Lightbulb size={16} /><span><b>A strong answer includes:</b> {task.checklist.join(" · ")}</span></div>}
      {task.example && <div style={{ marginTop: 10 }}><button className="btn sm ghost" onClick={() => setEx(!ex)}><Lightbulb size={14} /> {ex ? "Hide" : "Show"} a worked example (different topic)</button>
        {ex && <div className="sim-pane" style={{ marginTop: 8 }}><div className="sim-label">Worked example</div><div className="sim-text" style={{ whiteSpace: "pre-wrap" }}>{task.example}</div></div>}</div>}
      <div style={{ marginTop: 16 }}>
        <Feedback value={r.text || ""} onChange={(text) => set({ text })} min={task.minChars ?? 150} label={task.answerLabel || "Your answer"} hint={task.hint || ""} placeholder={task.placeholder || ""} />
      </div>
    </>
  );
}

export const TOOLS = { compare: CompareTool, rate: RateTool, rubric: RubricTool, interview: InterviewTool, rewrite: RewriteTool, write: WriteTool };

export function canSubmit(task, r) {
  const n = (r.text || "").trim().length >= (task.minChars ?? (task.tool === "rubric" ? 80 : 100));
  if (task.tool === "compare") return n && r.pref !== undefined;
  if (task.tool === "rate") return n && r.overall !== undefined && task.dims.every((d) => r.dims?.[d.id] !== undefined);
  if (task.tool === "rubric") return n && task.rubric.every((_, i) => r.rubric?.[i] !== undefined);
  return n;
}
