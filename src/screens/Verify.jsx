// Public certificate check: #/verify/<code>. Anyone (a recruiter, a platform) can open it, no sign-in needed.
import { useEffect, useState } from "react";
import { ShieldCheck, ShieldX, Loader2, Search } from "lucide-react";
import { getCertificate } from "../social/api.js";

export default function Verify({ code: initial = "" }) {
  const [code, setCode] = useState(initial.toUpperCase());
  const [state, setState] = useState(initial ? { loading: true } : null);
  const look = (c) => {
    c = c.trim().toUpperCase();
    if (!c) return;
    setState({ loading: true });
    getCertificate(c).then((cert) => setState({ cert, code: c }), (e) => setState({ error: e.message, code: c }));
  };
  useEffect(() => { if (initial) look(initial); }, [initial]); // eslint-disable-line react-hooks/exhaustive-deps
  const c = state?.cert;
  return (
    <div className="page narrow">
      <div className="eyebrow">Certificate check</div>
      <h1 style={{ fontSize: "1.9rem", marginTop: 6 }}>Verify an AI Talent Academy certificate</h1>
      <form className="row" style={{ gap: 8, marginTop: 14 }} onSubmit={(e) => { e.preventDefault(); location.hash = `#/verify/${code.trim().toUpperCase()}`; look(code); }}>
        <input className="input grow" aria-label="Certificate ID" placeholder="Certificate ID, e.g. ATA-1AB2C3D" value={code} onChange={(e) => setCode(e.target.value)} />
        <button className="btn primary"><Search size={15} /> Check</button>
      </form>
      {state?.loading && <p className="muted" style={{ marginTop: 18 }}><Loader2 size={16} className="spin" /> Checking…</p>}
      {state?.error && <div className="notice bad" style={{ marginTop: 18 }}>Could not check right now: {state.error}</div>}
      {state && !state.loading && !state.error && (c ? (
        <section className={`verify-card${c.revoked ? " revoked" : ""}`}>
          <div className="verify-head">{c.revoked ? <ShieldX size={34} /> : <ShieldCheck size={34} />}<div><b>{c.revoked ? "This certificate was revoked" : "Valid certificate"}</b><span>{c.code}</span></div></div>
          <dl className="verify-dl">
            <dt>Awarded to</dt><dd>{c.holder_name}</dd>
            <dt>For completing</dt><dd>{c.title}{c.subtitle ? <span className="small muted"> · {c.subtitle}</span> : null}</dd>
            <dt>Average score</dt><dd>{Math.round((c.score || 0) * 100)}%</dd>
            <dt>Issued</dt><dd>{new Date(c.issued_at).toLocaleDateString(undefined, { day: "numeric", month: "long", year: "numeric" })}</dd>
            <dt>Issued by</dt><dd>AI Talent Academy</dd>
          </dl>
          <p className="small muted" style={{ margin: 0 }}>{c.revoked ? "The academy has withdrawn this certificate. It should not be relied on." : "This record is held by AI Talent Academy. Certificates are earned by passing the course's lessons, checks and missions online."}</p>
        </section>
      ) : (
        <section className="verify-card revoked"><div className="verify-head"><ShieldX size={34} /><div><b>No certificate found</b><span>{state.code}</span></div></div><p className="small muted" style={{ margin: 0 }}>Check the ID for typos. It looks like ATA- followed by 7 letters and numbers.</p></section>
      ))}
    </div>
  );
}
