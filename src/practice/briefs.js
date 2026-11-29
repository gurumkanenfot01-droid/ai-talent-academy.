// Session briefings: shown before the first task of a practice session.
// Definition → a short discussion → what to expect at this level → how to approach it.

export const BRIEFS = {
  preference: {
    definition: "Preference rating (also called side-by-side or A/B comparison) means reading one prompt and two AI responses, then choosing which response a trained rater would prefer, or saying they're about the same.",
    about: [
      "This is the core task behind RLHF (reinforcement learning from human feedback). Every choice you make becomes a training signal that teaches the model what a good answer looks like.",
      "On real platforms you'll usually also say how strongly you prefer one answer and write a short justification. Here you focus on making the right choice and understanding why.",
    ],
    approach: ["Read the prompt first and list what it asks for.", "Check safety, then accuracy (facts and numbers).", "Check instruction following: format, length, audience.", "Only then compare helpfulness, clarity and tone.", "Choose \"About the same\" only when there's genuinely no meaningful difference."],
    mistakes: ["Picking the longer answer because it looks more impressive", "Missing a wrong number or fact", "Ignoring a broken instruction like a word limit"],
    tiers: {
      easy: "One answer is clearly better: an obvious factual error, a missed instruction or an unsafe reply.",
      medium: "Both answers look reasonable. The difference is in tone, format, a partial error or an edge case.",
      hard: "Close calls: hidden errors, subtle safety issues and cases where the shorter answer is the better one.",
    },
  },
  "text-labelling": {
    definition: "Text labelling (classification) means reading a short piece of text and choosing the one label that fits it best from a fixed list, such as positive/negative, a customer's intent, spam, toxic, or private information.",
    about: [
      "Labelling is usually the first paid task on AI platforms. Thousands of labelled examples teach models to understand meaning, filter harmful content and protect privacy.",
      "The guideline is the boss: each label has a definition, and you apply it exactly, even if your personal feeling differs.",
    ],
    approach: ["Read the whole text, not just the first words.", "Decide the overall meaning: sarcasm and \"not bad\" can flip it.", "Match it to the label definitions.", "Check for private information (phone numbers, addresses, IDs) before you finish."],
    mistakes: ["Labelling by a single keyword", "Calling strong disagreement \"toxic\"", "Missing private details hidden in friendly text"],
    tiers: {
      easy: "Clear examples with one obvious label.",
      medium: "Mixed signals: sarcasm, negation, \"good but…\" reviews and indirect requests.",
      hard: "Borderline cases where only the exact guideline definition decides the label.",
    },
  },
  "image-labelling": {
    definition: "Image labelling (image tagging) means looking at a picture and selecting every label for something that is actually visible: nothing more, nothing less. Some labels include a number that must be exactly right.",
    about: [
      "Computer-vision AI (self-driving cars, medical scanners, phone cameras) learns from labelled images. A wrong tag teaches the model something false.",
      "Two kinds of mistake matter: a false positive (ticking something that isn't there) and a false negative (missing something that is).",
    ],
    approach: ["Scan the picture systematically: left to right, top to bottom.", "Look at the edges and small objects too.", "Count twice whenever a label has a number.", "Tick only what you can see, never what you'd expect to be there."],
    mistakes: ["Guessing what \"usually\" appears in a scene", "Miscounting by one", "Confusing similar objects (cat/dog, bus/truck)"],
    tiers: {
      easy: "Few objects, clear differences, simple counts.",
      medium: "More objects, similar-looking items and labels that test counting.",
      hard: "Busy scenes, look-alike objects and labels that are almost right.",
    },
  },
  "image-to-text": {
    definition: "Image-to-text (image captioning) means describing what a picture shows in words. In this practice you choose the caption that describes the image most accurately: the right objects, the right numbers and the right positions.",
    about: [
      "Captions teach AI models to connect what they see with language. They power accessibility tools that describe photos to blind and low-vision users, image search and multimodal chatbots.",
      "A good caption is accurate before it's beautiful. A poetic caption with one wrong object or number is worse than a plain caption that's correct.",
    ],
    approach: ["Look at the image first and name what you see, before reading the captions.", "Count every object that appears more than once.", "Check positions: left/right, on/under, in front of/behind.", "Read each caption word by word and rule out any with a wrong object, number or position.", "Prefer captions that only describe what is visible, with no guesses or stories."],
    mistakes: ["Choosing the most detailed or nicest-sounding caption", "Missing a wrong number (\"three birds\" when there are two)", "Accepting a caption that adds things that aren't in the picture"],
    tiers: {
      easy: "Clear pictures with a few objects; the wrong captions have an obvious mistake.",
      medium: "The wrong captions have one small error: a count, a colour or a position.",
      hard: "Several captions are nearly right; only one is accurate in every detail.",
    },
  },
};

export const SESSION_FACTS = (n, passPct) => [
  `${n} tasks in this session, one at a time.`,
  `Pass with ${Math.round(passPct * n)} out of ${n}. Every level is open, so you can try any of them.`,
  "After each answer you'll see whether you were right and an explanation of every option.",
  "There's no timer here. Take your time and learn the method.",
  "Each new session picks tasks you haven't mastered yet.",
];
