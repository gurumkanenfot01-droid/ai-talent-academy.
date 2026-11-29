// About: everything a newcomer needs to know: what AI-training work is, what the academy offers,
// every section explained, how to start, what to expect, privacy and FAQ.
import { Share2, Info, Sparkles, Compass, House, ListOrdered, GraduationCap, Target, Mic, ClipboardCheck, Route, FileSearch, Briefcase, Award, MessagesSquare, Search, Lightbulb, Bot, ShieldCheck, HelpCircle, CheckCircle2, AlertTriangle, Rocket, Users, Clock, Smartphone, ArrowRight, Heart } from "lucide-react";
import PageHero from "../components/PageHero.jsx";

const SECTIONS = [
  { icon: Rocket, name: "7-Day Bootcamp", href: "#/bootcamp", what: "The full introduction course: Day 1 AI training and Mercor, Day 2 the top 10 skills, Day 3 CV, Day 4 LinkedIn, Day 5 honest setup, Day 6 creating accounts on every platform, Day 7 assessments and interviews.", expect: "Notes with examples and tables, a task bank of 25–30 questions per day with answers and explanations, homework, and links to practise each day's skills here." },
  { icon: House, name: "Home", href: "#/", what: "Your dashboard: lessons passed, practice accuracy, day streak and points, what to continue, your next step and a 7-day activity chart.", expect: "Open it any time to see where you are and jump back in." },
  { icon: ListOrdered, name: "My path", href: "#/program", what: "A recommended order for the whole academy, in five stages, from getting started to applying on platforms.", expect: "Nothing is locked. Follow it if you want guidance, or skip to any section." },
  { icon: GraduationCap, name: "Learn", href: "#/classroom", what: "All courses: Start Here, the 30 Core Skills Checklist, AI-training skills grouped by role (Generalist, Evaluator, Annotator, Data quality, Prompt writer, Writing, Subject-matter expert) and a full Python & coding section.", expect: "Short lessons with pictures, narrated videos, examples and line-by-line explanations, then practice questions. Score 70% to pass a lesson." },
  { icon: Target, name: "Practice", href: "#/practice", what: "Realistic AI-training tasks: preference rating (which AI answer is better), text labelling, image labelling and image-to-text, at easy, medium and hard levels, plus how-to guides and live timed tasks.", expect: "Instant feedback on every option, with why each label is right or wrong. Sessions of 10 tasks; 8/10 passes a level." },
  { icon: Mic, name: "Interviews", href: "#/interviews", what: "Interview practice. The AI recruiter video interview builds every question from your CV, asks them out loud on camera, and grades each answer point by point. There are also interviews by field and by platform, a question bank and a recruiter mock interview.", expect: "Your camera and microphone are used on your device only. You get a recruiter-style report: what was right, what was wrong and why, plus a stronger answer." },
  { icon: ClipboardCheck, name: "Tests", href: "#/assessments", what: "Timed screening tests like the ones platforms use (foundations, evaluation, annotation, writing, expert, safety, a full mock) and a generalist assessment.", expect: "A timer, a review of every question with explanations at the end, and as many retakes as you like." },
  { icon: Route, name: "Platforms", href: "#/pathway", what: "A step-by-step pathway onto real platforms: Foundations, then Mercor, micro1, Handshake AI and Outlier, then more platforms grouped by track.", expect: "For each step: how the platform works, the skills it tests, live practice tasks and a readiness check." },
  { icon: FileSearch, name: "CV Lab", href: "#/cvlab", what: "Upload your CV for a strict 100-point scan (ready at 90+), live line-by-line checks, one-click fixes and an Optimise button, then download it as Word or PDF. The Learn your CV tab explains your own CV line by line and has a short CV course.", expect: "An honest score. It never invents facts: it fixes what it can and asks you for the real details it needs." },
  { icon: ShieldCheck, name: "Get set up", href: "#/setup", what: "An honest setup checklist (laptop, camera, phone, email, ID, payment, tax), step-by-step sign-up guides for Mercor, micro1, Handshake AI, Outlier, Workada and others, an application tracker and ready-to-use messages.", expect: "Everything in your own name and country. No VPNs, borrowed numbers or bought accounts." },
  { icon: Share2, name: "LinkedIn", href: "#/linkedin", what: "Build your headline and About section from a role template, see banner keywords and top 5 skills, and tick off every part of your profile.", expect: "A LinkedIn that matches your CV exactly, which platforms and recruiters check." },
  { icon: Briefcase, name: "Career", href: "#/career", what: "Your CV builder, certificates and career tools in one place.", expect: "Build a clean CV from your progress, and download certificates for parts you complete." },
  { icon: Award, name: "Certificates", href: "#/certificates", what: "A certificate for each course part you complete, and a major certificate for each full course.", expect: "Download or share them, and add them to your CV (CV Lab can add them for you)." },
  { icon: MessagesSquare, name: "Community", href: "#/community", what: "Posts, questions, live events on the calendar and a members list, with levels from points.", expect: "Ask questions, share wins and join live sessions run by teachers." },
];

