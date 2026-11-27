import { useState } from "react";
import { Play, RotateCcw } from "lucide-react";
import Editor, { StaticCode } from "./Editor.jsx";
import Output from "./Output.jsx";
import { runPython } from "../lib/python.js";

// A lesson example: editable and runnable, unless run === false.
export default function CodeBlock({ code, run = true, stdin }) {
  const [src, setSrc] = useState(code);
  const [result, setResult] = useState(null);
  const [busy, setBusy] = useState(false);
  if (!run) return <StaticCode code={code} />;

  const go = async () => {
    setBusy(true);
    setResult(await runPython(src, { stdin }));
    setBusy(false);
  };
  return (
    <div>
      <Editor value={src} onChange={setSrc} onRun={go} minLines={1} label="Example code" />
      <div className="runner-bar">
        <button className="btn sm primary" onClick={go} disabled={busy}><Play size={15} /> Run</button>
        {src !== code && <button className="btn sm ghost" onClick={() => { setSrc(code); setResult(null); }}><RotateCcw size={15} /> Reset</button>}
        <span className="faint" style={{ fontSize: ".82rem" }}>{stdin ? `Typed input used: ${stdin.split("\n").join(", ")}` : "Edit me and run again"}</span>
      </div>
      <Output result={result} running={busy} />
    </div>
  );
}
