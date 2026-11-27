import { CheckCircle2, XCircle } from "lucide-react";

export default function Output({ result, running }) {
  if (running) return <div className="output faint">Running…</div>;
  if (!result) return null;
  const { error, results, images } = result;
  const output = result.output || "";
  return (
    <>
      <div className="output" role="status">
        <div className="lbl">Output</div>
        {output ? output : !error && !images?.length && <span className="faint">(nothing printed)</span>}
        {error && <div className="err">{output ? "\n" : ""}{error}</div>}
      </div>
      {images?.length > 0 && images.map((b64, i) => <img key={i} className="plot" alt={`Chart ${i + 1}`} src={`data:image/png;base64,${b64}`} />)}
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
