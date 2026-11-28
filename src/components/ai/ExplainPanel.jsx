// Line-by-line simple explanation of any text on the site.
import { useEffect, useMemo, useState } from "react";
import { X, Volume2, Square, Sparkles, BookOpen, MessageCircleQuestion, Loader2 } from "lucide-react";
import { useAi, closeExplain, openAssistant } from "./bus.js";
import { splitLines } from "../../ai/glossary.js";
import { aiStatus, explainWithAi, offlineExplain, looksLikeCode, pageContext } from "../../ai/client.js";
import { speak, stopSpeaking } from "../Walkthrough.jsx";
import { useAuth } from "../../lib/auth.js";
import { useBackClose } from "../../lib/history.js";

function Say({ text, label = "Read aloud" }) {
  const [on, setOn] = useState(false);
  return <button className="icon-btn sm" aria-label={label} title={label} onClick={() => { if (on) { stopSpeaking(); setOn(false); } else { setOn(true); speak(text, () => setOn(false)); } }}>{on ? <Square size={14} /> : <Volume2 size={15} />}</button>;
}

export default function ExplainPanel() {
  const { explain } = useAi();
  useBackClose(!!explain, closeExplain);
  const auth = useAuth();
  const [res, setRes] = useState(null); // { rows, source, note }
  const [busy, setBusy] = useState(false);
  const isCode = useMemo(() => !!explain && (explain.code || looksLikeCode(explain.text)), [explain]);
  const lines = useMemo(() => {
    if (!explain) return [];
    return isCode ? explain.text.split("\n").filter((l) => l.trim()).slice(0, 40) : splitLines(explain.text);
  }, [explain, isCode]);

  useEffect(() => {
    if (!explain) return undefined;
    let live = true;
    const offline = (note) => live && setRes({ rows: offlineExplain(lines, isCode), source: "built-in", note });
    setRes(null);
    (async () => {
      const st = await aiStatus();
      if (!st.enabled) return offline(null);
      if (st.signin && !auth.session) return offline("Sign in to get full AI explanations.");
      setBusy(true);
      try {
        const rows = await explainWithAi(lines, pageContext());
        // keep the built-in "words to know" when the AI gave none for a line
        const local = offlineExplain(lines, isCode);
        if (live) setRes({ rows: rows.map((r, i) => ({ ...r, words: r.words?.length ? r.words : local[i].words })), source: "ai" });
      } catch (e) {
        offline(e.message);
      } finally { if (live) setBusy(false); }
    })();
    const onKey = (e) => e.key === "Escape" && closeExplain();
    addEventListener("keydown", onKey);
    return () => { live = false; stopSpeaking(); removeEventListener("keydown", onKey); };
  }, [explain]); // eslint-disable-line react-hooks/exhaustive-deps

  if (!explain) return null;
  const all = res ? lines.map((l, i) => `Line ${i + 1}. ${l}. ${res.rows[i]?.simple || ""} ${res.rows[i]?.example || ""}`).join(" ") : "";
  return (
    <aside className="xp-panel" role="dialog" aria-label="Line by line explanation">
      <div className="xp-head">
        <BookOpen size={18} color="var(--brand)" />
        <b className="grow">Line by line, in simple words</b>
        {res && <Say text={all} label="Read everything aloud" />}
        <button className="icon-btn sm" onClick={closeExplain} aria-label="Close"><X size={16} /></button>
      </div>
      <div className="xp-body">
        <div className="xp-source">
          {busy ? <><Loader2 size={14} className="spin" /> The AI is explaining each line…</>
            : res?.source === "ai" ? <><Sparkles size={14} /> AI explanation</>
            : res ? <><BookOpen size={14} /> Built-in explanation{isCode ? " of the code" : ": simpler words and words to know"}</> : null}
        </div>
        {res?.note && <div className="notice small">{res.note}</div>}
        {!res && busy && lines.map((l, i) => <div key={i} className="xp-line skeleton"><span className="xp-n">{i + 1}</span><div className="grow"><div className="xp-orig">{l}</div><div className="sk-bar" /></div></div>)}
        {res && lines.map((l, i) => {
          const r = res.rows[i] || {};
          return (
            <div key={i} className="xp-line">
              <span className="xp-n">{i + 1}</span>
              <div className="grow">
                <div className={`xp-orig${isCode ? " code" : ""}`}>{l}</div>
                {r.simple ? <div className="xp-simple"><span className="lbl">{isCode ? "What it does" : "In simple words"}</span>{r.simple}</div>
                  : !isCode && <div className="xp-simple faint small">{r.words?.length ? "The words are simple; see the meanings below." : "This line is already in plain words. Read it slowly once more."}</div>}
                {r.example && <div className="xp-example"><span className="lbl">Example</span>{r.example}</div>}
                {r.words?.length > 0 && <div className="xp-words"><span className="lbl">Words to know</span>{r.words.map((w, k) => <div key={k}><b>{w.word}</b>: {w.meaning}</div>)}</div>}
              </div>
              <Say text={`${l}. ${r.simple || ""} ${r.example || ""}`} />
            </div>
          );
        })}
      </div>
      <div className="xp-foot">
        <button className="btn sm primary" onClick={() => { const t = explain.text; closeExplain(); openAssistant(`Please explain this more simply, with an easy example:\n\n"${t.slice(0, 1500)}"`); }}><MessageCircleQuestion size={15} /> Ask AI about this</button>
      </div>
    </aside>
  );
}
