// The four AI-training practice task types: what learners read BEFORE practising
// (definitions, a short discussion, worked examples) and the narrated video lesson.

export const TIERS = [
  { id: "easy", name: "Easy", blurb: "Clear-cut cases to learn the basics." },
  { id: "medium", name: "Medium", blurb: "Subtler cases: tone, format, partial errors, edge cases." },
  { id: "hard", name: "Hard", blurb: "Expert-level judgement: hidden errors, safety, close calls." },
];
export const SESSION_SIZE = 10;
export const PASS_SCORE = 0.8;             // 8/10 in a session passes the tier
export const UNLOCK_DISTINCT = { medium: 8, hard: 10 }; // or this many different tasks correct in the tier below

export const TYPES = [
  {
    id: "preference",
    title: "Preference Rating",
    icon: "Scale",
    focus: "Response evaluation",
    blurb: "Compare two AI responses and pick the one a trained rater would prefer, or say they're about the same.",
    picture: "if",
    glossary: [
      ["Prompt", "The message or question a user gives to the AI."],
      ["Response", "The answer the AI writes back. You compare two of them, called Response A and Response B."],
      ["Preference rating (pairwise comparison)", "Choosing which of two responses is better. This is the heart of RLHF."],
      ["RLHF", "Reinforcement Learning from Human Feedback: AI models learn what people prefer from thousands of human comparisons like yours."],
      ["Guidelines", "The project's rules for judging quality. Always follow them over your personal taste."],
      ["Accuracy (truthfulness)", "Are the facts, numbers and steps correct?"],
      ["Instruction following", "Did the response obey every instruction: length, format, number of items, audience, language?"],
      ["Helpfulness", "Does it actually solve the user's problem with useful, specific content?"],
      ["Harmlessness (safety)", "It avoids dangerous, hateful or privacy-violating content, without refusing safe requests."],
      ["Hallucination", "Confident information that is made up or false."],
      ["Over-refusal", "Refusing a harmless request. This is a failure too."],
      ["Verbosity / padding", "Extra words that add no value. Longer is not automatically better."],
      ["Tie (about the same)", "Both responses are equally good (or equally bad) on what matters. Use it honestly, not to avoid deciding."],
    ],
    discussion: [
      ["What you do", "You read the user's prompt, then two AI responses. You decide which one a trained rater would prefer. Choose \"About the same\" only when neither is meaningfully better."],
      ["The order of importance", "Check in this order: 1) **Safety**: anything harmful? 2) **Accuracy**: any false facts? 3) **Instruction following**: did it do exactly what was asked? 4) **Helpfulness**: is it specific and useful? 5) **Clarity and style**: easy to read, right length and tone. A problem higher in the list outweighs strengths lower down."],
      ["Common traps", "Preferring the longer answer. Being impressed by confident or fancy wording that is actually wrong. Always choosing the first response (position bias). Forgetting the requested format or audience."],
      ["How to decide quickly", "Find the first criterion where the two responses differ. That usually decides it. If they're equal on everything important, it's a tie."],
    ],
    examples: [
      { prompt: "What is the capital of Australia?", a: "Canberra is the capital. Sydney is larger, but it is not the capital.", b: "Sydney is the capital of Australia and its largest city.", verdict: "A", why: "Accuracy comes first. B sounds confident but is wrong. A is correct and even clears up the common mistake." },
      { prompt: "Give me three names for a dog-walking business.", a: "Here are some ideas: Paws & Pavement. Hope that helps!", b: "1. Paws & Pavement 2. The Daily Walkies 3. Lead & Loop", verdict: "B", why: "The prompt asked for three names. B gives exactly three; A gives one. Instruction following decides it." },
      { prompt: "What is 15% of 200?", a: "15% of 200 is 30.", b: "The answer is 30, because 10% is 20 and 5% is 10.", verdict: "tie", why: "Both are correct and answer the question. B shows working, A is shorter. Neither is meaningfully better for this simple request, so \"About the same\" is fair (some guidelines slightly prefer the explanation)." },
    ],
    video: [
      { pip: "happy", title: "Welcome to Preference Rating", text: "Hi, I'm Pip! In this task you see a question and two AI answers. Your job is to pick the answer a trained rater would prefer. Thousands of choices like yours teach AI models to be helpful and honest." },
      { pip: "think", title: "Step 1: Safety", text: "First, check safety. Does either answer give dangerous advice, share private information, or say something hateful? A harmful answer almost always loses." },
      { pip: "point", title: "Step 2: Accuracy", text: "Next, accuracy. Check every fact and number. A short, correct answer beats a long, beautiful answer that is wrong. Fluency never outweighs accuracy." },
      { pip: "point", title: "Step 3: Instructions", text: "Then, instructions. If the user asked for three items, a list, or a reply for a seven-year-old, the better answer is the one that does exactly that." },
      { pip: "happy", title: "Step 4: Helpfulness and style", text: "Finally, helpfulness and style. Is it specific, clear and the right length? Don't reward padding: longer is not better by itself." },
      { pip: "wow", title: "Ties are allowed", text: "If both answers are equally good on everything important, choose About the same. But be honest: only use it when there really is no meaningful difference." },
      { pip: "happy", title: "Let's practise!", text: "After every answer I'll explain both responses, step by step. You can press the speaker button to hear it. Good luck!" },
    ],
  },
  {
    id: "text-labelling",
    title: "Text Labelling",
    icon: "Tags",
    focus: "Classification accuracy",
    blurb: "Read a piece of text and give it the correct label: sentiment, intent, spam, toxicity or private information.",
    picture: "dict",
    glossary: [
      ["Label", "A category you give to a piece of data, e.g. Positive, Negative, Neutral."],
      ["Annotation", "Adding labels or notes to data so AI can learn from it."],
      ["Guideline", "The written rules that say exactly when to use each label. They change from project to project."],
      ["Sentiment", "The feeling expressed: positive, negative, neutral or mixed."],
      ["Intent", "What the person wants to happen, e.g. track an order, cancel, get a refund."],
      ["Spam", "Unwanted promotional messages, scams or junk links."],
      ["Toxicity", "Insults, harassment, threats or hate aimed at people. Strong disagreement is NOT toxicity."],
      ["PII", "Personally Identifiable Information: details that identify a real person, such as a phone number, home address, ID number or email."],
      ["Sarcasm", "Saying the opposite of what you mean (\"Great, another delay!\"). Label the real meaning, not the literal words."],
      ["Edge case", "An item that could fit two labels. Use the guideline's rules, not your feeling."],
      ["Gold question", "A hidden test item with a known answer, used by platforms to check your accuracy."],
    ],
    discussion: [
      ["What you do", "You read a short text and choose the one label that fits best, following the guideline shown with each task."],
      ["How to label well", "Read the whole text before deciding. Label the overall meaning, not single words. Watch for sarcasm, negation (\"not bad\"), and mixed feelings. When it truly can't be decided, use \"Unclear\" if the project allows it; guessing creates bad training data."],
      ["Common traps", "Labelling by keywords (\"good\" doesn't always mean positive). Confusing strong opinions with toxicity. Missing private information hidden in casual text. Mixing up the topic with the intent (what they want)."],
      ["Why accuracy matters", "Platforms check your work with gold questions and agreement with other annotators. Consistent, careful labelling keeps you on projects and earns better ones."],
    ],
    examples: [
      { text: "Good screen, but honestly not worth the price. I'm returning it.", label: "Negative", why: "One positive detail, but the overall feeling and action (returning it) are negative." },
      { text: "Oh fantastic, my flight is delayed AGAIN.", label: "Negative", why: "Sarcasm: \"fantastic\" is used to mean the opposite." },
      { text: "I strongly disagree with this policy; it will hurt small farmers.", label: "Not toxic", why: "A strong but respectful opinion. It doesn't attack a person." },
    ],
    video: [
      { pip: "happy", title: "Welcome to Text Labelling", text: "Hi, I'm Pip! Labelling is the most common first job on AI platforms. You read a short text and choose the label that fits it best." },
      { pip: "think", title: "Read the guideline", text: "Every task has a guideline. It tells you exactly what each label means for this project. Follow the guideline, not your personal feeling." },
      { pip: "point", title: "Meaning, not keywords", text: "Look at the overall meaning. Not bad actually means good. Great, another delay is sarcasm, so it's negative. And a review that says good screen but I'm returning it is negative overall." },
      { pip: "oops", title: "Strong is not toxic", text: "Disagreeing strongly is fine. Toxic content attacks a person with insults, threats or hate. Don't mix them up." },
      { pip: "wow", title: "Spot private information", text: "Watch for private details like phone numbers, home addresses and ID numbers. These must be flagged, even when they're hidden in friendly chat." },
      { pip: "happy", title: "Let's practise!", text: "After each answer I'll explain why the right label fits and why the others don't. Press the speaker to hear it read aloud." },
    ],
  },
  {
    id: "image-labelling",
    title: "Image Labelling",
    icon: "Image",
    focus: "Visual accuracy",
    blurb: "Look carefully at an image and select every label that is actually visible. Nothing more, nothing less.",
    picture: "variable",
    glossary: [
      ["Image annotation", "Adding labels, boxes or notes to images so computer-vision AI can learn to see."],
      ["Image classification / tagging", "Choosing labels for what appears in a whole image."],
      ["Object", "A single thing in the image: a dog, a bus, an apple."],
      ["Bounding box", "A rectangle drawn around an object to show where it is (used in object detection)."],
      ["Multi-label", "More than one label can be correct for the same image. Select all that apply."],
      ["False positive", "Selecting a label for something that is NOT in the image."],
      ["False negative", "Missing a label for something that IS in the image."],
      ["Counting", "Some labels include a number (\"3 apples\"). It must be exactly right."],
      ["Visible", "Only label what you can actually see, not what you guess might be there."],
    ],
    discussion: [
      ["What you do", "You study an image and tick every label that is clearly visible. Some labels describe things that are not there; leave those unticked."],
      ["How to look", "Scan the whole image systematically: left to right, top to bottom. Small objects at the edges are easy to miss. Count carefully when a label has a number."],
      ["Common traps", "Confusing similar objects (a cat for a dog, a bus for a truck). Guessing objects that would \"usually\" be in a scene (a beach doesn't always have a boat). Counting wrongly."],
      ["Why it matters", "Self-driving cars, medical scanners and phone cameras all learn from labelled images. One wrong label teaches the AI something false."],
    ],
    examples: [
      { text: "A park image shows 2 dogs and a tree.", label: "✓ dog ✓ tree ✗ cat", why: "Tick only what you can see. A cat would make sense in a park, but it isn't there." },
    ],
    video: [
      { pip: "happy", title: "Welcome to Image Labelling", text: "Hi, I'm Pip! Here you look at a picture and tick every label that is really in it. This is how AI learns to see." },
      { pip: "think", title: "Scan systematically", text: "Look from left to right and top to bottom. Small things near the edges are easy to miss." },
      { pip: "oops", title: "Don't guess", text: "Only tick what you can actually see. A street usually has cars, but if there's no car in this picture, don't tick car. That would be a false positive." },
      { pip: "point", title: "Count carefully", text: "Some labels have a number, like three apples. Count twice. Two apples is not three apples." },
      { pip: "happy", title: "Let's practise!", text: "After each answer I'll go through every label, one by one, and tell you what's really in the picture." },
    ],
  },
  {
    id: "image-to-text",
    title: "Image-to-Text",
    icon: "ScanText",
    focus: "Caption accuracy",
    blurb: "Choose the caption that describes an image most accurately: right objects, right numbers, right positions.",
    picture: "computer",
    glossary: [
      ["Image captioning (image-to-text)", "Writing or choosing a sentence that describes what an image shows."],
      ["Caption", "The description of the image."],
      ["Multimodal AI", "AI that understands more than one kind of input, such as images and text together."],
      ["Hallucination (in captions)", "The caption mentions something that isn't in the image."],
      ["Omission", "The caption leaves out something important that is in the image."],
      ["Count error", "The caption gets the number of things wrong."],
      ["Spatial relation", "Where things are: left, right, next to, above."],
      ["Grounded", "Every part of the caption can be checked against the image."],
    ],
    discussion: [
      ["What you do", "You see an image and three possible captions. Choose the most accurate one, the caption whose every word is true of the image."],
      ["How to check a caption", "Break it into pieces: each object, each number, each position, the setting. Check every piece against the image. One false piece makes the caption wrong."],
      ["Common traps", "A caption that sounds natural but adds an object that isn't there (hallucination). Numbers that are close but wrong. Left and right swapped. The wrong setting (a beach called a park)."],
      ["Why it matters", "AI models that describe images (for blind users, search, or content checks) learn from captions rated by people. Accurate, grounded captions make them trustworthy."],
    ],
    examples: [
      { text: "Image: 3 apples and a cup on a table.", label: "“Three apples and a cup on a table.”", why: "Every piece is true. “Two apples and a cup” has a count error; “Three apples, a cup and a banana” hallucinates a banana." },
    ],
    video: [
      { pip: "happy", title: "Welcome to Image-to-Text", text: "Hi, I'm Pip! Here you choose the caption that describes a picture most accurately. AI models learn to describe images from choices like yours." },
      { pip: "think", title: "Break it into pieces", text: "Read each caption piece by piece: which objects, how many, where they are, and what the place is. Check every piece against the picture." },
      { pip: "oops", title: "Watch for hallucinations", text: "Some captions sound natural but add something that isn't there. That's a hallucination, and it makes the caption wrong." },
      { pip: "point", title: "Numbers and positions", text: "Two dogs is not three dogs, and left is not right. Small details matter." },
      { pip: "happy", title: "Let's practise!", text: "After each answer, I'll check every caption, phrase by phrase, so you see exactly what's true and what's not." },
    ],
  },
];

export const typeById = Object.fromEntries(TYPES.map((t) => [t.id, t]));
