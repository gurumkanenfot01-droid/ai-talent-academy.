// Search window: opens from the header button, Ctrl/Cmd+K, "/", or any search box on the site.
import { useEffect, useMemo, useRef, useState } from "react";
import { Search as SearchIcon, X, BookOpen, Layers, Star, Route, Building2, Target, FileText, CornerDownLeft, Mic, ClipboardCheck, ListChecks } from "lucide-react";
import { search, snippet, SUGGESTIONS } from "../lib/search.js";
import { useBackClose } from "../lib/history.js";

const ICON = { Lesson: BookOpen, Module: Layers, "Core skill": Star, "Pathway step": Route, Platform: Building2, Practice: Target, Page: FileText, Interview: Mic, Assessment: ClipboardCheck, "How-to guide": ListChecks };
let openFn = null;
export const openSearch = (q = "") => openFn?.(q);

export function SearchBox({ placeholder = "Search lessons, skills, platforms…" }) {
  return (
    <button className="search-box" onClick={() => openSearch()} aria-label="Search the academy">
      <SearchIcon size={18} /><span className="grow">{placeholder}</span><kbd>Ctrl K</kbd>
    </button>
  );
}

export default function Search() {
  const [open, setOpen] = useState(false);
  const [q, setQ] = useState("");
  const [at, setAt] = useState(0);
  const input = useRef(null);
  const list = useRef(null);
  const results = useMemo(() => search(q), [q]);
  openFn = (v) => { setQ(v); setAt(0); setOpen(true); };
  useBackClose(open, () => setOpen(false));

  useEffect(() => {
    const key = (e) => {
      const typing = /input|textarea|select/i.test(document.activeElement?.tagName || "") || document.activeElement?.isContentEditable;
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "k") { e.preventDefault(); setOpen(true); }
      else if (e.key === "/" && !typing) { e.preventDefault(); setOpen(true); }
    };
    addEventListener("keydown", key);
    return () => removeEventListener("keydown", key);
  }, []);
  useEffect(() => {
    if (!open) return undefined;
    document.body.style.overflow = "hidden";
    setTimeout(() => input.current?.focus(), 20);
    const close = () => setOpen(false);
    addEventListener("hashchange", close);
    return () => { document.body.style.overflow = ""; removeEventListener("hashchange", close); };
  }, [open]);
  useEffect(() => { list.current?.querySelector(".on")?.scrollIntoView({ block: "nearest" }); }, [at]);

  if (!open) return null;
  const go = (it) => { location.hash = it.href.slice(1); setOpen(false); };
  const onKey = (e) => {
    if (e.key === "Escape") setOpen(false);
    else if (e.key === "ArrowDown") { e.preventDefault(); setAt((a) => Math.min(a + 1, results.length - 1)); }
    else if (e.key === "ArrowUp") { e.preventDefault(); setAt((a) => Math.max(a - 1, 0)); }
    else if (e.key === "Enter" && results[at]) go(results[at]);
  };
  return (
    <div className="search-wrap" role="dialog" aria-modal="true" aria-label="Search" onMouseDown={(e) => { if (e.target === e.currentTarget) setOpen(false); }}>
      <div className="search-panel">
        <div className="search-input">
          <SearchIcon size={20} />
          <input ref={input} autoFocus value={q} onChange={(e) => { setQ(e.target.value); setAt(0); }} onKeyDown={onKey} placeholder="Search lessons, skills, platforms, pages…" aria-label="Search" />
          <button className="icon-btn" onClick={() => setOpen(false)} aria-label="Close search"><X size={18} /></button>
        </div>
        <div className="search-results" ref={list}>
          {!q.trim() && <div className="search-empty">
            <div className="lbl">Try</div>
            <div className="row wrap" style={{ gap: 8 }}>{SUGGESTIONS.map((s) => <button key={s} className="pick" onClick={() => { setQ(s); input.current?.focus(); }}>{s}</button>)}</div>
          </div>}
          {q.trim() && !results.length && <div className="search-empty muted">No results for “{q}”. Try a shorter word, or ask Pip with the Ask AI button.</div>}
          {results.map((it, k) => {
            const I = ICON[it.kind] || FileText;
            return (
              <a key={it.href + it.title} href={it.href} className={`search-hit${k === at ? " on" : ""}`} onMouseEnter={() => setAt(k)} onClick={(e) => { e.preventDefault(); go(it); }}>
                <span className="search-ico"><I size={17} /></span>
                <span className="grow">
                  <span className="search-kind">{it.kind}</span>
                  <span className="search-title">{it.title}</span>
                  <span className="search-sub">{snippet(it, q)}</span>
                </span>
                {k === at && <CornerDownLeft size={15} className="faint" />}
              </a>
            );
          })}
        </div>
        <div className="search-foot small faint"><span><kbd>↑</kbd> <kbd>↓</kbd> to move</span><span><kbd>Enter</kbd> to open</span><span><kbd>Esc</kbd> to close</span></div>
      </div>
    </div>
  );
}
