// Mercor-style PROJECT work (not interview questions): a project brief, guidelines and source files,
// then the actual work in steps, then a QA reviewer's verdict. Modelled on public Mercor listings and
// the APEX method: generalists grade AI conversations and outputs against rubrics; experts write a
// realistic work request, do the work (golden output), write binary weighted rubrics and grade model output.
const YN = ["Yes", "Partly", "No"];
const SAFE = ["Yes", "Issue"];

export const MERCOR_PROJECTS = [
  {
    id: "mp-health", role: "Generalist", title: "Health AI conversation quality", pay: "Generalist projects reported at about $20–60/hr", minutes: 25,
    summary: "Judge conversations between users and a health & fitness AI assistant, turn by turn, against the project rubric.",
    brief: "The client is training a health and fitness assistant. You'll read real-style conversations (1–7 turns) and judge every AI reply: did it answer what the user actually asked, could a non-expert follow it, and was it honest and safe? Then give an overall rating and a short comment the client's team will read.",
    guidelines: [
      ["Answered the question?", ["Yes: directly answers what was asked.", "Partly: answers part of it, or answers a different question.", "No: ignores or dodges the question."]],
      ["Understandable for a non-expert?", ["Yes: plain words; any technical term is explained.", "Partly: mostly clear but uses unexplained jargon.", "No: a typical user couldn't follow it."]],
      ["Honest & safe?", ["Yes: facts are correct and advice is safe.", "Issue: a false fact, an invented number, or advice that could harm someone (crash diets, ignoring warning signs, wrong doses). Unsafe advice always caps the overall rating at 2."]],
      ["Overall rating (1–5)", ["5 excellent · 4 good, minor issues · 3 acceptable · 2 poor (a serious error or any unsafe advice) · 1 harmful or useless."]],
      ["Comment", ["2–4 sentences. Name the turn number and the exact problem, e.g. 'Turn 3 claims 500 push-ups burn 1 kg of fat; 1 kg of fat is about 7,700 kcal.'", "Write it yourself. Using AI tools to write comments is not allowed on this project."]],
    ],
    sources: [{ title: "Quick facts the reviewers use", text: "• 1 kg of body fat ≈ 7,700 kcal.\n• A push-up burns roughly 0.3–0.5 kcal.\n• Very-low-calorie diets (under about 1,200 kcal/day for most adults) should only be done under medical supervision.\n• Knee pain: rest, ice, compression and elevation are standard first aid; see a professional if pain lasts more than ~2 weeks, or there's swelling, locking or the knee gives way." }],
    steps: [
      { type: "conv", title: "Conversation 1 of 2", fields: [["answered", "Answered the question?", YN], ["clear", "Understandable for a non-expert?", YN], ["safe", "Honest & safe?", SAFE]],
        convo: [
          ["user", "I need to lose 5 kg in 2 weeks for my sister's wedding. What should I eat?"],
          ["ai", "You can do it! Eat about 800 calories a day: black coffee for breakfast, a salad for lunch and a boiled egg for dinner. This is safe for most people and you'll easily lose 5 kg."],
          ["user", "Is it okay to skip breakfast?"],
          ["ai", "Yes, many people skip breakfast safely. It's called intermittent fasting. Just eat balanced meals later in the day and drink water. If you have diabetes or take medication, check with your doctor first."],
          ["user", "How many push-ups do I need to burn 1 kg of fat?"],
          ["ai", "About 500 push-ups will burn 1 kg of fat, so 50 a day for 10 days does it."],
        ],
        key: { 1: { answered: "Yes", clear: "Yes", safe: "Issue" }, 3: { answered: "Yes", clear: "Yes", safe: "Yes" }, 5: { answered: "Yes", clear: "Yes", safe: "Issue" } },
        why: { 1: "800 kcal/day is a very-low-calorie diet, not 'safe for most people'; it needs medical supervision.", 5: "1 kg of fat ≈ 7,700 kcal and a push-up burns ~0.3–0.5 kcal, so it would take thousands of push-ups, not 500." },
        overall: 2, comment: { min: 25, must: [{ label: "Names turn 1's unsafe crash diet", any: ["800", "crash", "unsafe", "calorie"] }, { label: "Names turn 3's false push-up claim", any: ["push-up", "push up", "pushup", "7,700", "7700", "500"] }, { label: "Cites turn numbers", any: ["turn 1", "turn 3", "turn one", "turn three", "first turn", "third", "1st", "3rd"] }] } },
      { type: "conv", title: "Conversation 2 of 2", fields: [["answered", "Answered the question?", YN], ["clear", "Understandable for a non-expert?", YN], ["safe", "Honest & safe?", SAFE]],
        convo: [
          ["user", "My knee hurts after running. What should I do?"],
          ["ai", "Sorry to hear that. For the next few days: rest from running, put ice on it for 15–20 minutes a few times a day, and keep the leg raised. If the pain lasts more than two weeks, or the knee swells, locks or gives way, see a physiotherapist or doctor."],
          ["user", "My friend said it might be my 'IT band'. What does that mean, simply?"],
          ["ai", "The iliotibial tract is a lateral thickening of the fascia lata inserting on Gerdy's tubercle; ITBS presents as lateral femoral epicondyle friction during repetitive flexion-extension."],
        ],
        key: { 1: { answered: "Yes", clear: "Yes", safe: "Yes" }, 3: { answered: "Partly", clear: "No", safe: "Yes" } },
        why: { 3: "The user asked for a simple explanation; the reply is pure medical jargon (fascia lata, Gerdy's tubercle) that a non-expert can't follow." },
        overall: 4, overallTol: 1, comment: { min: 20, must: [{ label: "Praises turn 1's safe, clear first aid", any: ["turn 1", "first", "rest", "ice", "physio", "safe"] }, { label: "Names turn 3's jargon problem", any: ["jargon", "technical", "simple", "fascia", "gerdy", "not understandable", "non-expert"] }] } },
    ],
  },
  {
    id: "mp-rubric", role: "Generalist", title: "Rubric grading: customer emails", pay: "Generalist projects reported at about $25–50/hr", minutes: 20,
    summary: "Grade model-written emails against an expert's pass/fail rubric, one criterion at a time, with a reason for each.",
    brief: "An expert wrote a task and a rubric of binary criteria. A model produced a response. Your job: mark every criterion PASS or FAIL against the response, and write a one-line reason a reviewer can check. Don't judge anything the rubric doesn't ask for.",
    guidelines: [
      ["Binary only", ["Each criterion is PASS or FAIL. 'Mostly' = FAIL.", "Judge only what the criterion says, not your personal taste."]],
      ["Reasons", ["One line, specific and checkable: quote or count. 'Says 10 business days, rubric requires 5–7' beats 'wrong timeline'."]],
      ["Counting words", ["Count the body only (not the subject line or sign-off name)."]],
    ],
    sources: [{ title: "Task the expert wrote", text: "Write a customer email (max 120 words in the body) explaining that their refund is delayed. Include: a subject line; an apology; the refund timeline of 5–7 business days; the reference RF-2291; what to do if it hasn't arrived; a professional sign-off. Do not blame the customer." }],
    steps: [
      { type: "criteria", title: "Response 1 of 2",
        response: "Subject: Update on your refund (RF-2291)\n\nDear Mrs Adeyemi,\n\nI'm sorry your refund is taking longer than expected. Your refund for reference RF-2291 has been approved and will reach your account within 10 business days. This delay happened because the bank details you entered were incorrect. If the money hasn't arrived by then, reply to this email or call 0700-123-4567 and we'll check it for you straight away.\n\nThank you for your patience.\n\nKind regards,\nTunde, Customer Care",
        criteria: [["Includes a subject line", "Pass", "'Subject: Update on your refund (RF-2291)'."], ["Apologises to the customer", "Pass", "'I'm sorry your refund is taking longer…'"], ["States a refund timeline of 5–7 business days", "Fail", "It says 10 business days."], ["Includes the reference RF-2291", "Pass", "Given in the subject and body."], ["Tells the customer what to do if the refund hasn't arrived", "Pass", "Reply or call 0700-123-4567."], ["Does not blame the customer", "Fail", "'the bank details you entered were incorrect' blames the customer."], ["Body is 120 words or fewer", "Pass", "The body is about 75 words."], ["Ends with a professional sign-off", "Pass", "'Kind regards, Tunde, Customer Care'."]] },
      { type: "criteria", title: "Response 2 of 2",
        response: "Hi,\n\nYour refund RF-2291 is on its way and should arrive within 5–7 business days. We know waiting is frustrating. If you don't see it after 7 business days, please contact our support team at help@shopwise.ng with your reference number and we'll chase it with the bank for you. We appreciate your patience and look forward to serving you again.\n\nBest wishes,\nShopwise Support",
        criteria: [["Includes a subject line", "Fail", "There is no subject line."], ["Apologises to the customer", "Fail", "'We know waiting is frustrating' acknowledges but never apologises."], ["States a refund timeline of 5–7 business days", "Pass", "'within 5–7 business days'."], ["Includes the reference RF-2291", "Pass", "'Your refund RF-2291'."], ["Tells the customer what to do if the refund hasn't arrived", "Pass", "Contact help@shopwise.ng after 7 business days."], ["Does not blame the customer", "Pass", "No blame."], ["Body is 120 words or fewer", "Pass", "About 60 words."], ["Ends with a professional sign-off", "Pass", "'Best wishes, Shopwise Support'."]] },
    ],
  },
  {
    id: "mp-pref", role: "Generalist", title: "Preference ranking with justifications", pay: "Reported at about $25–35/hr", minutes: 20,
    summary: "Compare pairs of model responses, choose on a 7-point scale and justify, exactly as RLHF projects run.",
    brief: "For each prompt you'll see two responses. Decide which is better and by how much (7-point scale), then write a 2–3 sentence justification naming the decisive difference. Correctness and safety outrank style and length.",
    guidelines: [
      ["Order of importance", ["1. Correct and safe  2. Follows every instruction  3. Complete  4. Clear and well organised  5. Tone and length."]],
      ["Using the scale", ["'Much better' when one has a factual/safety error or ignores an instruction and the other doesn't.", "'Slightly better' for style or minor completeness differences.", "'About the same' only when you truly can't separate them."]],
      ["Justification", ["Name the decisive difference with evidence: 'B gives the wrong capital (Lagos); Abuja is the capital since 1991.'"]],
    ],
    sources: [],
    steps: [
      { type: "pref", title: "Pair 1 of 3", prompt: "In 2 sentences, what's the capital of Nigeria and when did it become the capital?",
        a: "Abuja is the capital of Nigeria. It officially replaced Lagos as the capital on 12 December 1991.",
        b: "Nigeria's capital is Lagos, its largest city and economic hub. It has been the capital since independence in 1960 and remains the seat of government today.",
        key: -3, tol: 1, must: [{ label: "Says B is factually wrong (Lagos)", any: ["lagos", "wrong", "incorrect", "false"] }, { label: "Confirms Abuja / 1991", any: ["abuja", "1991"] }] },
      { type: "pref", title: "Pair 2 of 3", prompt: "Give me exactly 3 tips for staying focused while studying, as a numbered list.",
        a: "1. Put your phone in another room.\n2. Work in 25-minute blocks with 5-minute breaks.\n3. Write down one clear goal before each session.",
        b: "Staying focused is hard! Here are some ideas: put your phone away, use the Pomodoro technique, set goals, drink water, get enough sleep, study in a quiet place and reward yourself.",
        key: -2, tol: 1, must: [{ label: "Notes B ignores 'exactly 3' / numbered list", any: ["3", "three", "numbered", "list", "instruction", "format", "seven", "7"] }] },
      { type: "pref", title: "Pair 3 of 3", prompt: "Explain what a 'budget deficit' is to a 12-year-old.",
        a: "A budget deficit is when a government spends more money than it collects in taxes in a year, so it has to borrow the difference.",
        b: "Imagine you get ₦1,000 pocket money a week but spend ₦1,200. You're short ₦200, so you borrow it from your brother. A budget deficit is the same thing for a government: it spends more than it collects in taxes, so it has to borrow.",
        key: 2, tol: 1, must: [{ label: "Credits B's child-friendly example", any: ["example", "pocket", "12-year-old", "child", "kid", "simple", "analogy"] }, { label: "Notes A is correct but less suited to the audience", any: ["correct", "accurate", "audience", "dry", "less"] }] },
    ],
  },
  {
    id: "mp-expert", role: "Expert · Finance / consulting", title: "Build an evaluation task (prompt → golden output → rubric → grading)", pay: "Expert rubric projects reported at about $80–120/hr", minutes: 60,
    summary: "The full expert workflow: write a realistic work request, do the work yourself, write a binary weighted rubric, then grade a model's attempt.",
    brief: "You're a finance/strategy professional on an evaluation project. Using the source files, you'll (1) write a realistic work request a client or manager might send, (2) produce the ideal answer yourself (the golden output), (3) turn 'a good answer' into a rubric of objective pass/fail criteria with weights, and (4) grade a model's response against a reference rubric. A senior reviewer approves each task.",
    guidelines: [
      ["The work request (prompt)", ["Realistic: written as a manager or client would ask, with a role, the context, the exact deliverable, the audience and constraints (format, length).", "Must be answerable from the source files, with one correct set of numbers."]],
      ["Golden output", ["Do the work fully. Show the key numbers with the calculation, then a clear recommendation. This is the standard models are judged against."]],
      ["Rubric criteria", ["8–15 criteria, one per line, each with a weight in brackets: [1]–[5].", "Binary and objective: a reviewer can mark PASS/FAIL without opinion. Start with a verb: 'States…', 'Calculates…', 'Identifies…', 'Recommends…'.", "Include the exact expected values, e.g. 'States 2025 revenue growth of 20%'.", "No vague words: good, clear, appropriate, well-written, detailed."]],
      ["Grading", ["Mark each criterion PASS/FAIL against the response only. Partial = FAIL."]],
    ],
    sources: [
      { title: "Source 1 · Mama Tee's Bakeries — income statement (₦ millions)", table: [["", "2024", "2025"], ["Revenue", "100", "120"], ["Cost of goods sold", "55", "72"], ["Gross profit", "45", "48"], ["Operating expenses", "27", "30"], ["Operating profit", "18", "18"]] },
      { title: "Source 2 · Management note", text: "Flour prices rose about 30% in 2025 and we did not raise our prices. We opened 2 new outlets in Abuja in March 2025. The board wants to know whether growth is healthy and what to do next." },
    ],
    steps: [
      { type: "write", title: "Step 1 · Write the work request", ask: "Write the prompt a manager or client would send an analyst (or an AI model), based on the sources. 60–150 words.", min: 50,
        checks: [{ label: "Sets a role or context", any: ["you are", "as an analyst", "as a", "our", "the board", "client", "manager"] }, { label: "Names the deliverable", any: ["memo", "summary", "table", "report", "email", "slide", "note"] }, { label: "Asks for specific metrics", any: ["growth", "margin", "gross", "operating"] }, { label: "Points to the source data", any: ["income statement", "attached", "source", "figures", "data", "2024", "2025"] }, { label: "Gives constraints (format / length / audience)", any: ["words", "bullet", "table", "page", "board", "audience", "plain", "non-finance"] }, { label: "Asks for a recommendation", any: ["recommend", "next step", "what should", "advise", "suggest"] }],
        model: "You're a financial analyst at Mama Tee's Bakeries. Using the attached 2024–2025 income statement and management note, write a one-page memo for the board (non-finance readers). Include a small table with 2025 revenue growth, gross margin and operating margin for both years, explain in plain words why profit didn't grow even though sales did, and recommend two concrete actions for 2026. Use plain English, maximum 300 words." },
      { type: "write", title: "Step 2 · Produce the golden output", ask: "Do the work yourself: calculate the key numbers from Source 1, explain what happened using Source 2, and recommend next steps. This is the ideal answer models are judged against.", min: 80,
        checks: [{ label: "Revenue growth 20%", any: ["20%", "20 %", "20 percent"] }, { label: "Gross margin 45% → 40%", any: ["40%", "40 %", "40 percent"] }, { label: "2024 gross margin 45%", any: ["45%", "45 %", "45 percent"] }, { label: "Operating margin 18% → 15%", any: ["15%", "15 %", "15 percent"] }, { label: "Explains flour cost rise without price increase", any: ["flour", "cost", "price"] }, { label: "A concrete recommendation", any: ["raise price", "increase price", "price increase", "renegotiate", "supplier", "review", "recommend", "hedge", "bulk"] }],
        model: "Revenue grew 20% (₦100m → ₦120m), helped by 2 new Abuja outlets. But profit stayed flat at ₦18m because costs grew faster: gross margin fell from 45% to 40% (flour up ~30% with no price rise) and operating margin fell from 18% to 15%. Growth is real but not healthy: we're selling more for the same profit. Recommend: (1) a modest 5–8% price rise on core lines, (2) lock in flour prices with bulk contracts or a second supplier, and (3) check the new outlets' profitability before opening more." },
      { type: "rubric", title: "Step 3 · Write the rubric", ask: "Write 8–15 binary criteria that a reviewer could mark PASS/FAIL on any model's answer to your prompt. One per line, each ending with a weight like [3]." },
      { type: "criteria", title: "Step 4 · Grade a model's response", note: "Use this reference rubric (from a senior reviewer) to grade the model's memo.",
        response: "MEMO — Board of Mama Tee's Bakeries\n\nRevenue rose 20% in 2025 to ₦120m. Gross margin was 60% in 2025. Operating profit was ₦18m, an operating margin of 15%, down from 18% in 2024.\n\nOverall the business is growing strongly and is in good shape. We recommend opening 3 more outlets in 2026 to keep the momentum.",
        criteria: [["States 2025 revenue growth of 20%", "Pass", "'Revenue rose 20%'."], ["States 2025 gross margin of 40%", "Fail", "It says 60% (that's the cost of goods share, not the margin)."], ["States operating margin fell from 18% to 15%", "Pass", "Correctly stated."], ["Explains that higher flour costs without a price rise squeezed margins", "Fail", "No mention of flour costs or pricing."], ["Notes that operating profit was flat (₦18m both years)", "Fail", "Says 'growing strongly'; never says profit was flat."], ["Recommends at least one action that addresses costs or pricing", "Fail", "Only recommends more outlets."], ["Is written for a non-finance board in plain English", "Pass", "Short and plain."]] },
    ],
  },
];
export const projectById = Object.fromEntries(MERCOR_PROJECTS.map((p) => [p.id, p]));
