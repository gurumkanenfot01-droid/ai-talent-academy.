// Real explainer videos from established YouTube channels, matched to lectures.
// Found by web search (December 2026); embedded with youtube-nocookie. Teachers can add more in Teacher admin → Lecture videos.
const V = (id, title, channel) => ({ id, title, channel });
const LLM = V("5sLYAQS9sWQ", "How Large Language Models Work", "IBM Technology");
const MLDL = V("q6kJ71tEYqM", "Machine Learning vs Deep Learning", "IBM Technology");
const HALL = V("cfqtFvWOfg0", "Why Large Language Models Hallucinate", "IBM Technology");
const RLHF = V("ZJRGik0xLi0", "What is RLHF and how it is shaping AI training", "YouTube");
export const REAL_VIDEOS = {
  // Introduction chapters
  "intro:what-is-ai": [MLDL, LLM],
  "intro:how-trained": [LLM, RLHF],
  "intro:why-humans": [HALL],
  // AI skill lectures
  "data-annotation": [V("vpQOpoHn3hE", "AI Essentials: Labeling in AI Model Creation", "YouTube")],
  "data-labelling": [V("015TlVroHuE", "What is Data Labeling?", "YouTube")],
  "ai-model-training": [RLHF, LLM],
  "rlhf": [RLHF],
  "response-evaluation": [HALL],
  "hallucination-detection": [HALL],
  "fact-checking": [V("GoQG6Tin-1E", "Check Yourself with Lateral Reading", "CrashCourse"), HALL],
  "prompt-engineering": [V("OeVzbJ6XwYs", "Prompt Engineering: A Beginner's Guide", "YouTube")],
  "bias-fairness": [V("0Dw5VBjtB0Y", "AI Bias Explained: Why Algorithms Can Be Unfair", "YouTube")],
  "rag": [V("T-D1OfcDW1M", "What is Retrieval-Augmented Generation (RAG)?", "IBM Technology")],
  "vector-databases": [V("dN0lsF2cvm4", "Vector Databases simply explained (Embeddings & Indexes)", "YouTube")],
  "ai-apis": [V("Qw8qVSZEWBc", "What Is an API? Types, Uses & AI Integration", "IBM Technology")],
  "sql": [V("zsjvFFKOm3c", "SQL Explained in 100 Seconds", "Fireship")],
  "git-github": [V("hwP7WQkmECE", "Git Explained in 100 Seconds", "Fireship")],
  "python": [V("x7X9w_GIm1s", "Python in 100 Seconds", "Fireship")],
  "statistics": [V("sxQaBpKfDRk", "What Is Statistics: Crash Course Statistics #1", "CrashCourse")],
  "technical-writing": [V("woSn6evNNGI", "6 tips that will make you a better technical writer", "YouTube")],
  "editing": [V("ANAejpe7-Uc", "How to Proofread: editing techniques they didn't teach you in school", "YouTube")],
  "translation": [V("vg4prsBQvik", "Translation vs Localization: what's the difference?", "YouTube")],
  "summarisation": [V("eGWO1ldEhtQ", "How to Write a Summary", "YouTube")],
  "creative-writing": [V("mtWZu5d9nW8", "Show, don't tell in writing (with examples)", "YouTube")],
  "spreadsheets": [V("Ai0MV7twEBE", "How to Use Excel for Beginners in 10 Minutes", "Kevin Stratvert")],
  "research": [V("GoQG6Tin-1E", "Check Yourself with Lateral Reading", "CrashCourse")],
  "debugging": [V("WUoCSkSW4cs", "Debugging with stack traces (Python)", "Khan Academy")],
  "data-analysis": [V("GPVsHOlRBBI", "Data Analysis with Python: NumPy, Pandas, Data Visualization", "YouTube")],
  "data-quality": [V("ZSxGjGCXefA", "What is Data Quality? Data Quality Dimensions Explained", "YouTube")],
  "ai-safety": [V("-OUmHDuaPPA", "What is LLM Red Teaming? How generative AI safety testing works", "YouTube")],
  "education": [V("_f-qkGJBPts", "How to Learn Faster with the Feynman Technique", "Thomas Frank")],
  "finance-knowledge": [V("9MMIGDhmeww", "The 4 Types of Profit Margins", "YouTube")],
  "legal-knowledge": [V("VjgOxMGETZ4", "Void vs. Voidable: what's the difference?", "YouTube")],
  "medical-evaluation": [V("9FjwbOPqr4o", "Study finds AI chatbots often give inaccurate health advice", "YouTube"), HALL],
  "code-evaluation": [V("GYkkCj2pkGU", "How I Review AI Code (senior engineer tips)", "YouTube")],
  "ai-apps-python": [V("9REJ66cRlCM", "Build an AI Chatbot with Python", "Dataquest")],
  "remote-work": [V("9cRGs-fkKDU", "How to Stay Focused Working From Home (10 tips)", "YouTube")],
  "platform-profile": [V("UCkgBTmAb9E", "LinkedIn Tutorial for Beginners: optimise your profile", "YouTube")],
  "rubric-grading": [V("jSwbR1oDXLY", "How to Use a Rubric to Score Writing", "Essentials in Writing")],
  "side-by-side": [RLHF],
  "prompt-evaluation": [V("OeVzbJ6XwYs", "Prompt Engineering: A Beginner's Guide", "YouTube")],
};
