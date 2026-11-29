// Top-bar "Translate" button: pick a language and the current page is shown in it (AI translation).
import { useEffect, useRef, useState } from "react";
import { Languages, Check, Loader2 } from "lucide-react";
import { LANGS, langByCode, watchPage, restorePage } from "../lib/translate.js";

const KEY = "ata-lang";
const saved = () => { try { return localStorage.getItem(KEY) || ""; } catch { return ""; } };

export default function TranslateButton() {
  const [lang, setLang] = useState(saved);
  const [open, setOpen] = useState(false);
  const [prog, setProg] = useState(null);
  const [err, setErr] = useState(null);
  const box = useRef(null);

  useEffect(() => {
    try { lang ? localStorage.setItem(KEY, lang) : localStorage.removeItem(KEY); } catch { /* ignore */ }
    if (!lang) { restorePage(); return; }
    setErr(null);
    let stop = () => {};
    stop = watchPage(lang, (p) => setProg(p >= 1 ? null : p), (e) => { stop(); restorePage(); setProg(null); setErr(e.message); setLang(""); });
    return () => stop();
  }, [lang]);

  useEffect(() => {
    if (!open) return;
    const close = (e) => { if (!box.current?.contains(e.target)) setOpen(false); };
    const esc = (e) => e.key === "Escape" && setOpen(false);
    document.addEventListener("pointerdown", close); document.addEventListener("keydown", esc);
    return () => { document.removeEventListener("pointerdown", close); document.removeEventListener("keydown", esc); };
  }, [open]);

  const cur = langByCode(lang);
  const pick = (c) => { setOpen(false); if (c === lang) return; restorePage(); setLang(c); };
  return (
    <div className="tr-wrap" ref={box} data-notranslate>
      <button className={`icon-btn tr-btn${lang ? " on" : ""}`} onClick={() => setOpen(!open)} aria-haspopup="menu" aria-expanded={open}
        aria-label={cur ? `Page language: ${cur.name}. Change language` : "Translate this page into another language"} title="Translate">
        {prog != null ? <Loader2 size={18} className="spin" /> : <Languages size={18} />}<span>{cur ? cur.name : "Translate"}</span>
      </button>
      {open && (
        <div className="tr-menu" role="menu" aria-label="Choose a language">
          <p className="small faint" style={{ margin: "2px 8px 6px" }}>Read this site in your language (AI translation; the original English stays one tap away).</p>
          <button role="menuitemradio" aria-checked={!lang} className="tr-item" onClick={() => pick("")}><span>English (original)</span>{!lang && <Check size={15} />}</button>
          {LANGS.map((l) => (
            <button key={l.code} role="menuitemradio" aria-checked={lang === l.code} className="tr-item" onClick={() => pick(l.code)}>
              <span>{l.name} <i className="faint" lang={l.code}>{l.native !== l.name ? l.native : ""}</i></span>{lang === l.code && <Check size={15} />}
            </button>
          ))}
        </div>
      )}
      {prog != null && <div className="tr-toast" role="status">Translating into {cur?.name}… {Math.round(prog * 100)}%</div>}
      {err && <div className="tr-toast bad" role="alert">Translation stopped: {err} <button className="btn ghost sm" onClick={() => setErr(null)}>OK</button></div>}
    </div>
  );
}
