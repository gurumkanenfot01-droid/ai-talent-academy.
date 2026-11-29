// Reads the text out of a CV file in the browser: PDF, Word (.docx), plain text, or a photo / scan
// (read with text recognition, OCR). Nothing is uploaded anywhere for this step.
import { unzipSync, strFromU8 } from "fflate";

async function fromDocx(buf) {
  const files = unzipSync(new Uint8Array(buf));
  const xml = files["word/document.xml"];
  if (!xml) throw new Error("This doesn't look like a Word .docx file.");
  return strFromU8(xml)
    .replace(/<w:tab\/>/g, "\t")
    .replace(/<w:br[^>]*\/>/g, "\n")
    .replace(/<\/w:p>/g, "\n")
    .replace(/<[^>]+>/g, "")
    .replace(/&amp;/g, "&").replace(/&lt;/g, "<").replace(/&gt;/g, ">").replace(/&quot;/g, '"').replace(/&apos;/g, "'")
    .replace(/\n{3,}/g, "\n\n");
}

// Text recognition for photos and scanned PDFs. The recogniser runs in the browser;
// its program and English language data are downloaded once from a public CDN.
async function ocr(images, onProgress) {
  const { createWorker } = await import("tesseract.js");
  let page = 0;
  const base = new URL("ocr/", location.href).href;
  const worker = await createWorker("eng", 1, { workerPath: `${base}worker.min.js`, corePath: base, langPath: base, logger: (m) => { if (m.status === "recognizing text" && onProgress) onProgress(`Reading your scanned CV… page ${page + 1} of ${images.length} · ${Math.round(m.progress * 100)}%`); } });
  const out = [];
  try {
    for (page = 0; page < images.length; page++) { const { data } = await worker.recognize(images[page]); out.push(data.text); }
  } finally { await worker.terminate(); }
  // common OCR slips: "Al" for "AI" (lowercase L), curly quotes, stray bullets
  return out.join("\n\n").replace(/\bAl\b/g, "AI").replace(/\bAl-/g, "AI-").replace(/[‘’]/g, "'").replace(/^\s*[eo©®]\s+/gm, "• ");
}

async function fromPdf(buf, onProgress) {
  const pdfjs = await import("pdfjs-dist/build/pdf.min.mjs");
  const worker = (await import("pdfjs-dist/build/pdf.worker.min.mjs?url")).default;
  pdfjs.GlobalWorkerOptions.workerSrc = worker;
  const doc = await pdfjs.getDocument({ data: new Uint8Array(buf) }).promise;
  const pages = [];
  for (let i = 1; i <= doc.numPages; i++) {
    const page = await doc.getPage(i);
    const content = await page.getTextContent();
    // rebuild lines using the y position of each text piece
    let lastY = null, line = "", lines = [];
    for (const item of content.items) {
      const y = Math.round(item.transform[5]);
      if (lastY !== null && Math.abs(y - lastY) > 2) { lines.push(line); line = ""; }
      line += item.str + (item.hasEOL ? "" : "");
      lastY = y;
    }
    lines.push(line);
    pages.push(lines.join("\n"));
  }
  const text = pages.join("\n\n");
  if (text.split(/\s+/).filter(Boolean).length >= 40) return text;
  // Scanned PDF (pictures of pages, no text layer): render each page and read it with OCR.
  onProgress?.("This PDF is a scan. Reading it with text recognition…");
  const canvases = [];
  for (let i = 1; i <= Math.min(doc.numPages, 4); i++) {
    const page = await doc.getPage(i);
    const vp = page.getViewport({ scale: 2 });
    const c = document.createElement("canvas"); c.width = vp.width; c.height = vp.height;
    await page.render({ canvasContext: c.getContext("2d"), viewport: vp }).promise;
    canvases.push(c);
  }
  return ocr(canvases, onProgress);
}

export async function extractText(file, onProgress) {
  if (file.size > 10 * 1024 * 1024) throw new Error("The file is larger than 10 MB.");
  const name = file.name.toLowerCase();
  const buf = await file.arrayBuffer();
  if (name.endsWith(".docx")) return fromDocx(buf);
  if (name.endsWith(".pdf")) return fromPdf(buf, onProgress);
  if (/\.(jpe?g|png|webp|bmp|gif)$/.test(name) || /^image\/(jpeg|png|webp|bmp|gif)$/.test(file.type)) { onProgress?.("Reading your CV photo with text recognition…"); return ocr([file], onProgress); }
  if (/\.(heic|heif)$/.test(name)) throw new Error("HEIC photos can't be read in this browser. Change your camera to JPEG (or take a screenshot of the photo) and upload that.");
  if (name.endsWith(".txt") || name.endsWith(".md")) return new TextDecoder().decode(buf);
  if (name.endsWith(".doc")) throw new Error("Old .doc files can't be read. Save it as .docx or PDF and try again.");
  throw new Error("Please upload a PDF, Word (.docx), text file or a clear photo (JPG or PNG) of your CV.");
}
