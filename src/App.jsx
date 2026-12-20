import TranslateButton from "./components/TranslateButton.jsx";
import Announcement, { Blocked } from "./components/Announcement.jsx";
import { useEffect, useState } from "react";
import { House, Moon, Sun, Target, Briefcase, Route, MessagesSquare, GraduationCap, Lightbulb, Search as SearchIcon, Mic, ClipboardCheck, LayoutGrid, X, FileText, CalendarDays, Award, ListOrdered, Users, UserCircle, Info, Rocket, ShieldCheck, Share2, HelpCircle, Clapperboard, Layers, Image as ImageIcon } from "lucide-react";
import Search, { openSearch } from "./components/Search.jsx";
import Home from "./screens/Dashboard.jsx";
import Skill from "./screens/Skill.jsx";
import Cv from "./screens/Cv.jsx";
import Certificates from "./screens/Certificates.jsx";
import Account from "./screens/Account.jsx";
import Teacher, { SystemCheck } from "./screens/Teacher.jsx";
import Intro from "./screens/Intro.jsx";
import Hired from "./screens/Hired.jsx";
import Welcome from "./screens/Welcome.jsx";
import Verify from "./screens/Verify.jsx";
import LiveTest from "./components/LiveTest.jsx";
import Groups from "./screens/hub/Groups.jsx";
import Ask from "./screens/hub/Ask.jsx";
import Leaderboard from "./screens/Leaderboard.jsx";
import Earnings from "./screens/Earnings.jsx";
import { totalXp, weekXp, weekStart } from "./lib/xp.js";
import { useStore, setKit } from "./lib/store.js";
import { ProfileEditor, PublicProfile } from "./screens/Profile.jsx";
import Pictures from "./screens/Pictures.jsx";
import Credits from "./screens/Credits.jsx";
import About from "./screens/About.jsx";
import { InstallButton, OfflineBar } from "./components/InstallApp.jsx";
import { SampleCvs, LinkedInPage, Setup } from "./screens/CareerKit.jsx";
import Practice from "./screens/Practice.jsx";
import Career from "./screens/Career.jsx";
import CvLab from "./screens/CvLab.jsx";
import Pathway from "./screens/Pathway.jsx";
import Core from "./screens/Core.jsx";
import MyCv from "./screens/MyCv.jsx";
import { StudyReminder } from "./interview/reminder.jsx";
import Interview from "./screens/Interview.jsx";
import Interviews from "./screens/Interviews.jsx";
import Assessments from "./screens/Assessments.jsx";
import PageNav from "./components/PageNav.jsx";
import { useBackClose } from "./lib/history.js";
import Community from "./screens/hub/Community.jsx";
import Classroom from "./screens/hub/Classroom.jsx";
import Videos from "./screens/Videos.jsx";
import Flashcards from "./screens/Flashcards.jsx";
import Calendar from "./screens/hub/Calendar.jsx";
import Members from "./screens/hub/Members.jsx";
import LogoMark from "./components/Logo.jsx";
import ExplainPanel from "./components/ai/ExplainPanel.jsx";
import ExplainMode, { ExplainBar } from "./components/ai/ExplainMode.jsx";
import Assistant from "./components/ai/Assistant.jsx";
import { useAi, setExplainOn } from "./components/ai/bus.js";
import { useAuth } from "./lib/auth.js";
import { cloudEnabled } from "./lib/supa.js";

