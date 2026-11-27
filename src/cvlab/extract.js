// Reads the text out of a CV file in the browser: PDF, Word (.docx) or plain text.
// Nothing is uploaded anywhere for this step.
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

async function fromPdf(buf) {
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
  return pages.join("\n\n");
}

export async function extractText(file) {
  if (file.size > 10 * 1024 * 1024) throw new Error("The file is larger than 10 MB.");
  const name = file.name.toLowerCase();
  const buf = await file.arrayBuffer();
  if (name.endsWith(".docx")) return fromDocx(buf);
  if (name.endsWith(".pdf")) return fromPdf(buf);
  if (name.endsWith(".txt") || name.endsWith(".md")) return new TextDecoder().decode(buf);
  if (name.endsWith(".doc")) throw new Error("Old .doc files can't be read. Save it as .docx or PDF and try again.");
  throw new Error("Please upload a PDF, Word (.docx) or text file.");
}
