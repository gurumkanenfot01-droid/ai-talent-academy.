// Runs learners' Python in a Web Worker (Pyodide), so the page never freezes
// and a runaway loop can be stopped by terminating the worker.
importScripts("pyodide/pyodide.js");

let pyodide = null;
// Extra libraries (numpy, pandas, sqlite3, matplotlib, scikit-learn...) download
// from the official Pyodide CDN the first time a lesson imports them.
const ready = loadPyodide({ indexURL: new URL("pyodide/", self.location.href).href, packageBaseUrl: "https://cdn.jsdelivr.net/pyodide/v0.29.5/full/" }).then((p) => {
  pyodide = p;
  pyodide.runPython("import os; os.environ['MPLBACKEND'] = 'AGG'");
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

let tracerReady = null;
async function traceRun(id, code, stdin) {
  if (!tracerReady) {
    tracerReady = fetch("tracer.py").then((r) => r.text()).then((src) => pyodide.runPython(src + "\n"));
  }
  await tracerReady;
  try { await pyodide.loadPackagesFromImports(code); } catch { /* reported by the trace */ }
  const fn = pyodide.globals.get("trace_program");
  const json = fn(code, pyodide.toPy((stdin || "").split("\n").filter((l, i, a) => l !== "" || i < a.length - 1)));
  fn.destroy();
  self.postMessage({ type: "result", id, ...JSON.parse(json) });
}

self.onmessage = async (e) => {
  const { id, code, tests, stdin, trace } = e.data;
  await ready;
  if (trace) return traceRun(id, code, stdin);
  const out = [];
  pyodide.setStdout({ batched: (s) => out.push(s) });
  pyodide.setStderr({ batched: (s) => out.push(s) });
  const inputs = (stdin || "").split("\n");
  let inputIdx = 0;
  pyodide.setStdin({ stdin: () => (inputIdx < inputs.length ? inputs[inputIdx++] : "") });

  const ns = pyodide.globals.get("dict")();
  const setup = [];
  let error = null;
  let results = null;
  try {
    await pyodide.loadPackagesFromImports(code, { messageCallback: (m) => setup.push(m), errorCallback: (m) => setup.push(m) });
    await pyodide.runPythonAsync(code, { globals: ns });
  } catch (err) {
    error = tidyError(err);
    if (setup.length && /ModuleNotFoundError|load/i.test(error)) error += "\n(Library download: " + setup.slice(-2).join(" ") + ". Check your internet connection.)";
  }
  const output = out.join("\n");

  // Charts: turn any open matplotlib figures into PNG images.
  let images = [];
  try {
    images = pyodide.runPython(`
import sys
_imgs = []
if "matplotlib.pyplot" in sys.modules:
    import io, base64
    import matplotlib.pyplot as _plt
    for _n in _plt.get_fignums():
        _buf = io.BytesIO()
        _plt.figure(_n).savefig(_buf, format="png", dpi=90, bbox_inches="tight")
        _imgs.append(base64.b64encode(_buf.getvalue()).decode())
    _plt.close("all")
_imgs
`).toJs();
  } catch { images = []; }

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
  self.postMessage({ type: "result", id, output, error, results, images });
};
