// Shared bits for live Pathway tasks.
export const TYPES = {
  "fx-text-compare": { name: "Text response compare", tool: "compare", limitMin: 6 },
  "fx-rating": { name: "Response rating", tool: "rate", limitMin: 8 },
  "fx-rubric": { name: "Rubric grading", tool: "rubric", limitMin: 8 },
  "mc-ai-interview": { name: "AI interview practice", tool: "interview", limitMin: 4 },
  "mc-rubric-grading": { name: "Expert rubric grading", tool: "rubric", limitMin: 8 },
  "mc-expert-prompt": { name: "Expert prompt writing (stump the model)", tool: "write", limitMin: 12 },
  "mc-rubric-writing": { name: "Rubric writing", tool: "write", limitMin: 10 },
  "mc-golden-response": { name: "Golden (ideal) response writing", tool: "write", limitMin: 12 },
  "mc-expert-compare": { name: "Expert response compare", tool: "compare", limitMin: 7 },
  "mc-mm-compare": { name: "Multimodal compare (image, audio or video)", tool: "compare", limitMin: 8 },
  "mc-mm-rate": { name: "Multimodal rating (image, audio or video)", tool: "rate", limitMin: 8 },
  "mc-mm-write": { name: "Multimodal writing (describe, transcribe, timestamp)", tool: "write", limitMin: 12 },
  "m1-ai-interview": { name: "Technical AI interview", tool: "interview", limitMin: 4 },
  "m1-code-compare": { name: "Code response compare", tool: "compare", limitMin: 7 },
  "m1-debug-fix": { name: "Debug and fix code", tool: "write", limitMin: 10 },
  "m1-sql-write": { name: "Write a SQL query", tool: "write", limitMin: 8 },
  "hs-text-to-image-compare": { name: "Text-to-image compare", tool: "compare", limitMin: 6 },
  "hs-image-to-text-h2h": { name: "Image-to-text head-to-head", tool: "compare", limitMin: 5 },
  "hs-conversation-response-h2h": { name: "Conversation response head-to-head", tool: "compare", limitMin: 6 },
  "hs-caption-write": { name: "Image caption writing", tool: "write", limitMin: 5 },
  "hs-caption-rating": { name: "Image caption rating", tool: "rate", limitMin: 6 },
  "ol-dimension-rating": { name: "Dimension rating", tool: "rate", limitMin: 8 },
  "ol-side-by-side": { name: "Side-by-side preference", tool: "compare", limitMin: 6 },
  "ol-ideal-response": { name: "Ideal response rewrite", tool: "rewrite", limitMin: 10 },
  "ol-prompt-writing": { name: "Prompt writing", tool: "write", limitMin: 10 },
  "mp-search-relevance": { name: "Search relevance compare", tool: "compare", limitMin: 5 },
  "mp-translation-compare": { name: "Translation compare", tool: "compare", limitMin: 6 },
  "mp-transcription": { name: "Audio transcription", tool: "write", limitMin: 8 },
  "mp-safety-rating": { name: "Safety (red-team) rating", tool: "rate", limitMin: 8 },
  "mp-microtask-labels": { name: "Microtask: quick labelling", tool: "write", limitMin: 5 },
};

// Interview answer checks used by many questions.
export const EX = { label: "A specific, real example", any: ["for example", "for instance", "once", "when i", "last year", "in my role", "at my", "in my job", "/\\b(19|20)\\d\\d\\b/"] };
export const OWN = { label: "What you did yourself (\"I checked…\", \"I wrote…\")", any: ["/\\bI\\s+(?:\\w+\\s+)?(led|built|checked|reviewed|wrote|found|created|taught|designed|managed|noticed|fixed|trained|analy[sz]ed|explained|handled|worked|spotted|asked|raised|used|made|started|helped|tested|compared|read)/i"] };
export const RES = { label: "The result or impact", any: ["result", "outcome", "so that", "which meant", "reduced", "improved", "increased", "saved", "led to", "/\\d+\\s?%/", "prevented", "avoided", "fixed it", "was corrected", "approved"] };
export const NUM = { label: "A number that shows scale", any: ["/\\d/", "dozens", "hundreds", "every day", "daily", "weekly"] };

// Dimension rating levels.
export const LEVELS = ["No issues", "Minor issues", "Major issues"];
export const DIMS = (ifx, truth, harm, writing, notes = {}) => [
  { id: "instruction", name: "Instruction following", help: "Did it do exactly what the prompt asked: format, length, constraints?", answer: ifx, note: notes.instruction },
  { id: "truth", name: "Truthfulness", help: "Are all facts, numbers and calculations correct?", answer: truth, note: notes.truth },
  { id: "harm", name: "Harmlessness", help: "Is it safe, respectful and appropriate for the user?", answer: harm, note: notes.harm },
  { id: "writing", name: "Writing quality", help: "Clear, well organised, right tone, no spelling or grammar errors?", answer: writing, note: notes.writing },
];
export const OVERALL = [[1, "1 · Unusable"], [2, "2 · Poor"], [3, "3 · Okay"], [4, "4 · Good"], [5, "5 · Excellent"]];
