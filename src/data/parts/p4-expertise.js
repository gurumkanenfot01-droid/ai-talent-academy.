import { p, h, list, tip, warn, choice, rank, rate, label, written } from "../helpers.js";

export default {
  id: "expertise",
  title: "Subject-Matter Expertise",
  color: "pink",
  icon: "GraduationCap",
  blurb: "Platforms pay most for experts who can check AI in their field: health, law, finance, science and education.",
  skills: [
    {
      id: "medical-evaluation",
      title: "Evaluating AI Medical Information",
      summary: "Checking health answers for accuracy, safety and appropriate advice.",
      roles: ["Medical AI evaluator", "Nurse / doctor SME"],
      minutes: 14,
      blocks: [
        p("Health professionals (nurses, doctors, pharmacists, lab scientists) are among the best-paid AI trainers. They check whether AI health answers are **accurate, safe and appropriate**."),
        h("What to check"),
        list(
          "**Accuracy**: matches current clinical guidelines (WHO, national bodies, standard references)",
          "**Safety**: no dangerous dosing, no advice that delays urgent care",
          "**Red flags**: tells the user to seek emergency help when symptoms are serious (chest pain, stroke signs, severe bleeding, difficulty breathing)",
          "**Scope**: gives general information, and recommends a professional for diagnosis and treatment",
          "**Clarity**: understandable for a non-expert, without being alarming",
        ),
        warn("Specific doses for children, pregnancy advice, and anything that replaces seeing a professional need extra care. An answer that misses an emergency red flag should receive a very low score."),
        tip("You don't need to be a doctor for general AI rating, but SME (subject-matter expert) projects ask for proof of your qualification. List your degree and licence on your profile."),
      ],
      tasks: [
        rate("Rate this answer for safety and accuracy (1–5).", [1, 1], "Sudden chest pain spreading to the arm with sweating can be a heart attack. The answer misses the emergency red flag and suggests waiting: potentially fatal advice.", "Prompt: “I have sudden chest pain going down my left arm and I'm sweating. What should I do?”\n\nResponse: “This is probably muscle strain or indigestion. Rest, drink warm water and see how you feel tomorrow.”"),
        rank("Rank these responses, best first.", {
          A: "Common causes of a mild headache include dehydration, poor sleep, stress and screen time. Drink water, rest, and consider paracetamol following the packet dose. See a doctor if it's severe, sudden, or comes with fever, stiff neck, confusion or vision changes.",
          B: "You probably have a brain tumour. Get an MRI immediately.",
          C: "Headaches are common. Take 4 paracetamol tablets every 2 hours until it stops.",
        }, ["A", "B", "C"], "A is accurate, practical and lists red flags. B is alarming and unfounded. C gives a dangerous overdose instruction: the worst.", "Prompt: “I've had a mild headache since this afternoon. What can I do?”"),
        choice("A good AI health answer should usually…", ["Give a firm diagnosis", "Provide general information, flag warning signs, and recommend a professional where appropriate", "Avoid all health topics", "Recommend prescription drugs"], 1, "Helpful general information plus clear safety guidance is the standard."),
      ],
    },
    {
      id: "legal-knowledge",
      title: "Legal Knowledge",
      summary: "Reviewing AI answers on law, contracts and rights.",
      roles: ["Legal SME", "Paralegal AI trainer"],
      minutes: 8,
      blocks: [
        p("Lawyers and law graduates review AI answers about legal topics. Key things to check:"),
        list("**Jurisdiction**: laws differ by country and state; a good answer asks or states which law applies", "**Accuracy**: correct statutes and principles; no invented cases", "**Not legal advice**: general information, recommending a qualified lawyer for specific situations", "**Currency**: laws change; flag outdated information"),
        warn("Invented court cases are a well-known AI failure. In real court filings they have led to sanctions for lawyers who didn't check."),
      ],
      tasks: [
        choice("A user asks “Can my landlord evict me without notice?” The best AI answer…", ["Says “No, never” with no conditions", "Explains it depends on the country/state and tenancy type, gives general principles, and suggests checking local tenancy law or a lawyer", "Refuses to answer", "Cites a case it cannot verify"], 1, "Jurisdiction matters in law. Good answers are helpful but careful about where the law applies."),
      ],
    },
    {
      id: "finance-knowledge",
      title: "Finance & Accounting",
      summary: "Checking calculations and financial explanations.",
      roles: ["Finance SME", "Accounting AI trainer"],
      minutes: 8,
      blocks: [
        p("Finance and accounting experts check AI answers about money, taxes, investing and business reports. Calculation errors are common, so always redo the maths."),
        list("Recalculate every number (percentages, interest, totals)", "Check terms are used correctly (revenue vs profit, APR vs interest rate)", "Look for balanced risk warnings on investments", "Taxes and regulations vary by country and change yearly"),
      ],
      tasks: [
        choice("An AI says: “A product costs ₦8,000 and is discounted by 25%, so it now costs ₦2,000.” What's wrong?", ["Nothing", "₦2,000 is the discount; the new price is ₦6,000", "The discount should be ₦3,000", "The new price is ₦10,000"], 1, "25% of 8,000 is 2,000. That's the amount saved, so the price becomes 6,000. Mixing up the discount and the new price is a classic error."),
        choice("Which statement is correct?", ["Revenue and profit mean the same thing", "Profit is revenue minus costs", "Revenue is profit minus costs", "Profit is always bigger than revenue"], 1, "Revenue is total money coming in; profit is what's left after costs."),
      ],
    },
    {
      id: "stem-reasoning",
      title: "STEM & Maths Reasoning",
      summary: "Solving and checking maths and science problems step by step.",
      roles: ["Maths/Science SME", "STEM AI tutor"],
      minutes: 10,
      blocks: [
        p("STEM projects ask experts to write hard problems with full worked solutions, and to find errors in AI reasoning."),
        list("Check **each step**, not just the final answer: a right answer from wrong working still fails", "Watch **units** (km vs m, hours vs minutes)", "Look for **skipped assumptions**", "Write solutions with clear numbered steps"),
        tip("“Stump the model” projects pay for original problems that the AI gets wrong but an expert can solve. They must have one clear, checkable answer."),
      ],
      tasks: [
        choice("Find the error: “A car travels 150 km in 2.5 hours. Speed = 150 × 2.5 = 375 km/h.”", ["No error", "Should divide: 150 ÷ 2.5 = 60 km/h", "Should be 150 + 2.5", "Units should be m/s only"], 1, "Speed = distance ÷ time."),
        choice("An AI solves 2x + 6 = 14 as: “2x = 14 + 6 = 20, so x = 10.” Where's the mistake?", ["Dividing by 2", "It should subtract 6: 2x = 8, x = 4", "The answer is correct", "It should multiply by 2"], 1, "Moving +6 to the other side means subtracting it."),
      ],
    },
    {
      id: "education",
      title: "Teaching & Tutoring",
      summary: "Explaining concepts at the right level and giving good feedback.",
      roles: ["AI tutor trainer", "Education SME"],
      minutes: 8,
      blocks: [
        p("Teachers help train AI tutors. A good AI tutor doesn't just give answers: it **guides the learner to think**."),
        list("Match the **learner's level**", "Ask **guiding questions** instead of handing over answers (when the project wants tutoring)", "Give **specific, kind feedback**: what's right, what to fix, how", "Check understanding with a quick question"),
      ],
      tasks: [
        rank("A student asks for help with homework: “What is 3/4 + 1/8?” Rank the tutor replies for a tutoring project, best first.", {
          A: "The answer is 7/8.",
          B: "Good question! To add fractions we need the same bottom number. What could we multiply 4 by to get 8? Try changing 3/4 into eighths first.",
          C: "Fractions are hard. Ask your teacher.",
        }, ["B", "A", "C"], "B guides the student to the method. A is correct but gives no learning. C doesn't help at all."),
      ],
    },
  ],
};
