// "Simple example" card: an everyday comparison for the topic, read aloud on request,
// plus a fresh AI example when the AI is switched on.
import { useEffect, useState } from "react";
import { Sparkles, Volume2, Lightbulb, Loader2 } from "lucide-react";
import Rich from "../Rich.jsx";
import { speak } from "../Walkthrough.jsx";
import { openExplain } from "../ai/bus.js";
import { aiStatus, exampleWithAi } from "../../ai/client.js";
import { useAuth } from "../../lib/auth.js";

export default function SimpleExample({ theme, title, text }) {
  const auth = useAuth();
  const [ai, setAi] = useState(false);
  const [extra, setExtra] = useState(null);
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState(null);
  useEffect(() => { aiStatus().then((s) => setAi(s.enabled && (!s.signin || !!auth.session))); }, [auth.session]);
  if (!theme?.example && !ai) return null;
  const more = async () => {
    setBusy(true); setErr(null);
    try { setExtra(await exampleWithAi(title, text)); } catch (e) { setErr(e.message); }
    setBusy(false);
  };
  return (
    <div className="simple-ex">
      <span className="simple-ex-emoji" aria-hidden="true">{theme?.hero || "💡"}</span>
      <div className="grow">
        <div className="lbl">Simple example</div>
        {theme?.example && <p><Rich text={theme.example} /></p>}
        {extra && <div className="simple-ex-ai"><div className="lbl"><Sparkles size={12} /> Another example</div><p><Rich text={extra.example} /></p>{extra.analogy && <p className="muted"><b>Think of it like:</b> {extra.analogy}</p>}</div>}
        {err && <div className="small" style={{ color: "var(--bad)" }}>{err}</div>}
        <div className="row wrap" style={{ gap: 6, marginTop: 6 }}>
          {theme?.example && <button className="btn sm ghost" onClick={() => speak(theme.example)}><Volume2 size={14} /> Read aloud</button>}
          {theme?.example && <button className="btn sm ghost" onClick={() => openExplain(theme.example)}><Lightbulb size={14} /> Line by line</button>}
          {ai && <button className="btn sm" onClick={more} disabled={busy}>{busy ? <Loader2 size={14} className="spin" /> : <Sparkles size={14} />} {extra ? "Another one" : "Another simple example"}</button>}
        </div>
      </div>
    </div>
  );
}
