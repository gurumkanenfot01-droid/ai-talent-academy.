// Download a CV as Word (.docx), PDF or plain text. Everything is built on the device.
import { zipSync, strToU8 } from "fflate";

const KNOWN_HEADING = /^((professional|career|personal) )?(summary|profile|about me|objective|statement)|^((work|professional|relevant) )?(experience|employment( history)?|work history|career history)|^(education|academic background|qualifications|(core |key |technical )?skills( (and|&) tools)?|competencies|tools|certifications?|certificates|courses|training|licen[cs]es|languages?|projects?|research|publications|(key )?achievements|accomplishments|awards|volunteering|volunteer experience|interests|references|ai[- ]training (experience|projects))\s*:?$/i;

// Turn the fixed CV text into blocks: name, contact lines, headings, paragraphs, bullets.
export function toBlocks(text) {
  const lines = text.replace(/\r/g, "").split("\n");
  const blocks = [];
  let seenHeading = false, section = "";
  for (const raw of lines) {
    const l = raw.trim();
    if (!l) { blocks.push({ t: "gap" }); continue; }
    const heading = (l.length < 45 && l === l.toUpperCase() && /[A-Z]/.test(l) && !/[.@]/.test(l)) || KNOWN_HEADING.test(l);
    if (heading) { seenHeading = true; section = l.replace(/:$/, "").toUpperCase(); blocks.push({ t: "h", text: section }); continue; }
    if (!seenHeading) { blocks.push({ t: blocks.some((b) => b.t === "name") ? "contact" : "name", text: l }); continue; }
    if (/^[•\-*]\s+/.test(l)) blocks.push({ t: "li", text: l.replace(/^[•\-*]\s+/, "") });
    else blocks.push({ t: "p", text: l, role: /EXPERIENCE|PROJECT|RESEARCH|EMPLOYMENT|HISTORY/.test(section) && l.length < 110 && !/[.!?]$/.test(l) && !/^[A-Z][^:]{1,30}:\s/.test(l) });
  }
  return blocks;
}

const esc = (s) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
const run = (text, { b, sz, color } = {}) => `<w:r><w:rPr><w:rFonts w:ascii="Calibri" w:hAnsi="Calibri" w:cs="Calibri"/>${b ? "<w:b/>" : ""}${color ? `<w:color w:val="${color}"/>` : ""}<w:sz w:val="${sz || 21}"/></w:rPr><w:t xml:space="preserve">${esc(text)}</w:t></w:r>`;
// "Label: rest" lines get a bold label
const runs = (text, o) => { const m = text.match(/^([A-Z][^:]{1,30}):\s(.+)$/); return m ? run(`${m[1]}: `, { ...o, b: true }) + run(m[2], o) : run(text, o); };

export function toDocx(text) {
  const body = toBlocks(text).map((b) => {
    if (b.t === "gap") return "";
    if (b.t === "name") return `<w:p><w:pPr><w:spacing w:after="40"/></w:pPr>${run(b.text, { b: true, sz: 36, color: "0F172A" })}</w:p>`;
    if (b.t === "contact") return `<w:p><w:pPr><w:spacing w:after="20"/></w:pPr>${run(b.text, { sz: 19, color: "475569" })}</w:p>`;
    if (b.t === "h") return `<w:p><w:pPr><w:spacing w:before="220" w:after="80"/><w:pBdr><w:bottom w:val="single" w:sz="6" w:space="2" w:color="2563EB"/></w:pBdr></w:pPr>${run(b.text, { b: true, sz: 23, color: "2563EB" })}</w:p>`;
    if (b.t === "li") return `<w:p><w:pPr><w:spacing w:after="40"/><w:ind w:left="360" w:hanging="220"/></w:pPr>${run("•  ")}${runs(b.text)}</w:p>`;
    const isRole = b.role;
    return `<w:p><w:pPr><w:spacing w:before="${isRole ? 100 : 0}" w:after="40"/></w:pPr>${isRole ? run(b.text, { b: true }) : runs(b.text)}</w:p>`;
  }).join("");
  const doc = `<?xml version="1.0" encoding="UTF-8" standalone="yes"?><w:document xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main"><w:body>${body}<w:sectPr><w:pgSz w:w="11906" w:h="16838"/><w:pgMar w:top="1000" w:right="1000" w:bottom="1000" w:left="1000" w:header="500" w:footer="500" w:gutter="0"/></w:sectPr></w:body></w:document>`;
  const files = {
    "[Content_Types].xml": strToU8(`<?xml version="1.0" encoding="UTF-8" standalone="yes"?><Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="xml" ContentType="application/xml"/><Override PartName="/word/document.xml" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.document.main+xml"/></Types>`),
    "_rels/.rels": strToU8(`<?xml version="1.0" encoding="UTF-8" standalone="yes"?><Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/officeDocument" Target="word/document.xml"/></Relationships>`),
    "word/document.xml": strToU8(doc),
  };
  return new Blob([zipSync(files)], { type: "application/vnd.openxmlformats-officedocument.wordprocessingml.document" });
}

// jsPDF's built-in fonts only cover Western characters; swap the common others.
const pdfSafe = (s) => s.replace(/[“”]/g, '"').replace(/[‘’]/g, "'").replace(/[–—]/g, "-").replace(/…/g, "...").replace(/→/g, "->").replace(/[^\x20-\x7E\xA0-\xFF]/g, "");

export async function toPdf(text) {
  const { jsPDF } = await import("jspdf");
  const pdf = new jsPDF({ unit: "pt", format: "a4" });
  const W = pdf.internal.pageSize.getWidth(), H = pdf.internal.pageSize.getHeight(), M = 50, maxW = W - 2 * M;
  let y = M;
  const need = (h) => { if (y + h > H - M) { pdf.addPage(); y = M; } };
  const write = (str, { size = 10.5, bold = false, color = [15, 23, 42], indent = 0, gap = 3 } = {}) => {
    pdf.setFont("helvetica", bold ? "bold" : "normal"); pdf.setFontSize(size); pdf.setTextColor(...color);
    const lines = pdf.splitTextToSize(pdfSafe(str), maxW - indent);
    for (const ln of lines) { need(size * 1.35); pdf.text(ln, M + indent, y + size); y += size * 1.35; }
    y += gap;
  };
  for (const b of toBlocks(text)) {
    if (b.t === "gap") { y += 3; continue; }
    if (b.t === "name") write(b.text, { size: 20, bold: true, gap: 4 });
    else if (b.t === "contact") write(b.text, { size: 9.5, color: [71, 85, 105], gap: 1 });
    else if (b.t === "h") { y += 8; need(30); write(b.text, { size: 11.5, bold: true, color: [37, 99, 235], gap: 0 }); pdf.setDrawColor(37, 99, 235); pdf.setLineWidth(0.8); pdf.line(M, y + 1, W - M, y + 1); y += 7; }
    else if (b.t === "li") { need(14); pdf.setFillColor(37, 99, 235); pdf.circle(M + 6, y + 7, 1.6, "F"); write(b.text, { indent: 16 }); }
    else if (b.role) { y += 3; write(b.text, { bold: true }); }
    else { const m = b.text.match(/^([A-Z][^:]{1,30}):\s(.+)$/); if (m) { write(`${m[1]}: ${m[2]}`); } else write(b.text); }
  }
  return pdf.output("blob");
}

export function saveBlob(blob, name) {
  const url = URL.createObjectURL(blob);
  const a = Object.assign(document.createElement("a"), { href: url, download: name });
  document.body.appendChild(a); a.click(); a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 4000);
}
