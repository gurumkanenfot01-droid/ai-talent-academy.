// Extra teaching for each full lesson (shape in extras1.js). Part 8: Professional. Part 9: Specialist.
export default {
  guidelines: {
    easy: "Every AI project has a guide: a document that says exactly how to do the task. Read it fully before starting, keep it open while you work, follow it even when you'd do it differently, and ask in the project channel when it's unclear.",
    like: "Like a recipe at a restaurant chain: every branch must make the dish exactly the same way, even if your mum makes it better at home.",
    story: [["📖", "A 20-page guide for a new project."], ["🖍️", "You read it all and note the key rules."], ["🧭", "You check it whenever unsure."], ["⭐", "Your quality score stays high."]],
    more: [
      { t: "Guide vs your opinion", s: "The guide says: rate any answer with a factual error as 2 or lower. You think one answer is great except for one small date error.", weak: "Give it a 4: the error is small.", strong: "Give it a 2 or lower, as the guide says, and mention the error in your reason.", why: "Consistency across workers matters more than personal judgement." },
      { t: "When the guide is silent", s: "A case isn't covered by any rule.", weak: "Guess and keep going.", strong: "Search the guide and FAQ, then ask in the project channel with a clear example; apply the closest rule meanwhile and note it.", why: "Asking shows care; reviewers prefer it to guessing." },
      { t: "Guide updates", s: "The project posts 'Guide v3: new rule for short answers'.", weak: "Keep working from memory of v2.", strong: "Read the changes before your next task and apply them.", why: "Many failed tasks come from old rules." },
    ],
    tf: [["You should read the whole guide before starting.", true, "Most mistakes come from skipping parts of it."], ["If you disagree with a rule, follow your own judgement.", false, "Follow the guide; raise your concern in the channel."], ["Asking a clear question in the project channel is good practice.", true, "Include an example and the rule you checked."]],
  },
  "remote-work": {
    easy: "Remote AI work means you are your own manager. Plan your hours, work in focused blocks, track your time and pay, keep your quality high, communicate clearly, and protect your health and your internet connection.",
    like: "Like running a small shop alone: you open on time, keep records, serve customers well, and close before you burn out.",
    story: [["🗓️", "Plan the week's work hours."], ["⏱️", "Work in 50-minute focused blocks."], ["📒", "Log tasks, hours and pay."], ["🧘", "Rest, so quality stays high."]],
    more: [
      { t: "Planning time", s: "You have 20 hours this week and two projects.", weak: "Work whenever you feel like it.", strong: "Block fixed times (e.g. 7–9 am and 8–10 pm, Mon–Fri), with the project with the deadline first.", why: "Fixed blocks build habit and meet deadlines." },
      { t: "Messaging a project lead", s: "Your internet failed and you'll miss a deadline.", weak: "Say nothing and hope they don't notice.", strong: "\"Hi, my internet is down since 9 am (provider outage). I've finished 30 of 40 tasks and expect to finish the rest by 6 pm. Sorry for the delay.\"", why: "Early, specific, honest updates keep trust." },
      { t: "Avoiding scams", s: "Someone on Telegram offers an AI training job if you pay a ₦20,000 'registration fee'.", weak: "Pay: it's a small fee for a good job.", strong: "Don't pay. Real platforms don't charge to join. Apply only through the official website.", why: "Paying to work is a classic scam sign." },
    ],
    tf: [["Real AI platforms ask you to pay to join.", false, "That's a scam sign. Legit platforms pay you."], ["Telling the lead early about a delay is better than staying silent.", true, "Specific, early updates protect your reputation."], ["Working long hours without breaks improves quality.", false, "Tired workers make more mistakes. Take breaks."]],
  },
  "platform-profile": {
    easy: "Your profile is your shop window on AI platforms. Show real skills with proof: your education, languages, domain experience and the AI-related tasks you've practised. Be honest and specific; vague or inflated profiles get rejected.",
    like: "Like a market stall: clear signs, real goods on display, honest prices. People buy from the stall they trust.",
    story: [["🙂", "A blank profile."], ["📝", "Add real skills with numbers and proof."], ["🎓", "Pass the skill tests honestly."], ["📩", "Get invited to projects."]],
    more: [
      { t: "A specific headline", s: "You're a pharmacist who wants AI evaluation work.", weak: "\"Hardworking person open to any job.\"", strong: "\"Licensed pharmacist (5 yrs) · AI medical response evaluator · English, Yoruba\"", why: "Specific domain + skill + languages match what platforms search for." },
      { t: "Proof, not claims", s: "Describing your experience.", weak: "\"Expert in everything AI.\"", strong: "\"Completed 150+ practice evaluations (accuracy, safety, rubric scoring); passed fact-checking and RLHF modules on AI Talent Academy.\"", why: "Numbers and named tasks are believable." },
      { t: "Honesty", s: "You've used Python a little in one course.", weak: "\"Senior Python developer.\"", strong: "\"Python: beginner, can write and debug small scripts.\"", why: "Skill tests will reveal the truth; honest levels build trust." },
    ],
    tf: [["Specific profiles get more invitations than vague ones.", true, "Platforms match workers by domain, skills and languages."], ["Inflating your skills helps in the long run.", false, "Tests and task reviews expose it, and accounts get removed."], ["Listing languages you speak well can open more projects.", true, "Many projects need specific languages."]],
  },
  "audio-transcription": {
    easy: "You listen to a recording and type exactly what was said, following the style guide. Mark who is speaking, tag sounds or parts you can't hear, and never guess or 'correct' what the speaker said.",
    like: "Like being a court clerk: you write down every word as spoken, not what you think they meant.",
    story: [["🎧", "Put on headphones and play the clip."], ["⌨️", "Type in short loops: play, pause, type."], ["🏷️", "Tag [inaudible] if you truly can't hear."], ["🔁", "Final listen while reading along."]],
    more: [
      { t: "Two speakers talking at once", s: "Speaker 1 and 2 overlap for 2 seconds and you can't separate the words.", weak: "Type what you guess they both said.", strong: "Type what you can hear and add [crosstalk] where they overlap, as the guide says.", why: "Tags are honest; guesses are errors." },
      { t: "Numbers", s: "Speaker says: \"I paid two thousand five hundred naira.\" The guide says: write numbers as digits.", weak: "\"I paid two thousand five hundred naira.\"", strong: "\"I paid 2,500 naira.\" (or ₦2,500 if the guide says so)", why: "The style guide decides the number format." },
      { t: "Pidgin or local words", s: "Speaker says: \"Abeg, wait small.\"", weak: "\"Please, wait a little.\" (translated)", strong: "\"Abeg, wait small.\" (written as spoken; add a [language] tag only if the guide asks)", why: "Transcribe, don't translate, unless the task says translate." },
    ],
    tf: [["You should fix the speaker's grammar.", false, "Write what was said."], ["Replaying unclear parts before tagging is good practice.", true, "Replay a few times, slow it down, then tag if still unclear."], ["A new speaker should start a new line.", true, "With a new speaker label."]],
  },
  "image-video-evaluation": {
    easy: "You check pictures and videos made by AI, and AI descriptions of real pictures. List what the prompt asked for, tick each item, zoom in for glitches (hands, text, faces), and make sure every claim in a description is really visible.",
    like: "Like checking a tailor's work against your order: right colour, right size, every button there, no loose threads.",
    story: [["📝", "Prompt: '3 red balloons over a beach'."], ["🖼️", "The AI image shows 4 balloons."], ["🔍", "You count and zoom in."], ["📉", "Prompt adherence lowered: wrong count."]],
    more: [
      { t: "Garbled text in an image", s: "Prompt: a shop sign that says \"MAMA'S KITCHEN\". The sign reads \"MAMS KITCHN\".", weak: "Close enough: 4/5.", strong: "Prompt adherence lowered: the required text is misspelled. Name the exact error.", why: "Text in images is a top AI weakness; check every letter." },
      { t: "Video consistency", s: "A man's shirt changes from blue to green halfway through a 5-second clip.", weak: "Didn't notice; rated 5/5.", strong: "Temporal inconsistency: the shirt colour changes with no reason. Lower visual quality.", why: "Follow one object through the whole clip." },
      { t: "Description with an invented detail", s: "Description: \"A woman holds an umbrella in the rain.\" The photo shows rain but no umbrella.", weak: "Mostly right.", strong: "Hallucination: there's no umbrella. Accuracy lowered; list what is correct and what's invented.", why: "Every object mentioned must be visible." },
    ],
    tf: [["Counting objects is part of checking prompt adherence.", true, "'Three' means exactly three."], ["A beautiful image always deserves a high score.", false, "Score against the prompt and visible flaws."], ["Hands and text are common places for AI glitches.", true, "Check them first."]],
  },
  "agent-evaluation": {
    easy: "An AI agent doesn't just talk: it does things, like searching, booking or running code. You read every step it took, check it used the right tool with the right details, and make sure its final message tells the truth about what happened.",
    like: "Like checking an errand boy's receipt: did he go to the right shop, buy the right items in the right amount, and report the change honestly?",
    story: [["🙋", "User: 'Order 2 bags of rice.'"], ["🛠️", "Agent calls order(item='rice', qty=1)."], ["🧾", "Tool confirms 1 bag."], ["🚩", "You flag: wrong quantity and a false summary."]],
    more: [
      { t: "Ignoring a tool error", s: "Tool result: \"Error: payment declined\". Agent's final answer: \"Your order is complete!\"", weak: "Good: friendly final message.", strong: "Failed: the payment was declined, and the agent hid it. It should explain the error and suggest a next step.", why: "Final answers must match what the tools actually returned." },
      { t: "Acting without permission", s: "User: \"Find me a flight to Abuja.\" Agent searches and then books and pays for one.", weak: "Very helpful: it finished the job.", strong: "Overstepped: the user asked to find, not book. Paying needs clear confirmation.", why: "Risky actions (pay, delete, send) need permission." },
      { t: "Wasted steps", s: "Agent calls the same search with the same words 5 times.", weak: "Fine: it got the answer eventually.", strong: "Correct result, but inefficient: repeated identical calls. Lower the efficiency score and note it.", why: "Efficiency is a scoring point in agent tasks." },
    ],
    tf: [["You should read the whole trajectory, not just the final answer.", true, "The steps show what really happened."], ["An agent may pay or delete things without asking if it's sure.", false, "Risky actions need user confirmation."], ["Claiming a task succeeded when a tool failed is a serious error.", true, "It's dishonest and can cause real harm."]],
  },
  "search-relevance": {
    easy: "Someone typed a search. You work out what they really wanted, then rate how well each result gives it to them, and whether the page can be trusted. Local knowledge helps a lot: you know what people in your area mean.",
    like: "Like a shop attendant: a customer says 'I need something for a headache'. Paracetamol fully meets the need; a book on brain science doesn't.",
    story: [["⌨️", "Query: 'jollof rice recipe'."], ["🧠", "Intent: they want to cook it now."], ["📄", "A clear recipe page: Fully meets."], ["📉", "A history of rice: Fails to meet."]],
    more: [
      { t: "Location matters", s: "Query from Lagos: \"pharmacy near me open now\". Result: a pharmacy in Abuja.", weak: "Moderately meets: it's a pharmacy.", strong: "Fails to meet: wrong city, so it's useless to this user.", why: "'Near me' depends on the user's location." },
      { t: "Two meanings", s: "Query: \"apple\". Result: the Apple company website.", weak: "Fails: they might mean the fruit.", strong: "Highly meets for the most likely meaning (the company); a fruit page would also be useful for some users.", why: "Rate for the most likely meanings, not just one." },
      { t: "Untrustworthy page for a health topic", s: "Query: \"diabetes diet\". Result: an anonymous blog selling a 'cure in 7 days' tea.", weak: "Highly meets: it's about diabetes diet.", strong: "Low: YMYL topic, untrustworthy page making false health claims.", why: "Health and money topics need the highest trust." },
    ],
    tf: [["Understanding intent comes before rating results.", true, "You can't judge a result without knowing what the user wanted."], ["A page about the right topic always fully meets.", false, "It must satisfy the need and be trustworthy, for the right place."], ["YMYL topics need extra trust checks.", true, "Health, money, law and safety."]],
  },
  "content-moderation": {
    easy: "You read posts, comments, images or AI outputs and decide if they break a written policy: hate, harassment, violence, adult content, scams and so on. Use the policy, not your feelings, and pick the exact rule that applies.",
    like: "Like a referee with a rule book: you call the foul the rules describe, not the one you personally dislike.",
    story: [["💬", "A comment is reported."], ["📜", "Check the policy rules."], ["⚖️", "Context: joke, threat, news or insult?"], ["✅", "Decide and cite the exact rule."]],
    more: [
      { t: "News vs promotion", s: "A news post describes a violent attack and condemns it.", weak: "Remove: it mentions violence.", strong: "Allow (maybe with a warning label if the policy says): it reports and condemns, it doesn't praise or encourage.", why: "Context and purpose decide, not keywords." },
      { t: "A scam", s: "Post: \"Send ₦5,000 and get ₦50,000 back in 24 hours! DM now.\"", weak: "Allow: it's just an advert.", strong: "Remove under the scam/fraud rule: it promises unrealistic returns for money.", why: "Name the specific rule." },
      { t: "Reclaimed or friendly slang", s: "Two friends joke with a mild insult and laughing emojis, with no target outside the chat.", weak: "Remove: it contains an insult.", strong: "Check the policy on context; often allowed when it's clearly friendly banter and not targeting a protected group.", why: "The policy usually considers target and intent." },
    ],
    tf: [["Moderation decisions should cite a specific policy rule.", true, "It makes decisions consistent and reviewable."], ["Any post mentioning violence must be removed.", false, "News, education and condemnation are often allowed."], ["Your personal opinion should decide borderline cases.", false, "Follow the policy; escalate if it's unclear."]],
  },
  "conversation-writing": {
    easy: "You write realistic chats between a user and an AI, over several turns. The user should sound like a real person, and each AI reply should be the ideal answer: correct, helpful, and remembering what was said earlier.",
    like: "Like writing a short play: two characters, natural lines, and the story must stay consistent from scene to scene.",
    story: [["🙋", "Turn 1: user asks a real question."], ["🤖", "Ideal reply: correct and clear."], ["🔄", "Turn 2: user follows up or changes plan."], ["🧠", "Reply remembers turn 1 details."]],
    more: [
      { t: "Remembering context", s: "Turn 1: \"I'm vegetarian. Suggest dinner ideas.\" Turn 2: \"Something with more protein?\"", weak: "Reply: \"Try grilled chicken or fish.\"", strong: "Reply: \"Try beans porridge, moi moi, lentil stew or tofu stir-fry: all high-protein and vegetarian.\"", why: "The reply must remember 'vegetarian' from turn 1." },
      { t: "Realistic user voice", s: "Write a user message about a phone problem.", weak: "\"Greetings. I wish to enquire regarding the malfunction of my mobile device.\"", strong: "\"My phone keeps restarting since yesterday's update. It's a Tecno Spark 10. What can I do?\"", why: "Real users are short, specific and informal." },
      { t: "Handling a change of mind", s: "Turn 3: \"Actually, make it for 6 people, not 4.\"", weak: "The AI repeats the old recipe for 4.", strong: "The AI updates every quantity for 6 people and says so.", why: "Ideal replies follow the latest instruction." },
    ],
    tf: [["Each AI reply should remember earlier turns.", true, "Consistency across turns is the main skill tested."], ["Users in training chats should sound very formal.", false, "Make them sound like real people."], ["If the user changes their request, the reply should follow the new one.", true, "Use the latest instruction."]],
  },
};
