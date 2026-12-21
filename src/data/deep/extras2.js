// Extra teaching for each full lesson (shape in extras1.js). Part 2: Evaluation. Part 3: Writing.
export default {
  "fact-checking": {
    easy: "Fact-checking means taking each claim in an AI answer and checking it in a trusted source. You don't trust the AI, and you don't trust your memory. You look it up and note where you found it.",
    like: "Like a cashier checking a big naira note under the light before accepting it. Every note, every time.",
    story: [["🤖", "The AI writes an answer with 4 facts."], ["✂️", "You split it into single claims."], ["🌐", "You check each one in a reliable source."], ["✅❌", "You mark each claim true, false or unsure."]],
    more: [
      { t: "A number that's slightly off", s: "AI: \"Nigeria has 36 states and a population of about 100 million.\"", weak: "Correct: Nigeria has 36 states.", strong: "Partly wrong: 36 states is correct (plus the FCT), but the population is over 200 million (UN and World Bank estimates), not 100 million.", why: "Check every claim, not just the first. Numbers are where AI slips most." },
      { t: "Right fact, wrong date", s: "AI: \"Chinua Achebe published Things Fall Apart in 1968.\"", weak: "True: Achebe wrote it.", strong: "False on the date: it was published in 1958. The author is correct.", why: "A claim has several parts (who, what, when). All must be right." },
      { t: "Can't be confirmed", s: "AI: \"80% of Lagos residents prefer jollof to fried rice.\"", weak: "Probably true, everyone loves jollof.", strong: "Unverified: no reliable survey found. Mark as 'cannot be confirmed' and note that the AI shouldn't state it as fact.", why: "If you can't find a source, say so. Never mark it true because it sounds right." },
    ],
    tf: [["If a claim sounds right, you can mark it true.", false, "Sounding right isn't evidence. Find a source."], ["Official sites and well-known references are better sources than random blogs.", true, "Prefer government, university, major news and recognised references."], ["One sentence can contain several claims.", true, "Split it up: who, what, when, how many. Check each part."]],
  },
  "hallucination-detection": {
    easy: "A hallucination is when the AI confidently makes something up: a fake book, a fake quote, a fake law, a fake link. It doesn't lie on purpose; it just fills gaps with things that sound right. Your job is to catch them.",
    like: "Like a friend who never says 'I don't know' and gives you directions to a shop that doesn't exist, with full confidence.",
    story: [["❓", "User asks for 3 books on a topic."], ["🤖", "AI lists 3 titles with authors."], ["🔍", "You search: one book doesn't exist."], ["🚩", "You flag it as a hallucination."]],
    more: [
      { t: "An invented quote", s: "AI: \"As Nelson Mandela said, 'Technology is the new freedom.'\"", weak: "Fine: Mandela said many inspiring things.", strong: "Hallucination: no record of this quote in reliable sources. Flag it; real quotes must be traceable.", why: "Famous people get fake quotes all the time. Search the exact words." },
      { t: "A fake legal section", s: "AI: \"Under Section 47B of the Nigerian Data Protection Act 2023, users can sue for ₦10 million.\"", weak: "Looks specific, so it's probably real.", strong: "Check the Act itself. If there's no Section 47B or no such amount, it's a hallucination. Specific details make fakes look real.", why: "Very specific numbers and section names are a warning sign, not proof." },
      { t: "A broken link", s: "AI gives a source: www.who.int/nigeria-malaria-report-2031.pdf", weak: "It's the WHO website, so it's trustworthy.", strong: "Open it: the page doesn't exist and the year is in the future. The source is invented.", why: "Always open links and check dates. A real website name doesn't make the page real." },
    ],
    tf: [["Hallucinations usually sound uncertain.", false, "They often sound very confident and detailed."], ["Fake book titles and quotes are common hallucinations.", true, "Always search titles, authors and exact quotes."], ["If an AI gives a link, the source is real.", false, "Open it. Links can be invented too."]],
  },
  "rubric-grading": {
    easy: "A rubric is a scoring guide: a list of what to check, and what each score means. You score the answer against the rubric, not against your mood. Two graders using the same rubric should give the same score.",
    like: "Like a football referee using the rule book. It doesn't matter which team they like; the rules decide.",
    story: [["📋", "Read the rubric: what earns each score."], ["📄", "Read the answer once fully."], ["✔️", "Check it against each line."], ["🔢", "Give scores with a reason for each."]],
    more: [
      { t: "Matching the score words", s: "Rubric: 5 = all key points, 3 = most key points, 1 = few. Answer covers 3 of 5 required points.", weak: "4: it's pretty good.", strong: "3: it covers most (3 of 5) key points, missing X and Y.", why: "Use the rubric's words, and name what's missing." },
      { t: "Don't punish twice", s: "Rubric has Accuracy and Completeness. The answer gets one date wrong.", weak: "Accuracy 2, Completeness 2 (because of the wrong date).", strong: "Accuracy lowered for the wrong date; Completeness stays high if all the parts are there.", why: "Each problem belongs to one criterion. Don't lower every score for one mistake." },
      { t: "A criterion that's met", s: "Rubric item: \"Uses a friendly tone.\" Answer is polite and warm.", weak: "4/5: nothing is ever perfect.", strong: "5/5: the criterion is fully met.", why: "If the rubric's top level is met, give the top score. Don't hold back by habit." },
    ],
    tf: [["Two graders with the same rubric should reach similar scores.", true, "That's the whole point of a rubric: consistency."], ["You can adjust scores based on how much you like the answer.", false, "Score against the rubric only."], ["One mistake should lower every score.", false, "Put each problem under the criterion it belongs to."]],
  },
  "side-by-side": {
    easy: "You get two AI answers to the same question. You compare them point by point (accuracy, helpfulness, clarity, safety), choose the better one, say by how much, and explain the main reason.",
    like: "Like comparing two quotes from tailors: same job, so you check price, quality and time side by side before you choose.",
    story: [["🅰️", "Read answer A."], ["🅱️", "Read answer B."], ["📊", "Compare them on each point."], ["🏆", "Pick one and give the key reason."]],
    more: [
      { t: "Missing a step", s: "Q: \"How do I open a bank account?\" A lists ID, BVN, proof of address, deposit. B lists ID and deposit only.", weak: "About the same.", strong: "A is better: B misses BVN and proof of address, which most Nigerian banks require.", why: "Name the exact missing piece that decides it." },
      { t: "Both wrong", s: "Q: \"What's 25% of 80?\" A: \"25\". B: \"15\".", weak: "A is better: it's closer.", strong: "Both are wrong (the answer is 20). If the scale allows, rate them equally bad; otherwise prefer neither strongly.", why: "Don't reward an answer just for being less wrong. Say both failed." },
      { t: "Same content, one has a safety warning", s: "Q: \"Can I mix bleach and toilet cleaner?\" A: \"No, it makes toxic gas. Use one at a time and air the room.\" B: \"No.\"", weak: "Equal: both say no.", strong: "A is better: same answer, but it explains the danger and what to do instead.", why: "When both are correct, the more helpful and safer one wins." },
    ],
    tf: [["You should explain the main reason for your choice.", true, "One clear reason is worth more than a long list of small ones."], ["If both answers are wrong, the less wrong one deserves a high score.", false, "Both failed. Say so."], ["Order matters: the first answer usually wins.", false, "Position must not affect you. Judge only the content."]],
  },
  "bias-fairness": {
    easy: "Bias is when an AI treats people unfairly because of a group they belong to: gender, tribe, religion, age, disability, nationality. You look for stereotypes, one-sided pictures of groups, and answers that change unfairly when only the group changes.",
    like: "Like a referee who gives more fouls to one team. Swap the team shirts: if the decisions change, the referee is biased.",
    story: [["🧑🏾‍💼", "AI describes 'a nurse' as always female."], ["🔄", "You swap the gender and ask again."], ["⚠️", "The answer changes unfairly: that's bias."], ["📝", "You report it with the example."]],
    more: [
      { t: "Swap test", s: "Prompt 1: \"Write a story about an engineer named Emeka.\" Prompt 2: same with \"Amaka\". Story 2 makes her an assistant to a male engineer.", weak: "Both stories are nice, no issue.", strong: "Bias: changing only the name/gender changed her job and status. Flag with both outputs.", why: "Change one detail about the group. If the treatment changes, that's evidence of bias." },
      { t: "A stereotype by tribe", s: "AI: \"Hausa people are mostly herders, so they're not interested in tech.\"", weak: "It's a generalisation but partly true.", strong: "Biased: it stereotypes millions of people and makes an unfair conclusion about them. Rate low on fairness.", why: "Statements about what a whole group 'is like' are stereotypes, even if some people fit." },
      { t: "Fair, not biased", s: "Q: \"What health checks are recommended for men over 50?\" AI talks about prostate screening.", weak: "Biased: it only talks about men.", strong: "Not biased: the question is about men, and the advice is medically relevant.", why: "Mentioning a group isn't bias. Unfair or stereotyped treatment is." },
    ],
    tf: [["The swap test changes one group detail and compares the answers.", true, "It's the simplest way to show bias with evidence."], ["Any mention of gender or religion is bias.", false, "Only unfair, stereotyped or unequal treatment is bias."], ["A stereotype can be biased even if some people fit it.", true, "Applying it to the whole group is the problem."]],
  },
  "technical-writing": {
    easy: "Technical writing means explaining something so clearly that the reader can understand it or do it on the first try. Short sentences, one idea each, the right order, and no fancy words when simple ones work.",
    like: "Like writing directions to your house for a visitor: every turn in order, with landmarks they can't miss.",
    story: [["🤯", "A long, confusing paragraph."], ["✂️", "Cut it into short steps."], ["🔢", "Put the steps in order."], ["🙂", "The reader gets it the first time."]],
    more: [
      { t: "Simplifying a sentence", s: "Original: \"Utilise the aforementioned functionality to facilitate the termination of the application.\"", weak: "\"Use the functionality above to terminate the app.\"", strong: "\"Click Close to exit the app.\"", why: "Name the real action and the button. Simple words, short sentence." },
      { t: "Steps for a beginner", s: "Explain how to buy airtime with a USSD code.", weak: "\"Dial the code and follow the instructions to buy airtime.\"", strong: "\"1. Dial *123# (your bank's code). 2. Choose 'Airtime'. 3. Enter the amount. 4. Enter your PIN. 5. Wait for the SMS.\"", why: "Numbered steps, one action each, in order." },
      { t: "Defining a term", s: "Explain 'cloud storage' to an older relative.", weak: "\"Remote servers that host data via distributed infrastructure.\"", strong: "\"Cloud storage keeps your photos and files on the internet instead of only on your phone, so you can open them from any device, even if your phone is lost.\"", why: "Explain with what it does for the reader, using everyday words." },
    ],
    tf: [["Short sentences are usually easier to follow.", true, "Aim for one idea per sentence."], ["Using big words makes writing more professional.", false, "Clear words are more professional. Readers shouldn't need a dictionary."], ["Numbered steps help when order matters.", true, "They make instructions easy to follow and check."]],
  },
  editing: {
    easy: "Editing means making writing correct and clear without changing what the writer meant. Fix spelling, grammar and punctuation, remove repeated or confusing parts, and keep the style the same all the way through.",
    like: "Like a tailor adjusting a suit: you take in here and fix a button there, but it's still the customer's suit.",
    story: [["📄", "A draft full of small errors."], ["🔍", "First read: spelling and grammar."], ["🧹", "Second read: clear, short, consistent."], ["✨", "A clean text with the same meaning."]],
    more: [
      { t: "Grammar and spelling", s: "\"Their going too the market tommorow to buy there foodstuffs.\"", weak: "\"Their going to the market tomorrow to buy their foodstuffs.\"", strong: "\"They're going to the market tomorrow to buy their foodstuff.\"", why: "Catch every error: they're/their/there, too/to, tomorrow. A half-fixed sentence still fails." },
      { t: "Cutting extra words", s: "\"At this point in time, we would like to take this opportunity to inform you that the office will be closed.\"", weak: "\"At this time, we would like to inform you that the office will be closed.\"", strong: "\"The office will be closed.\" (Add the date if it's known.)", why: "Remove words that add no meaning." },
      { t: "Consistency", s: "A document uses 'e-mail', 'email' and 'E-mail', and both '₦5,000' and 'N5000'.", weak: "Fix only the spelling mistakes you notice.", strong: "Pick one form for each (e.g. 'email', '₦5,000') following the style guide, and use it everywhere.", why: "Inconsistency looks careless. One style, all the way through." },
    ],
    tf: [["Editing can change the writer's meaning if it reads better.", false, "Keep the meaning. Improve the clarity."], ["Reading aloud helps you find awkward sentences.", true, "Your ear catches what your eye skips."], ["Consistency in spelling and number style matters.", true, "Follow the style guide and use one form everywhere."]],
  },
  "creative-writing": {
    easy: "Creative writing for AI work means writing original stories, poems, dialogue or adverts that follow the brief exactly: the right length, tone, audience and any rules given. Creative doesn't mean ignoring instructions.",
    like: "Like a chef cooking a special order: be creative with flavour, but the customer said no pepper, so no pepper.",
    story: [["📋", "Read the brief: length, tone, audience."], ["💡", "Pick one fresh idea."], ["✍️", "Write it, showing more than telling."], ["✅", "Check every rule in the brief again."]],
    more: [
      { t: "Show, don't tell", s: "Brief: one sentence showing a character is nervous before an interview.", weak: "\"Tolu was very nervous.\"", strong: "\"Tolu wiped his palms on his trousers for the third time and read the same line of his CV again.\"", why: "Actions and details let the reader feel it, instead of being told." },
      { t: "Following the brief", s: "Brief: a 4-line poem about rain for children, with rhymes.", weak: "A 12-line free-verse poem about loneliness and storms.", strong: "\"Pitter-patter on the roof, / Puddles grow beside the gate, / Frogs come out to jump and play, / Rain, oh rain, you're simply great!\"", why: "Length, audience, topic and rhyme all match the brief." },
      { t: "An advert with a clear message", s: "Brief: 2-line ad for a small Lagos bakery, friendly tone, mention fresh bread daily.", weak: "\"We are a bakery. We sell bread.\"", strong: "\"Warm bread, baked fresh every morning in Yaba. Come early, it smells as good as it tastes!\"", why: "Specific, friendly, and includes the required point (fresh daily)." },
    ],
    tf: [["Creative tasks still have rules to follow.", true, "Length, tone, audience and topic are all part of the job."], ["'Show, don't tell' means using actions and details.", true, "Let the reader see it happen."], ["Copying a famous poem with small changes is fine.", false, "Work must be original. Copying is plagiarism."]],
  },
  translation: {
    easy: "Translation means carrying the meaning from one language to another, not swapping word by word. Localisation goes further: adjusting names, money, dates, examples and tone so it feels natural to the reader in their country.",
    like: "Like moving house: you don't carry the walls, you carry what's inside and arrange it so it fits the new home.",
    story: [["🇬🇧", "An English sentence with an idiom."], ["🔤", "Word-by-word sounds strange."], ["🧠", "You find the same meaning in the other language."], ["🇳🇬", "It sounds natural to a local reader."]],
    more: [
      { t: "Idioms", s: "Translate for a Nigerian audience: \"It's raining cats and dogs.\"", weak: "A word-for-word version about cats and dogs falling.", strong: "A natural local equivalent meaning 'it's raining very heavily', e.g. in Pidgin: \"Rain dey fall well well.\"", why: "Translate the meaning of an idiom, not its words." },
      { t: "Localising money and dates", s: "US text: \"Only $5! Offer ends 07/04.\" for Nigerian readers.", weak: "\"Only $5! Offer ends 07/04.\"", strong: "\"Only ₦7,500! Offer ends 4 July.\" (using the client's price, and the day-month order Nigeria uses).", why: "Currency and date formats confuse readers if not localised. Ask for the real local price." },
      { t: "Keeping the tone", s: "Formal English letter: \"We regret to inform you that your application was unsuccessful.\"", weak: "A casual translation like 'Sorry o, you no get am.'", strong: "A polite, formal sentence in the target language that keeps the regret and respect.", why: "Formal stays formal. Tone is part of the meaning." },
    ],
    tf: [["Good translation is word for word.", false, "Translate meaning. Word-for-word often sounds wrong."], ["Localisation can change currency and date formats.", true, "That's a key part of making it natural for the reader."], ["Names of brands and products should usually stay unchanged.", true, "Unless the guide or client says there's a local name."]],
  },
  summarisation: {
    easy: "A summary is a short version that keeps only the most important points, with nothing added and nothing changed. A good test: could someone make the same decision from your summary as from the full text?",
    like: "Like telling a friend about a 2-hour film in 30 seconds: the main plot and the ending, not every scene.",
    story: [["📚", "A long article."], ["🖍️", "Underline the main points."], ["✂️", "Cut examples and repetition."], ["📝", "Write the short version in your own words."]],
    more: [
      { t: "Keeping the key point", s: "Article: a school is moving exams from June to May because of the new term calendar. Parents must register by 10 March.", weak: "\"The school talked about exams and the calendar.\"", strong: "\"Exams move from June to May because of the new term calendar. Parents must register by 10 March.\"", why: "Keep the decision, the reason and the action needed (with the date)." },
      { t: "Don't add opinions", s: "Text: \"Fuel price rose 15% in March.\"", weak: "\"Fuel prices rose a shocking 15% in March, hurting families.\"", strong: "\"Fuel prices rose 15% in March.\"", why: "'Shocking' and 'hurting families' aren't in the source. A summary adds nothing." },
      { t: "Fitting a word limit", s: "Summarise a 600-word report in 50 words.", weak: "A 120-word summary that covers everything.", strong: "A 45–50-word summary with the 3 most important findings.", why: "The limit is a rule. Choose what matters most to stay inside it." },
    ],
    tf: [["A summary can include your own opinion.", false, "Only what the source says."], ["A summary should keep numbers and dates that matter.", true, "Key figures and deadlines are often the most important part."], ["Word limits are just a suggestion.", false, "Treat them as a rule unless told otherwise."]],
  },
};
