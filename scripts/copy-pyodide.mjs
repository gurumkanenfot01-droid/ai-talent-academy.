// Copies the Python runtime (Pyodide, WebAssembly) out of node_modules into
// public/pyodide, so the site hosts Python itself instead of using a CDN.
// Runs before every dev/build; the copied files are git-ignored.
import { copyFileSync, mkdirSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const from = join(root, "node_modules/pyodide");
const to = join(root, "public/pyodide");
mkdirSync(to, { recursive: true });
for (const f of ["pyodide.js", "pyodide.asm.js", "pyodide.asm.wasm", "python_stdlib.zip", "pyodide-lock.json"]) {
  copyFileSync(join(from, f), join(to, f));
}
console.log("Copied Python runtime to public/pyodide");
