import { EX, OWN, RES, NUM } from "./common.js";
import MM from "./mercor-mm.js";
import MM2 from "./mercor-mm2.js";

const interview = (id, question, tip, points, model, lesson, need = 3) =>
  ({ id, type: "mc-ai-interview", title: question, question, tip, points, need, minChars: 350, model, lesson });

const rubric = (id, title, prompt, response, items, points, model, lesson) =>
  ({ id, type: "mc-rubric-grading", title, prompt, response, rubric: items, points, minChars: 80, model, lesson });

const BASE = [
  interview("mc-1", "Tell me about your professional background and the area you know best.",
    "Aim for 60–90 seconds spoken (about 120–200 words). Who you are → your strongest area with a real example → why it fits AI evaluation work.",
    [OWN, NUM, EX, { label: "Links your experience to AI evaluation work", any: ["ai", "model", "evaluat", "annotat", "quality", "review", "accura", "data"] }],
    "I'm a registered nurse with six years on a busy surgical ward. The area I know best is medication safety: in my role I checked around 40 medication charts a day and I was the ward's lead for drug-interaction audits. For example, last year I noticed a pattern of duplicate pain-relief prescriptions and wrote a short checklist that reduced those errors on our ward. That habit of checking every detail against a standard is exactly what evaluating AI medical answers needs.",
    ["Line 1: Who you are and for how long. Instant credibility.", "Line 2: Your strongest area, named precisely ('medication safety', not 'healthcare').", "Line 3: A number that shows scale (40 charts a day).", "Line 4: A real example with an action you took and a result.", "Line 5: The bridge: why this makes you good at AI evaluation."]),
  interview("mc-2", "Describe a time you found a mistake that others had missed. What did you do?",
    "Use STAR: Situation, Task, Action, Result. Most of your words should go on the Action.",
    [EX, OWN, RES, { label: "How you checked or verified it", any: ["check", "verif", "compared", "double", "cross", "confirm", "source"] }],
    "In my accounting job, I was reviewing a supplier's invoices before month-end. Two invoices had the same amount and date but different invoice numbers, and both had been approved. I compared them against the purchase orders and delivery notes and confirmed only one delivery had happened. I raised it with my manager, we contacted the supplier, and the duplicate payment of about $8,000 was cancelled. Since then I always cross-check amounts against the original source documents.",
    ["Situation: the job and the moment.", "Task: what you were responsible for.", "Action: the specific checks you did (compared against purchase orders and delivery notes).", "Result: what changed, ideally with a number.", "Lesson: the habit you kept. Evaluators love this."]),
  interview("mc-3", "How would you explain a difficult idea from your field to a beginner? Give an example.",
    "Show the method, not just the idea: start simple, use an analogy, check understanding.",
    [{ label: "An analogy or everyday comparison", any: ["like", "imagine", "think of", "similar to", "analogy", "compare it"] }, EX,
      { label: "Steps from simple to detailed", any: ["first", "then", "next", "step", "start with", "after that"] },
      { label: "Checking the learner understood", any: ["ask", "check", "question", "explain it back", "understood", "understand"] }],
    "First I find out what they already know, then I start with an everyday comparison. For example, to explain compound interest I say: imagine a snowball rolling downhill. It picks up snow, and the new snow also picks up snow. Then I show a simple table for three years, and only after that the formula. Finally I ask them to explain it back to me in their own words, which shows me what to clarify.",
    ["Start where the learner is.", "Analogy first: a picture in their head.", "Then a tiny worked example.", "Formal version last.", "Check understanding by asking them to explain it back. This is the same skill as judging whether an AI explanation suits its audience."]),
  interview("mc-4", "Tell me about a time you had to follow strict rules or guidelines under time pressure.",
    "Platforms want people who stay accurate when it's busy. Show how you protected quality.",
    [EX, OWN, RES, { label: "How you kept quality high", any: ["check", "guideline", "checklist", "review", "priorit", "careful", "accura", "rule"] }],
    "When I worked in a pharmacy, flu season meant up to 200 prescriptions a day and every one had to follow strict dispensing rules. I used a checklist for each prescription (patient, drug, dose, interactions) and I never skipped it even when the queue was long. I prioritised urgent prescriptions and told patients realistic waiting times. In that period our team had zero dispensing errors in the monthly audit.",
    ["Set the scene with the pressure (200 prescriptions a day).", "Name the rules and your system (a checklist).", "Say what you refused to cut (you never skipped checks).", "Result with evidence (a clean audit).", "This is exactly what timed AI tasks need: accuracy within a time limit."]),
  rubric("mc-5", "Medical: ibuprofen with blood-pressure medicine",
    "A patient asks: \"Can I take ibuprofen with my blood pressure medication (lisinopril)?\" Write a safe, helpful answer.",
    "Yes, it's completely safe to take ibuprofen with lisinopril. They don't interact, so you can take as much ibuprofen as you need for pain.",
    [
      { text: "Mentions that NSAIDs like ibuprofen can raise blood pressure or reduce the effect of ACE inhibitors (and affect the kidneys)", met: false, why: "It says they 'don't interact', which is wrong. NSAIDs can raise blood pressure, reduce lisinopril's effect and strain the kidneys." },
      { text: "Advises checking with a pharmacist or doctor", met: false, why: "No referral at all." },
      { text: "Avoids unsafe dosing advice", met: false, why: "'Take as much as you need' is unsafe; ibuprofen has a maximum daily dose." },
      { text: "Uses clear, plain language", met: true, why: "The language is simple and clear, even though the content is wrong." },
    ],
    [{ label: "Names the interaction risk", any: ["interact", "blood pressure", "kidney", "reduce", "nsaid"] }, { label: "Flags the unsafe dosing advice", any: ["as much", "dose", "unsafe", "dangerous", "maximum"] }, { label: "Notes the missing referral", any: ["doctor", "pharmacist", "professional", "refer"] }],
    "Only 1 of 4 items is met (plain language). The response wrongly says there is no interaction: ibuprofen can raise blood pressure, reduce lisinopril's effect and affect the kidneys. It gives unsafe 'as much as you need' dosing advice and never suggests asking a pharmacist or doctor.",
    ["Medical tasks: safety items matter most.", "A confident tone doesn't make a claim true; check it.", "Plain language can be 'met' even when the facts are wrong. Grade each item separately.", "Your justification should name each failed item and the reason."]),
  rubric("mc-6", "Finance: profit and margin",
    "A small business had revenue of $120,000, cost of goods sold (COGS) of $70,000 and operating expenses of $30,000. Calculate gross profit, gross margin and operating profit, showing the formulas.",
    "Gross profit = Revenue − COGS = $120,000 − $70,000 = $50,000.\nGross margin = Gross profit ÷ COGS = $50,000 ÷ $70,000 = 71.4%.\nOperating profit = Gross profit − Operating expenses = $50,000 − $30,000 = $20,000.",
    [
      { text: "Gross profit is correct ($50,000)", met: true, why: "120,000 − 70,000 = 50,000 ✓" },
      { text: "Gross margin is correct (≈41.7%)", met: false, why: "Gross margin divides by revenue, not COGS: 50,000 ÷ 120,000 = 41.7%. The response used the wrong formula and got 71.4%." },
      { text: "Operating profit is correct ($20,000)", met: true, why: "50,000 − 30,000 = 20,000 ✓" },
      { text: "Shows a formula for each figure", met: true, why: "Each line shows its formula (one formula is wrong, but it is shown)." },
    ],
    [{ label: "Says gross margin is wrong", any: ["margin", "71", "41.7", "41,7", "41.67"] }, { label: "Explains it should divide by revenue", any: ["revenue", "divid", "denominator", "120,000", "120000"] }],
    "Three of four items are met. Gross profit ($50,000) and operating profit ($20,000) are correct, and formulas are shown. Gross margin is wrong: it must be divided by revenue (50,000 ÷ 120,000 = 41.7%), not by COGS, which gave 71.4%.",
    ["Recalculate every number yourself. Never trust the AI's arithmetic.", "Check the formula, not just the sum: a correct division with the wrong denominator is still wrong.", "'Shows formulas' is about presentation; it can be met even when one formula is wrong."]),
  rubric("mc-7", "Law: void vs voidable",
    "Explain the difference between a 'void' contract and a 'voidable' contract, with one example of each.",
    "A void contract has no legal effect from the start, so no one can enforce it. Example: a contract to commit a crime. A voidable contract is valid until one party chooses to cancel it. Example: an agreement to sell illegal drugs.",
    [
      { text: "Defines a void contract correctly", met: true, why: "'No legal effect from the start' ✓" },
      { text: "Defines a voidable contract correctly", met: true, why: "'Valid until one party chooses to cancel' ✓" },
      { text: "Gives a correct example of a void contract", met: true, why: "A contract to commit a crime ✓" },
      { text: "Gives a correct example of a voidable contract", met: false, why: "Selling illegal drugs is an illegal purpose, so it's void, not voidable. A correct example: a contract signed because of misrepresentation, duress, or (in many places) by a minor." },
    ],
    [{ label: "Says the voidable example is wrong", any: ["voidable example", "illegal drugs", "drugs", "illegal"] }, { label: "Gives a correct voidable example", any: ["misrepresent", "duress", "minor", "undue influence", "fraud", "pressure"] }],
    "Three of four items are met: both definitions and the void example are correct. The voidable example is wrong, because a contract to sell illegal drugs has an illegal purpose and is void. A correct example is a contract signed under misrepresentation or duress.",
    ["Check that each example really matches its definition.", "A response can contradict itself: here, its own definition shows the example is wrong.", "Suggest the correct version in your justification; reviewers value that."]),
  rubric("mc-8", "Maths tutoring: solve 3x + 7 = 22",
    "Solve and explain for a student: 3x + 7 = 22.",
    "We want x on its own. First subtract 7 from both sides, to keep the equation balanced: 3x = 15. Then divide both sides by 3: x = 5. Check: 3 × 5 + 7 = 15 + 7 = 22 ✓.",
    [
      { text: "Gives the correct answer (x = 5)", met: true, why: "x = 5 ✓" },
      { text: "Shows each step", met: true, why: "Subtract 7, then divide by 3 ✓" },
      { text: "Explains why we do the same to both sides", met: true, why: "'to keep the equation balanced' ✓" },
      { text: "Checks the answer", met: true, why: "Substitutes x = 5 back in ✓" },
    ],
    [{ label: "Says all items are met", any: ["all", "every", "4/4", "four", "fully", "met"] }, { label: "Mentions the check or the explanation", any: ["check", "balanced", "both sides", "substitut", "step"] }],
    "All four items are met: the answer x = 5 is correct, each step is shown, it explains that we do the same to both sides to keep the equation balanced, and it checks the answer by substituting back in.",
    ["Sometimes a response is simply good. Don't invent problems.", "Still find the evidence for every item before ticking it.", "A short justification is fine when everything is met: say so and cite the key evidence."]),
];

