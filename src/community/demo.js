// Example community used in demo mode (no Supabase keys). Everyone here is made up.
const day = 86400000;
const ago = (d, h = 0) => new Date(Date.now() - d * day - h * 3600000).toISOString();
function at(daysAhead, hour, minute = 0) {
  const d = new Date(Date.now() + daysAhead * day);
  d.setHours(hour, minute, 0, 0);
  return d.toISOString();
}

export function seed() {
  const members = [
    { id: "m-team", full_name: "Academy Team", role: "teacher", bio: "We run the live classes and answer questions.", created_at: ago(120), base: 40 },
    { id: "m-amara", full_name: "Amara O.", role: "student", bio: "Registered nurse moving into medical AI evaluation.", created_at: ago(60), base: 212 },
    { id: "m-kofi", full_name: "Kofi M.", role: "student", bio: "Python developer. Reviewing AI-written code.", created_at: ago(45), base: 154 },
    { id: "m-priya", full_name: "Priya S.", role: "student", bio: "Linguist: Hindi, English, Tamil. Rating chatbot answers.", created_at: ago(38), base: 96 },
    { id: "m-mateo", full_name: "Mateo R.", role: "student", bio: "Teacher by day, data annotator by night.", created_at: ago(20), base: 41 },
    { id: "m-lin", full_name: "Lin W.", role: "student", bio: "Finance analyst, learning prompt evaluation.", created_at: ago(9), base: 18 },
    { id: "m-david", full_name: "David A.", role: "student", bio: "Just started. Here to learn.", created_at: ago(2), base: 3 },
  ];
  const posts = [
    { id: "p-welcome", author_id: "m-team", category: "announcements", pinned: true, created_at: ago(28), title: "Welcome! Start here 👋",
      body: "Welcome to the community. Three things to do first:\n\n1. Open Classroom → Start Here and tick off each step.\n2. Introduce yourself in the Introductions category: your background and the AI role you want.\n3. Add the weekly live Q&A from the Calendar to your own calendar.\n\nBe kind, be specific, and never share a real platform's confidential task content here." },
    { id: "p-rules", author_id: "m-team", category: "announcements", pinned: true, created_at: ago(29), title: "Community rules",
      body: "• Help each other: answer questions and share what worked.\n• No sharing of confidential project material from any platform (screenshots of real tasks, guidelines marked confidential, client names).\n• No selling accounts, no 'task sharing'. That gets people banned from platforms.\n• Keep it friendly. Disagree with ideas, not people." },
    { id: "p-win1", author_id: "m-amara", category: "wins", created_at: ago(1, 3), title: "Passed my first medical evaluation assessment! 🎉",
      body: "The Practice section's hard preference tasks helped a lot. The trick for me was writing the justification as: which response is better → the main reason → one concrete example from the text. Keep going everyone!" },
    { id: "p-q1", author_id: "m-lin", category: "questions", created_at: ago(0, 5), title: "How long should my written justification be?",
      body: "In the preference tasks there's a minimum of 100 characters. Is longer always better, or do reviewers prefer short and clear?" },
    { id: "p-intro1", author_id: "m-david", category: "introductions", created_at: ago(2), title: "Hi from Lagos",
      body: "I'm David, I have a background in accounting. I'd like to become an AI evaluator for finance tasks. Just finished Module 1." },
    { id: "p-gen1", author_id: "m-kofi", category: "general", created_at: ago(3), title: "Tip: run the code before you rate it",
      body: "When a task asks you to judge AI-written code, paste it into the Python lessons' editor and run it. Half the 'obviously correct' answers I see have an off-by-one error." },
    { id: "p-intro2", author_id: "m-priya", category: "introductions", created_at: ago(8), title: "Linguist joining 👋",
      body: "Hi all, I'm Priya. I speak Hindi, English and Tamil and I'm interested in multilingual evaluation work. Happy to help anyone with translation-quality questions." },
  ];
  const comments = [
    { id: "c1", post_id: "p-q1", author_id: "m-team", created_at: ago(0, 4), body: "Short and clear wins. Aim for 2-4 sentences: your choice, the main reason, and one specific example. Reviewers skim hundreds of these; padding hurts." },
    { id: "c2", post_id: "p-q1", author_id: "m-amara", created_at: ago(0, 3), body: "Agree. Quote the exact part of the response you're talking about. It makes the reason easy to check." },
    { id: "c3", post_id: "p-win1", author_id: "m-priya", created_at: ago(1, 1), body: "Congratulations Amara! 🎉" },
    { id: "c4", post_id: "p-intro1", author_id: "m-mateo", created_at: ago(1, 20), body: "Welcome David! Finance evaluators are in demand." },
  ];
  const likes = [
    ["p-welcome", "m-amara"], ["p-welcome", "m-kofi"], ["p-welcome", "m-priya"], ["p-welcome", "m-mateo"],
    ["p-win1", "m-team"], ["p-win1", "m-kofi"], ["p-win1", "m-priya"], ["p-win1", "m-lin"], ["p-win1", "m-mateo"],
    ["p-gen1", "m-amara"], ["p-gen1", "m-lin"], ["p-q1", "m-david"], ["p-intro2", "m-team"],
  ].map(([post_id, user_id]) => ({ post_id, user_id }));
  const events = [
    { id: "e-qa", title: "Weekly live Q&A", starts_at: at(2, 18), duration_min: 60, repeat_weeks: 12, link: "",
      description: "Bring your questions about lessons, practice tasks and platform applications. Replays go in Classroom." },
    { id: "e-pref", title: "Workshop: writing great justifications", starts_at: at(5, 17, 30), duration_min: 90, repeat_weeks: 0, link: "",
      description: "We rate AI answers together and practise writing short, specific reasons." },
    { id: "e-cv", title: "CV clinic", starts_at: at(9, 16), duration_min: 60, repeat_weeks: 0, link: "",
      description: "Upload your CV to the CV Lab first, then join to improve it together." },
  ];
  const courses = [
    { id: "k-replays", title: "Live session replays", description: "Recordings and notes from our live classes.", color: "violet", position: 0, published: true, created_at: ago(30) },
  ];
  const lessons = [
    { id: "l-r1", course_id: "k-replays", position: 0, created_at: ago(28), title: "How to use this course", video_url: "",
      body: "After each live session the teacher adds a lesson here with the recording link (YouTube, Vimeo, Loom or Google Drive) and short notes.\n\nTick 'Mark complete' when you've watched it. Your progress shows on the course card.", resources: "" },
    { id: "l-r2", course_id: "k-replays", position: 1, created_at: ago(14), title: "Q&A: rating two AI answers side by side", video_url: "",
      body: "Notes from the session:\n• Read the prompt twice before reading either answer.\n• Check the hard requirements first (did it do what was asked?).\n• Then accuracy, then safety, then style.\n• A tie is allowed when both are equally good or equally bad, but say why.", resources: "Practice: preference tasks | #/practice" },
  ];
  return { v: 1, joined: new Date().toISOString(), myBio: "", members, posts, comments, likes, events, courses, lessons };
}
