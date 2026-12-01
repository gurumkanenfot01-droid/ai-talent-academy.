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
  "fact-checking": [HALL],
  "prompt-engineering": [V("OeVzbJ6XwYs", "Prompt Engineering: A Beginner's Guide", "YouTube")],
  "bias-fairness": [V("0Dw5VBjtB0Y", "AI Bias Explained: Why Algorithms Can Be Unfair", "YouTube")],
  "rag": [V("T-D1OfcDW1M", "What is Retrieval-Augmented Generation (RAG)?", "IBM Technology")],
  "vector-databases": [V("dN0lsF2cvm4", "Vector Databases simply explained (Embeddings & Indexes)", "YouTube")],
  "ai-apis": [V("Qw8qVSZEWBc", "What Is an API? Types, Uses & AI Integration", "IBM Technology")],
  "sql": [V("zsjvFFKOm3c", "SQL Explained in 100 Seconds", "Fireship")],
  "git-github": [V("hwP7WQkmECE", "Git Explained in 100 Seconds", "Fireship")],
  "python": [V("x7X9w_GIm1s", "Python in 100 Seconds", "Fireship")],
  "statistics": [V("sxQaBpKfDRk", "What Is Statistics: Crash Course Statistics #1", "CrashCourse")],
};