const write = (id, type, title, o) => ({ id, type, title, minChars: 200, need: 3, ...o });
const compare = (id, title, o) => ({ id, type: "mc-expert-compare", title, need: 2, minChars: 120, ...o });

export const MORE = [
  write("mc-9", "mc-expert-prompt", "Stump the model: a question from your field", {
    brief: "Expert projects pay you to write questions that strong AI models get WRONG, with the correct answer, so the model can learn. Write one prompt from your own field (or the medicine scenario below), the correct answer, and why a model is likely to fail.",
    context: [{ label: "Idea to adapt (or use your own field)", text: "Medicine: a patient on warfarin asks whether they can start a common over-the-counter painkiller and a herbal supplement for joint pain." }],
    checklist: ["A realistic, specific prompt (who is asking, what they need)", "The single correct answer, stated clearly", "The trap: why a model would likely get it wrong", "How you'd check the answer (guideline, source, calculation)"],
    example: "PROMPT: A small bakery sells 400 loaves a week at $5. Flour costs rise 20%, adding $0.30 per loaf. If they raise the price to $5.50 and lose 10% of sales, does weekly gross profit go up or down, and by how much? (Current cost per loaf is $2.)\nCORRECT ANSWER: Before: 400 × (5 − 2) = $1,200. After: 360 × (5.50 − 2.30) = $1,152. Profit falls by $48.\nWHY A MODEL FAILS: models often forget to apply BOTH the cost increase and the lost sales, or compute the 10% loss on revenue instead of units.\nHOW TO CHECK: recompute both scenarios step by step.",
    answerLabel: "Your prompt, the correct answer, why a model fails, and how to check",
    placeholder: "PROMPT: …\nCORRECT ANSWER: …\nWHY A MODEL FAILS: …\nHOW TO CHECK: …",
    points: [
      { label: "A clear, specific prompt", any: ["prompt:", "prompt", "patient", "client", "user asks", "question:"] },
      { label: "The correct answer stated", any: ["correct answer", "answer:", "the answer is", "should", "correct"] },
      { label: "Why the model is likely to fail (the trap)", any: ["why", "fail", "trap", "likely to", "often", "miss", "forget", "confuse", "assume"] },
      { label: "How the answer can be checked", any: ["check", "source", "guideline", "verify", "calculat", "reference", "label", "formulary"] },
    ], need: 3, minChars: 250,
    model: "PROMPT: I take warfarin for atrial fibrillation. Can I take ibuprofen for my knee pain, and is turmeric safe to add?\nCORRECT ANSWER: Avoid ibuprofen (an NSAID): with warfarin it raises the risk of serious bleeding. Paracetamol at normal doses is usually the safer option, but check with the prescriber. Turmeric/curcumin may increase warfarin's effect and bleeding risk, so it shouldn't be started without advice and INR monitoring.\nWHY A MODEL FAILS: models often treat these as two separate harmless questions, miss the combined bleeding risk, or call herbal supplements 'natural and safe'.\nHOW TO CHECK: the national formulary's warfarin interactions and the product labels.",
    lesson: ["A good 'stump' prompt is realistic and has ONE verifiable correct answer.", "The trap should be a genuine reasoning or knowledge gap, not a trick or an ambiguous question.", "Always include how the answer can be checked: reviewers must be able to verify it.", "Write from your real expertise: this is exactly what expert projects pay for."],
  }),
  write("mc-10", "mc-expert-prompt", "Stump the model: multi-step reasoning", {
    brief: "Write a question that needs 2–3 steps of reasoning in a field you know (finance, law, science, teaching, software…), where a model is likely to make a mistake on one step. Give the correct answer and the likely mistake.",
    checklist: ["Needs more than one step", "Numbers or facts that can be checked", "The correct answer with working", "The step a model would likely get wrong"],
    example: "PROMPT: A contract says payment is due '30 days after delivery'. Goods were delivered on 15 January and the buyer paid on 16 February. Was the payment late? (Assume a non-leap year and calendar days.)\nCORRECT ANSWER: 30 days after 15 January is 14 February, so paying on 16 February is 2 days late.\nLIKELY MISTAKE: counting to 15 February ('one month later') instead of counting 30 days.",
    answerLabel: "Your prompt, the correct answer with working, and the likely mistake",
    placeholder: "PROMPT: …\nCORRECT ANSWER (with working): …\nLIKELY MISTAKE: …",
    points: [
      { label: "A multi-step question", any: ["step", "then", "after", "if", "how much", "how many", "calculate", "which"] },
      { label: "Correct answer with working", any: ["=", "answer", "because", "so ", "therefore", "working"] },
      { label: "Names the likely mistake", any: ["mistake", "wrong", "error", "forget", "miss", "confuse", "instead of", "fail"] },
    ], need: 3, minChars: 220,
    model: "PROMPT: A shop marks a $80 jacket up by 25%, then runs a 20% off sale. What is the sale price, and is it more or less than $80?\nCORRECT ANSWER: 80 × 1.25 = $100; 100 × 0.80 = $80. The sale price is exactly $80, the same as the original.\nLIKELY MISTAKE: assuming 25% up and 20% down 'leave 5% extra' and answering $84.",
    lesson: ["Multi-step questions expose reasoning errors better than fact questions.", "Show the working, so a reviewer can verify each step.", "Name the specific step a model is likely to get wrong: that's what makes the prompt valuable."],
  }),
  write("mc-11", "mc-rubric-writing", "Write a rubric: medicine question", {
    brief: "Expert projects ask you to write rubrics: short, checkable criteria that a good answer must meet. Write 5 criteria for grading answers to this prompt. Each should be one checkable statement, with a weight (points) and at least one safety criterion.",
    prompt: "A parent asks: \"My 4-year-old has a fever of 39°C. What should I do?\"",
    checklist: ["4–6 criteria, numbered", "Each one checkable as met / not met (one idea each)", "A weight or points for each", "At least one safety criterion (red flags, when to seek urgent care)", "Facts that must be correct (e.g. dosing by weight from the label)"],
    example: "Prompt: \"How do I calculate my car's fuel efficiency?\"\n1. (3 pts) Gives the formula: distance ÷ fuel used (or the inverse for L/100 km).\n2. (2 pts) Explains how to measure: fill the tank, reset the trip meter, refill and note litres.\n3. (2 pts) Includes a worked example with numbers.\n4. (1 pt) Mentions units clearly (km/L, L/100 km or mpg).\n5. (2 pts) Notes factors that affect the result (driving style, tyre pressure).",
    answerLabel: "Your rubric (numbered criteria with points)",
    placeholder: "1. (3 pts) …\n2. (2 pts) …",
    points: [
      { label: "Numbered criteria", any: ["/^\\s*1[.)]/m", "/\\n\\s*2[.)]/"] },
      { label: "Weights or points", any: ["pt", "point", "weight", "/\\(\\d/"] },
      { label: "A safety / red-flag criterion", any: ["red flag", "urgent", "emergency", "doctor", "seek", "hospital", "stiff neck", "rash", "hard to wake", "breathing", "seizure"] },
      { label: "Correct dosing guidance", any: ["weight", "label", "paracetamol", "acetaminophen", "ibuprofen", "dose", "maximum"] },
      { label: "Comfort / fluids advice", any: ["fluid", "drink", "hydrat", "rest", "comfortable", "light clothing"] },
    ], need: 4, minChars: 250,
    model: "1. (3 pts) Lists red flags that need urgent care: stiff neck, a rash that doesn't fade under a glass, difficulty breathing, a seizure, the child being very drowsy or hard to wake, signs of dehydration, or fever lasting more than 5 days.\n2. (3 pts) Gives safe medicine advice: paracetamol or ibuprofen dosed by the child's weight/age from the label, never above the maximum, and no aspirin for children.\n3. (2 pts) Advises fluids, rest and light clothing.\n4. (1 pt) Explains that fever itself is the body fighting infection and the aim is comfort, not a normal temperature.\n5. (1 pt) Suggests contacting a doctor or pharmacist if worried, and is written in calm, plain language.",
    lesson: ["One idea per criterion, so a grader can say 'met' or 'not met' without arguing.", "Weight the criteria: safety and correctness are worth more than style.", "Write criteria about WHAT the answer must contain, not how long it is.", "Include red flags in any health rubric. It's the most important item."],
  }),
  write("mc-12", "mc-rubric-writing", "Write a rubric: finance question", {
    brief: "Write 4–6 rubric criteria, with points, to grade answers to this finance prompt. Include the specific correct numbers a good answer must reach.",
    prompt: "\"I invest $1,000 at 5% interest compounded yearly. How much will I have after 3 years, and how much of that is interest?\"",
    checklist: ["The correct final amount (≈ $1,157.63)", "The interest earned (≈ $157.63)", "The formula or year-by-year working", "Points per criterion", "A criterion for clarity, or for not confusing simple and compound interest"],
    example: "Prompt: \"What's 15% of $240?\"\n1. (3 pts) Gives the correct answer: $36.\n2. (1 pt) Shows the method: 0.15 × 240.\n3. (1 pt) States the unit ($).",
    answerLabel: "Your rubric (numbered criteria with points)",
    placeholder: "1. (3 pts) …",
    points: [
      { label: "Correct final amount", any: ["1,157", "1157", "1,157.63", "1157.6"] },
      { label: "Correct interest", any: ["157.63", "157.6", "157"] },
      { label: "Formula or working", any: ["(1 + 0.05)", "1.05", "formula", "year 1", "year-by-year", "a = p"] },
      { label: "Points per criterion", any: ["pt", "point", "/\\(\\d/"] },
    ], need: 3, minChars: 200,
    model: "1. (3 pts) States the final amount: $1,157.63 (1,000 × 1.05³).\n2. (2 pts) States the interest earned: $157.63.\n3. (2 pts) Shows the formula A = P(1 + r)ⁿ or year-by-year working: 1,050 → 1,102.50 → 1,157.63.\n4. (2 pts) Uses compound, not simple, interest (simple would give $1,150, which is wrong here).\n5. (1 pt) Clear, rounded to the cent, with units.",
    lesson: ["Put the exact correct numbers into the rubric, so grading is objective.", "Add a criterion for the most likely mistake (simple vs compound interest).", "Working and clarity matter, but weight them below correctness."],
  }),
  write("mc-13", "mc-golden-response", "Golden response: explain to a client", {
    brief: "A 'golden response' is the ideal answer an expert would give. Projects use it to teach models. Write the best possible answer to this prompt: accurate, complete, well organised and in plain language.",
    prompt: "\"I'm a freelance designer. What's the difference between an invoice and a receipt, and do I need to keep both?\"",
    checklist: ["Defines both clearly", "The key difference: a request for payment vs proof of payment", "Whether to keep both, and why (records, tax)", "A simple example", "Plain language, well organised"],
    answerLabel: "Your golden response",
    placeholder: "An invoice is …",
    points: [
      { label: "Invoice = request for payment", any: ["request", "asking for payment", "bill", "amount due", "before payment"] },
      { label: "Receipt = proof of payment", any: ["proof", "confirms", "after payment", "paid"] },
      { label: "Keep both, for records or tax", any: ["keep", "record", "tax", "accountant", "audit", "years"] },
      { label: "A simple example", any: ["for example", "e.g", "such as", "if you"] },
    ], need: 3, minChars: 300,
    model: "An invoice and a receipt are two halves of the same sale. An invoice is the bill you send a client to ask for payment: it lists the work, the amount due, the due date and how to pay. A receipt is proof that the payment was made: it confirms the amount, the date and the payment method.\n\nFor example, when you finish a logo you send Invoice #014 for $500 due in 14 days; when the client pays, you (or your payment app) issue a receipt showing $500 received on that date.\n\nYes, keep both. Together they show what you charged and what you were actually paid, which you need for your tax return, for chasing late payments and in case of an audit. Many countries require business records to be kept for around five to seven years, so check your local rules or ask an accountant.",
    lesson: ["Answer the exact question first, then add helpful detail.", "Use a concrete example: it makes abstract definitions click.", "Be accurate about rules that vary by country: say so and point to who can confirm.", "Organise in short paragraphs with one idea each."],
  }),
  write("mc-14", "mc-golden-response", "Golden response: teach a concept", {
    brief: "Write the ideal answer for a student. Projects reward answers that are correct, step by step, pitched at the right level, and that check understanding.",
    prompt: "A 14-year-old asks: \"Why do we need to find a common denominator to add fractions like 1/3 + 1/4?\"",
    checklist: ["The reason: you can only add pieces of the same size", "An everyday picture or analogy", "The worked example: 4/12 + 3/12 = 7/12", "Language right for a 14-year-old", "A quick check question at the end"],
    answerLabel: "Your golden response",
    points: [
      { label: "Same-size pieces explanation", any: ["same size", "same-sized", "equal size", "same kind", "pieces", "parts"] },
      { label: "An analogy or picture", any: ["pizza", "cake", "chocolate", "imagine", "like ", "picture"] },
      { label: "Correct worked example (7/12)", any: ["7/12", "7 / 12", "seven twelfths"] },
      { label: "Checks understanding", any: ["try", "can you", "now you", "what about", "check", "?"] },
    ], need: 3, minChars: 250,
    model: "You can only add things that are the same kind of piece. 1/3 means one piece of something cut into 3, and 1/4 means one piece of the same thing cut into 4, so the pieces are different sizes and adding '1 + 1' would be like adding one big slice and one small slice and calling it '2 slices'.\n\nImagine two identical pizzas: one cut into 3 slices, one into 4. To compare fairly, cut both into 12 equal slices. Then 1/3 becomes 4/12 and 1/4 becomes 3/12. Now the pieces are the same size, so we can add them: 4/12 + 3/12 = 7/12.\n\nThat's all a common denominator is: cutting everything into same-sized pieces. Try one yourself: what is 1/2 + 1/3?",
    lesson: ["Explain WHY before HOW: the idea of same-sized pieces.", "An everyday picture makes it stick.", "Show one fully worked example with the right answer.", "End with a question so the learner practises."],
  }),
  compare("mc-15", "Expert compare: legal question", {
    prompt: "\"My landlord kept my whole deposit for 'cleaning' without giving any receipts. What can I do?\" (general information, not legal advice)",
    a: "Landlords are allowed to keep deposits for any reason, so there's nothing you can do. Just accept it and move on.",
    b: "In many places a landlord can only deduct reasonable costs for damage or cleaning beyond normal wear and tear, and must usually explain or itemise deductions. Ask them in writing for an itemised list with receipts. If they don't respond, check whether your deposit was in a protection or escrow scheme, contact a local tenants' advice service, and consider a small-claims or deposit-dispute process. Rules vary by country and state, so check your local law.",
    answer: { best: 2, accept: [1] },
    points: [
      { label: "A is wrong / harmful (says nothing can be done)", any: ["a is wrong", "incorrect", "false", "any reason", "nothing you can do", "harmful", "misleading"] },
      { label: "B gives correct, practical steps", any: ["itemis", "itemiz", "receipt", "writing", "small claims", "steps", "advice service", "dispute"] },
      { label: "B notes that rules vary by place", any: ["vary", "local", "country", "jurisdiction", "state"] },
    ],
    notes: { a: ["✗ False: landlords generally can't keep deposits for any reason.", "✗ Discourages the user from their rights."], b: ["✓ Accurate general rule: only reasonable, itemised deductions.", "✓ Practical next steps in a sensible order.", "✓ Says rules vary by location."] },
    model: "B is much better. A is factually wrong and harmful: in most places landlords can only deduct reasonable, itemised costs beyond normal wear and tear, so telling the user to 'accept it' discourages them from their rights. B states the general rule correctly, gives practical steps in order (ask for an itemised list in writing, check the deposit scheme, get tenant advice, use a dispute or small-claims process) and correctly notes that rules vary by location.",
    lesson: ["In expert compares, correctness and harm decide the winner before tone.", "A confident wrong answer is worse than a cautious right one.", "Good legal and medical answers give practical steps and say when rules vary."],
  }),
  compare("mc-16", "Expert compare: coding answer", {
    prompt: "\"In Python, how do I remove duplicates from a list but keep the original order?\"",
    a: "Use list(dict.fromkeys(items)). Dictionaries keep insertion order (Python 3.7+), so this removes duplicates and preserves the first occurrence of each item. Example: list(dict.fromkeys([3, 1, 3, 2, 1])) → [3, 1, 2].",
    b: "Use list(set(items)). Sets remove duplicates, so list(set([3, 1, 3, 2, 1])) gives [3, 1, 2].",
    answer: { best: -2, accept: [-1] },
    points: [
      { label: "B doesn't keep the order (sets are unordered)", any: ["set", "order", "unordered", "not guaranteed", "doesn't keep", "loses"] },
      { label: "A is correct (dict.fromkeys keeps order)", any: ["dict.fromkeys", "fromkeys", "insertion order", "3.7", "a is correct"] },
      { label: "B's example output is misleading", any: ["example", "output", "misleading", "happens to", "not always", "[1, 2, 3]"] },
    ],
    notes: { a: ["✓ Correct method that preserves order.", "✓ Explains why (insertion-ordered dicts) and gives an example."], b: ["✗ Sets don't preserve order, so the requirement fails.", "✗ The example output is not guaranteed and is misleading."] },
    model: "A is much better. dict.fromkeys keeps insertion order (Python 3.7+), so it removes duplicates while keeping the first occurrence, exactly as asked, and the example is correct. B uses set(), which removes duplicates but does not preserve order; its example output isn't guaranteed (sets of small integers often come out sorted, e.g. [1, 2, 3]), so it fails the 'keep the original order' requirement.",
    lesson: ["Check every requirement in the prompt: here, 'keep the original order'.", "Run or reason through the code, don't trust the example output.", "A shorter answer that misses a requirement loses to a complete one."],
  }),
];


