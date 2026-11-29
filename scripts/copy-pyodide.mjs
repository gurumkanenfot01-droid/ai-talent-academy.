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

// Text recognition (OCR) for scanned / photographed CVs: tesseract.js worker, core and English data,
// hosted by the site itself (no CDN) into public/ocr.
const ocr = join(root, "public/ocr");
mkdirSync(ocr, { recursive: true });
copyFileSync(join(root, "node_modules/tesseract.js/dist/worker.min.js"), join(ocr, "worker.min.js"));
for (const f of ["tesseract-core-lstm.wasm.js", "tesseract-core-simd-lstm.wasm.js", "tesseract-core-lstm.js", "tesseract-core-simd-lstm.js", "tesseract-core-lstm.wasm", "tesseract-core-simd-lstm.wasm"]) {
  copyFileSync(join(root, "node_modules/tesseract.js-core", f), join(ocr, f));
}
copyFileSync(join(root, "node_modules/@tesseract.js-data/eng/4.0.0_best_int/eng.traineddata.gz"), join(ocr, "eng.traineddata.gz"));
console.log("Copied OCR files to public/ocr");
