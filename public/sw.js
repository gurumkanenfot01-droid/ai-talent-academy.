// Offline support: the app shell and everything a learner has opened are cached, so lessons,
// the Bootcamp notes, practice and saved progress keep working without internet.
// The AI (/api) always needs a connection and is never cached.
const VERSION = "ata-v3"; // bump to make every phone drop its old saved copy
const SHELL = ["./", "index.html", "manifest.webmanifest", "favicon.svg", "icons/icon-192.png", "icons/icon-512.png"];

self.addEventListener("install", (e) => {
  e.waitUntil(caches.open(VERSION).then((c) => c.addAll(SHELL)).then(() => self.skipWaiting()));
});
self.addEventListener("activate", (e) => {
  e.waitUntil(caches.keys().then((keys) => Promise.all(keys.filter((k) => k !== VERSION).map((k) => caches.delete(k)))).then(() => self.clients.claim()));
});
self.addEventListener("fetch", (e) => {
  const req = e.request;
  const url = new URL(req.url);
  if (req.method !== "GET" || url.origin !== location.origin || url.pathname.startsWith("/api/")) return;
  // Pages: try the network first (so updates arrive), fall back to the cached app.
  if (req.mode === "navigate") {
    e.respondWith(fetch(req).then((res) => { const copy = res.clone(); caches.open(VERSION).then((c) => c.put("index.html", copy)); return res; })
      .catch(() => caches.match("index.html").then((r) => r || caches.match("./"))));
    return;
  }
  // Versioned or large files (code bundles, Python, OCR) never change under the same name: cached copy first.
  // Other files (pictures, worker scripts) are served from the cache and refreshed in the background.
  const keep = (res) => { if (res.ok && res.type === "basic") { const copy = res.clone(); caches.open(VERSION).then((c) => c.put(req, copy)); } return res; };
  if (/^\/(assets|pyodide|ocr)\//.test(url.pathname)) {
    e.respondWith(caches.match(req).then((hit) => hit || fetch(req).then(keep)));
  } else {
    e.respondWith(caches.match(req).then((hit) => { const net = fetch(req).then(keep).catch(() => hit); return hit || net; }));
  }
});
