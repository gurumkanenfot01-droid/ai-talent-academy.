// "Translate" button: translates the text on the current page (inside <main>) with the AI.
// It changes only the words on screen (text nodes), never the page's structure, and puts the
// English back on "English (original)". Translations are cached on this device per language,
// so a page you've translated before shows instantly and doesn't use the AI again.
import { translateAi } from "../ai/client.js";

export const LANGS = [
  { code: "ha", name: "Hausa", native: "Hausa" },
  { code: "yo", name: "Yoruba", native: "Yorùbá" },
  { code: "ig", name: "Igbo", native: "Igbo" },
  { code: "pcm", name: "Pidgin", native: "Naijá Pidgin" },
  { code: "fr", name: "French", native: "Français" },
  { code: "sw", name: "Swahili", native: "Kiswahili" },
  { code: "ar", name: "Arabic", native: "العربية", rtl: true },
  { code: "pt", name: "Portuguese", native: "Português" },
  { code: "es", name: "Spanish", native: "Español" },
  { code: "am", name: "Amharic", native: "አማርኛ" },
];
export const langByCode = (c) => LANGS.find((l) => l.code === c);

const SKIP = "pre,code,script,style,textarea,input,select,option,svg,kbd,[data-notranslate],.cv-doc,.lvideo-code,.code";
const applied = new Map(); // text node → { orig, tr }

const cacheKey = (lang) => `ata-tr-${lang}`;
function readCache(lang) { try { return JSON.parse(localStorage.getItem(cacheKey(lang)) || "{}"); } catch { return {}; } }
function writeCache(lang, c) {
  try {
    const keys = Object.keys(c);
    if (keys.length > 4000) for (const k of keys.slice(0, keys.length - 4000)) delete c[k];
    localStorage.setItem(cacheKey(lang), JSON.stringify(c));
  } catch { /* storage full or blocked: translations just won't be remembered */ }
}

// Text nodes worth translating, each with its English source text
function collect(root) {
  const out = [];
  const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT, {
    acceptNode(n) {
      const v = n.nodeValue;
      if (!v || !/[A-Za-z]{2}/.test(v)) return NodeFilter.FILTER_REJECT;
      const el = n.parentElement;
      if (!el || el.closest(SKIP)) return NodeFilter.FILTER_REJECT;
      return NodeFilter.FILTER_ACCEPT;
    },
  });
  for (let n = walker.nextNode(); n; n = walker.nextNode()) {
    const rec = applied.get(n);
    const src = rec && n.nodeValue === rec.tr ? rec.orig : n.nodeValue;
    out.push({ node: n, src });
  }
  return out;
}

const core = (s) => s.trim();
function put(node, src, tr) {
  const lead = src.match(/^\s*/)[0], trail = src.match(/\s*$/)[0];
  const value = lead + tr + trail;
  applied.set(node, { orig: src, tr: value });
  if (node.nodeValue !== value) node.nodeValue = value;
}

let busy = false;
export async function translatePage(lang, onProgress = () => {}) {
  const root = document.getElementById("main");
  if (!root || busy) return;
  busy = true;
  try {
    const items = collect(root);
    const cache = readCache(lang);
    // apply what we already know right away
    for (const it of items) { const t = cache[core(it.src)]; if (t) put(it.node, it.src, t); }
    const todo = [...new Set(items.map((it) => core(it.src)).filter((s) => !cache[s]))];
    const batches = [];
    let cur = [], size = 0;
    for (const s of todo) {
      if (cur.length && (cur.length >= 60 || size + s.length > 6000)) { batches.push(cur); cur = []; size = 0; }
      cur.push(s.slice(0, 1200)); size += Math.min(s.length, 1200);
    }
    if (cur.length) batches.push(cur);
    let doneN = 0;
    onProgress(batches.length ? 0 : 1);
    for (const b of batches) {
      const tr = await translateAi(b, lang);
      b.forEach((s, i) => { if (tr[i]) cache[s] = tr[i]; });
      writeCache(lang, cache);
      for (const it of items) { const t = cache[core(it.src)]; if (t && it.node.isConnected) put(it.node, it.src, t); }
      onProgress(++doneN / batches.length);
    }
    setDir(lang);
  } finally { busy = false; }
}

function setDir(lang) {
  const root = document.getElementById("main");
  if (!root) return;
  if (lang) { root.setAttribute("lang", lang); root.setAttribute("dir", langByCode(lang)?.rtl ? "rtl" : "ltr"); }
  else { root.removeAttribute("lang"); root.removeAttribute("dir"); }
}

export function restorePage() {
  for (const [node, rec] of applied) if (node.isConnected && node.nodeValue === rec.tr) node.nodeValue = rec.orig;
  applied.clear();
  setDir(null);
}

// Keep translating as the page changes (new route, a tab opens, feedback appears)
export function watchPage(lang, onProgress, onError) {
  const root = document.getElementById("main");
  if (!root) return () => {};
  let t = null;
  const run = () => translatePage(lang, onProgress).catch(onError);
  const obs = new MutationObserver(() => { clearTimeout(t); t = setTimeout(run, 700); });
  obs.observe(root, { childList: true, subtree: true, characterData: true });
  run();
  return () => { clearTimeout(t); obs.disconnect(); };
}
