import { CheckCircle2, XCircle } from "lucide-react";

export default function Output({ result, running }) {
  if (running) return <div className="output faint">Running…</div>;
  if (!result) return null;
  const { output, error, results } = result;
  return (
    <>
      <div className="output" role="status">
        <div className="lbl">Output</div>
        {output ? output : !error && <span className="faint">(nothing printed)</span>}
        {error && <div className="err">{output ? "\n" : ""}{error}</div>}
      </div>
      {results && (
        <div className="tests">
          {results.map((r, i) => (
            <div key={i} className={`test ${r.pass ? "pass" : "fail"}`}>
              {r.pass ? <CheckCircle2 size={18} /> : <XCircle size={18} />}
              <div><strong>{r.name}</strong>{!r.pass && r.msg && <div className="muted">{r.msg}</div>}</div>
            </div>
          ))}
        </div>
      )}
    </>
  );
}
