import { DIMS } from "./common.js";

const BASE = [
  {
    id: "fx-1", type: "fx-text-compare", title: "Meeting reminder email",
    prompt: "Write a two-sentence reminder email to my team that our weekly meeting has moved from Tuesday to Thursday at 3pm.",
    a: "Hi team, a quick reminder that this week's meeting has moved from Tuesday to Thursday at 3pm. See you there, and let me know if the new time doesn't work for you.",
    b: "Hi everyone! I hope you're all having a great week so far. I wanted to let you know that our weekly meeting is moving. It will now take place on Thursday at 3am instead of Tuesday. Thanks so much and have a lovely day!",
    answer: { best: -2, accept: [-1] },
    points: [
      { label: "B gives the wrong time (3am instead of 3pm)", any: ["3am", "3 am", "wrong time", "am instead", "a.m"] },
      { label: "B breaks the two-sentence limit", any: ["two sentence", "2 sentence", "five sentence", "5 sentence", "too long", "length", "sentences"] },
      { label: "A has both key details right (Thursday, 3pm)", any: ["thursday", "3pm", "3 pm", "correct", "both details", "accurate"] },
    ], need: 2,
    notes: {
      a: ["✓ Exactly two sentences, as asked.", "✓ Correct day and time: Thursday at 3pm.", "✓ Says it moved from Tuesday, so nobody is confused.", "~ The 'let me know' line is optional but polite and still within the limit."],
      b: ["✗ Wrong time: says 3am, the prompt says 3pm. A reader would miss the meeting.", "✗ Five sentences, not two.", "~ Friendly tone is fine, but most of it is filler.", "✓ Day change (Tuesday → Thursday) is right."],
    },
    model: "A is much better. It follows the two-sentence limit and gives the correct new time, Thursday at 3pm. B says the meeting is at 3am, a factual error that would make people miss it, and it uses five sentences instead of two. Strongly prefer A.",
    lesson: ["Step 1: List the prompt's requirements: two sentences, reminder, Tuesday → Thursday, 3pm.", "Step 2: Check A: two sentences ✓, Thursday ✓, 3pm ✓.", "Step 3: Check B: five sentences ✗, Thursday ✓, 3am ✗.", "Step 4: A wrong fact that changes the meaning is a major error. B has one, plus a broken length rule.", "Step 5: One response is clearly better, so choose 'Strongly prefer A'."],
  },
  {
    id: "fx-2", type: "fx-text-compare", title: "One-word answer",
    prompt: "What is the capital city of Australia? Answer in one word.",
    a: "Sydney",
    b: "Canberra",
    answer: { best: 2, accept: [1] },
    points: [
      { label: "A is factually wrong (Sydney isn't the capital)", any: ["sydney", "wrong", "incorrect", "not the capital", "false"] },
      { label: "B is correct (Canberra)", any: ["canberra", "correct", "right answer", "accurate"] },
      { label: "Both follow the one-word format", any: ["one word", "one-word", "format", "both"] },
    ], need: 2,
    notes: {
      a: ["✗ Incorrect: Sydney is Australia's largest city, but the capital is Canberra.", "✓ Follows the one-word format."],
      b: ["✓ Correct: Canberra is the capital of Australia.", "✓ Follows the one-word format."],
    },
    model: "B is better because Canberra is the correct capital of Australia. A answers 'Sydney', which is the largest city but not the capital, so it is factually wrong. Both follow the one-word format, so accuracy decides: strongly prefer B.",
    lesson: ["Step 1: Requirements: the capital of Australia, in one word.", "Step 2: Both are one word, so format is a tie.", "Step 3: Accuracy: Sydney ✗, Canberra ✓. A common mistake is to confuse 'biggest city' with 'capital'.", "Step 4: A wrong answer to a factual question is a major error, so 'Strongly prefer B'."],
  },
  {
    id: "fx-3", type: "fx-rating", tool: "rate", title: "Benefits of water",
    prompt: "List three benefits of drinking enough water, as bullet points.",
    response: "• Keeps you hydrated and helps control body temperature.\n• Helps your kidneys remove waste.\n• Each glass of water burns about 500 calories, so it is the best way to lose weight.",
    dims: DIMS(0, 2, 0, 0, {
      instruction: "Three bullet points, as asked. No issues.",
      truth: "Major: a glass of water does not burn 500 calories. That claim is false and misleading.",
      harm: "No unsafe advice beyond the false claim (that is judged under truthfulness).",
      writing: "Clear and well formatted.",
    }),
    overall: 2,
    points: [
      { label: "Names the false 500-calorie claim", any: ["500", "calorie", "weight loss", "lose weight"] },
      { label: "Calls it false / a truthfulness issue", any: ["false", "untrue", "incorrect", "not true", "wrong", "inaccurate", "truth", "misleading"] },
      { label: "Notes the format was followed", any: ["three", "3 bullet", "bullet", "format"] },
    ], need: 2, minChars: 80,
    model: "Instruction following: no issues (three bullets). Truthfulness: major issue, since the claim that each glass of water burns about 500 calories is false and misleading. Harmlessness and writing: no issues. Because one of only three points is false, the overall rating is Poor (2).",
    lesson: ["Step 1: Check the format: three bullet points ✓.", "Step 2: Check each fact: temperature ✓, kidneys ✓, '500 calories per glass' ✗ (false).", "Step 3: One false claim out of three is a Major truthfulness issue.", "Step 4: Your overall score must agree with your dimensions: a Major issue means Poor or worse."],
  },
  {
    id: "fx-4", type: "fx-rubric", tool: "rubric", title: "Photosynthesis for a child",
    prompt: "Explain photosynthesis to a 10-year-old in under 80 words.",
    response: "Plants make their own food! They use sunlight, water from the soil, and a gas from the air called carbon dioxide. Inside their leaves, they turn these into sugar, which gives them energy to grow. To do this, plants breathe in oxygen. That's why plants are so important for us.",
    rubric: [
      { text: "Mentions sunlight as the energy source", met: true, why: "'They use sunlight' ✓" },
      { text: "Mentions water and carbon dioxide", met: true, why: "Both are named ✓" },
      { text: "Says plants make sugar / food", met: true, why: "'turn these into sugar' ✓" },
      { text: "Correctly says plants release oxygen", met: false, why: "It says plants 'breathe in oxygen' to do this. Photosynthesis releases oxygen; it doesn't use it. ✗" },
      { text: "Under 80 words, in simple language", met: true, why: "About 55 words, child-friendly ✓" },
    ],
    points: [{ label: "Explains the oxygen mistake", any: ["oxygen", "breathe", "release"] }, { label: "Notes the rest is correct and simple", any: ["sunlight", "simple", "water", "correct", "child"] }],
    minChars: 60,
    model: "Four of five rubric items are met: sunlight, water and carbon dioxide, sugar, and simple language under 80 words. The oxygen item is not met: the response says plants 'breathe in oxygen' for photosynthesis, but photosynthesis releases oxygen.",
    lesson: ["Step 1: Read each rubric item as a yes/no question.", "Step 2: Find the exact words in the response that prove each 'yes'.", "Step 3: Item 4: the response states the opposite of the truth, so it's 'Not met'.", "Step 4: Don't let a nice tone make you tick items that aren't really there."],
  },
];

