// Talks to the Python worker. One shared worker; if code runs too long the
// worker is terminated and a fresh one is started.
const TIMEOUT_MS = 12000;
let worker = null;
let readyPromise = null;
let seq = 0;
const pending = new Map();
const listeners = new Set();
export let pythonReady = false;

function start() {
  worker = new Worker(new URL("py-worker.js", document.baseURI));
  pythonReady = false;
  readyPromise = new Promise((resolve) => {
    worker.onmessage = (e) => {
      const m = e.data;
      if (m.type === "ready") { pythonReady = true; listeners.forEach((f) => f(true)); resolve(); return; }
      const p = pending.get(m.id);
      if (p) { clearTimeout(p.timer); pending.delete(m.id); p.resolve(m); }
    };
  });
  worker.onerror = (e) => {
    pending.forEach((p) => p.resolve({ output: "", error: "Python could not start: " + (e.message || "network error") }));
    pending.clear();
  };
}

export function warmUp() { if (!worker) start(); return readyPromise; }
export function onReady(f) { listeners.add(f); return () => listeners.delete(f); }

export async function runPython(code, { tests, stdin, trace } = {}) {
  warmUp();
  await readyPromise;
  const id = ++seq;
  return new Promise((resolve) => {
    const timer = setTimeout(() => {
      pending.delete(id);
      worker.terminate();
      start();
      resolve({ output: "", error: "Stopped: your code ran for more than 12 seconds. Is there a loop that never ends?", results: tests ? tests.map((t) => ({ name: t.name, pass: false, msg: "Timed out" })) : null });
    }, TIMEOUT_MS);
    pending.set(id, { resolve, timer });
    worker.postMessage({ id, code, tests, stdin, trace });
  });
}
