// A small Python syntax highlighter (no dependencies). Returns HTML.
const KW = new Set("False None True and as assert async await break class continue def del elif else except finally for from global if import in is lambda nonlocal not or pass raise return try while with yield".split(" "));
const BI = new Set("print len range int str float bool list dict set tuple sum min max sorted enumerate zip input type isinstance round abs open map filter any all reversed super".split(" "));
const TOKEN = /(#[^\n]*)|([rbfuRBFU]{0,2}(?:"""[\s\S]*?(?:"""|$)|'''[\s\S]*?(?:'''|$)|"(?:\\.|[^"\\\n])*"?|'(?:\\.|[^'\\\n])*'?))|(\b\d[\d_]*\.?\d*(?:e[+-]?\d+)?\b)|([A-Za-z_]\w*)/g;
const esc = (s) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");

export function highlight(src) {
  let out = "";
  let last = 0;
  let prevWord = "";
  src.replace(TOKEN, (m, com, str, num, word, idx) => {
    out += esc(src.slice(last, idx));
    last = idx + m.length;
    let cls = null;
    if (com) cls = "com";
    else if (str) cls = "str";
    else if (num) cls = "num";
    else if (word) {
      if (KW.has(word)) cls = "kw";
      else if (prevWord === "def" || prevWord === "class") cls = "fn";
      else if (word === "self") cls = "self";
      else if (BI.has(word)) cls = "bi";
      else if (src[last] === "(") cls = "fn";
      prevWord = word;
    }
    out += cls ? `<span class="tk-${cls}">${esc(m)}</span>` : esc(m);
    return m;
  });
  return out + esc(src.slice(last));
}
