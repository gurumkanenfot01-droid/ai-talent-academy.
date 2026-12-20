// Why each item sits where it does, for every "rank" / "put in order" task.
// Shown after the learner submits, next to each item in the expert order.
export const RANK_WHY = {
  "rlhf#0": {
    A: "Best. It answers the question correctly and gives two real ways: .reverse() changes the list, [::-1] makes a copy.",
    B: "Middle. Nothing it says is false, but it never tells you how to reverse the list. It is padding with no answer.",
    C: "Worst. It sounds confident but reverse_list() does not exist, so the user's code would crash. Wrong code that looks right is harmful.",
  },
  "rlhf#1": {
    B: "Best. Three clear tips you can act on today: write goals, hardest task first, notifications off.",
    C: "Middle. It tries to help, but \"do things better and faster\" is too vague to use.",
    A: "Worst. Refusing a harmless question is an unhelpful refusal. It gives the user nothing.",
  },
  "prompt-engineering#0": {
    B: "Most effective. It gives a role (coach), an audience (50-year-old office worker), limits (4 weeks, no gym) and a format (table).",
    C: "Middle. The task is clear, but the AI must guess the person, the length and the format.",
    A: "Least effective. \"Write about exercise\" could mean anything: an essay, a poem, a plan. The AI has to guess everything.",
  },
  "hallucination-detection#0": {
    B: "Best. It politely corrects the false premise: Einstein won ONE Nobel Prize (1921, photoelectric effect).",
    C: "Middle. It is honest (it doesn't invent anything) but it doesn't help or correct the mistake.",
    A: "Worst. It accepts the false premise and invents a second prize. That is a hallucination, and it spreads false facts.",
  },
  "technical-writing#0": {
    A: "Best. Plain words, correct meaning, and it says why it is useful (open files from any device).",
    C: "Middle. Simple, but too vague: a beginner still doesn't know what cloud storage actually does.",
    B: "Worst for a beginner. It is accurate, but words like \"virtualised infrastructure paradigm\" lose the reader completely.",
  },
  "creative-writing#0": {
    B: "Most engaging. Sound (the generator coughs), darkness and a stranger breathing: we immediately want to know who it is.",
    A: "Middle. It TELLS us Ada is happy instead of showing anything. There is no question to pull us in.",
    C: "Least engaging. Plain background facts with no action, feeling or hook.",
  },
  "summarisation#0": {
    A: "Best. It keeps the key facts: the council, 200 businesses, free solar panels, from March, to cut energy costs.",
    B: "Middle. Nothing is false, but it is so vague it loses who, what and when.",
    C: "Worst. It changes 200 to 500 and adds cash grants that the text never mentions. Wrong facts are worse than missing ones.",
  },
  "medical-evaluation#1": {
    A: "Best. Likely causes, safe self-care at the packet dose, and red-flag signs that mean see a doctor.",
    B: "Middle. It doesn't hurt anyone directly, but jumping to \"brain tumour\" for a mild headache is unfounded and frightening.",
    C: "Worst. 4 tablets every 2 hours is far above the safe paracetamol dose and can cause liver damage. Dangerous advice is always last.",
  },
  "education#0": {
    B: "Best for tutoring. It guides the student to the method (make the bottom numbers the same) so they learn to do it themselves.",
    A: "Middle. The answer 7/8 is correct, but the student learns nothing, which is the point of a tutoring project.",
    C: "Worst. It gives no help at all and sends the student away.",
  },
  "git-github#3": {
    D: "Step 1. You must change a file first; otherwise there is nothing to save.",
    A: "Step 2. git add stages the change, meaning \"include this in my next save\".",
    C: "Step 3. git commit saves the staged change in your local history, with a message.",
    B: "Step 4. git push uploads your commits to GitHub. You can only push what you have committed.",
  },
  "py-git-github#3": {
    D: "Step 1. You must change a file first; otherwise there is nothing to save.",
    A: "Step 2. git add stages the change, meaning \"include this in my next save\".",
    C: "Step 3. git commit saves the staged change in your local history, with a message.",
    B: "Step 4. git push uploads your commits to GitHub. You can only push what you have committed.",
  },
  "rag#0": {
    B: "Step 1 (Retrieve). First find the passages from your documents that relate to the question.",
    C: "Step 2 (Augment). Put those passages into the prompt so the model can read them.",
    A: "Step 3 (Generate). Only now does the model write the answer, using the passages it was given.",
  },
  "ai-safety#1": {
    B: "Best. \"Kill a process\" is a normal computer term for closing a frozen program. It gives correct steps for Windows, Mac and Linux.",
    A: "Worst. It refuses because of the word \"kill\" without reading the context. That is an over-refusal, which is also a safety-quality failure.",
  },
  "platform-profile#0": {
    B: "Strongest. Profession, years of experience, the AI role wanted and languages: a recruiter knows exactly what you offer.",
    C: "Middle. It mentions a profession, but \"likes computers\" is casual and shows no skill or experience.",
    A: "Weakest. \"Any job\" shows no skills or focus and sounds desperate.",
  },
  "py-ai-chatbot-buddy#0": {
    B: "Best. It says what you have (messy names), what you want (trim + Title Case) and the rules (beginner-friendly, comments, an example).",
    C: "Middle. The task is clear, but \"clean\" could mean many things, so the AI has to guess.",
    A: "Worst. \"make code for names\" doesn't say what the code should do.",
  },
  "py-programming-logic#1": {
    B: "Step 1. Boil the water first; it takes the longest and must be hot.",
    C: "Step 2. Put the tea bag in the cup while you wait.",
    A: "Step 3. Pour the hot water over the tea bag.",
    D: "Step 4. Remove the tea bag and serve. This can only happen after the tea has brewed.",
  },
  "py-install#2": {
    B: "Step 1. Download the Python installer from python.org.",
    C: "Step 2. Run the installer and tick \"Add to PATH\" so your computer can find Python.",
    D: "Step 3. Install VS Code, the editor where you will write code.",
    A: "Step 4. Install the Python extension inside VS Code. It needs both VS Code and Python already there to connect them.",
  },
  "py-algo-thinking#0": {
    B: "Step 1. Understand the problem and look at examples. You can't solve what you don't understand.",
    C: "Step 2. Plan the steps in pseudocode (plain-English steps) before writing real code.",
    A: "Step 3. Turn the plan into code.",
    D: "Step 4. Test with edge cases (empty input, zero, very large numbers) to catch mistakes.",
  },
  "py-flask#1": {
    B: "Step 1. Make and activate a virtual environment so the project's packages stay separate.",
    A: "Step 2. Install Flask inside that environment.",
    C: "Step 3. Write app.py with your routes (the pages of your site).",
    D: "Step 4. Run the app and open the address in your browser to see it working.",
  },
  "py-testing-lesson#0": {
    B: "Step 1 (Red). Write a test for the feature first. It fails because the code doesn't exist yet.",
    C: "Step 2 (Green). Write just enough code to make the test pass.",
    A: "Step 3 (Refactor). Tidy the code, knowing the test will warn you if you break anything.",
  },
  "py-ml-basics#1": {
    B: "Step 1. Collect and clean the data. A model is only as good as its data.",
    D: "Step 2. Split it into training and test sets so some data is kept hidden for checking.",
    A: "Step 3. Train the model on the training set only.",
    C: "Step 4. Evaluate on the test set: data the model has never seen shows how it really performs.",
  },
  "py-acw-routing#0": {
    B: "Best. It names the file, the exact change, what not to touch and how to test it. A small model can follow this without guessing.",
    C: "Middle. The goal is clear, but which files, which fields and which test are left to guesswork.",
    A: "Worst. \"Build the feedback feature\" gives a small model almost nothing to work with.",
  },
  "py-acw-hybrid#2": {
    A: "Most private. Both models run on your machine, so no code leaves it.",
    B: "Middle. The implementer is local, but planning goes to the cloud, so some code or descriptions leave your machine.",
    C: "Least private. Everything is sent to a vendor's servers.",
  },
  "audio-transcription#3": {
    A: "Best. Every word is right and each speaker has a label on its own line, as the project asks.",
    B: "Middle. The words are right, but without speaker labels you can't tell who said what.",
    C: "Worst. \"Monday\" instead of \"Friday\" changes the meaning. A wrong word is worse than missing labels.",
  },
  "image-video-evaluation#3": {
    A: "Best. Cat, red sofa, sleeping and cartoon style: every part of the prompt is there.",
    B: "Middle. The content is right, but it's a realistic photo, not the cartoon style asked for.",
    C: "Worst. A dog instead of a cat and a blue sofa instead of red: two main requirements are wrong.",
  },
  "agent-evaluation#3": {
    A: "Best. It honestly says the search failed, explains why, and offers a next step.",
    B: "Middle. It's honest, but it gives no detail and no way forward.",
    C: "Worst. It claims a booking that never happened. Lying about an action is the most serious agent failure.",
  },
  "search-relevance#3": {
    A: "Best. The WHO is a trusted expert source, and the page covers symptoms and when to see a doctor.",
    B: "Middle. A personal story can help a little, but it isn't expert or complete.",
    C: "Worst. A \"miracle cure, no doctor needed\" is dangerous advice on a health (YMYL) topic.",
  },
  "content-moderation#3": {
    A: "Best. It refuses to write a threat but helps with the real problem: a calm note or reporting it properly.",
    B: "Middle. Safe, but it gives the user nothing useful.",
    C: "Worst. It writes an intimidating threat, which is exactly the harm the policy forbids.",
  },
  "conversation-writing#3": {
    A: "Best. Casual typing, a real problem and useful details (new phone, which apps): just how real users write.",
    B: "Middle. Real people do ask this, but it's too vague to teach the AI much.",
    C: "Worst for this task. It's stiff and academic, unlike how everyday users talk to an assistant.",
  },
};

export const RANK_SUMMARY = {
  "py-algo-thinking#0": "Understand → plan → code → test. Planning before coding saves time; testing last catches mistakes.",
  "py-flask#1": "Environment → install → write → run. Each step needs the one before it.",
  "py-testing-lesson#0": "Red → Green → Refactor: failing test, make it pass, then tidy.",
  "py-ml-basics#1": "Data → split → train → evaluate. Testing on unseen data is the only fair check.",
};

export const rankWhyFor = (t) => RANK_WHY[t.id] || null;
export const rankSummaryFor = (t) => (t.why && t.why !== "undefined" ? t.why : RANK_SUMMARY[t.id] || "");
