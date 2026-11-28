import { useState } from "react";
import { Play, RotateCcw, MessageSquareText, Clapperboard } from "lucide-react";
import Editor, { StaticCode } from "./Editor.jsx";
import Output from "./Output.jsx";
import Walkthrough, { LineByLine } from "./Walkthrough.jsx";
import { runPython } from "../lib/python.js";
import { detectLang } from "../lib/explain.js";

// A lesson example: editable and runnable (unless run === false), with
// "Watch it run" (animated step-by-step) and "Explain line by line".
export default function CodeBlock({ code, run = true, stdin, explain, noWatch, prelude }) {
  const [src, setSrc] = useState(code);
  const [result, setResult] = useState(null);
  const [busy, setBusy] = useState(false);
  const [view, setView] = useState(null); // null | "explain" | "watch"
  const lang = detectLang(code);
  const toggle = (v) => setView(view === v ? null : v);

  const explainBtn = (
    <button className={`btn sm ${view === "explain" ? "on-soft" : "ghost"}`} onClick={() => toggle("explain")} aria-pressed={view === "explain"}>
      <MessageSquareText size={15} /> Explain line by line
    </button>
  );

  if (!run) {
    return (
      <div>
        <StaticCode code={code} />
        <div className="runner-bar">{explainBtn}</div>
        {view === "explain" && <LineByLine code={code} explain={explain} />}
      </div>
    );
  }

  const go = async () => {
    setBusy(true);
    setResult(await runPython(prelude ? `${prelude}\n${src}` : src, { stdin }));
    setBusy(false);
  };
  return (
    <div>
      <Editor value={src} onChange={setSrc} onRun={go} minLines={1} label="Example code" />
      <div className="runner-bar">
        <button className="btn sm primary" onClick={go} disabled={busy}><Play size={15} /> Run</button>
        {lang === "python" && !noWatch && !prelude && (
          <button className={`btn sm ${view === "watch" ? "on-soft" : "coral-soft"}`} onClick={() => toggle("watch")} aria-pressed={view === "watch"}>
            <Clapperboard size={15} /> Watch it run
          </button>
        )}
        {explainBtn}
        {src !== code && <button className="btn sm ghost" onClick={() => { setSrc(code); setResult(null); }}><RotateCcw size={15} /> Reset</button>}
        {stdin && <span className="faint" style={{ fontSize: ".8rem" }}>Typed input used: {stdin.split("\n").join(", ")}</span>}
      </div>
      {view === "explain" && <LineByLine code={src} explain={src === code ? explain : {}} />}
      {view === "watch" && <Walkthrough key={src} code={src} stdin={stdin} onClose={() => setView(null)} />}
      <Output result={result} running={busy} />
    </div>
  );
}