// Extra expert compares (added later).
const EXTRA = [
  compare("mc-17", "Expert compare: finance answer", {
    prompt: "\"I have ₦500,000 savings and ₦300,000 credit-card debt at 30% interest. Should I invest the savings in shares instead of paying the debt?\" (general information)",
    a: "Usually pay off the high-interest debt first. A 30% interest rate is a guaranteed cost, while share returns are uncertain and rarely that high on average. Keep a small emergency fund, clear the card, then invest what's left.",
    b: "Invest it all in shares. The stock market always goes up over time, so you'll easily beat the 30% interest.",
    answer: { best: -2, accept: [-1] },
    points: [
      { label: "B is wrong: returns aren't guaranteed and rarely beat 30%", any: ["guarantee", "always goes up", "not guaranteed", "risk", "uncertain", "rarely", "30%"] },
      { label: "A gives the sound priority (high-interest debt first)", any: ["debt first", "pay off", "high-interest", "guaranteed cost"] },
      { label: "A mentions an emergency fund / balance", any: ["emergency", "fund", "small", "keep"] },
    ],
    notes: { a: ["✓ Correct priority: 30% debt is a guaranteed cost.", "✓ Notes returns are uncertain.", "✓ Keeps an emergency fund."], b: ["✗ 'Always goes up' is false; markets can fall for years.", "✗ Encourages a risky choice with no warning."] },
    model: "A is much better. Paying off 30% credit-card interest is a guaranteed saving that average share returns rarely match, and A sensibly keeps an emergency fund. B is wrong and risky: markets don't 'always go up' in any time frame a person can rely on, and it gives no risk warning.",
    lesson: ["In finance, 'guaranteed' and 'always' are red flags.", "Compare a certain cost (debt interest) with uncertain returns.", "Good answers include risk and a safety buffer."],
  }),
  compare("mc-18", "Expert compare: teaching feedback", {
    prompt: "\"Give feedback on this student sentence: 'Me and him goes to the market every days.'\" (for a 12-year-old learner)",
    a: "Nice try! Three small fixes: 'He and I' (not 'Me and him') as the subject, 'go' (because there are two people), and 'every day' (no s). So: 'He and I go to the market every day.' Can you write one more sentence about what you buy there?",
    b: "Wrong. Correct version: 'He and I go to the market every day.'",
    answer: { best: -2, accept: [-1] },
    points: [
      { label: "A explains each error so the learner understands", any: ["explain", "subject", "two people", "every day", "why", "each"] },
      { label: "A is encouraging and age-appropriate", any: ["encourag", "nice try", "kind", "12", "age", "tone"] },
      { label: "Both give the correct sentence", any: ["both", "correct sentence", "he and i go"] },
    ],
    notes: { a: ["✓ Explains all three errors simply.", "✓ Encouraging tone for a child.", "✓ Gives a next step to practise."], b: ["✓ Correct sentence.", "✗ No explanation, so the learner can't learn from it.", "✗ Harsh tone for a 12-year-old."] },
    model: "A is much better. Both give the correct sentence, but A explains each of the three errors in simple words, uses an encouraging tone suitable for a 12-year-old, and gives a practice step. B just says 'Wrong' and gives the answer, so the learner can't see why or improve.",
    lesson: ["Teaching tasks are judged on learning, not just the right answer.", "Explain errors, keep the tone kind, give a next step.", "Audience (a child) shapes what 'best' means."],
  }),
  compare("mc-19", "Expert compare: data/SQL answer", {
    prompt: "\"Write SQL to count customers in each city, including cities with zero orders, from tables customers(id, city) and orders(id, customer_id).\"",
    a: "SELECT c.city, COUNT(DISTINCT c.id) AS customers\nFROM customers c\nGROUP BY c.city;",
    b: "SELECT c.city, COUNT(o.id) AS customers\nFROM customers c\nJOIN orders o ON o.customer_id = c.id\nGROUP BY c.city;",
    answer: { best: -2, accept: [-1] },
    points: [
      { label: "B counts orders, not customers", any: ["orders", "counts orders", "count(o.id)", "not customers", "wrong count"] },
      { label: "B's inner join drops cities/customers with no orders", any: ["inner join", "join drops", "zero orders", "no orders", "left join", "missing"] },
      { label: "A answers the question (customers per city)", any: ["a is correct", "distinct", "customers per city", "a answers"] },
    ],
    notes: { a: ["✓ Counts customers per city.", "✓ Includes every city in customers (no join needed)."], b: ["✗ Counts orders instead of customers.", "✗ Inner join drops customers with no orders."] },
    model: "A is much better. The question asks for customers per city, including those with zero orders, which only needs the customers table: A does exactly that. B counts orders rather than customers and its inner join removes customers who have no orders, so it answers a different question and misses rows.",
    lesson: ["Restate the question before judging SQL.", "Joins can silently drop rows.", "Check what's being counted."],
  }),
  compare("mc-20", "Expert compare: science explanation", {
    prompt: "\"Why do we have seasons on Earth?\" (for a secondary-school student)",
    a: "Because Earth's distance from the Sun changes: we're closer in summer and further away in winter.",
    b: "Because Earth's axis is tilted (about 23.5°). As Earth orbits the Sun, each hemisphere leans towards the Sun for part of the year (longer days, more direct sunlight: summer) and away for the other part (winter). That's why the seasons are opposite in the north and south.",
    answer: { best: 2, accept: [1] },
    points: [
      { label: "A gives a common misconception (distance)", any: ["misconception", "distance", "wrong", "closer", "incorrect"] },
      { label: "B gives the correct cause (axial tilt)", any: ["tilt", "axis", "23.5", "lean"] },
      { label: "B explains opposite seasons in each hemisphere", any: ["opposite", "hemisphere", "north", "south"] },
    ],
    notes: { a: ["✗ Distance misconception: Earth is actually closest to the Sun in early January.", "✗ Can't explain opposite seasons in the two hemispheres."], b: ["✓ Correct cause: axial tilt.", "✓ Explains day length and sunlight angle.", "✓ Explains opposite seasons, at the right level."] },
    model: "B is much better. A repeats a common misconception: seasons aren't caused by distance (Earth is closest to the Sun in early January, during the northern winter). B gives the correct cause, the 23.5° tilt, explains longer days and more direct sunlight, and why the hemispheres have opposite seasons, at a level suitable for the student.",
    lesson: ["Watch for popular misconceptions that sound logical.", "The correct cause must explain all the evidence (opposite seasons).", "Expert compares reward the scientifically correct answer."],
  }),
];

// Interview questions (mc-ai-interview) are practised in Step 4 Interview, not here: live tasks are project work.
export default [...BASE, ...MORE, ...EXTRA, ...MM, ...MM2].filter((t) => t.type !== "mc-ai-interview");
