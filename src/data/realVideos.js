// Real explainer videos from established YouTube channels, matched to lectures.
// Found by web search (December 2026); embedded with youtube-nocookie. Teachers can add more in Teacher admin → Lecture videos.
const V = (id, title, channel) => ({ id, title, channel });
const LLM = V("5sLYAQS9sWQ", "How Large Language Models Work", "IBM Technology");
const MLDL = V("q6kJ71tEYqM", "Machine Learning vs Deep Learning", "IBM Technology");
const HALL = V("cfqtFvWOfg0", "Why Large Language Models Hallucinate", "IBM Technology");
const RLHF = V("ZJRGik0xLi0", "What is RLHF and how it is shaping AI training", "YouTube");
const NN = V("aircAruvnKk", "But what is a neural network? (Deep learning, chapter 1)", "3Blue1Brown");
const KARPATHY = V("zjkBMFhNj_g", "Intro to Large Language Models (1-hour talk)", "Andrej Karpathy");
const RLHF_IBM = V("T_X4XFwKX8k", "Reinforcement Learning from Human Feedback (RLHF) Explained", "IBM Technology");
const PROMPT_ANT = V("T9aRN5JkmL8", "AI prompt engineering: a deep dive", "Anthropic");
const CV = V("2hXG8v8p0KM", "How AI Works: Computer Vision", "Code.org");
const MULTI = V("J51oZYcNvP8", "What is Multimodal AI? How LLMs process text, images and more", "IBM Technology");
const AGENTS = V("F8NKVhkZZWI", "What are AI Agents?", "IBM Technology");
const EVALS = V("9Ay0WcjrdGE", "Everything you wanted to know about LLM evals (Part 1)", "Arize AI");
const SEARCH = V("LVV_93mBfSU", "The Internet: How Search Works", "Code.org");
const SPEECH = V("g-sndkf7mCs", "Deep Learning for Speech Recognition (Adam Coates, Baidu)", "Lex Fridman");
const NLP = V("fOvTtapxa9c", "Natural Language Processing: Crash Course Computer Science #36", "CrashCourse");
const BIAS_TED = V("UG_X_7g63rY", "How I'm fighting bias in algorithms", "TED · Joy Buolamwini");
const RED = V("-OUmHDuaPPA", "What is LLM Red Teaming? How generative AI safety testing works", "YouTube");
export const REAL_VIDEOS = {
  // Part 9: specialist AI work
  "audio-transcription": [SPEECH, NLP],
  "image-video-evaluation": [CV, MULTI],
  "agent-evaluation": [AGENTS, EVALS],
  "search-relevance": [SEARCH],
  "content-moderation": [RED, BIAS_TED],
  "conversation-writing": [KARPATHY, PROMPT_ANT],
  // Introduction chapters
  "intro:what-is-ai": [MLDL, LLM, NN, MULTI],
  "intro:how-trained": [LLM, RLHF, KARPATHY, RLHF_IBM],
  "intro:why-humans": [HALL],
  // AI skill lectures
  "data-annotation": [V("vpQOpoHn3hE", "AI Essentials: Labeling in AI Model Creation", "YouTube"), CV],
  "data-labelling": [V("015TlVroHuE", "What is Data Labeling?", "YouTube")],
  "ai-model-training": [RLHF, LLM, RLHF_IBM, KARPATHY],
  "rlhf": [RLHF, RLHF_IBM],
  "response-evaluation": [HALL, EVALS],
  "hallucination-detection": [HALL],
  "fact-checking": [V("GoQG6Tin-1E", "Check Yourself with Lateral Reading", "CrashCourse"), HALL],
  "prompt-engineering": [V("OeVzbJ6XwYs", "Prompt Engineering: A Beginner's Guide", "YouTube"), PROMPT_ANT],
  "bias-fairness": [V("0Dw5VBjtB0Y", "AI Bias Explained: Why Algorithms Can Be Unfair", "YouTube"), BIAS_TED],
  "rag": [V("T-D1OfcDW1M", "What is Retrieval-Augmented Generation (RAG)?", "IBM Technology")],
  "vector-databases": [V("dN0lsF2cvm4", "Vector Databases simply explained (Embeddings & Indexes)", "YouTube")],
  "ai-apis": [V("Qw8qVSZEWBc", "What Is an API? Types, Uses & AI Integration", "IBM Technology"), AGENTS],
  "sql": [V("zsjvFFKOm3c", "SQL Explained in 100 Seconds", "Fireship")],
  "git-github": [V("hwP7WQkmECE", "Git Explained in 100 Seconds", "Fireship")],
  "python": [V("x7X9w_GIm1s", "Python in 100 Seconds", "Fireship")],
  "statistics": [V("sxQaBpKfDRk", "What Is Statistics: Crash Course Statistics #1", "CrashCourse")],
  "technical-writing": [V("woSn6evNNGI", "6 tips that will make you a better technical writer", "YouTube")],
  "editing": [V("ANAejpe7-Uc", "How to Proofread: editing techniques they didn't teach you in school", "YouTube")],
  "translation": [V("vg4prsBQvik", "Translation vs Localization: what's the difference?", "YouTube"), NLP],
  "summarisation": [V("eGWO1ldEhtQ", "How to Write a Summary", "YouTube")],
  "creative-writing": [V("mtWZu5d9nW8", "Show, don't tell in writing (with examples)", "YouTube")],
  "spreadsheets": [V("Ai0MV7twEBE", "How to Use Excel for Beginners in 10 Minutes", "Kevin Stratvert")],
  "research": [V("GoQG6Tin-1E", "Check Yourself with Lateral Reading", "CrashCourse"), SEARCH],
  "debugging": [V("WUoCSkSW4cs", "Debugging with stack traces (Python)", "Khan Academy")],
  "data-analysis": [V("GPVsHOlRBBI", "Data Analysis with Python: NumPy, Pandas, Data Visualization", "YouTube")],
  "data-quality": [V("ZSxGjGCXefA", "What is Data Quality? Data Quality Dimensions Explained", "YouTube")],
  "ai-safety": [RED, BIAS_TED],
  "education": [V("_f-qkGJBPts", "How to Learn Faster with the Feynman Technique", "Thomas Frank")],
  "finance-knowledge": [V("9MMIGDhmeww", "The 4 Types of Profit Margins", "YouTube")],
  "legal-knowledge": [V("VjgOxMGETZ4", "Void vs. Voidable: what's the difference?", "YouTube")],
  "medical-evaluation": [V("9FjwbOPqr4o", "Study finds AI chatbots often give inaccurate health advice", "YouTube"), HALL],
  "code-evaluation": [V("GYkkCj2pkGU", "How I Review AI Code (senior engineer tips)", "YouTube")],
  "ai-apps-python": [V("9REJ66cRlCM", "Build an AI Chatbot with Python", "Dataquest"), AGENTS],
  "remote-work": [V("9cRGs-fkKDU", "How to Stay Focused Working From Home (10 tips)", "YouTube")],
  "platform-profile": [V("UCkgBTmAb9E", "LinkedIn Tutorial for Beginners: optimise your profile", "YouTube")],
  "rubric-grading": [V("jSwbR1oDXLY", "How to Use a Rubric to Score Writing", "Essentials in Writing")],
  "side-by-side": [RLHF, RLHF_IBM],
  "prompt-evaluation": [V("OeVzbJ6XwYs", "Prompt Engineering: A Beginner's Guide", "YouTube"), PROMPT_ANT],
  // Python course
  "py-ml-basics": [NN, MLDL],
  "py-ai-chatbot-buddy": [PROMPT_ANT],
  "py-ai-prompt-templates": [PROMPT_ANT],
  "py-apis-lesson": [V("Qw8qVSZEWBc", "What Is an API? Types, Uses & AI Integration", "IBM Technology")],
  "py-ai-apps": [AGENTS],
};