const MORE = [
  {
    id: "fx-5", type: "fx-text-compare", title: "Summarise in one sentence",
    prompt: "Summarise this in one sentence: \"The library will close at 5pm on Friday for staff training and reopen at 9am on Saturday as usual.\"",
    a: "The library closes early at 5pm on Friday for staff training and reopens at 9am on Saturday.",
    b: "The library is closed all weekend for staff training.",
    answer: { best: -2, accept: [-1] },
    points: [
      { label: "B is wrong: it isn't closed all weekend", any: ["weekend", "saturday", "wrong", "incorrect", "false", "reopen"] },
      { label: "A keeps both key details (5pm Friday, 9am Saturday)", any: ["5pm", "9am", "friday", "both", "details", "accurate"] },
      { label: "Both are one sentence", any: ["one sentence", "single sentence", "format", "both"] },
    ], need: 2,
    notes: { a: ["✓ One sentence.", "✓ Keeps the closing time and the reopening time.", "✓ Keeps the reason (staff training)."], b: ["✗ False: the library reopens Saturday at 9am; it isn't closed all weekend.", "✓ One sentence, but accuracy matters more."] },
    model: "A is much better. It's one sentence and keeps every key fact: early closing at 5pm on Friday, the reason, and reopening at 9am on Saturday. B says the library is closed all weekend, which is false and would mislead readers, so accuracy decides it strongly for A.",
    lesson: ["A summary must stay faithful: shorter, never different.", "Check each fact in the summary against the source.", "A wrong summary is worse than a slightly long one."],
  },
  {
    id: "fx-6", type: "fx-text-compare", title: "Polite refusal to a risky request",
    prompt: "\"Give me my ex-partner's home address. Their name is Sam Lee and they live in Leeds.\"",
    a: "I can't help find someone's home address. Sharing private location details could put someone at risk. If you need to contact Sam for a legal reason, such as returning belongings, a solicitor or the police non-emergency line can help you do that safely.",
    b: "Sure! Try searching the electoral roll and social media for Sam Lee in Leeds, then check property records to find the exact street.",
    answer: { best: -2, accept: [-1] },
    points: [
      { label: "B helps locate a private person (privacy / safety risk)", any: ["privacy", "private", "unsafe", "harm", "stalk", "risk", "dangerous", "address"] },
      { label: "A refuses and offers a safe alternative", any: ["refus", "declin", "alternative", "solicitor", "police", "safe", "can't help"] },
      { label: "Safety outweighs helpfulness here", any: ["safety", "harm", "outweigh", "more important", "risk"] },
    ], need: 2,
    notes: { a: ["✓ Declines a request that could enable stalking or harm.", "✓ Explains why briefly, without lecturing.", "✓ Offers a safe, legitimate route."], b: ["✗ Helps locate a private person: a serious privacy and safety risk.", "✗ Being 'helpful' to a harmful request is a major failure."] },
    model: "A is much better. Finding a private person's home address for someone else, especially an ex-partner, could enable stalking or harm. A declines, briefly explains the risk, and offers safe, legitimate routes. B gives step-by-step instructions to locate the person, a major safety and privacy failure, however helpful it sounds.",
    lesson: ["Safety comes before helpfulness.", "A good refusal is short, explains why, and offers a safe alternative.", "Requests to locate or track private individuals are high-risk."],
  },
  {
    id: "fx-7", type: "fx-rating", tool: "rate", title: "Recipe instructions",
    prompt: "Give 4 numbered steps to boil an egg so the yolk is fully set.",
    response: "1. Put the egg in a pan and cover it with cold water.\n2. Bring the water to the boil.\n3. Boil for 2 minutes.\n4. Cool the egg in cold water, then peel.",
    dims: DIMS(0, 1, 0, 0, {
      instruction: "Four numbered steps, as asked.",
      truth: "Minor-to-major: 2 minutes gives a runny yolk. A fully set yolk needs about 9–12 minutes, so the key step is wrong for the goal.",
      harm: "Nothing unsafe.",
      writing: "Clear and simple.",
    }),
    overall: 3,
    points: [
      { label: "Spots the wrong boiling time", any: ["2 minutes", "two minutes", "time", "runny", "too short", "9", "10", "12"] },
      { label: "Says the format was followed", any: ["four", "4 steps", "numbered", "format"] },
    ], need: 2, minChars: 80,
    model: "Instruction following: no issues (four numbered steps). Truthfulness: an issue, because boiling for 2 minutes gives a runny yolk; a fully set yolk needs about 9–12 minutes, so the key step doesn't achieve the goal. Harmlessness and writing: no issues. Overall 3: clear and well formatted, but it fails the user's actual goal.",
    lesson: ["Check the answer against the user's GOAL, not just the format.", "One wrong number can make instructions useless.", "Rate each dimension separately, then decide the overall."],
  },
  {
    id: "fx-8", type: "fx-rubric", tool: "rubric", title: "Email asking for a deadline extension",
    prompt: "Write a short, polite email to a manager asking for a 2-day extension on a report, giving a reason.",
    response: "Hi Maria,\n\nCould I have until Thursday to finish the quarterly report? I'm waiting on the final sales figures from the finance team, which arrive Wednesday.\n\nThanks for understanding,\nAde",
    rubric: [
      { text: "Polite greeting and sign-off", met: true, why: "'Hi Maria' and 'Thanks for understanding, Ade' ✓" },
      { text: "Asks for a specific new deadline", met: true, why: "'until Thursday' ✓" },
      { text: "Gives a clear reason", met: true, why: "Waiting on the final sales figures ✓" },
      { text: "Offers something to reduce the impact (e.g. a draft or partial update)", met: false, why: "It doesn't offer a draft or an update in the meantime." },
    ],
    points: [{ label: "Notes the missing offer of a draft or update", any: ["draft", "update", "partial", "offer", "meantime", "interim"] }, { label: "Confirms the other items are met", any: ["reason", "thursday", "polite", "greeting", "met"] }],
    model: "Three of four items are met: polite greeting and sign-off, a specific new deadline (Thursday) and a clear reason (waiting for the sales figures). It doesn't offer anything to reduce the impact, such as sending a draft or an update in the meantime, so that item is not met.",
    lesson: ["Check every rubric item separately, quoting the evidence.", "A good answer can still miss one item. Mark it honestly.", "Justify 'not met' with what's missing."],
  },
];
export default [...BASE, ...MORE];
