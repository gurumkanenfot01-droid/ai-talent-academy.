import { p, h, list, tip, warn, choice, rank, rate, label, written } from "../helpers.js";

export default {
  id: "writing",
  title: "Writing & Language",
  color: "orange",
  icon: "PenLine",
  blurb: "Writers and language experts are in high demand to write, edit and translate the text AI learns from.",
  skills: [
    {
      id: "technical-writing",
      title: "Clear & Technical Writing",
      summary: "Explaining complex ideas simply and accurately.",
      roles: ["AI writer", "Technical writer", "AI trainer"],
      minutes: 10,
      blocks: [
        p("Clear writing is the foundation of AI trainer work: your answers, explanations and justifications are read by reviewers and learned by models."),
        h("Principles"),
        list("**Lead with the answer**, then explain", "**Short sentences**, one idea each", "**Plain words**: “use” not “utilise”, “help” not “facilitate”", "**Define jargon** the first time you use it", "**Structure**: headings, numbered steps, bullet lists", "**Active voice**: “The model predicts the next word”, not “The next word is predicted by the model”"),
        tip("Read your answer aloud. If you run out of breath in a sentence, split it."),
      ],
      tasks: [
        rank("Rank these explanations of “cloud storage” for a beginner, best first.", {
          A: "Cloud storage means saving your files on a company's computers over the internet instead of on your own device, so you can open them from any phone or computer.",
          B: "Cloud storage is a distributed, virtualised infrastructure paradigm facilitating remote persistence of data objects across geographically dispersed data centres.",
          C: "It's like the internet but for files.",
        }, ["A", "C", "B"], "A is clear, accurate and gives a benefit. C is simple but vague. B is accurate but full of jargon a beginner can't follow."),
        written("Rewrite this sentence in plain English.", "We will use the new system to cut the time it takes to process orders.", ["Shorter than the original", "Plain words (no 'utilise', 'facilitate')", "Same meaning"], "Original: “Utilisation of the new system will facilitate a reduction in the time required for the processing of orders.”"),
      ],
    },
    {
      id: "editing",
      title: "Editing & Proofreading",
      summary: "Correcting grammar, spelling, clarity and consistency.",
      roles: ["Editor", "AI writing reviewer"],
      minutes: 10,
      blocks: [
        p("Editors improve text so it is **correct, clear and consistent**. In AI work you edit model answers and other trainers' writing."),
        h("Checklist"),
        list("Spelling and grammar (its/it's, their/there/they're, subject–verb agreement)", "Punctuation, especially commas and apostrophes", "Consistency: one spelling style (UK or US), number style, names", "Clarity: remove repeated words and unnecessary phrases", "Facts: names, dates and numbers are right"),
        tip("Proofread in passes: one pass for meaning, one for grammar, one for formatting. Trying to catch everything at once misses things."),
      ],
      tasks: [
        choice("Which sentence is correct?", ["Its going to rain, so take you're umbrella.", "It's going to rain, so take your umbrella.", "Its going to rain, so take your umbrella.", "It's going to rain, so take you're umbrella."], 1, "It's = it is. Your = belonging to you."),
        label("Correct or incorrect?", ["Correct", "Incorrect"], [
          ["The team have finished their report.", "Correct"],
          ["Each of the students have a laptop.", "Incorrect"],
          ["She don't like coffee.", "Incorrect"],
          ["There are fewer people here today.", "Correct"],
        ], "“Each … has”, “She doesn't”. “The team have” is fine in UK English (and “has” in US English)."),
      ],
    },
    {
      id: "creative-writing",
      title: "Creative Writing",
      summary: "Writing original stories, poems, dialogue and marketing copy.",
      roles: ["AI creative writer", "Content writer"],
      minutes: 10,
      blocks: [
        p("AI companies hire creative writers to write original stories, poems and dialogue, and to judge the creativity of AI writing."),
        h("What makes creative writing strong"),
        list("**Specific details** over general ones (“the smell of fried plantain” beats “nice food”)", "**Show, don't tell**: actions and dialogue reveal feelings", "**Fresh language**: avoid clichés", "**A clear voice and structure**: beginning, tension, ending", "**Follows the brief**: genre, length, audience"),
        warn("Creative work for AI projects must be 100% original. Copying or lightly changing existing work is plagiarism and will get you removed."),
      ],
      tasks: [
        rank("Rank these opening lines for a short story, most engaging first.", {
          A: "It was a nice day and Ada was happy.",
          B: "The generator coughed twice and died, and in the sudden dark Ada heard someone breathing in the kitchen.",
          C: "Ada lived in a house in a city with her family.",
        }, ["B", "A", "C"], "B creates tension with specific sensory detail. A tells emotion flatly. C gives information with no hook."),
        written("Rewrite “She was nervous” to show the feeling instead of telling it.", "She checked her phone for the third time in a minute, then wiped her palms on her skirt and read the first line of her speech again.", ["Uses actions or physical details", "Doesn't use the word 'nervous'", "Specific, not generic"]),
      ],
    },
    {
      id: "translation",
      title: "Translation & Localisation",
      summary: "Accurately translating and adapting text between languages.",
      roles: ["Translator", "Multilingual AI trainer"],
      minutes: 10,
      blocks: [
        p("Multilingual people are valuable: AI models need high-quality data in many languages, including Yoruba, Hausa, Igbo, Swahili, French, Arabic and Portuguese."),
        h("Translation vs. localisation"),
        list("**Translation**: carrying the meaning into another language accurately", "**Localisation**: adapting it to the culture: currencies, date formats, examples, idioms, politeness"),
        h("Good practice"),
        list("Translate **meaning**, not word by word", "Keep the **tone** (formal/informal) of the original", "Idioms need an equivalent, not a literal translation", "Keep names, numbers and formatting correct"),
        tip("On AI platforms, list each language with an honest level (native, fluent, professional working). Over-claiming a language will show quickly in qualification tests."),
      ],
      tasks: [
        choice("The English idiom “It's raining cats and dogs” should be translated as…", ["A literal sentence about cats and dogs falling", "An equivalent expression meaning 'it's raining very heavily'", "Left in English", "Removed"], 1, "Idioms are translated by meaning. A literal version would confuse readers."),
        choice("Localising a price “$20” for a Nigerian audience most likely means…", ["Leave it as $20", "Convert to naira with the correct symbol (₦) and current rate, or follow the project rule", "Write twenty dollars in words", "Delete the price"], 1, "Localisation adapts currency, formats and examples, always following the project's specific rules."),
      ],
    },
    {
      id: "summarisation",
      title: "Summarisation",
      summary: "Condensing long text into accurate, concise summaries.",
      roles: ["AI writer", "Research assistant"],
      minutes: 8,
      blocks: [
        p("Summaries must be **shorter, accurate and complete on the key points**. Summarising is a frequent AI task, so raters judge AI summaries all the time."),
        list("Find the **main point** first: what would the author want you to remember?", "Keep **key facts, numbers and conclusions**", "Drop examples, repetition and side details", "**Never add** information that wasn't in the original", "Use your own words; keep the original meaning"),
        warn("A summary that adds a new 'fact' is worse than a slightly incomplete one. That is a hallucination."),
      ],
      tasks: [
        rank("Rank these one-sentence summaries, best first.", {
          A: "The council will give 200 small businesses free solar panels from March to cut energy costs.",
          B: "Businesses are getting help.",
          C: "The council will give 500 businesses free solar panels and cash grants from March.",
        }, ["A", "B", "C"], "A is accurate and complete. B is too vague. C changes the number and adds cash grants that weren't mentioned: hallucinated details.", "Text: “From March, the city council will install free solar panels for 200 small businesses. The goal is to reduce energy costs, which owners say have doubled in two years. Applications open next week.”"),
        written("Summarise in one sentence (under 25 words).", "Most adults need 7–9 hours of sleep, and poor sleep raises the risk of heart disease, weight gain and poor concentration.", ["Under 25 words", "Includes the 7–9 hours", "Mentions health risks", "Adds nothing new"], "Text: “Research shows most adults need between seven and nine hours of sleep a night. Regularly sleeping less is linked to a higher risk of heart disease and weight gain, and makes it harder to concentrate and remember things at work or school.”"),
      ],
    },
  ],
};
