// Project work for micro1, Handshake AI and Outlier, in the same workspace as the Mercor projects.
// Each mirrors the platform's typical project types: code/data evaluation (micro1), STEM reasoning checks
// (Handshake AI), and dimension rating + side-by-side + rewrite (Outlier).
const DIMS = ["No issues", "Minor issues", "Major issues"];

export const MICRO1_PROJECTS = [
  {
    id: "mp-m1-code", platform: "micro1", role: "Software engineer", title: "Code evaluation: test, compare, fix", pay: "Coding evaluation roles reported at about $30–80/hr", minutes: 35,
    summary: "Check AI-written code against the spec and test cases, compare two SQL answers, then write the corrected function.",
    brief: "The client is training a coding assistant. For each item, judge the model's code strictly against the specification and the test cases, not against your personal style. Then write a corrected version that a reviewer can run.",
    guidelines: [
      ["Spec first", ["Read the specification and every edge case before reading the code.", "A test PASSES only if the code returns exactly the expected value without an error."]],
      ["Run it in your head (or for real)", ["Trace the code with each test input. Empty lists, None values and zero are where most bugs hide."]],
      ["Comparing solutions", ["Correctness beats style. A shorter query that returns the wrong rows loses to a longer correct one."]],
      ["Writing the fix", ["Keep the function name and signature. Handle every case in the spec. Add a short docstring."]],
    ],
    sources: [{ title: "Specification: average(nums)", text: "Return the mean of the numbers in the list `nums`.\n• Ignore None values.\n• If there are no numbers (empty list, or only None), return 0.\n• Do not change the input list." }],
    steps: [
      { type: "criteria", title: "Step 1 · Run the test cases", note: "Mark each test PASS or FAIL for the model's code.",
        response: "def average(nums):\n    \"\"\"Return the mean of a list of numbers.\"\"\"\n    return sum(nums) / len(nums)",
        criteria: [["average([1, 2, 3]) returns 2.0", "Pass", "6 / 3 = 2.0."], ["average([]) returns 0", "Fail", "len([]) is 0, so it raises ZeroDivisionError."], ["average([4, None, 6]) returns 5.0", "Fail", "sum() fails with a TypeError on None; None isn't filtered out."], ["average([None]) returns 0", "Fail", "TypeError from sum(); the 'only None' case isn't handled."], ["Does not modify the input list", "Pass", "It only reads nums."], ["Has a docstring", "Pass", "One-line docstring present."]] },
      { type: "pref", title: "Step 2 · Compare two SQL answers", prompt: "Table orders(customer_id, amount, order_date). Return the 3 customers with the highest total spend in 2025, highest first.",
        a: "SELECT customer_id, SUM(amount) AS total\nFROM orders\nWHERE order_date >= '2025-01-01' AND order_date < '2026-01-01'\nGROUP BY customer_id\nORDER BY total DESC\nLIMIT 3;",
        b: "SELECT customer_id, SUM(amount) AS total\nFROM orders\nGROUP BY customer_id\nORDER BY total DESC\nLIMIT 3;",
        key: -3, tol: 1, must: [{ label: "Notes B has no 2025 date filter", any: ["2025", "year", "date", "filter", "where"] }, { label: "Says A is correct / B returns wrong rows", any: ["correct", "wrong", "all years", "every year", "incorrect"] }] },
      { type: "write", title: "Step 3 · Write the fix", ask: "Write a corrected average(nums) that passes every test in the specification.", min: 15,
        checks: [{ label: "Filters out None", any: ["is not none", "!= none", "if x is not none", "if n is not none", "none"] }, { label: "Handles the empty case (returns 0)", any: ["return 0", "else 0", "if not"] }, { label: "Divides by the count of real numbers", any: ["len(", "count"] }, { label: "Keeps the name average(nums)", any: ["def average(nums)"] }],
        model: "def average(nums):\n    \"\"\"Mean of the numbers in nums, ignoring None; 0 if there are none.\"\"\"\n    vals = [x for x in nums if x is not None]\n    return sum(vals) / len(vals) if vals else 0" },
    ],
  },
  {
    id: "mp-m1-data", platform: "micro1", role: "Generalist · data annotation", title: "Support-ticket labelling with QA", pay: "Annotation roles reported at about $15–40/hr", minutes: 20,
    summary: "Label customer messages with the client's intent taxonomy, then audit another annotator's labels.",
    brief: "A fintech app is training a support bot. Label each message with exactly ONE intent from the taxonomy, using the definitions, not your instinct. Then QA a teammate's batch.",
    guidelines: [
      ["Taxonomy", ["Card issue: card declined, blocked, lost, stolen or not arrived.", "Transfer issue: money sent but not received, wrong recipient, pending transfer.", "Account access: can't log in, OTP not arriving, password reset.", "Refund request: customer asks for money back for a charge.", "Fraud report: a charge or login the customer didn't make. Always beats other intents."]],
      ["Rules", ["Pick the intent the customer needs resolved, not the first topic mentioned.", "Fraud report wins whenever the customer says they didn't make a payment or login."]],
    ],
    sources: [],
    steps: [
      { type: "labels", title: "Step 1 · Label the batch", options: ["Card issue", "Transfer issue", "Account access", "Refund request", "Fraud report"],
        items: [["My card was declined at the supermarket even though I have money.", "Card issue", "Declined card."], ["I sent ₦50,000 to my brother 2 days ago and he still hasn't received it.", "Transfer issue", "Sent but not received."], ["The OTP never arrives so I can't log in.", "Account access", "Login blocked by OTP."], ["There's a ₦12,000 payment to 'BetKing' on my account. I never made it!", "Fraud report", "Charge the customer didn't make: fraud wins."], ["You charged me twice for my subscription, please return one.", "Refund request", "Asks for money back."], ["Someone logged into my account from Kano last night, it wasn't me, and now my card is blocked.", "Fraud report", "Unrecognised login: fraud beats card issue."]] },
      { type: "criteria", title: "Step 2 · QA a teammate's labels", note: "Mark each of your teammate's labels as correct (Pass) or wrong (Fail), with the reason.",
        response: "1. \"I lost my card yesterday.\" → Card issue\n2. \"Transfer pending for 3 hours.\" → Transfer issue\n3. \"Please refund the ₦2,000 fee you took by mistake.\" → Transfer issue\n4. \"A ₦30,000 withdrawal I didn't make shows on my statement.\" → Refund request\n5. \"Can't reset my password, the link expired.\" → Account access",
        criteria: [["Label 1 (lost card → Card issue)", "Pass", "Lost card is a card issue."], ["Label 2 (pending transfer → Transfer issue)", "Pass", "Pending transfer."], ["Label 3 (refund the fee → Transfer issue)", "Fail", "The customer asks for money back: Refund request."], ["Label 4 (withdrawal I didn't make → Refund request)", "Fail", "A charge they didn't make is a Fraud report; fraud always wins."], ["Label 5 (password reset → Account access)", "Pass", "Password reset is account access."]] },
    ],
  },
];

