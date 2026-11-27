// Runs learners' Python in a Web Worker (Pyodide), so the page never freezes
// and a runaway loop can be stopped by terminating the worker.
importScripts("/pyodide/pyodide.js");

let pyodide = null;
const ready = loadPyodide({ indexURL: "/pyodide/" }).then((p) => {
  pyodide = p;
  self.postMessage({ type: "ready" });
});

// Keep only the useful end of a Python traceback for beginners.
function tidyError(err) {
  const msg = String(err && err.message ? err.message : err);
  const lines = msg.trim().split("\n");
  const keep = [];
  for (let i = lines.length - 1; i >= 0; i--) {
    keep.unshift(lines[i]);
    if (/File "<exec>", line \d+/.test(lines[i])) break;
    if (keep.length > 6) break;
  }
  return keep.join("\n").replace(/File "<exec>", /g, "");
}

self.onmessage = async (e) => {
  const { id, code, tests, stdin } = e.data;
  await ready;
  const out = [];
  pyodide.setStdout({ batched: (s) => out.push(s) });
  pyodide.setStderr({ batched: (s) => out.push(s) });
  const inputs = (stdin || "").split("\n");
  let inputIdx = 0;
  pyodide.setStdin({ stdin: () => (inputIdx < inputs.length ? inputs[inputIdx++] : "") });

  const ns = pyodide.globals.get("dict")();
  let error = null;
  let results = null;
  try {
    await pyodide.loadPackagesFromImports(code);
    await pyodide.runPythonAsync(code, { globals: ns });
  } catch (err) {
    error = tidyError(err);
  }
  const output = out.join("\n");

  if (tests && tests.length) {
    results = [];
    ns.set("__output__", output);
    for (const t of tests) {
      if (error) { results.push({ name: t.name, pass: false, msg: "Your code has an error, fix it first." }); continue; }
      try {
        await pyodide.runPythonAsync(t.code, { globals: ns });
        results.push({ name: t.name, pass: true });
      } catch (err) {
        const m = String(err.message || err).trim().split("\n").pop();
        results.push({ name: t.name, pass: false, msg: m.replace(/^AssertionError:?\s*/, "") || "Not quite yet." });
      }
    }
  }
  ns.destroy();
  self.postMessage({ type: "result", id, output, error, results });
};
