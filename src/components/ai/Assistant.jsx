// "Ask AI": Pip, the site assistant. Uses Claude through /api/ai when it's switched on;
// otherwise answers from the site's own guides.
import { useEffect, useRef, useState } from "react";
import { X, Send, Sparkles, BookOpen, Volume2, Square, Trash2, Lightbulb, Loader2 } from "lucide-react";
import { useAi, openAssistant, closeAssistant, openExplain } from "./bus.js";
import { aiStatus, chatWithAi, pageContext } from "../../ai/client.js";
import { searchGuides, suggestionsFor } from "../../ai/guides.js";
import { speak, stopSpeaking } from "../Walkthrough.jsx";
import { useAuth } from "../../lib/auth.js";
import Pip from "../Pip.jsx";
import Markdownish from "./Markdownish.jsx";
import { useBackClose } from "../../lib/history.js";

const KEY = "ata-assistant-chat";
const load = () => { try { return JSON.parse(sessionStorage.getItem(KEY) || "[]"); } catch { return []; } };

function offlineAnswer(q) {
  const hits = searchGuides(q, 3);
  if (!hits.length) return { text: "I couldn't find that in the site's guides. Try different words, or ask in the Community: #/community", source: "guide" };
  return { text: ["Here's what the site's guides say:", ...hits.map((h) => `**${h.title}**\n${h.text.split("\n").slice(0, 6).join("\n")}${h.href ? `\n${h.href}` : ""}`)].join("\n\n"), source: "guide" };
}

function Say({ text }) {
  const [on, setOn] = useState(false);
  return <button className="icon-btn sm" aria-label={on ? "Stop reading" : "Read aloud"} onClick={() => { if (on) { stopSpeaking(); setOn(false); } else { setOn(true); speak(text.replace(/#\/[\w/-]+/g, ""), () => setOn(false)); } }}>{on ? <Square size={13} /> : <Volume2 size={14} />}</button>;
}

export default function Assistant() {
  const { assistant, ask } = useAi();
  useBackClose(!!assistant, closeAssistant);
  const auth = useAuth();
  const [msgs, setMsgs] = useState(load);
  const [input, setInput] = useState("");
  const [busy, setBusy] = useState(false);
  const [status, setStatus] = useState(null);
  const [page, setPage] = useState(location.hash || "#/");
  const listRef = useRef(null);
  const abort = useRef(null);

  useEffect(() => { aiStatus().then(setStatus); }, []);
  useEffect(() => { const f = () => setPage(location.hash || "#/"); addEventListener("hashchange", f); return () => removeEventListener("hashchange", f); }, []);
  useEffect(() => { try { sessionStorage.setItem(KEY, JSON.stringify(msgs.slice(-30))); } catch { /* ignore */ } }, [msgs]);
  useEffect(() => { listRef.current?.scrollTo(0, listRef.current.scrollHeight); }, [msgs, assistant]);
  useEffect(() => { if (assistant && ask) send(ask.text); }, [ask]); // eslint-disable-line react-hooks/exhaustive-deps

  const aiOn = status?.enabled && (!status.signin || auth.session);

  async function send(text) {
    const q = text.trim();
    if (!q || busy) return;
    setInput("");
    const history = [...msgs, { role: "user", content: q }];
    setMsgs([...history, { role: "assistant", content: "", pending: true }]);
    if (!aiOn) {
      setMsgs([...history, { role: "assistant", ...offlineAnswer(q), content: offlineAnswer(q).text }]);
      return;
    }
    setBusy(true);
    abort.current = new AbortController();
    try {
      const full = await chatWithAi(history.filter((m) => !m.error).map(({ role, content }) => ({ role, content })), pageContext(),
        (t) => setMsgs([...history, { role: "assistant", content: t, pending: true, source: "ai" }]), abort.current.signal);
      setMsgs([...history, { role: "assistant", content: full || "Sorry, I didn't get an answer. Please try again.", source: "ai" }]);
    } catch (e) {
      if (e.name === "AbortError") return;
      const fb = offlineAnswer(q);
      setMsgs([...history, { role: "assistant", content: `${e.message}\n\n${fb.text}`, source: "guide", error: true }]);
    } finally { setBusy(false); }
  }

  if (!assistant) {
    return <button className="ai-fab" onClick={() => openAssistant()} aria-label="Ask AI for help"><Sparkles size={18} /><span>Ask AI</span></button>;
  }
  const suggestions = suggestionsFor(page);
  return (
    <section className="ai-assistant" role="dialog" aria-label="AI assistant">
      <div className="as-head">
        <span className="as-face"><Pip size={34} mood="happy" /></span>
        <div className="grow"><b>Pip, your AI guide</b>
          <div className="small faint">{status == null ? "Checking…" : aiOn ? "AI answers about this page and the site" : status.enabled ? "Sign in for AI answers. Using the site's guides for now." : "Answers from the site's guides (AI not switched on yet)"}</div>
        </div>
        {msgs.length > 0 && <button className="icon-btn sm" onClick={() => { abort.current?.abort(); setMsgs([]); }} aria-label="Clear the chat"><Trash2 size={14} /></button>}
        <button className="icon-btn sm" onClick={() => { abort.current?.abort(); stopSpeaking(); closeAssistant(); }} aria-label="Close"><X size={16} /></button>
      </div>
      <div className="as-list" ref={listRef}>
        {msgs.length === 0 && <div className="as-empty">
          <p>Hi! Ask me anything about this page, the lessons, AI training platforms or how to do a task. I explain in simple words.</p>
          <p className="small faint">Tip: turn on <Lightbulb size={12} /> Explain (top bar) and tap any text for a line-by-line explanation.</p>
        </div>}
        {msgs.map((m, i) => (
          <div key={i} className={`as-msg ${m.role}`}>
            {m.role === "assistant" && m.pending && !m.content ? <span className="faint row" style={{ gap: 6 }}><Loader2 size={14} className="spin" /> Thinking…</span>
              : m.role === "assistant" ? <Markdownish text={m.content} /> : m.content}
            {m.role === "assistant" && !m.pending && m.content && (
              <div className="as-tools">
                <span className="small faint">{m.source === "ai" ? <><Sparkles size={11} /> AI</> : <><BookOpen size={11} /> Site guides</>}</span>
                <span className="grow" />
                <Say text={m.content} />
                <button className="icon-btn sm" aria-label="Explain this answer line by line" title="Explain line by line" onClick={() => openExplain(m.content)}><Lightbulb size={14} /></button>
              </div>
            )}
          </div>
        ))}
      </div>
      <div className="as-suggest">{suggestions.map((s) => <button key={s} className="pick" disabled={busy} onClick={() => send(s)}>{s}</button>)}</div>
      <form className="as-input" onSubmit={(e) => { e.preventDefault(); send(input); }}>
        <textarea rows={1} value={input} placeholder="Ask a question…" aria-label="Your question" maxLength={2000}
          onChange={(e) => setInput(e.target.value)} onKeyDown={(e) => { if (e.key === "Enter" && !e.shiftKey) { e.preventDefault(); send(input); } }} />
        <button className="btn primary" disabled={busy || !input.trim()} aria-label="Send">{busy ? <Loader2 size={16} className="spin" /> : <Send size={16} />}</button>
      </form>
      <div className="as-note small faint">AI can make mistakes. Check important facts, and follow each platform's own rules.</div>
    </section>
  );
}
