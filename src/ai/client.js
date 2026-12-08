// Talks to /api/ai. If the AI isn't switched on (no key, static hosting or offline),
// everything falls back to the built-in glossary and guide search.
import { supa } from "../lib/supa.js";
import { findTerms, simplerWords } from "./glossary.js";
import { explainLines as explainCodeLines, detectLang } from "../lib/explain.js";

let statusPromise = null;
export function aiStatus() {
  if (!statusPromise) {
    const ctl = new AbortController();
    const t = setTimeout(() => ctl.abort(), 5000);
    statusPromise = fetch("/api/ai", { signal: ctl.signal })
      .then((r) => (r.ok && (r.headers.get("content-type") || "").includes("json") ? r.json() : { enabled: false }))
      .catch(() => ({ enabled: false }))
      .finally(() => clearTimeout(t));
  }
  return statusPromise;
}

async function authHeaders() {
  const h = { "Content-Type": "application/json" };
  if (supa) {
    const { data } = await supa.auth.getSession();
    if (data.session) h.Authorization = `Bearer ${data.session.access_token}`;
  }
  return h;
}

export function pageContext() {
  const main = document.querySelector("main");
  const h1 = main?.querySelector("h1, h2");
  return {
    page: location.hash || "#/",
    title: (h1?.textContent || document.title).trim().slice(0, 120),
    text: (main?.innerText || "").replace(/\n{3,}/g, "\n\n").slice(0, 6000),
  };
}

// ---------- explanations
const CACHE_KEY = "ata-explain-cache-v1";
function cacheGet() { try { return JSON.parse(localStorage.getItem(CACHE_KEY) || "{}"); } catch { return {}; } }
function cacheSet(k, v) {
  try {
    const c = cacheGet();
    c[k] = v;
    const keys = Object.keys(c);
    if (keys.length > 150) for (const old of keys.slice(0, keys.length - 150)) delete c[old];
    localStorage.setItem(CACHE_KEY, JSON.stringify(c));
  } catch { /* storage full or private mode */ }
}
const hash = (s) => { let h = 5381; for (let i = 0; i < s.length; i++) h = ((h << 5) + h + s.charCodeAt(i)) >>> 0; return h.toString(36) + s.length; };

