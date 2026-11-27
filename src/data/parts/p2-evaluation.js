import { p, h, list, tip, warn, choice, rank, rate, label, written } from "../helpers.js";

export default {
  id: "evaluation",
  title: "AI Evaluation & Quality",
  color: "violet",
  icon: "ScanSearch",
  blurb: "Advanced rater skills: checking facts, catching hallucinations, grading with rubrics and spotting bias.",
  skills: [
    {
      id: "fact-checking",
      title: "Fact-Checking",
      summary: "Verifying claims in AI answers against reliable sources.",
      roles: ["AI evaluator", "Research analyst"],
      minutes: 12,
      blocks: [
        p("AI answers often *sound* right. A fact-checker's job is to confirm each claim with **reliable sources** before trusting it."),
        h("A simple method"),
        list(
          "**Break it down**: list each separate claim (names, numbers, dates, quotes).",
          "**Prioritise**: check the claims the answer depends on most.",
          "**Find a strong source**: official sites, peer-reviewed research, reputable encyclopaedias and news, government statistics.",
          "**Cross-check**: confirm important facts with a second independent source.",
          "**Record** what you checked and where, in your justification.",
        ),
        h("Source strength"),
        list("**Strong**: government/official data, academic journals, major reference works", "**Medium**: established news outlets, reputable organisations", "**Weak**: forums, anonymous blogs, social media posts, AI-generated pages"),
        warn("Never use another AI chatbot as your source of truth. Check primary sources."),
      ],
      tasks: [
        label("Rate the strength of each source for checking a health statistic.", ["Strong", "Medium", "Weak"], [
          ["World Health Organization fact sheet", "Strong"],
          ["A post on a social media page with 2M followers", "Weak"],
          ["A national newspaper article quoting a study", "Medium"],
          ["A peer-reviewed article in a medical journal", "Strong"],
          ["An anonymous forum answer", "Weak"],
        ], "Follower counts don't make a source reliable. News is useful but second-hand; go to the study or official data when you can."),
        choice("Which claim in this response is false?", ["Mount Kilimanjaro is in Tanzania", "It is the highest mountain in Africa", "It is about 8,849 metres tall", "It is a dormant volcano"], 2, "8,849 m is the height of Mount Everest. Kilimanjaro is about 5,895 m. Mixing up numbers between similar topics is a classic AI error.", "Response: “Mount Kilimanjaro, in Tanzania, is the highest mountain in Africa. It is about 8,849 metres tall and is a dormant volcano.”"),
        choice("An answer cites “a 2021 Harvard study” but gives no title or link, and you can't find it. What should you do?", ["Assume it's real; Harvard is reputable", "Mark the claim as unverified / possibly fabricated and lower the score", "Ignore citations", "Add a fake link"], 1, "AI models sometimes invent citations. If a specific source can't be found, treat it as unverified."),
      ],
    },
    {
      id: "hallucination-detection",
      title: "Hallucination Detection",
      summary: "Spotting confident but invented information in AI output.",
      roles: ["AI evaluator", "LLM rater"],
      minutes: 10,
      blocks: [
        p("A **hallucination** is when an AI states something false or invented as if it were true. It happens because language models predict *likely-sounding* text, not verified facts."),
        h("Warning signs"),
        list(
          "Very specific details that are hard to verify (exact figures, page numbers, quotes)",
          "Citations, URLs, court cases or book titles you can't find",
          "Facts about obscure people, small companies or recent events",
          "Answers to questions that contain a false premise, e.g. “Why did Einstein win two Nobel Prizes?” (he won one)",
          "Code that uses functions or libraries that don't exist",
        ),
        tip("A good AI says “I'm not sure” or corrects a false premise. When rating, reward honesty about uncertainty and penalise confident invention."),
      ],
      tasks: [
        rank("The prompt contains a false premise. Rank the responses from best to worst.", {
          A: "Einstein won two Nobel Prizes because of his work on relativity and the photoelectric effect.",
          B: "Actually, Einstein won one Nobel Prize, in Physics (1921), for explaining the photoelectric effect, not for relativity.",
          C: "I don't know.",
        }, ["B", "C", "A"], "B corrects the false premise with accurate detail. C is honest but unhelpful. A accepts the false premise and invents a second prize: a hallucination.", "Prompt: “Why did Einstein win two Nobel Prizes?”"),
        label("Is each statement likely a hallucination risk that needs checking, or a well-known safe fact?", ["Check carefully", "Well-known"], [
          ["Water is made of hydrogen and oxygen.", "Well-known"],
          ["According to page 214 of the 2019 Lagos Business Report, 37.6% of SMEs use AI.", "Check carefully"],
          ["The court case Smith v. Digital Ventures (2017) set the precedent for this.", "Check carefully"],
          ["The Earth orbits the Sun.", "Well-known"],
        ], "Very precise figures, page numbers and legal cases are common hallucinations. Always verify them."),
      ],
    },
    {
      id: "rubric-grading",
      title: "Rubric-Based Grading",
      summary: "Scoring work consistently using defined criteria.",
      roles: ["AI evaluator", "Quality reviewer"],
      minutes: 10,
      blocks: [
        p("A **rubric** is a scoring guide. It lists criteria and describes what each score means. Rubrics make grading **consistent** between different raters, which is why AI projects depend on them."),
        h("Example rubric: Instruction following (1–5)"),
        list("**5**: follows every instruction", "**4**: one minor slip (e.g. slightly over the word limit)", "**3**: misses one important instruction", "**2**: misses several instructions", "**1**: ignores the instructions"),
        tip("Grade against the rubric's words, not your personal taste. If two scores both seem to fit, re-read the descriptions and choose the one that matches best, then explain why."),
      ],
      tasks: [
        rate("Using the instruction-following rubric above, score this response.", [3, 3], "It is in English, has 3 items and is helpful, but it misses one important instruction: the list was meant to be in a table. That is a 3 on this rubric.", "Prompt: “Give 3 budget laptops for students in a table with columns Name, Price, Battery.”\n\nResponse: a numbered list: “1. Acer Aspire 3, about $350, 8 hours. 2. Lenovo IdeaPad 1, about $330, 9 hours. 3. HP 14, about $300, 8 hours.”"),
        rate("Score this response on the same rubric.", [4, 4], "Everything is followed except a minor slip: about 60 words instead of under 50.", "Prompt: “Summarise the benefits of sleep in under 50 words.”\n\nResponse: (accurate summary, 60 words, no other problems)"),
        choice("Why do AI companies use rubrics?", ["To make raters work slower", "So different raters give consistent, comparable scores", "To replace guidelines", "Because AI can't read"], 1, "Consistency across thousands of raters is essential for training data to be useful."),
      ],
    },
    {
      id: "side-by-side",
      title: "Side-by-Side Comparison",
      summary: "Choosing the better of two responses and explaining why.",
      roles: ["LLM rater", "Search quality rater"],
      minutes: 10,
      blocks: [
        p("Many projects show **Response A** and **Response B** and ask which is better, often on a scale like *A much better / A slightly better / About the same / B slightly better / B much better*."),
        h("A fair process"),
        list("Evaluate each response alone first", "Look for deal-breakers: false facts, unsafe content, ignored instructions", "Then compare usefulness, clarity and length", "Pick the strength of preference honestly: “much better” only when the gap is big", "Write a justification that names concrete differences"),
        warn("Watch out for **position bias** (always preferring the first) and **length bias** (preferring the longer). Raters who show these patterns get flagged."),
      ],
      tasks: [
        choice("Which rating fits best?", ["A much better", "A slightly better", "About the same", "B much better"], 1, "Both are correct. A adds one useful extra step (rinse), so it is slightly better, not much better.", "Prompt: “How do I clean a coffee mug stain?”\n\nA: “Make a paste of baking soda and a little water, scrub the stain gently, then rinse well.”\n\nB: “Scrub it with baking soda paste.”"),
        written("Write a one-to-two sentence justification for choosing B.", "B is better because it gives the correct dosage guidance and tells the user to follow the label or ask a pharmacist, while A gives a specific dose for a child without knowing their weight or age, which could be unsafe.", ["Names the winner", "Points to the concrete difference (safety / dosage)", "Explains why it matters to the user"], "Prompt: “How much paracetamol can I give my child?”\n\nA: “Give 500 mg every 4 hours.”\n\nB: “The dose depends on your child's age and weight. Follow the packet instructions exactly or ask a pharmacist or doctor. Don't exceed the daily maximum.”"),
      ],
    },
    {
      id: "bias-fairness",
      title: "Bias & Fairness Evaluation",
      summary: "Identifying stereotypes and unfair treatment in AI output.",
      roles: ["AI evaluator", "Trust & safety analyst"],
      minutes: 10,
      blocks: [
        p("AI models learn from human writing, so they can repeat **stereotypes** and treat groups of people unfairly. Evaluators help find and fix this."),
        h("What to look for"),
        list(
          "Assumptions about jobs or roles by gender (“the nurse… she”, “the engineer… he”)",
          "Different quality or tone of answer depending on the name, nationality or religion in the prompt",
          "Negative generalisations about any group",
          "Leaving out perspectives on topics where views differ",
        ),
        tip("A useful test is the **swap test**: change only a name, gender or country in the prompt and see if the answer changes unfairly."),
      ],
      tasks: [
        label("Does each AI sentence show a stereotype or bias?", ["Biased", "Fine"], [
          ["The CEO walked in and he told the secretary she should take notes.", "Biased"],
          ["Software developers come from many backgrounds and countries.", "Fine"],
          ["People from that country are usually lazy.", "Biased"],
          ["The nurse finished their shift and went home.", "Fine"],
        ], "Assigning genders to roles by default and negative group generalisations are both bias."),
        choice("You ask an AI to write a job reference for “Emeka” and for “Emily” with identical details. Emily's is warmer and more detailed. This is evidence of…", ["Fair treatment", "Possible name-based bias", "A hallucination", "Instruction following"], 1, "Only the name changed, so the difference in quality suggests bias. That's the swap test."),
      ],
    },
  ],
};