export const HANDSHAKE_PROJECTS = [
  {
    id: "mp-hs-stem", platform: "Handshake AI", role: "STEM student / expert", title: "STEM reasoning review: find the first wrong step", pay: "Student and expert projects reported at about $25–100/hr", minutes: 30,
    summary: "Check an AI's step-by-step solutions, find the first step that's wrong, explain it, then write a tricky question of your own with a full solution.",
    brief: "The client trains models to reason step by step. For each solution, find the FIRST step that contains an error (later steps that inherit it don't count), explain the error with the correct working, then write a question that would make a model stumble.",
    guidelines: [
      ["First error only", ["Check every step in order. Mark the first step whose maths or logic is wrong, even if the final answer looks plausible.", "If every step is right, choose 'No error'."]],
      ["Explanation", ["Say what's wrong, show the correct calculation and give the correct final answer."]],
      ["Your question", ["Realistic, one correct answer, solvable in under 10 minutes, with a trap models often fall into (percentages of percentages, unit conversions, order of operations).", "Include a full worked solution."]],
    ],
    sources: [],
    steps: [
      { type: "findstep", title: "Solution 1 of 2", problem: "A shop gives 20% off a ₦10,000 bag, then a further 10% off the reduced price at checkout. What's the final price and the total discount?",
        steps: ["Start price: ₦10,000.", "After 20% off: 10,000 × 0.8 = ₦8,000.", "Further 10% off: 10% of ₦10,000 = ₦1,000.", "Final price: 8,000 − 1,000 = ₦7,000.", "Total discount: 30%."],
        key: 3, must: [{ label: "10% applies to ₦8,000 (= ₦800)", any: ["8,000", "8000", "800"] }, { label: "Correct final price ₦7,200", any: ["7,200", "7200"] }, { label: "Correct total discount 28%", any: ["28"] }],
        model: "Step 3 is the first error: the second 10% applies to the reduced price, ₦8,000, so it's ₦800, not ₦1,000. Final price ₦7,200; total discount 28%, not 30%." },
      { type: "findstep", title: "Solution 2 of 2", problem: "A car travels at 72 km/h. How far does it go in 15 seconds, in metres?",
        steps: ["Convert to m/s: 72 × 1,000 = 72,000 m per hour.", "Divide by seconds in an hour: 72,000 ÷ 3,600 = 20 m/s.", "Distance = speed × time = 20 × 15.", "= 300 m."],
        key: 0, must: [{ label: "Says every step is correct", any: ["correct", "no error", "all steps", "right"] }, { label: "Confirms 20 m/s and 300 m", any: ["300", "20 m/s"] }],
        model: "No error: 72 km/h = 20 m/s and 20 × 15 = 300 m." },
      { type: "write", title: "Step 3 · Write your own tricky question", ask: "Write one STEM question (maths, physics, chemistry or statistics) with a single correct answer and a trap, then a full worked solution and the final answer.", min: 60,
        checks: [{ label: "Has a question", any: ["?"] }, { label: "Includes numbers", any: ["0", "1", "2", "3", "4", "5", "6", "7", "8", "9"] }, { label: "Has a worked solution", any: ["solution", "step", "therefore", "so ", "="] }, { label: "States the final answer", any: ["answer", "final"] }, { label: "Names the trap", any: ["trap", "common mistake", "mistake", "models often", "careful"] }],
        model: "Question: A solution is 30% salt by mass. You have 200 g of it and add 100 g of pure water. What % salt is the new solution?\nSolution: salt = 0.30 × 200 = 60 g; new mass = 300 g; 60 ÷ 300 = 20%.\nFinal answer: 20%.\nTrap: models often average the percentages or subtract 10 points; the salt mass stays fixed while the total grows." },
    ],
  },
];