export function looksLikeCode(text) {
  const lines = text.split("\n").filter((l) => l.trim());
  if (lines.length < 1) return false;
  const codey = lines.filter((l) => /^\s*(def |class |import |from \w+ import|for .+:|if .+:|while .+:|return\b|print\(|SELECT\b|INSERT\b|UPDATE\b|CREATE TABLE|[\w.]+\s*=\s*\S|[\w.]+\(.*\)\s*$|>>>|\$ |git |pip |npm )/.test(l)).length;
  return codey / lines.length >= 0.5;
}

// Built-in explanation: simpler words + glossary meanings (or the code explainer for code).
export function offlineExplain(lines, isCode) {
  if (isCode) {
    const rows = explainCodeLines(lines.join("\n"), detectLang(lines.join("\n")));
    return rows.map((r) => ({ simple: r.text ? r.text.replace(/`/g, "") : "", example: "", words: [] }));
  }
  return lines.map((l) => ({ simple: simplerWords(l) || "", example: "", words: findTerms(l, 4) }));
}

export async function explainWithAi(lines, ctx) {
  const key = hash(lines.join("\n"));
  const cached = cacheGet()[key];
  if (cached) return cached;
  const r = await fetch("/api/ai", { method: "POST", headers: await authHeaders(), body: JSON.stringify({ mode: "explain", lines, context: { page: ctx.page, title: ctx.title } }) });
  const data = await r.json().catch(() => ({}));
  if (!r.ok || data.error) throw new Error(data.error || "The AI is not available right now.");
  cacheSet(key, data.lines);
  return data.lines;
}

// ---------- a fresh simple example for a lesson section
export async function exampleWithAi(title, text) {
  const key = "ex" + hash(title + "|" + text);
  const cached = cacheGet()[key];
  if (cached && Math.random() < 0.5) return cached; // sometimes reuse, sometimes a new one
  const r = await fetch("/api/ai", { method: "POST", headers: await authHeaders(), body: JSON.stringify({ mode: "example", title, text, context: { page: location.hash } }) });
  const data = await r.json().catch(() => ({}));
  if (!r.ok || data.error) throw new Error(data.error || "The AI is not available right now.");
  cacheSet(key, data);
  return data;
}

// ---------- interview coaching
export async function interviewWithAi(payload) {
  const r = await fetch("/api/ai", { method: "POST", headers: await authHeaders(), body: JSON.stringify({ mode: "interview", ...payload }) });
  const data = await r.json().catch(() => ({}));
  if (!r.ok || data.error) throw new Error(data.error || "The AI is not available right now.");
  return data;
}

export async function recruiterWithAi(payload) {
  const r = await fetch("/api/ai", { method: "POST", headers: await authHeaders(), body: JSON.stringify({ mode: "recruiter", ...payload }) });
  const data = await r.json().catch(() => ({}));
  if (!r.ok || data.error) throw new Error(data.error || "The AI is not available right now.");
  return data;
}

// ---------- CV fixer
export async function cvFixWithAi(payload) {
  const r = await fetch("/api/ai", { method: "POST", headers: await authHeaders(), body: JSON.stringify({ mode: "cvfix", ...payload }) });
  const data = await r.json().catch(() => ({}));
  if (!r.ok || data.error) throw new Error(data.error || "The AI is not available right now.");
  return data;
}

// ---------- live video interview
export async function liveInterviewAi(payload, ms = 8000) {
  const ctl = new AbortController(); const t = setTimeout(() => ctl.abort(), ms);
  try {
    const r = await fetch("/api/ai", { method: "POST", headers: await authHeaders(), signal: ctl.signal, body: JSON.stringify({ mode: "liveiv", ...payload }) });
    const data = await r.json().catch(() => ({}));
    if (!r.ok || data.error) throw new Error(data.error || "The AI is not available right now.");
    return data;
  } finally { clearTimeout(t); }
}

// ---------- check a short answer (Bootcamp task bank)
export async function checkAnswerAi(payload) {
  const r = await fetch("/api/ai", { method: "POST", headers: await authHeaders(), body: JSON.stringify({ mode: "check", ...payload }) });
  const data = await r.json().catch(() => ({}));
  if (!r.ok || data.error) throw new Error(data.error || "The AI is not available right now.");
  return data;
}

// ---------- translate a batch of page texts
export async function translateAi(texts, lang) {
  const r = await fetch("/api/ai", { method: "POST", headers: await authHeaders(), body: JSON.stringify({ mode: "translate", texts, lang }) });
  const data = await r.json().catch(() => ({}));
  if (!r.ok || data.error) throw new Error(data.error || "The AI is not available right now.");
  return data.items;
}

// ---------- chat (streamed)
export async function chatWithAi(messages, ctx, onText, signal) {
  const r = await fetch("/api/ai", { method: "POST", headers: await authHeaders(), signal, body: JSON.stringify({ mode: "chat", messages, context: ctx }) });
  if (!r.ok) {
    const data = await r.json().catch(() => ({}));
    throw new Error(data.error || "The AI is not available right now.");
  }
  const reader = r.body.getReader();
  const dec = new TextDecoder();
  let text = "";
  for (;;) {
    const { done, value } = await reader.read();
    if (done) break;
    text += dec.decode(value, { stream: true });
    onText(text);
  }
  return text;
}

// ---------- "Study my CV" personal guide
export async function cvStudyWithAi(payload) {
  const r = await fetch("/api/ai", { method: "POST", headers: await authHeaders(), body: JSON.stringify({ mode: "cvstudy", ...payload }) });
  const data = await r.json().catch(() => ({}));
  if (!r.ok || data.error) { const e = new Error(data.error || "The AI is not available right now."); e.status = r.status; throw e; }
  return data;
}
