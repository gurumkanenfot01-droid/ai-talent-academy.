// Extra teaching for the core-skill lessons written in core/deep.js (shape in data/deep/extras1.js).
// Keyed by core skill number. 27 and 28 reuse the audio and image lessons' extras.
export const CORE_EXTRAS = {
  1: {
    easy: "Reading comprehension means understanding exactly what a text asks: every instruction, number and limit. Read once for the main idea, then again slowly and list each requirement. Most mistakes in AI work start with reading too fast.",
    like: "Like reading a shopping list from your mum: '2 tins of tomato, NOT the big ones, and only if under ₦1,500'. Miss one word and you buy the wrong thing.",
    story: [["📄", "A prompt with lots of small rules."], ["👀", "Read once for the main task."], ["🖍️", "Read again and underline every rule."], ["☑️", "Tick each rule before you submit."]],
    more: [
      { t: "A hidden limit", s: "Prompt: \"List 5 healthy snacks for kids, no nuts, each under 10 words.\"", weak: "Notice only '5 healthy snacks'.", strong: "Requirements: 5 items · healthy · for kids · no nuts · each under 10 words.", why: "Small rules like 'no nuts' are where answers fail." },
      { t: "A negative instruction", s: "Prompt: \"Describe Lagos for a tourist, but don't mention traffic.\"", weak: "An answer that warns about Lagos traffic (because it's useful).", strong: "An answer about beaches, food, markets and culture, with no mention of traffic.", why: "'Don't' rules are as important as 'do' rules." },
      { t: "Implied requirement", s: "Prompt: \"Plan a vegetarian dinner party menu.\"", weak: "A menu with suya as a starter.", strong: "A menu with no meat or fish anywhere.", why: "Some requirements are obvious from the context even if not repeated." },
    ],
    tf: [["Reading a prompt twice is a waste of time.", false, "The second, slow read catches the rules you missed."], ["'Don't' instructions are requirements too.", true, "Breaking them fails the task."], ["Writing a checklist of requirements helps.", true, "Tick it before you submit."]],
  },
  3: {
    easy: "Attention to detail means noticing small things: one wrong letter, a number in the wrong place, a box slightly too big. Slow down on names, numbers and dates, compare letter by letter, and do a quick final check.",
    like: "Like checking your bank transfer before pressing Send: one wrong digit in the account number and the money goes to a stranger.",
    story: [["🔤", "Requested text: 'GOLDEN HIVE'."], ["🖼️", "AI wrote 'GOLDEN HIEV'."], ["🔍", "You compare letter by letter."], ["🚩", "You flag the swapped letters."]],
    more: [
      { t: "Numbers", s: "Requested: \"Call 0803 456 7890.\" Output: \"Call 0803 465 7890.\"", weak: "Looks the same.", strong: "Digits swapped: 456 became 465. The number is wrong.", why: "Read numbers digit by digit." },
      { t: "Capital letters", s: "Requested exact text: \"iPhone\". Output: \"Iphone\".", weak: "Same word.", strong: "Not an exact match: capitalisation differs ('iPhone').", why: "When the task says 'exact', every character counts." },
      { t: "A tight box", s: "Task: draw a tight box around a car. Your box includes half the road.", weak: "The car is inside, so it's fine.", strong: "Redraw it touching the car's edges, as 'tight' requires.", why: "Precision is part of the instruction." },
    ],
    tf: [["Reading numbers backwards can help you spot errors.", true, "It stops your brain from 'auto-correcting'."], ["Capital letters don't matter in exact-text tasks.", false, "Exact means exact."], ["Tired workers make more detail mistakes.", true, "Take short breaks."]],
  },
  4: {
    easy: "Critical thinking means not believing something just because it sounds confident. Ask: what is the claim, what's the evidence, does the conclusion really follow, and what else could explain it?",
    like: "Like hearing 'this herbal drink cures everything!' at the bus stop. You ask: who says so, what proof, and why is it so cheap?",
    story: [["📢", "A confident claim."], ["❓", "What's the evidence?"], ["🧩", "Does the conclusion follow?"], ["⚖️", "Judge it and explain why."]],
    more: [
      { t: "Correlation isn't cause", s: "AI: \"Ice cream sales and drowning both rise in summer, so ice cream causes drowning.\"", weak: "Interesting fact, accept it.", strong: "Faulty reasoning: hot weather explains both (more swimming, more ice cream). Correlation, not cause.", why: "Look for a third factor before accepting cause." },
      { t: "Too general", s: "AI: \"My cousin got rich from crypto, so crypto makes everyone rich.\"", weak: "Plausible.", strong: "One example doesn't prove a general rule; many people lost money.", why: "One story isn't evidence for 'everyone'." },
      { t: "Hidden assumption", s: "AI: \"Online classes are better because everyone has fast internet.\"", weak: "Good argument.", strong: "It assumes everyone has fast internet, which isn't true in many places, so the conclusion is weak.", why: "Find what must be true for the argument to work." },
    ],
    tf: [["If two things happen together, one must cause the other.", false, "They may share a cause or be chance."], ["One example can prove a general rule.", false, "One counter-example can disprove it, though."], ["Looking for hidden assumptions is part of critical thinking.", true, "Weak arguments often rest on them."]],
  },
  7: {
    easy: "Time management means doing good work within the time allowed. Know the expected time per task, work in focused blocks, don't rush (mistakes) and don't drag (pay and limits). Track your time so you can plan.",
    like: "Like cooking for guests arriving at 7: plan what goes on the fire first so everything is ready on time, not burnt and not raw.",
    story: [["⏰", "Task expected: 10 minutes."], ["🎯", "Focus: phone away, one tab open."], ["⏱️", "Check the timer halfway."], ["✅", "Finish well, close to 10 minutes."]],
    more: [
      { t: "Rushing", s: "Expected time is 15 minutes; you submit in 3.", weak: "Great, I'm fast.", strong: "Too fast: reviewers may think you skipped checks. Use the time to verify facts and re-read.", why: "Far under the expected time is a warning sign." },
      { t: "Stuck on one task", s: "You've spent 40 minutes on a 15-minute task.", weak: "Keep going until it's perfect.", strong: "Check the guide; if still stuck, skip or flag it (if allowed) and ask in the channel.", why: "Long delays hurt your pay rate and deadlines." },
      { t: "Weekly plan", s: "You have a job and want 10 hours of AI work a week.", weak: "Work when you have free time.", strong: "Block 2 hours on 5 evenings, same time each day.", why: "Fixed blocks turn plans into habits." },
    ],
    tf: [["Finishing far faster than expected is always good.", false, "It can mean you skipped checks."], ["Working in focused blocks improves quality.", true, "Fewer distractions, fewer mistakes."], ["Tracking time helps you plan and get paid correctly.", true, "Many platforms pay by the hour or by the task."]],
  },
  8: {
    easy: "Accuracy and quality control means getting it right, and checking your own work before anyone else does. Platforms secretly test you with items whose answers they already know, so steady accuracy matters more than speed.",
    like: "Like a baker tasting every batch before selling: one bad batch and customers stop coming.",
    story: [["🛠️", "You finish a task."], ["🔁", "Self-check against the guide."], ["🧪", "Hidden test items check your accuracy."], ["📈", "High accuracy brings more work."]],
    more: [
      { t: "A self-check routine", s: "You've just labelled 50 items.", weak: "Submit straight away.", strong: "Re-check a few random items, any you marked 'unsure', and the guide's tricky cases before submitting.", why: "A short routine catches most mistakes." },
      { t: "Learning from feedback", s: "A reviewer says you keep missing the 'Mixed' sentiment label.", weak: "Ignore it: it's one person's opinion.", strong: "Re-read the 'Mixed' rule, note it in your checklist, and check for it in every task.", why: "Feedback is free training." },
      { t: "Consistency", s: "You labelled similar items differently on Monday and Friday.", weak: "Both are probably fine.", strong: "Keep a notes file of your decisions on edge cases and apply them the same way every time.", why: "Inconsistent work lowers trust and scores." },
    ],
    tf: [["Platforms use hidden test items to measure accuracy.", true, "Often called gold or honeypot items."], ["Speed matters more than accuracy.", false, "Accuracy keeps you on projects."], ["Keeping notes on edge cases helps consistency.", true, "You'll decide the same way each time."]],
  },
  9: {
    easy: "Adaptability means learning new rules and tasks quickly. Projects change often. When they do, read what changed, practise a few items, ask questions early, and update your notes.",
    like: "Like a driver when the road is diverted: you don't argue with the sign, you follow the new route and stay calm.",
    story: [["📣", "'New guide version released!'"], ["📖", "Read what changed."], ["🧪", "Practise a few items."], ["🚀", "Back to full speed with the new rules."]],
    more: [
      { t: "Rule change", s: "The project changes the rating scale from 1–5 to 1–7.", weak: "Keep thinking in 1–5 and stretch it.", strong: "Read the new level descriptions, re-score two old examples to calibrate, then continue.", why: "New scales need recalibration, not guessing." },
      { t: "A new task type", s: "You're moved from text tasks to image tasks.", weak: "Treat it exactly like text tasks.", strong: "Study the image guide and examples, start slowly, and check the first few results with feedback.", why: "Each task type has its own rules." },
      { t: "Asking early", s: "You're unsure about a new rule on day 1.", weak: "Wait and see what happens.", strong: "Ask in the channel with an example now, before doing many tasks wrongly.", why: "Early questions prevent repeated errors." },
    ],
    tf: [["AI projects often change their rules.", true, "Guides are updated regularly."], ["It's better to keep using the old rules until someone complains.", false, "Read and apply updates straight away."], ["Practising a few items after a change helps.", true, "It calibrates you to the new rules."]],
  },
  10: {
    easy: "Professionalism means being someone a project can trust: you meet deadlines or warn early, you're polite, you're honest about your skills, and you keep project data private.",
    like: "Like a trusted shop worker: on time, polite to customers, honest with the till, and never sharing customers' details.",
    story: [["📅", "You promise work by Friday."], ["⚠️", "Something goes wrong Wednesday."], ["💬", "You tell the lead early and clearly."], ["🤝", "Trust stays high; you're invited back."]],
    more: [
      { t: "Confidential data", s: "A friend asks to see the tasks you're working on.", weak: "Show a few screenshots.", strong: "Decline politely: project tasks are confidential under your agreement.", why: "Leaking tasks can get you removed and break contracts." },
      { t: "Polite disagreement", s: "A reviewer marked your work wrong and you think they're mistaken.", weak: "\"You don't know what you're doing.\"", strong: "\"Thanks for the review. I applied rule 4.2, which says X. Could you confirm if I misread it?\"", why: "Calm, evidence-based messages get fair results." },
      { t: "Honest skills", s: "A project needs fluent French; yours is basic.", weak: "Join anyway.", strong: "Don't join, or say your level honestly.", why: "Overclaiming leads to bad work and removal." },
    ],
    tf: [["It's fine to share project tasks with friends.", false, "Tasks are usually confidential."], ["Warning early about a delay is professional.", true, "It lets the team plan."], ["Disagreeing politely, with evidence, is acceptable.", true, "Quote the rule you followed."]],
  },
  19: {
    easy: "Structured writing means organising text so it's easy to scan: a short intro, headings, numbered steps for order, bullets for lists, tables for comparisons, and the same style all through. Use the format the prompt asks for.",
    like: "Like arranging a shop: labelled shelves, similar items together, prices clearly shown. Customers find things fast.",
    story: [["🧱", "A wall of text."], ["🏷️", "Add headings for each part."], ["🔢", "Steps become a numbered list."], ["📊", "Comparisons become a table."]],
    more: [
      { t: "Steps vs bullets", s: "Explain how to register for NIN.", weak: "Bullets in random order.", strong: "Numbered steps in the real order, one action each.", why: "Use numbers when order matters, bullets when it doesn't." },
      { t: "A comparison", s: "Compare two data plans on price, data and validity.", weak: "Two long paragraphs.", strong: "A table: rows = plans; columns = price, data, validity.", why: "Tables make comparisons instant." },
      { t: "Following the format asked", s: "Prompt: \"Answer in exactly 3 bullet points.\"", weak: "A paragraph followed by 4 bullets.", strong: "Exactly 3 bullet points, nothing else.", why: "Format instructions are requirements." },
    ],
    tf: [["Numbered lists are best when order matters.", true, "Bullets are for items in no particular order."], ["Tables help compare several items.", true, "Readers compare across rows."], ["You can ignore the format a prompt asks for if yours looks better.", false, "Follow the requested format."]],
  },
  26: {
    easy: "Subject-matter expertise means using what you know from your field (nursing, law, accounting, teaching, engineering…) to spot errors AI makes in that field. You don't just say 'wrong', you explain why, like a professional.",
    like: "Like a mechanic listening to a car: others hear 'noise', the mechanic hears 'worn brake pads'.",
    story: [["🤖", "AI answers a nursing question."], ["🩺", "A nurse spots a subtle dose error."], ["📚", "Checks the current guideline."], ["✍️", "Writes a precise, expert correction."]],
    more: [
      { t: "Expert precision", s: "AI (accounting): \"Depreciation is money set aside to buy a new asset.\"", weak: "\"Wrong.\"", strong: "\"Incorrect: depreciation spreads an asset's cost over its useful life; it isn't cash set aside. Example: a ₦1.2m laptop over 3 years = ₦400k a year (straight-line).\"", why: "Experts explain the correct concept with an example." },
      { t: "Up to date", s: "AI quotes a teaching curriculum from 2005.", weak: "Accept it: it's from the ministry.", strong: "Check the current curriculum; flag it as outdated if it has changed.", why: "Experts know their field changes." },
      { t: "Knowing your limits", s: "A cardiology question reaches a general nurse.", weak: "Answer confidently anyway.", strong: "Answer what you're sure about, mark uncertain parts, or skip if the guide allows.", why: "Honesty about limits is part of expertise." },
    ],
    tf: [["Experts should explain why something is wrong.", true, "That's what makes expert feedback valuable."], ["Field knowledge never goes out of date.", false, "Guidelines and laws change; check current sources."], ["Expert projects usually pay more.", true, "Because fewer people can do them well."]],
  },
  29: {
    easy: "Tool fluency means being comfortable with the software AI work uses: annotation tools, task queues, Slack or Discord, spreadsheets, browsers and time trackers. Learn the shortcuts, keep things organised, and test your setup before interviews.",
    like: "Like a hairdresser who knows exactly where every comb and clipper is: smooth, fast work with no fumbling.",
    story: [["🧰", "A new annotation tool."], ["⌨️", "Learn the keyboard shortcuts."], ["💬", "Join the project's Slack or Discord."], ["⚡", "Work faster with fewer mistakes."]],
    more: [
      { t: "Shortcuts", s: "You click 'Next' with the mouse 300 times a day.", weak: "Keep clicking.", strong: "Learn the shortcut (often Enter or a letter key); it saves minutes every hour.", why: "Small speed gains add up." },
      { t: "Project channel", s: "There's an announcement channel and a questions channel on Slack.", weak: "Mute everything.", strong: "Turn on notifications for announcements; search the questions channel before asking.", why: "Rule updates are posted there first." },
      { t: "Interview setup", s: "You have a video interview tomorrow.", weak: "Join at the last minute.", strong: "Test the camera, microphone, light and internet the day before, and keep a backup data plan.", why: "Tech problems shouldn't cost you the job." },
    ],
    tf: [["Learning keyboard shortcuts can speed up your work.", true, "Especially in high-volume tasks."], ["Project channels are optional to read.", false, "Rule changes and answers are posted there."], ["Testing your setup before an interview is wise.", true, "Camera, mic, light and internet."]],
  },
};