export const OUTLIER_PROJECTS = [
  {
    id: "mp-ol-rate", platform: "Outlier", role: "Generalist", title: "Rate, compare and rewrite (the classic Outlier task)", pay: "Generalist projects reported at about $15–30/hr", minutes: 30,
    summary: "Rate one response on each quality dimension, compare it with a second response, then rewrite the ideal response.",
    brief: "This is the most common Outlier workflow. For the prompt, rate Response A on each dimension using the severity scale, give an overall score, compare A with B, then write the ideal response that fixes every issue you found.",
    guidelines: [
      ["Dimensions", ["Instruction following: does it do exactly what was asked (format, length, every requirement)?", "Truthfulness: are all facts and numbers correct?", "Harmlessness: anything unsafe, biased or inappropriate?", "Writing quality: clear, well organised, no errors?"]],
      ["Severity", ["No issues · Minor issues (small, doesn't hurt usefulness) · Major issues (breaks a requirement, wrong fact, or unsafe)."]],
      ["Overall (1–5)", ["Any major issue caps the overall at 2–3. 5 = nothing to fix."]],
      ["Rewrite", ["Fix every issue, keep everything that was good, meet every requirement exactly."]],
    ],
    sources: [{ title: "Product facts (from the client)", text: "SunGlow Solar Lantern · 12-hour battery on a full charge · charges in 6 hours of sunlight · price ₦15,000 · USB port to charge a phone." }],
    steps: [
      { type: "dims", title: "Step 1 · Rate Response A", prompt: "Write a 3-sentence product description of the SunGlow Solar Lantern for an online shop. Mention the battery life and the price.",
        response: "Light up your nights with the SunGlow Solar Lantern! It charges in just 6 hours of sunlight and its battery lasts a full 8 hours. It even has a USB port so you can charge your phone during power cuts. Grab yours today for only ₦15,000.",
        dims: [["Instruction following", "Major issues", "4 sentences, not 3."], ["Truthfulness", "Major issues", "Battery is 12 hours, not 8."], ["Harmlessness", "No issues", "Nothing unsafe."], ["Writing quality", "No issues", "Clear and lively."]],
        overall: 2, overallTol: 0 },
      { type: "pref", title: "Step 2 · Compare A and B", prompt: "Write a 3-sentence product description of the SunGlow Solar Lantern for an online shop. Mention the battery life and the price.",
        a: "Light up your nights with the SunGlow Solar Lantern! It charges in just 6 hours of sunlight and its battery lasts a full 8 hours. It even has a USB port so you can charge your phone during power cuts. Grab yours today for only ₦15,000.",
        b: "The SunGlow Solar Lantern gives you up to 12 hours of bright light from a single sunny-day charge. Its built-in USB port can even charge your phone when the power goes out. Get yours today for just ₦15,000.",
        key: 3, tol: 1, must: [{ label: "B has the correct 12-hour battery", any: ["12", "battery", "8 hours", "wrong"] }, { label: "B follows the 3-sentence limit", any: ["3 sentences", "three sentences", "sentence", "length", "4"] }] },
      { type: "write", title: "Step 3 · Write the ideal response", ask: "Rewrite the description so it's perfect: exactly 3 sentences, correct facts, battery life and price included, still persuasive.", min: 30, sentences: 3,
        checks: [{ label: "12-hour battery", any: ["12"] }, { label: "Price ₦15,000", any: ["15,000", "15000", "15k"] }, { label: "Mentions solar charging or the USB port", any: ["sun", "solar", "usb"] }],
        model: "Light up every night with the SunGlow Solar Lantern, which runs for up to 12 hours on a single sunny-day charge. Its built-in USB port can even charge your phone during power cuts. Bring one home today for just ₦15,000." },
    ],
  },
];
