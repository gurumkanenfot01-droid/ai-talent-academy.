// Explain mode: when on, tapping any text on the page explains it line by line.
// At any time, selecting words shows a small "Explain" button.
import { useEffect, useState } from "react";
import { Lightbulb, X } from "lucide-react";
import { useAi, setExplainOn, openExplain } from "./bus.js";

const BLOCKS = "pre, p, li, h1, h2, h3, h4, td, th, label, blockquote, figcaption, .learn-text, .sim-prompt, .sim-text, .rich-text, .model-text, .context, .bubble, .fb-note, .why, .callout, .opt, .interviewer-q, .dim-row, .xp-orig, .road-step, .card h3, button, a";
const SKIP = "input, textarea, select, [contenteditable], .xp-panel, .ai-assistant, .topbar, .bottom-nav, .xp-chip, .explain-bar, .modal-back svg";

export function ExplainBar() {
  const { explainOn } = useAi();
  if (!explainOn) return null;
  return (
    <div className="explain-bar" role="status">
      <Lightbulb size={16} />
      <span className="grow">Explain mode is on: tap any sentence, heading or paragraph to see it line by line in simple words.</span>
      <button className="btn sm" onClick={() => setExplainOn(false)}><X size={14} /> Turn off</button>
    </div>
  );
}

export default function ExplainMode() {
  const { explainOn } = useAi();
  const [chip, setChip] = useState(null); // { x, y, text }

  useEffect(() => {
    document.body.classList.toggle("explain-mode", explainOn);
    if (!explainOn) return undefined;
    const onClick = (e) => {
      const t = e.target;
      if (!(t instanceof Element) || t.closest(SKIP) || !t.closest("main")) return;
      if (window.getSelection()?.toString().trim()) return; // a selection is handled by the chip
      const el = t.closest(BLOCKS);
      if (!el) return;
      const text = (el.innerText || el.textContent || "").trim();
      if (text.length < 2) return;
      e.preventDefault();
      e.stopPropagation();
      openExplain(text, { code: el.matches("pre") || !!el.closest("pre, .editor, .code-static") });
    };
    document.addEventListener("click", onClick, true);
    return () => document.removeEventListener("click", onClick, true);
  }, [explainOn]);

  useEffect(() => {
    let timer;
    const check = () => {
      clearTimeout(timer);
      timer = setTimeout(() => {
        const sel = window.getSelection();
        const text = sel?.toString().trim() || "";
        if (text.length < 2 || text.length > 3000 || !sel.rangeCount) return setChip(null);
        const node = sel.anchorNode?.parentElement;
        if (!node || !node.closest("main") || node.closest(SKIP)) return setChip(null);
        const r = sel.getRangeAt(0).getBoundingClientRect();
        setChip({ x: Math.min(Math.max(r.left + r.width / 2, 60), innerWidth - 60), y: r.top > 70 ? r.top - 8 : r.bottom + 44, text });
      }, 250);
    };
    document.addEventListener("selectionchange", check);
    const hide = () => setChip(null);
    addEventListener("scroll", hide, { passive: true });
    return () => { document.removeEventListener("selectionchange", check); removeEventListener("scroll", hide); clearTimeout(timer); };
  }, []);

  if (!chip) return null;
  return (
    <button className="xp-chip" style={{ left: chip.x, top: chip.y }}
      onMouseDown={(e) => e.preventDefault()}
      onClick={() => { openExplain(chip.text); setChip(null); window.getSelection()?.removeAllRanges(); }}>
      <Lightbulb size={14} /> Explain
    </button>
  );
}