const HELPERS = [
  { icon: Search, name: "Search", text: "The search bar at the top (or Ctrl K) finds any lesson, practice task, interview or test." },
  { icon: Lightbulb, name: "Explain mode", text: "Tap the lightbulb, then tap any text for a simple line-by-line explanation with examples." },
  { icon: Bot, name: "Ask AI", text: "The Ask AI button answers questions about the work and the site, in simple words." },
  { icon: Smartphone, name: "Phone or computer", text: "Everything works on a phone. On a computer you get a side menu; on a phone, the bar at the bottom and More. Install it as an app (Install the app button, or Add to Home Screen on iPhone) and lessons you've opened work offline." },
];

const STARTS = [
  { icon: Rocket, title: "I'm completely new", steps: ["Do the 7-Day Bootcamp, one day at a time", "Do the Generalist AI trainer skills in Learn", "Try easy preference-rating practice", "Upload your CV to CV Lab"], href: "#/bootcamp" },
  { icon: Users, title: "I know what role I want", steps: ["Open Learn and pick your role's skills", "Practise that role's tasks", "Take the matching test", "Do the AI recruiter interview from your CV"], href: "#/classroom" },
  { icon: Clock, title: "I have an interview soon", steps: ["Upload your CV to CV Lab and optimise it to 90+", "Read Learn your CV to prepare each bullet", "Do the AI recruiter video interview", "Fix the points marked ✗ and do it again"], href: "#/interviews/live" },
];

const EXPECT = [
  ["What AI-training work is", "AI companies pay people to improve their models: rating and comparing AI answers, writing ideal responses, labelling text, images and audio, checking facts, and grading answers in their field. It's usually remote, flexible contract work found on platforms such as Mercor, micro1, Handshake AI and Outlier."],
  ["Who it's for", "Anyone who reads carefully and writes clearly: students and graduates, career changers, and experts like nurses, teachers, lawyers, accountants, engineers and programmers. Many projects also need people who speak more than one language."],
  ["What you'll be able to do", "Understand how each kind of task works, practise it with honest feedback, pass screening-style tests, present a strong CV and handle AI interviews with confidence."],
  ["Time", "Lessons take 5–15 minutes. A practice session takes about 10–15 minutes. Many learners do 30–60 minutes a day; go at your own pace."],
  ["Cost", "Learning here is free."],
];

const HONEST = [
  "The academy is independent and not affiliated with any platform. Platform names describe the kinds of work and tests you'll meet.",
  "We can't promise you a job or a pay rate: platforms decide who they hire, and projects and pay change often. Always check each platform's official site.",
  "Never pay anyone who promises a guaranteed AI-training job, and never share your passwords or one-time codes.",
  "Be honest on your CV and in interviews. Everything here, from the CV fixer to the interview coach, is built to help you show your real skills, never to invent them.",
];

const FAQ = [
  ["Do I need to finish one section before another?", "No. Everything is open. My path suggests an order, but you can start with skills, practice, interviews, tests or your CV, whichever you need."],
  ["Do I need coding skills?", "No. Most AI-training work is reading, judging and writing. Python and coding are a separate section for those who want technical roles."],
  ["Where is my progress saved?", "On this device by default. Create an account (Account in the menu) to keep it safe and use it on other devices."],
  ["Is my CV or interview recording shared?", "No. Your CV, interview video and voice stay on your device. Only when the site's AI is switched on is the text of your answers or CV sent to it to give feedback; it is not shown to anyone else."],
  ["What does the score mean?", "Lessons pass at 70%, practice levels at 8/10, tests at 70%, and a CV is ready to send at 90/100. Scores are strict on purpose, so a pass here means you're genuinely ready."],
  ["What if I get stuck?", "Turn on Explain mode, ask the AI assistant, or post a question in the Community."],
];