// Hash routes: #/, #/modules, #/skill/<id>, #/cv, #/certificates, #/account, #/teacher
function useRoute() {
  const get = () => (location.hash.replace(/^#\/?/, "").split("#")[0] || "").split("/").filter(Boolean);
  const [route, setRoute] = useState(get);
  useEffect(() => {
    const f = () => { setRoute(get()); window.scrollTo(0, 0); };
    addEventListener("hashchange", f);
    return () => removeEventListener("hashchange", f);
  }, []);
  return route;
}

function useTheme() {
  const [theme, setTheme] = useState(() => { try { return localStorage.getItem("ata-theme") || ""; } catch { return ""; } });
  useEffect(() => {
    if (theme) document.documentElement.dataset.theme = theme; else delete document.documentElement.dataset.theme;
    try { localStorage.setItem("ata-theme", theme); } catch { /* ignore */ }
  }, [theme]);
  const dark = theme ? theme === "dark" : matchMedia("(prefers-color-scheme: dark)").matches;
  return [dark, () => setTheme(dark ? "light" : "dark")];
}

const CAREER = ["career", "cv", "certificates", "pictures", "cvlab", "credits", "hired", "linkedin", "setup", "pathway", "profile", "earnings"];
// Which step of the journey a page belongs to (sets its colour)
const STEP_OF = { intro: "learn", classroom: "learn", modules: "learn", python: "learn", skill: "learn", core: "learn", practice: "practice", assessments: "tests",
  interviews: "interview", interview: "interview", mycv: "interview", hired: "hired", cvlab: "hired", cv: "hired", linkedin: "hired", pathway: "hired", setup: "hired",
  certificates: "hired", career: "hired", profile: "hired", earnings: "hired", bootcamp: "mission", program: "mission" };
const INTERVIEWS = ["interviews", "interview", "mycv"];
const CLASSROOM = ["intro", "classroom", "modules", "python", "skill", "core", "videos", "flashcards", "pictures"];
const COMMUNITY = ["community", "calendar", "members", "groups", "ask", "leaderboard"];

function GoHome() { useEffect(() => { location.replace("#/"); }, []); return null; }

export default function App() {
  const route = useRoute();
  const [dark, toggle] = useTheme();
  const { explainOn } = useAi();
  const auth = useAuth();
  const isTeacher = auth.profile?.role === "teacher";
  const blocked = !isTeacher && ["suspended", "removed"].includes(auth.profile?.status) && route[0] !== "account";
  const [more, setMore] = useState(false);
  useBackClose(more, () => setMore(false));
  useEffect(() => { document.body.dataset.route = route[0] || "home"; }, [route]);
  // Save this learner's XP (total and this week) with their progress so the class leaderboard can show it
  const st = useStore();
  useEffect(() => {
    const total = totalXp(st), week = weekXp(st), since = weekStart();
    const cur = st.kit?.xp;
    if (!cur || cur.total !== total || cur.week !== week || cur.since !== since) setKit("xp", { total, week, since });
  }, [st]); // eslint-disable-line react-hooks/exhaustive-deps
  const top = CLASSROOM.includes(route[0]) ? "classroom" : COMMUNITY.includes(route[0]) ? "community" : CAREER.includes(route[0]) ? "hired" : INTERVIEWS.includes(route[0]) ? "interviews" : route[0] || "";

  // The journey: 1 Learn → 2 Practice → 3 Test yourself → 4 Interview → 5 Get hired.
  // [route, label, short label for the phone bar, icon, step number]
  const steps = [["classroom", "Learn", "Learn", GraduationCap, 1], ["practice", "Practice", "Practice", Target, 2], ["assessments", "Test yourself", "Tests", ClipboardCheck, 3], ["interviews", "Interview", "Interview", Mic, 4], ["hired", "Get hired", "Get hired", Briefcase, 5]];
  const nav = [["", "Home", "Home", House], ...steps];
  // Phones: Home + the first four steps, then "More"
  const phoneMain = ["", "classroom", "practice", "assessments", "interviews"];

  let page;
  switch (route[0]) {
    // The old course pages now open the matching subject on Learn (and the part named after #, if any).
    case "modules": case "python": {
      const part = location.hash.split("#")[2];
      const tab = route[0] === "python" || ["coding", "data", "ai-dev"].includes(part) ? "coding" : "skills";
      page = <Classroom key={`lib-${tab}`} route={["classroom", tab]} focusPart={part} />; break;
    }
    case "skill": page = <Skill key={route[1]} id={route[1]} />; break;
    case "cv": page = <Cv />; break;
    case "certificates": page = <Certificates />; break;
    case "account": page = <Account />; break;
    case "teacher": page = <Teacher route={route} />; break;
    case "check": page = <div className="page narrow"><h1 style={{ fontSize: "1.8rem", marginBottom: 14 }}>Is everything set up?</h1><SystemCheck /><LiveTest /></div>; break;
    case "pictures": page = <Pictures />; break;
    case "videos": page = <Videos />; break;
    case "flashcards": page = <Flashcards />; break;
    case "credits": page = <Credits />; break;
    case "about": page = <About />; break;
    case "practice": page = <Practice route={route} />; break;
    case "career": page = <Career />; break;
    case "hired": page = <Hired />; break;
    case "welcome": page = <Welcome />; break;
    case "verify": page = <Verify code={route[1] || ""} />; break;
    case "profile": page = <ProfileEditor />; break;
    case "groups": page = <Groups route={route} />; break;
    case "ask": page = <Ask />; break;
    case "leaderboard": page = <Leaderboard />; break;
    case "earnings": page = <Earnings />; break;
    case "p": page = <PublicProfile key={route[1]} slug={route[1] || ""} />; break;
    case "cvlab": page = route[1] === "samples" ? <SampleCvs /> : <CvLab />; break;
    case "bootcamp": case "program": page = <GoHome />; break;
    case "linkedin": page = <LinkedInPage />; break;
    case "setup": page = <Setup route={route} />; break;
    case "pathway": page = <Pathway route={route} />; break;
    case "core": page = <Core route={route} />; break;
    case "interview": page = <Interview />; break;
    case "mycv": page = <MyCv />; break;
    case "interviews": page = <Interviews route={route} />; break;
    case "assessments": page = <Assessments route={route} />; break;
    case "community": page = <Community route={route} />; break;
    case "classroom": page = <Classroom route={route} />; break;
    case "intro": page = <Intro route={route} />; break;
    case "calendar": page = <Calendar />; break;
    case "members": page = <Members />; break;
    default: page = <Home />;
  }
  const initial = (auth.profile?.full_name || auth.session?.user?.email || "?").trim()[0]?.toUpperCase();

  return (
    <>
      <button type="button" className="skip-link" onClick={() => { const m = document.getElementById("main"); m?.focus(); m?.scrollIntoView(); }}>Skip to main content</button>
      <aside className="sidebar" aria-label="Sidebar menu">
        <a href="#/" className="logo side-logo" aria-label="AI Talent Academy home">
          <span className="logo-mark"><LogoMark size={40} /></span>
          <span className="logo-text"><b>AI Talent</b><i>Academy</i></span>
        </a>
        <div className="side-group">
          <a href="#/" className={top === "" ? "on" : ""} aria-current={top === "" ? "page" : undefined}><House size={18} />Home</a>
          <a href="#/mycv" className={route[0] === "mycv" ? "on" : ""} aria-current={route[0] === "mycv" ? "page" : undefined}><FileText size={18} />Study my CV</a>
        </div>
        <div className="side-group">
          <div className="side-label">Your journey</div>
          {steps.map(([p, label, , , n]) => { const on = p === top; return <a key={p} href={`#/${p}`} className={on ? "on" : ""} aria-current={on ? "page" : undefined}><span className={`side-step s${n}`} aria-hidden="true">{n}</span>{label}</a>; })}
        </div>
        <div className="side-group">
          <div className="side-label">Study tools</div>
          {[["videos", "Video library", Clapperboard], ["flashcards", "Flashcards", Layers], ["pictures", "Picture guide", ImageIcon]].map(([p, label, I]) => <a key={p} href={`#/${p}`} className={route[0] === p ? "on" : ""} aria-current={route[0] === p ? "page" : undefined}><I size={18} />{label}</a>)}
        </div>
        <div className="side-group">
          <div className="side-label">Community</div>
          {[["community", "Community", MessagesSquare], ["groups", "Study groups", Users], ["ask", "Ask a teacher", HelpCircle], ["leaderboard", "Leaderboard", Award]].map(([p, label, I]) => <a key={p} href={`#/${p}`} className={route[0] === p ? "on" : ""} aria-current={route[0] === p ? "page" : undefined}><I size={18} />{label}</a>)}
        </div>
        <div className="side-group">
          <div className="side-label">Help & account</div>
          <a href="#/about" className={route[0] === "about" ? "on" : ""}><Info size={18} />About</a>
          <a href="#/account" className={route[0] === "account" ? "on" : ""}><UserCircle size={18} />Account</a>
          {(isTeacher || !cloudEnabled) && <a href="#/teacher" className={route[0] === "teacher" ? "on" : ""} aria-current={route[0] === "teacher" ? "page" : undefined}><ShieldCheck size={18} />Teacher admin</a>}
        </div>
        <div className="side-foot"><InstallButton className="btn sm side-install" label="Install the app" /></div>
      </aside>
      <header className="topbar">
        <div className="topbar-in">
          <a href="#/" className="logo" aria-label="AI Talent Academy home">
            <span className="logo-mark"><LogoMark size={40} /></span>
            <span className="logo-text"><b>AI Talent</b><i>Academy</i></span>
          </a>
          <nav className="nav" aria-label="Main menu">
            {nav.map(([p, label, , I]) => <a key={p} href={`#/${p}`} className={top === p ? "on" : ""} aria-current={top === p ? "page" : undefined}><I size={16} />{label}</a>)}
          </nav>
          <button className="top-search" onClick={() => openSearch()} aria-label="Search lessons, practice, interviews"><SearchIcon size={17} /><span>Search lessons, practice, interviews…</span><kbd>Ctrl K</kbd></button>
          <div className="top-actions">
            <button className="icon-btn search-btn" onClick={() => openSearch()} aria-label="Search (Ctrl K)" title="Search (Ctrl K)"><SearchIcon size={18} /><span>Search</span></button>
            <TranslateButton />
            <button className={`icon-btn explain-toggle${explainOn ? " on" : ""}`} onClick={() => setExplainOn(!explainOn)} aria-pressed={explainOn} aria-label="Explain mode: tap any text for a simple line-by-line explanation" title="Explain mode"><Lightbulb size={18} /><span>Explain</span></button>
            <button className="icon-btn" onClick={toggle} aria-label={dark ? "Light mode" : "Dark mode"}>{dark ? <Sun size={18} /> : <Moon size={18} />}</button>
            {cloudEnabled && (auth.session
              ? <a href="#/account" className="avatar" aria-label="Account">{initial}</a>
              : <a href="#/account" className="btn sm primary">Sign in</a>)}
          </div>
        </div>
      </header>
      <ExplainBar />
      <OfflineBar />
      <StudyReminder />
      <main className="shell" id="main" tabIndex={-1} data-step={STEP_OF[route[0]] || undefined}><Announcement />{blocked ? <Blocked status={auth.profile.status} /> : <>{route[0] && <PageNav route={route} />}{page}</>}
        <footer className="site-foot">AI Talent Academy · Founded by <b>Jabari Nenfot G</b> · <a href="#/about">About</a> · <a href="#/credits">Photo credits</a> · <a href="#/check">System check</a> · <span className="faint">version {__BUILD__}</span></footer>
      </main>
      <ExplainMode />
      <ExplainPanel />
      <Assistant />
      <Search />
      <nav className="bottom-nav" aria-label="Main menu">
        {nav.filter(([p]) => phoneMain.includes(p)).map(([p, , short, I]) => <a key={p} href={`#/${p}`} className={top === p ? "on" : ""} aria-current={top === p ? "page" : undefined}><span className="bn-ico"><I size={20} /></span><span className="bn-label">{short}</span></a>)}
        <a href="#" role="button" className={more || !phoneMain.includes(top) ? "on" : ""} onClick={(e) => { e.preventDefault(); setMore(!more); }} aria-expanded={more}><span className="bn-ico">{more ? <X size={20} /> : <LayoutGrid size={20} />}</span><span className="bn-label">More</span></a>
      </nav>
      {more && <div className="more-sheet" onClick={() => setMore(false)}>
        <div className="more-panel" onClick={(e) => e.stopPropagation()}>
          <div className="more-grid">
            <InstallButton className="more-install" label="Install app" />
            <a href="#/mycv" onClick={() => setMore(false)}><span className="more-ico"><FileText size={22} /></span>Study my CV</a>
            <a href="#/hired" onClick={() => setMore(false)}><span className="more-ico"><Briefcase size={22} /></span>5 · Get hired</a>
            <a href="#/videos" onClick={() => setMore(false)}><span className="more-ico"><Clapperboard size={22} /></span>Video library</a>
            <a href="#/flashcards" onClick={() => setMore(false)}><span className="more-ico"><Layers size={22} /></span>Flashcards</a>
            <a href="#/cvlab" onClick={() => setMore(false)}><span className="more-ico"><FileText size={22} /></span>CV Lab</a>
            <a href="#/linkedin" onClick={() => setMore(false)}><span className="more-ico"><Share2 size={22} /></span>LinkedIn</a>
            <a href="#/pathway" onClick={() => setMore(false)}><span className="more-ico"><Route size={22} /></span>Platforms</a>
            <a href="#/setup" onClick={() => setMore(false)}><span className="more-ico"><ShieldCheck size={22} /></span>Get set up</a>
            <a href="#/certificates" onClick={() => setMore(false)}><span className="more-ico"><Award size={22} /></span>Certificates</a>
            <a href="#/community" onClick={() => setMore(false)}><span className="more-ico"><MessagesSquare size={22} /></span>Community</a>
            <a href="#/groups" onClick={() => setMore(false)}><span className="more-ico"><Users size={22} /></span>Study groups</a>
            <a href="#/ask" onClick={() => setMore(false)}><span className="more-ico"><HelpCircle size={22} /></span>Ask a teacher</a>
            <a href="#/leaderboard" onClick={() => setMore(false)}><span className="more-ico"><Award size={22} /></span>Leaderboard</a>
            <a href="#/about" onClick={() => setMore(false)}><span className="more-ico"><Info size={22} /></span>About</a>
            {(isTeacher || !cloudEnabled) && <a href="#/teacher" onClick={() => setMore(false)}><span className="more-ico"><ShieldCheck size={22} /></span>Teacher admin</a>}
            <button onClick={() => { setMore(false); openSearch(); }}><span className="more-ico"><SearchIcon size={22} /></span>Search</button>
          </div>
        </div>
      </div>}
    </>
  );
}
