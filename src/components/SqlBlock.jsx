import { useState } from "react";
import { Play, RotateCcw, Database, MessageSquareText } from "lucide-react";
import { LineByLine } from "./Walkthrough.jsx";
import Editor from "./Editor.jsx";
import { runSql } from "../lib/sql.js";

export function SqlResult({ res }) {
  if (!res) return null;
  if (res.error) return <div className="output"><span className="err">{res.error}</span></div>;
  if (!res.rows) return <div className="output">{res.changed != null ? `${res.changed} row(s) changed` : "Done."}</div>;
  if (!res.rows.length) return <div className="output faint">(no rows)</div>;
  const cols = Object.keys(res.rows[0]);
  return (
    <div className="output" style={{ fontFamily: "Inter" }}>
      <div className="lbl">{res.rows.length} row{res.rows.length > 1 ? "s" : ""}</div>
      <div style={{ overflowX: "auto" }}>
        <table className="sqlres">
          <thead><tr>{cols.map((c) => <th key={c}>{c}</th>)}</tr></thead>
          <tbody>{res.rows.slice(0, 50).map((r, i) => <tr key={i}>{cols.map((c) => <td key={c}>{String(r[c] ?? "NULL")}</td>)}</tr>)}</tbody>
        </table>
      </div>
    </div>
  );
}

export function TablesPreview({ setup }) {
  const [res, setRes] = useState(null);
  const names = [...setup.matchAll(/CREATE TABLE (\w+)/gi)].map((m) => m[1]);
  return (
    <div className="row wrap small" style={{ gap: 6 }}>
      <Database size={14} className="faint" /> <span className="faint">Tables:</span>
      {names.map((n) => <button key={n} className="btn sm" onClick={async () => setRes(await runSql(setup, `SELECT * FROM ${n}`))}>{n}</button>)}
      {res && <div style={{ width: "100%" }}><SqlResult res={res} /></div>}
    </div>
  );
}

// A runnable SQL example inside a lesson.
export default function SqlBlock({ code, setup }) {
  const [src, setSrc] = useState(code);
  const [res, setRes] = useState(null);
  const [explain, setExplain] = useState(false);
  const go = async () => setRes(await runSql(setup, src));
  return (
    <div>
      {setup && <TablesPreview setup={setup} />}
      <div style={{ marginTop: 8 }}><Editor value={src} onChange={setSrc} onRun={go} minLines={1} label="SQL example" /></div>
      <div className="runner-bar">
        <button className="btn sm primary" onClick={go}><Play size={15} /> Run SQL</button>
        <button className={`btn sm ${explain ? "on-soft" : "ghost"}`} onClick={() => setExplain(!explain)}><MessageSquareText size={15} /> Explain line by line</button>
        {src !== code && <button className="btn sm ghost" onClick={() => { setSrc(code); setRes(null); }}><RotateCcw size={15} /> Reset</button>}
      </div>
      {explain && <LineByLine code={src} lang="sql" />}
      <SqlResult res={res} />
    </div>
  );
}
