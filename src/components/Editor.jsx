import { useRef, useMemo } from "react";
import { highlight } from "../lib/highlight.js";

// Code editor: a transparent textarea over a highlighted <pre>.
// Tab indents, Shift+Tab un-indents, Enter keeps indentation,
// Ctrl/Cmd+Enter runs.
function insert(ta, text) {
  ta.focus();
  // execCommand keeps the browser's undo history working.
  if (!document.execCommand || !document.execCommand("insertText", false, text)) {
    const { selectionStart: s, selectionEnd: e, value } = ta;
    ta.value = value.slice(0, s) + text + value.slice(e);
    ta.selectionStart = ta.selectionEnd = s + text.length;
    ta.dispatchEvent(new Event("input", { bubbles: true }));
  }
}

export default function Editor({ value, onChange, onRun, minLines = 6, label = "Code editor" }) {
  const ta = useRef(null);
  const pre = useRef(null);
  const gut = useRef(null);
  const html = useMemo(() => highlight(value) + "\n", [value]);
  const used = value.split("\n").length;
  const lines = Math.max(minLines, used);

  const sync = () => {
    if (!ta.current) return;
    pre.current.scrollTop = ta.current.scrollTop;
    pre.current.scrollLeft = ta.current.scrollLeft;
    gut.current.scrollTop = ta.current.scrollTop;
  };

  const onKeyDown = (e) => {
    const t = e.currentTarget;
    if ((e.ctrlKey || e.metaKey) && e.key === "Enter") { e.preventDefault(); onRun?.(); return; }
    if (e.key === "Tab" && !e.shiftKey && t.selectionStart === t.selectionEnd) { e.preventDefault(); insert(t, "    "); return; }
    if (e.key === "Tab" && e.shiftKey) {
      e.preventDefault();
      const s = t.selectionStart;
      const lineStart = t.value.lastIndexOf("\n", s - 1) + 1;
      const spaces = t.value.slice(lineStart).match(/^ {1,4}/);
      if (spaces) {
        t.setSelectionRange(lineStart, lineStart + spaces[0].length);
        insert(t, "");
        t.setSelectionRange(Math.max(lineStart, s - spaces[0].length), Math.max(lineStart, s - spaces[0].length));
      }
      return;
    }
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      const s = t.selectionStart;
      const line = t.value.slice(t.value.lastIndexOf("\n", s - 1) + 1, s);
      let indent = line.match(/^\s*/)[0];
      if (/:\s*(#.*)?$/.test(line)) indent += "    ";
      insert(t, "\n" + indent);
    }
  };

  return (
    <div className="editor" style={{ height: `calc(${lines} * 1.6 * 14px + 28px)`, maxHeight: 520 }}>
      <div className="gutter" ref={gut} aria-hidden="true">
        {Array.from({ length: used }, (_, i) => <div key={i}>{i + 1}</div>)}
      </div>
      <div className="area">
        <pre ref={pre} aria-hidden="true" dangerouslySetInnerHTML={{ __html: html }} />
        <textarea
          ref={ta}
          className="code"
          aria-label={label}
          value={value}
          spellCheck={false}
          autoCapitalize="off"
          autoComplete="off"
          autoCorrect="off"
          onChange={(e) => onChange(e.target.value)}
          onKeyDown={onKeyDown}
          onScroll={sync}
        />
      </div>
    </div>
  );
}

export function StaticCode({ code }) {
  return <pre className="code-static" dangerouslySetInnerHTML={{ __html: highlight(code) }} />;
}
