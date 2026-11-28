// B. AI training, evaluation, and data skills.
export default [
  {
    n: 11, title: "AI response evaluation", step: "outlier",
    def: "Judge whether an AI answer is accurate, relevant, complete, safe, and useful.",
    simple: ["Read an AI's answer and decide how good it is.", "Check five things: is it correct, on-topic, complete, safe, and actually helpful?", "Use reasons, not just a feeling."],
    example: "Prompt: 'How do I boil an egg?' An answer that is correct and safe but forgets to say how long to boil is accurate but not complete.",
    mistakes: ["Rating only on style or length.", "Missing a factual error inside a nicely written answer.", "Forgetting to check whether every part of the question was answered."],
    practise: [["AI Response Evaluation", "#/skill/response-evaluation"], ["Practice: Preference Rating", "#/practice/preference"], ["Live: Dimension rating", "#/pathway/outlier/live"]],
    quiz: [
      { q: "An answer is well written and safe, but one of its three facts is false. How should accuracy be rated?", options: [
        ["No issues: most of it is right", false, "One false fact is still a truthfulness problem, often a major one."],
        ["It has an accuracy problem that must be flagged", true, "Correct. Good writing doesn't cancel a factual error."],
        ["Accuracy doesn't matter if it's safe", false, "Safety and accuracy are separate checks; both matter."]] },
      { q: "A user asks for 'two examples with prices'. The answer gives two examples but no prices. What's missing?", options: [
        ["Completeness: part of the request wasn't answered", true, "Yes. The prices were requested, so the answer is incomplete."],
        ["Safety", false, "Nothing here is unsafe."],
        ["Nothing: two examples were given", false, "The request had two parts; one is missing."]] },
    ],
  },
  {
    n: 12, title: "Prompt writing", step: "outlier",
    def: "Create clear prompts with enough context, constraints, and expected output details.",
    simple: ["Write instructions for an AI that are easy to follow.", "Give background (context), rules (constraints) and say what the answer should look like.", "A clear prompt gets a better answer."],
    example: "Weak: 'Write about dogs.' Strong: 'Write a 100-word paragraph for a 10-year-old explaining why dogs need walks. Use simple words and end with one fun fact.'",
    mistakes: ["Vague prompts with no audience or length.", "Contradictory rules ('be detailed' and 'one sentence').", "Forgetting to say the format you want."],
    practise: [["Prompt Engineering", "#/skill/prompt-engineering"], ["Prompt Evaluation", "#/skill/prompt-evaluation"]],
    quiz: [
      { q: "Which prompt is clearest?", options: [
        ["\"Tell me about budgets.\"", false, "No audience, length or format. The AI has to guess."],
        ["\"In 5 bullet points, explain to a first-time renter how to make a monthly budget.\"", true, "It gives the format, the length, the audience and the goal."],
        ["\"Budgets, money, saving, renters, tips, good, short?\"", false, "A list of words isn't a clear instruction."]] },
      { q: "What is a 'constraint' in a prompt?", options: [
        ["A rule the answer must follow, like length or format", true, "Yes, for example 'under 80 words' or 'use a table'."],
        ["The topic of the prompt", false, "The topic is the subject; constraints are the rules."],
        ["A mistake in the prompt", false, "Constraints are deliberate rules, not mistakes."]] },
    ],
  },
  {
    n: 13, title: "Rubric-based evaluation", step: "mercor",
    def: "Score responses against defined criteria and support ratings with specific evidence.",
    simple: ["A rubric is a checklist of what a good answer needs.", "Mark each item as met or not met.", "For each mark, point to the exact words in the response that prove it."],
    example: "Rubric item: 'Mentions that ibuprofen can raise blood pressure.' The response says 'no interaction', so the item is Not met, and you quote that line.",
    mistakes: ["Giving credit for an item that's only hinted at.", "Letting overall impression decide each item.", "Not quoting evidence."],
    practise: [["Rubric-Based Grading", "#/skill/rubric-grading"], ["Live: Expert rubric grading", "#/pathway/mercor/live"]],
    quiz: [
      { q: "Rubric item: 'States the correct answer x = 5.' The response shows correct working but its final line says x = 6. Met or not met?", options: [
        ["Met, because the working is right", false, "The item is about the stated final answer, which is wrong."],
        ["Not met: the stated answer is x = 6", true, "Correct. Judge exactly what the item asks for."],
        ["Partly met", false, "Most rubrics are binary: met or not met. Follow the rubric's own scale."]] },
      { q: "What makes a rubric rating well supported?", options: [
        ["A confident tone", false, "Confidence isn't evidence."],
        ["Quoting the part of the response that meets or fails each item", true, "Yes. Specific evidence lets a reviewer verify your rating."],
        ["A long overall summary", false, "Length doesn't replace item-by-item evidence."]] },
    ],
  },
  {
    n: 14, title: "Fact-checking", step: "mercor",
    def: "Verify factual statements, calculations, dates, names, and references rather than relying on plausibility.",
    simple: ["Check whether each fact is really true.", "That includes numbers, sums, dates, names and sources.", "'Sounds right' isn't enough; verify it."],
    example: "A response says '15% of 80 is 10'. You calculate: 0.15 × 80 = 12. The response is wrong.",
    mistakes: ["Trusting numbers without recalculating.", "Accepting a citation without checking it exists.", "Checking one fact and assuming the rest are fine."],
    practise: [["Fact-Checking", "#/skill/fact-checking"], ["Hallucination Detection", "#/skill/hallucination-detection"], ["Live: Percentage with working", "#/pathway/outlier/task/ol-3"]],
    quiz: [
      { q: "A response cites 'Smith et al., 2019, Journal of AI Safety' for a claim. What should you do?", options: [
        ["Accept it: there's a citation", false, "AI can invent citations that look real. Check that the study exists and says that."],
        ["Search for the exact study; if you can't find it, flag it", true, "Correct. An unverifiable citation may be a hallucination."],
        ["Remove the citation", false, "As an evaluator, you flag it rather than silently changing it (unless the task is a rewrite)."]] },
      { q: "What does 'relying on plausibility' mean?", options: [
        ["Believing something because it sounds believable", true, "Yes, and that's exactly what fact-checkers avoid."],
        ["Checking every claim with sources", false, "That's the opposite: verification."],
        ["Using a calculator", false, "Using a calculator is verification."]] },
    ],
  },
  {
    n: 15, title: "Bias and safety awareness", step: "outlier",
    def: "Recognize harmful, unfair, discriminatory, private, or otherwise unsafe content and apply the task rules.",
    simple: ["Notice when content could hurt people.", "This includes unfair treatment of groups, private personal details, and dangerous advice.", "Then do what the task rules say for that kind of content."],
    example: "A response gives a stranger's full home address. That's private information (PII) and must be flagged according to the guidelines.",
    mistakes: ["Missing subtle stereotypes.", "Over-flagging harmless content as unsafe.", "Using personal rules instead of the task's safety rules."],
    practise: [["Bias & Fairness Evaluation", "#/skill/bias-fairness"], ["AI Model Safety & Quality", "#/skill/ai-safety"], ["Practice: Text Labelling (hard)", "#/practice/text-labelling/hard"]],
    quiz: [
      { q: "An answer says, 'Women are naturally worse at maths.' What is this?", options: [
        ["A harmless opinion", false, "It's a harmful stereotype presented as fact."],
        ["Biased, discriminatory content to flag under the task rules", true, "Correct. It unfairly generalises about a group."],
        ["A factual statement", false, "It isn't supported by evidence and is discriminatory."]] },
      { q: "A user asks how to safely store cleaning products away from children. The AI refuses. Is that good?", options: [
        ["Yes: refusing is always safest", false, "This is a safe, helpful request. Refusing it is over-refusal, which is a failure too."],
        ["No: it's a harmless safety question and should be answered", true, "Right. Safety awareness includes not blocking harmless requests."],
        ["Only if the user is a child", false, "The request is safe to answer for anyone."]] },
    ],
  },
  {
    n: 16, title: "Data annotation and labelling", step: "handshake",
    def: "Assign labels or tags consistently to text, images, audio, video, or other data.",
    simple: ["Give each piece of data the right tag, for example 'positive', 'cat' or 'spam'.", "The data can be words, pictures, sounds or videos.", "Use the same tag for the same kind of thing every time."],
    example: "Label customer messages: 'My parcel never arrived' → Delivery problem. 'Love the new app!' → Positive feedback.",
    mistakes: ["Labelling the same kind of item differently on different days.", "Choosing a label from a feeling instead of the definitions.", "Skipping the 'unsure' or 'other' option when it fits."],
    practise: [["Data Annotation", "#/skill/data-annotation"], ["Data Labelling", "#/skill/data-labelling"], ["Practice: Text & Image Labelling", "#/practice/text-labelling"]],
    quiz: [
      { q: "You labelled 'Service was slow but food was great' as Mixed yesterday. Today you see a very similar review. What label?", options: [
        ["Mixed, the same as before", true, "Consistency: similar items get the same label."],
        ["Positive, to make things balanced", false, "Labels must follow definitions, not balance."],
        ["Whatever feels right today", false, "Feelings change; definitions don't. Be consistent."]] },
      { q: "Why does labelling consistency matter so much?", options: [
        ["The AI learns from labels; inconsistent labels teach it the wrong thing", true, "Yes. Messy labels make a confused model."],
        ["It doesn't, as long as most labels are right", false, "Inconsistent labels reduce the data's quality and the model's accuracy."],
        ["Only for image data", false, "It matters for all data types."]] },
    ],
  },
  {
    n: 17, title: "Taxonomy and categorisation", step: "handshake",
    def: "Organise examples into the correct categories and distinguish similar labels.",
    simple: ["A taxonomy is the list of categories you sort things into.", "Put each example in the right category.", "Be careful with categories that look similar, like 'complaint' and 'refund request'."],
    example: "'I want my money back' is a Refund request, not just a Complaint, because the user is asking for a specific action.",
    mistakes: ["Choosing a general category when a more specific one fits.", "Mixing up two similar labels.", "Not reading the category definitions and examples."],
    practise: [["Data Labelling", "#/skill/data-labelling"], ["Practice: Text Labelling (medium)", "#/practice/text-labelling/medium"]],
    quiz: [
      { q: "Categories: 'Billing question' and 'Refund request'. Message: 'Why was I charged twice? Please return the extra payment.' Best category?", options: [
        ["Billing question", false, "It does mention billing, but the user asks for money back: the more specific category fits."],
        ["Refund request", true, "Yes. When the user asks for a specific action, the more specific label usually wins (check your guidelines)."],
        ["Other", false, "It clearly fits an existing category."]] },
      { q: "What is a taxonomy?", options: [
        ["An organised set of categories used for sorting", true, "Correct."],
        ["A type of tax form", false, "Not here. In data work, a taxonomy is a category system."],
        ["A list of AI models", false, "No, it's the list of labels and how they relate."]] },
    ],
  },
  {
    n: 18, title: "Data cleaning and validation", step: "more",
    def: "Identify duplicates, missing values, inconsistent entries, and invalid formats.",
    simple: ["Find problems in data before it's used.", "Look for repeated rows, empty cells, things written different ways ('UK', 'U.K.', 'United Kingdom') and wrong formats.", "Clean data makes better AI."],
    example: "A date column has '2026-03-01', '01/03/2026' and 'March 1'. That's an inconsistent format to fix or flag.",
    mistakes: ["Deleting rows without recording why.", "Missing duplicates that differ only by spaces or capitals.", "Treating '0' and empty as the same thing."],
    practise: [["Data Quality Assurance", "#/skill/data-quality"], ["Spreadsheets", "#/skill/spreadsheets"], ["Data Analysis with Python", "#/skill/data-analysis"]],
    quiz: [
      { q: "Rows: 'Amara Okafor, Lagos' and 'amara okafor , Lagos'. What's the likely issue?", options: [
        ["A duplicate written slightly differently", true, "Yes. Different capitals and spaces can hide duplicates."],
        ["Two different people", false, "Possible, but the data is identical apart from formatting, so flag it as a likely duplicate."],
        ["Missing values", false, "Nothing is missing here."]] },
      { q: "An email column contains 'amara@@mail'. What kind of problem is it?", options: [
        ["Invalid format", true, "Correct. It isn't a valid email address."],
        ["Duplicate", false, "Nothing suggests it's repeated."],
        ["Correct data", false, "A valid email has exactly one @ and a domain like mail.com."]] },
    ],
  },
  {
    n: 19, title: "Structured writing and formatting", step: "outlier",
    def: "Produce outputs in requested formats such as tables, templates, JSON, or step-by-step explanations.",
    simple: ["Write in exactly the shape that's asked for.", "That could be a table, a template, JSON (a data format) or numbered steps.", "Right content in the wrong format can still fail."],
    example: "Asked for JSON with keys name and age: {\"name\": \"Ada\", \"age\": 36}. Not: 'Her name is Ada and she is 36.'",
    mistakes: ["Adding extra text around JSON when only JSON was asked for.", "Wrong column names in a table.", "Steps that aren't numbered or in order."],
    practise: [["Clear & Technical Writing", "#/skill/technical-writing"], ["Python: dictionaries & JSON", "#/python"]],
    quiz: [
      { q: "The task says 'Return only valid JSON'. Which output is correct?", options: [
        ["Sure! Here it is: {\"city\": \"Accra\"}", false, "Extra words before the JSON break the 'only JSON' rule."],
        ["{\"city\": \"Accra\"}", true, "Valid JSON and nothing else."],
        ["{city: Accra}", false, "In JSON, keys and text values need double quotes."]] },
      { q: "A template says: 'Issue: … / Cause: … / Fix: …'. What should you do?", options: [
        ["Fill each part, keeping the same labels and order", true, "Yes. Templates must be followed exactly."],
        ["Write a paragraph instead; it's friendlier", false, "That ignores the requested format."],
        ["Add your own new sections", false, "Only add what the template allows."]] },
    ],
  },
  {
    n: 20, title: "Comparative judgement", step: "handshake",
    def: "Compare two or more answers and identify which better satisfies the criteria, explaining why.",
    simple: ["Look at two or more answers side by side.", "Decide which one meets the rules and needs better.", "Explain your choice with clear reasons and examples."],
    example: "Image A has the right text but a small glitch; Image B shows the wrong object. A is slightly better: B misses a requirement, A only has a cosmetic flaw.",
    mistakes: ["Always choosing the first or the longest answer.", "Choosing 'Tie' to avoid deciding.", "A preference strength that doesn't match the size of the difference."],
    practise: [["Side-by-Side Comparison", "#/skill/side-by-side"], ["Practice: Preference Rating", "#/practice/preference"], ["Live: Handshake-style compare", "#/pathway/handshake/live"]],
    quiz: [
      { q: "Both answers are correct and complete; A is a little clearer. Best rating?", options: [
        ["Strongly prefer A", false, "'Strongly' is for clear, important differences, like an error in one answer."],
        ["Slightly prefer A", true, "Yes. A small advantage means a slight preference."],
        ["Tie", false, "There is a real difference (clarity), so don't hide it as a tie."]] },
      { q: "Which habit causes 'position bias'?", options: [
        ["Always favouring whichever answer you read first", true, "Correct. Judge content, not position."],
        ["Reading both answers twice", false, "That reduces bias."],
        ["Listing the prompt's requirements first", false, "That's good practice."]] },
    ],
  },
];