export default function About() {
  return (
    <div className="page narrow about">
      <PageHero eyebrow="About" title="Welcome to AI Talent Academy" photo="default" accent="teal"
        text="A free academy that prepares you for paid AI-training work: what the work is, the skills it needs, realistic practice, interviews, tests and your CV, all in one place. Here's everything you need to know before you start." />

      <nav className="card about-toc" aria-label="On this page">
        {[["#ab-what", "What to expect"], ["#ab-start", "Where to start"], ["#ab-sections", "Every section"], ["#ab-tools", "Helpful tools"], ["#ab-honest", "Honest promises"], ["#ab-privacy", "Privacy"], ["#ab-faq", "Questions"], ["#ab-founder", "Founder"]].map(([h, l]) => <a key={h} href={h} onClick={(e) => { e.preventDefault(); document.querySelector(h)?.scrollIntoView({ behavior: "smooth" }); }}>{l}</a>)}
      </nav>

      <section id="ab-what" className="card stack about-sec">
        <h2><Info size={20} /> What to expect</h2>
        {EXPECT.map(([t, d]) => <div key={t}><b>{t}</b><p className="muted" style={{ margin: "2px 0 0" }}>{d}</p></div>)}
      </section>

      <section id="ab-start" className="about-sec">
        <h2><Compass size={20} /> Where to start</h2>
        <p className="muted">Pick the path that sounds like you. You can switch any time.</p>
        <div className="grid g3">
          {STARTS.map((s) => (
            <a key={s.title} href={s.href} className="card about-start">
              <s.icon size={22} />
              <b>{s.title}</b>
              <ol className="small">{s.steps.map((x) => <li key={x}>{x}</li>)}</ol>
              <span className="small" style={{ color: "var(--brand)", fontWeight: 600 }}>Start <ArrowRight size={13} style={{ verticalAlign: -2 }} /></span>
            </a>
          ))}
        </div>
      </section>

      <section id="ab-sections" className="about-sec">
        <h2><Sparkles size={20} /> Every section, explained</h2>
        <p className="muted">These are the items in the menu. Every one opens straight away.</p>
        <div className="stack">
          {SECTIONS.map((s) => (
            <a key={s.name} href={s.href} className="card about-row">
              <span className="about-ico"><s.icon size={20} /></span>
              <span className="grow"><b>{s.name}</b><span className="muted small">{s.what}</span><span className="small"><b>What to expect:</b> {s.expect}</span></span>
              <ArrowRight size={16} className="faint" />
            </a>
          ))}
        </div>
      </section>

      <section id="ab-tools" className="card stack about-sec">
        <h2><Lightbulb size={20} /> Helpful tools on every page</h2>
        <div className="grid g2">{HELPERS.map((h) => <div key={h.name} className="about-tool"><h.icon size={18} /><div><b>{h.name}</b><div className="small muted">{h.text}</div></div></div>)}</div>
      </section>

      <section id="ab-honest" className="card stack about-sec">
        <h2><AlertTriangle size={20} /> Honest promises</h2>
        {HONEST.map((h) => <div key={h} className="fb-note mid"><CheckCircle2 size={16} /><span>{h}</span></div>)}
      </section>

      <section id="ab-privacy" className="card stack about-sec">
        <h2><ShieldCheck size={20} /> Your privacy</h2>
        <p style={{ margin: 0 }}>Your progress is saved on your device, or in your account if you create one. Your CV, interview video and voice are processed on your device and never uploaded. When the site's AI assistant is switched on, only the text needed for feedback (a question, your answer or your CV text) is sent to it. Delete your CV or progress any time from CV Lab and your Account.</p>
      </section>

      <section id="ab-faq" className="card stack about-sec">
        <h2><HelpCircle size={20} /> Common questions</h2>
        {FAQ.map(([q, a]) => <details key={q} className="about-faq"><summary>{q}</summary><p className="muted">{a}</p></details>)}
      </section>

      <section id="ab-founder" className="card founder about-sec">
        <div className="founder-mark" aria-hidden="true">JN</div>
        <div className="grow">
          <div className="eyebrow">Meet the founder</div>
          <h2 style={{ marginTop: 8 }}>Jabari Nenfot G</h2>
          <div className="founder-role">Founder, AI Talent Academy</div>
          <p>Jabari founded AI Talent Academy to open the door to AI-training work for anyone willing to learn, wherever they live. AI companies need people who read carefully, judge fairly and write clearly, and those skills can be taught.</p>
          <p style={{ marginBottom: 0 }}><Heart size={14} style={{ verticalAlign: -2, color: "var(--coral)" }} /> Ready? <a href="#/classroom" style={{ color: "var(--brand)", fontWeight: 600 }}>Start learning</a> or <a href="#/program" style={{ color: "var(--brand)", fontWeight: 600 }}>see the recommended path</a>.</p>
        </div>
      </section>
    </div>
  );
}
