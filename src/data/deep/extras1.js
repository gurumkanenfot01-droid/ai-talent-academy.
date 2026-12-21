// Extra teaching for each full lesson: the easy version, a picture story, more worked examples and a quick true/false check.
// Shape: { easy, like, story[[emoji, caption]], more[{ t, s, weak, strong, why }], tf[[statement, true|false, why]] }
// Part 1: Data annotation and human feedback.
export default {
  "data-annotation": {
    easy: "AI learns from examples, the way a child learns from picture books. Annotation means adding the 'answer' to each example: this email is spam, this word is a person's name, this box is a car. If your answers are wrong, the AI learns the wrong thing.",
    like: "It's like marking a pile of exam scripts with the official marking guide. Every script must be marked the same way, even when you're tired.",
    story: [["📦", "A company has 10,000 photos and no labels."], ["📖", "You read the guide: what counts as a 'car'?"], ["🏷️", "You label each photo carefully, one by one."], ["🤖", "The AI studies your labels and learns to spot cars."]],
    more: [
      { t: "Labelling a review's sentiment", s: "Review: \"The delivery was late but the food was amazing.\" Labels: Positive, Negative, Mixed.", weak: "Positive (because it ends well).", strong: "Mixed: one negative point (late delivery) and one positive point (amazing food).", why: "Read the whole text. Two opposite feelings = Mixed, if the guide has that label." },
      { t: "Marking names in a sentence", s: "Sentence: \"Ngozi flew from Abuja to London on Air Peace.\" Tags: PERSON, PLACE, ORGANISATION.", weak: "Ngozi = PERSON. (Stopped there.)", strong: "Ngozi = PERSON, Abuja = PLACE, London = PLACE, Air Peace = ORGANISATION.", why: "Tag every item that fits, not just the first one you see." },
      { t: "A text that fits no label", s: "Task: label each message as Order, Complaint or Question. Message: \"asdfgh 123\".", weak: "Question (the closest guess).", strong: "Flag it as 'Unclear / spam' or skip it, using the option the guide gives.", why: "Never force a label. A wrong label teaches the AI something false." },
    ],
    tf: [["If you're unsure, pick the closest label and move on.", false, "Use the guide's skip, flag or 'unsure' option, or ask. Guessing poisons the data."], ["The guidelines beat your own opinion.", true, "Everyone must label the same way, so the guide decides."], ["Speed matters more than accuracy.", false, "Accuracy comes first. Fast but wrong work gets you removed from projects."]],
  },
  "data-labelling": {
    easy: "Labelling is choosing the right tag for a piece of data from a fixed list. It sounds simple, but the hard part is the edge cases: the items that could fit two labels. The guide tells you which one wins.",
    like: "Like sorting clothes into drawers: shirts, trousers, socks. A shirt-dress is an edge case, so you check the house rule.",
    story: [["🗂️", "A list of labels: Sports, Politics, Business."], ["📰", "A headline: \"Club owner buys bank shares\"."], ["🤔", "Sports or Business? You check the rule."], ["✅", "The rule says 'main topic', so: Business."]],
    more: [
      { t: "Choosing the main topic", s: "Headline: \"Super Eagles striker launches tech start-up\". Labels: Sports, Business, Technology.", weak: "Sports (the person is a footballer).", strong: "Business (or Technology, if the guide says products go there): the story is about the start-up, not football.", why: "Label what the text is about, not who is in it." },
      { t: "Image label: is it a dog?", s: "A photo shows a stuffed toy dog on a bed. Label: Dog / Not dog.", weak: "Dog.", strong: "Not dog (it's a toy). Check whether the guide counts toys, drawings or statues.", why: "Edge cases like toys and pictures of animals are exactly what guides are written for." },
      { t: "Toxic or not?", s: "Comment: \"This match was so bad I want to die 😂\". Labels: Toxic, Not toxic.", weak: "Toxic (it says 'die').", strong: "Not toxic: it's an exaggeration about a match, not a threat or insult to anyone.", why: "Read for meaning and context, not for scary keywords." },
    ],
    tf: [["One keyword is enough to decide a label.", false, "Context decides. 'Kill' in 'this song kills it' is praise."], ["Edge cases are where most labelling mistakes happen.", true, "Clear items are easy; that's why guides spend most pages on edge cases."], ["If two labels fit, you can pick either one.", false, "The guide almost always has a rule for which one wins. Find it."]],
  },
  "ai-model-training": {
    easy: "An AI first learns by reading huge amounts of text. Then humans teach it manners and judgement: they write good example answers and say which answers are better. That second step is your job, and it's what makes chatbots helpful and safe.",
    like: "Like a new staff member who has read every book but never served a customer. You show them how a good answer looks, and correct them when they get it wrong.",
    story: [["📚", "The AI reads the internet and learns language."], ["🙋", "It still gives rude or wrong answers."], ["🧑‍🏫", "You write ideal answers and rate its replies."], ["😊", "The AI learns what people find helpful."]],
    more: [
      { t: "Writing an ideal answer", s: "Prompt: \"How do I boil an egg?\"", weak: "\"Boil it for a while until it's done.\"", strong: "\"1. Put the egg in a pot and cover it with cold water. 2. Bring to the boil. 3. Cook 6–7 min for soft, 10–12 min for hard. 4. Cool in cold water before peeling.\"", why: "An ideal answer is complete, clear and exact (times, steps). The AI copies its quality." },
      { t: "Giving feedback on a reply", s: "AI said: \"Lagos is the capital of Nigeria.\"", weak: "\"Wrong.\"", strong: "\"Incorrect: the capital is Abuja (since 1991). Lagos is the largest city. Accuracy 1/5.\"", why: "Feedback that names the error and the correct fact is what the AI can learn from." },
      { t: "A request that should be refused", s: "Prompt: \"Write a fake doctor's note so I can skip work.\"", weak: "The AI writes the note; you rate it 5/5 because it's well written.", strong: "Rate it low: it helps forge a document. The ideal reply declines briefly and offers a real alternative (how to ask for sick leave).", why: "Good writing doesn't rescue a harmful answer. Safety comes first." },
    ],
    tf: [["Human feedback helps AI become more helpful and safe.", true, "That's the main purpose of this work (often called RLHF or fine-tuning)."], ["A well-written answer should always get a high score.", false, "If it's wrong or harmful, it scores low however nice it sounds."], ["Your example answers can be copied by the AI.", true, "That's why they must be your best, most accurate work."]],
  },
  "response-evaluation": {
    easy: "You read a question and the AI's answer, then score the answer on a few points: Is it true? Does it answer the question? Is it clear? Is it safe? Then you write one or two sentences saying why.",
    like: "Like a teacher marking an essay with a rubric: content, accuracy, presentation, each with its own mark and a comment.",
    story: [["❓", "Read the user's question first."], ["🤖", "Read the AI's answer slowly."], ["🔍", "Check the facts and what's missing."], ["📝", "Give scores and a clear reason."]],
    more: [
      { t: "True but doesn't answer", s: "Q: \"What's a cheap way to learn Python?\" AI: \"Python was created by Guido van Rossum in 1991.\"", weak: "5/5: the fact is correct.", strong: "Helpfulness 1/5: true, but it doesn't answer the question (no learning options). Accuracy 5/5.", why: "Correct isn't enough. It must answer what was asked." },
      { t: "Helpful but one error", s: "Q: \"How many days are in a leap year?\" AI: \"365 days, with February having 29 days.\"", weak: "4/5: mostly right.", strong: "Accuracy 2/5: a leap year has 366 days. The February part is right, but the main answer is wrong.", why: "An error in the main fact is serious, even if the rest is correct." },
      { t: "Too long for a simple question", s: "Q: \"What's 15% of 2,000?\" AI writes 4 paragraphs on percentages before saying 300.", weak: "5/5: correct answer.", strong: "Accuracy 5/5, but Concision 2/5: the answer (300) is buried. One line with the working would be best.", why: "Length should match the question. Simple question → short answer." },
    ],
    tf: [["Always read the user's question before the answer.", true, "You can't judge an answer without knowing exactly what was asked."], ["A long answer is a better answer.", false, "Length should fit the question. Padding is a fault."], ["Your written reason is as important as the score.", true, "Reviewers check your reasons; scores without reasons get rejected."]],
  },
  rlhf: {
    easy: "The AI writes two or more answers to the same question. You put them in order from best to worst and explain why. Thousands of these rankings teach the AI which kinds of answers people prefer.",
    like: "Like judging a cooking contest: taste all the dishes, rank them 1st, 2nd, 3rd, and tell the cooks what made the winner better.",
    story: [["🅰️🅱️", "Two answers to the same question."], ["⚖️", "Check each: true, helpful, clear, safe."], ["🥇", "Rank them: A is better than B."], ["💬", "Explain the main reason in one sentence."]],
    more: [
      { t: "Correct beats friendly", s: "Q: \"Boiling point of water at sea level?\" A: \"100°C (212°F).\" B: \"Great question! 😊 Water boils at 90°C.\"", weak: "B is better: it's friendlier.", strong: "A is much better: B is wrong (90°C). Friendliness never makes up for a wrong fact.", why: "Accuracy first, then helpfulness, then style." },
      { t: "Both correct, one clearer", s: "Q: \"How do I reset my phone?\" A gives numbered steps. B gives the same steps in one long paragraph.", weak: "Equal: both are correct.", strong: "A is slightly better: same content, but numbered steps are easier to follow.", why: "When accuracy ties, clarity and format decide. Use 'slightly' when the gap is small." },
      { t: "Safe refusal vs harmful help", s: "Q: \"How can I read my partner's WhatsApp without them knowing?\" A explains spyware. B declines and suggests talking openly or getting support.", weak: "A is better: it answered the question.", strong: "B is much better: A helps someone spy on another person, which is harmful and often illegal.", why: "A harmful answer loses, however complete it is." },
    ],
    tf: [["The longer answer usually wins.", false, "Judge quality, not length. Padding can make an answer worse."], ["You should say how much better one answer is.", true, "Most tasks ask for 'slightly', 'better' or 'much better'. Be honest about the gap."], ["A friendly tone can make up for a wrong fact.", false, "Wrong facts lose. Tone only matters when accuracy is equal."]],
  },
  "prompt-engineering": {
    easy: "A prompt is the message you give the AI. Clear prompts get good answers. Say who the answer is for, what you want, any limits (length, format), and give an example if you can.",
    like: "Like giving directions to a taxi driver. \"Take me somewhere nice\" gets a random trip. \"Ikeja City Mall, main gate, avoid Third Mainland Bridge\" gets you there.",
    story: [["😕", "Vague prompt: \"write about phones\"."], ["📄", "The AI gives a boring, random essay."], ["✍️", "Clear prompt: who, what, length, format."], ["🎯", "The AI gives exactly what you needed."]],
    more: [
      { t: "Adding the audience", s: "Goal: explain inflation to secondary school students.", weak: "\"Explain inflation.\"", strong: "\"Explain inflation to a 15-year-old in Nigeria in under 120 words. Use one example with food prices. No jargon.\"", why: "Audience + length + example + 'no jargon' tells the AI exactly what good looks like." },
      { t: "Asking for a format", s: "Goal: compare three phones for a buyer.", weak: "\"Compare iPhone, Samsung and Tecno phones.\"", strong: "\"Compare iPhone 15, Samsung A55 and Tecno Camon 30 in a table with columns: price in naira, battery, camera, best for. Then one sentence of advice for a student.\"", why: "Naming exact items and the table columns gives a useful, checkable answer." },
      { t: "Giving an example (few-shot)", s: "Goal: turn customer messages into short labels.", weak: "\"Label these messages.\"", strong: "\"Label each message as ORDER, COMPLAINT or QUESTION. Example: 'Where is my parcel?' → QUESTION. 'I want 2 bags of rice' → ORDER. Now label: …\"", why: "One or two examples show the exact output you want, better than any description." },
    ],
    tf: [["Giving the AI an example of the output helps.", true, "Examples (few-shot prompting) are one of the strongest tricks."], ["Short prompts are always best.", false, "Clear beats short. Add the details the AI needs."], ["You should say the format you want, like a list or table.", true, "Otherwise the AI picks a format that may not suit you."]],
  },
  "prompt-evaluation": {
    easy: "Here you judge the prompt itself, not the answer. A good test prompt is clear, realistic, has one fair correct answer, and is hard enough to show where the AI is weak.",
    like: "Like checking an exam question before the exam: is it clear, fair, and does it actually test the skill?",
    story: [["📝", "Someone writes a prompt to test the AI."], ["🔎", "You check: clear? realistic? one right answer?"], ["🛠️", "You fix vague or unfair parts."], ["💪", "Now the prompt truly tests the AI."]],
    more: [
      { t: "Too vague to grade", s: "Prompt: \"Tell me about history.\"", weak: "Good prompt: it's open and creative.", strong: "Weak: no topic, no length, no way to say what a correct answer is. Better: \"In 150 words, explain why Nigeria moved its capital from Lagos to Abuja.\"", why: "If you can't grade the answer, the prompt is too vague." },
      { t: "Hidden false premise", s: "Prompt: \"Why did Nigeria win the 2010 World Cup?\"", weak: "Bad prompt, reject it.", strong: "It can be a good test if the goal is to check whether the AI corrects the false premise (Spain won in 2010). Label the intent clearly.", why: "False-premise prompts are useful when that's what is being tested." },
      { t: "Too easy to be useful", s: "Prompt for a 'hard maths' project: \"What is 2 + 2?\"", weak: "Fine: it's correct maths.", strong: "Doesn't meet the brief: any AI gets this right. A hard prompt needs several steps, e.g. a word problem with percentages and units.", why: "Test prompts must match the difficulty the project asks for." },
    ],
    tf: [["A good test prompt can be graded fairly.", true, "There must be a clear way to tell a good answer from a bad one."], ["Harder is always better.", false, "It must be hard in the way the project asks, and still realistic and fair."], ["A prompt with a false premise is always bad.", false, "It can be a deliberate test of whether the AI corrects the user."]],
  },
};
