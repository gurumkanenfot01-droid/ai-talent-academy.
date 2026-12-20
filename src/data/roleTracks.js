// AI-training skills grouped by the role you're aiming for. A skill can belong to several roles.
// Each track lists its lessons in a recommended order (all open) plus that role's practice, interview and test.
import { skillById } from "./catalog.js";

const T = (id, name, icon, photo, who, blurb, skills, links) => ({ id, name, icon, photo, who, blurb, skillIds: skills, links });

export const ROLE_TRACKS = [
  T("generalist", "Generalist AI trainer", "Sparkles", "evaluation", "Anyone starting out, from any background",
    "The all-round skills generalist rater and writer roles test: follow guidelines, judge AI answers, check facts and write clear justifications.",
    ["guidelines", "response-evaluation", "side-by-side", "rubric-grading", "fact-checking", "hallucination-detection", "technical-writing", "editing", "summarisation", "conversation-writing", "remote-work", "platform-profile"],
    [["Practice: preference rating", "#/practice/preference"], ["Generalist assessment", "#/assessments/generalist"], ["Interview: general AI trainer", "#/interviews/general"]]),
  T("evaluator", "AI response evaluator / RLHF rater", "Scale", "compare", "Raters who compare, rank and grade model answers",
    "Rate and rank AI responses, grade with rubrics, spot hallucinations and bias, and write the rationales that train models.",
    ["response-evaluation", "rlhf", "side-by-side", "rubric-grading", "fact-checking", "hallucination-detection", "bias-fairness", "prompt-evaluation", "guidelines"],
    [["Practice: preference rating", "#/practice/preference"], ["Test: AI response evaluation", "#/assessments"], ["Interview: Outlier-style AI trainer", "#/interviews/outlier"]]),
  T("annotator", "Data annotator & labeller", "Tags", "annotation", "Detail-focused people who label text, images and audio",
    "Label data consistently against a taxonomy, handle edge cases, and keep quality high on large batches.",
    ["data-annotation", "data-labelling", "ai-model-training", "guidelines", "data-quality", "remote-work"],
    [["Practice: text labelling", "#/practice/text-labelling"], ["Practice: image labelling", "#/practice/image-labelling"], ["Test: data annotation", "#/assessments"]]),
  T("quality", "Data quality & research analyst", "BarChart3", "data", "Analysts, statisticians and researchers",
    "Audit labelled data, measure agreement and error rates, research and verify facts, and report quality clearly.",
    ["data-quality", "data-analysis", "spreadsheets", "statistics", "research", "fact-checking"],
    [["Test: data, spreadsheets & SQL", "#/assessments"], ["Interview: data & analytics", "#/interviews/dom-data"]]),
  T("prompt", "Prompt writer & red-teamer", "PenLine", "prompt", "Creative, careful writers who like to test limits",
    "Write prompts that stretch models, evaluate their answers, and probe for unsafe or biased behaviour.",
    ["prompt-engineering", "prompt-evaluation", "ai-safety", "bias-fairness", "creative-writing", "technical-writing"],
    [["Test: safety, bias & professionalism", "#/assessments"], ["Interview: writing & creative", "#/interviews/dom-writing"]]),
  T("writer", "Writing & language specialist", "Languages", "writing", "Writers, editors and translators",
    "Write and edit ideal responses, translate and summarise accurately, and grade writing quality with rubrics.",
    ["technical-writing", "editing", "creative-writing", "translation", "summarisation", "conversation-writing", "rubric-grading"],
    [["Test: writing & grammar", "#/assessments"], ["Interview: languages & translation", "#/interviews/dom-languages"]]),
  T("expert", "Subject-matter expert", "GraduationCap", "medical", "Doctors, nurses, lawyers, accountants, scientists, teachers",
    "Evaluate AI answers in your field: check facts against current knowledge, spot unsafe advice and grade with evidence.",
    ["medical-evaluation", "legal-knowledge", "finance-knowledge", "stem-reasoning", "education", "fact-checking", "rubric-grading"],
    [["Test: subject-matter expert", "#/assessments"], ["Expert interviews by field", "#/interviews"]]),
  T("multimodal", "Audio, image & video specialist", "Headphones", "image", "Good listeners and sharp-eyed people; speakers of Nigerian languages are in demand",
    "Transcribe speech accurately, judge AI-made images and video, and label pictures and audio to a guideline.",
    ["audio-transcription", "image-video-evaluation", "data-annotation", "data-labelling", "guidelines", "data-quality"],
    [["Practice: image labelling", "#/practice/image-labelling"], ["Lesson: audio transcription", "#/skill/audio-transcription"], ["Video library", "#/videos"]]),
  T("safety", "Trust & safety and search rater", "ShieldCheck", "safety", "Careful, fair-minded people who like clear rules",
    "Apply safety policies, rate search results for relevance, test AI agents and red-team models for harmful behaviour.",
    ["content-moderation", "search-relevance", "agent-evaluation", "ai-safety", "bias-fairness", "fact-checking", "guidelines"],
    [["Lesson: content moderation", "#/skill/content-moderation"], ["Test: safety, bias & professionalism", "#/assessments"], ["Flashcards", "#/flashcards"]]),
];

// Coding gets its own area, next to the Python course.
export const CODING_TRACKS = [
  T("coder", "AI coding evaluator", "Code2", "error", "Programmers who review and compare code from AI models",
    "Read, run, debug and compare code answers; write SQL; use Git. Pair it with the full Python course.",
    ["python", "sql", "code-evaluation", "debugging", "git-github", "side-by-side"],
    [["Python course", "#/python"], ["Test: Python & code evaluation", "#/assessments"], ["Interview: coding", "#/interviews/coding"]]),
  T("aidev", "AI developer: RAG & apps", "Cpu", "rag", "Developers building with AI models",
    "Build retrieval-augmented apps, use vector databases and AI APIs, and ship them safely.",
    ["rag", "vector-databases", "ai-apis", "ai-apps-python", "agent-evaluation", "ai-safety", "python"],
    [["Python course", "#/python"], ["Interview: micro1-style technical", "#/interviews/micro1"]]),
];

export const ALL_TRACKS = [...ROLE_TRACKS, ...CODING_TRACKS];
export const trackById = Object.fromEntries(ALL_TRACKS.map((t) => [t.id, t]));
export const trackSkills = (t) => t.skillIds.map((id) => skillById[id]).filter(Boolean);
