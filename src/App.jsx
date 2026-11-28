import { useEffect, useState } from "react";
import { House, Moon, Sun, Target, Briefcase, Route, MessagesSquare, GraduationCap, Lightbulb, Search as SearchIcon } from "lucide-react";
import Search, { openSearch } from "./components/Search.jsx";
import Home from "./screens/Home.jsx";
import Modules from "./screens/Modules.jsx";
import Skill from "./screens/Skill.jsx";
import Cv from "./screens/Cv.jsx";
import Certificates from "./screens/Certificates.jsx";
import Account from "./screens/Account.jsx";
import Teacher from "./screens/Teacher.jsx";
import Pictures from "./screens/Pictures.jsx";
import Credits from "./screens/Credits.jsx";
import Practice from "./screens/Practice.jsx";
import Career from "./screens/Career.jsx";
import CvLab from "./screens/CvLab.jsx";
import Pathway from "./screens/Pathway.jsx";
import Core from "./screens/Core.jsx";
import Interview from "./screens/Interview.jsx";
import Community from "./screens/hub/Community.jsx";
import Classroom from "./screens/hub/Classroom.jsx";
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

const CAREER = ["career", "cv", "certificates", "pictures", "account", "teacher", "cvlab", "interview"];
const CLASSROOM = ["classroom", "modules", "python", "skill", "core"];
const COMMUNITY = ["community", "calendar", "members"];

export default function App() {
  const route = useRoute();
  const [dark, toggle] = useTheme();
  const { explainOn } = useAi();
  const auth = useAuth();
  const isTeacher = auth.profile?.role === "teacher";
  const top = CLASSROOM.includes(route[0]) ? "classroom" : COMMUNITY.includes(route[0]) ? "community" : CAREER.includes(route[0]) ? "career" : route[0] || "";

  // [route, label, short label for the phone bar, icon]
  const nav = [["", "Home", "Home", House], ["pathway", "Pathway", "Pathway", Route], ["classroom", "Classroom", "Learn", GraduationCap], ["practice", "Practice", "Practice", Target], ["community", "Community", "Community", MessagesSquare], ["career", "Career", "Career", Briefcase]];

  let page;
  switch (route[0]) {
    case "modules": page = <Modules key="skills" />; break;
    case "python": page = <Modules key="python" course="python" />; break;
    case "skill": page = <Skill key={route[1]} id={route[1]} />; break;
    case "cv": page = <Cv />; break;
    case "certificates": page = <Certificates />; break;
    case "account": page = <Account />; break;
    case "teacher": page = <Teacher />; break;
    case "pictures": page = <Pictures />; break;
    case "credits": page = <Credits />; break;
    case "practice": page = <Practice route={route} />; break;
    case "career": page = <Career />; break;
    case "cvlab": page = <CvLab />; break;
    case "pathway": page = <Pathway route={route} />; break;
    case "core": page = <Core route={route} />; break;
    case "interview": page = <Interview />; break;
    case "community": page = <Community route={route} />; break;
    case "classroom": page = <Classroom route={route} />; break;
    case "calendar": page = <Calendar />; break;
    case "members": page = <Members />; break;
    default: page = <Home />;
  }
  const initial = (auth.profile?.full_name || auth.session?.user?.email || "?").trim()[0]?.toUpperCase();

  return (
    <>
      <header className="topbar">
        <div className="topbar-in">
          <a href="#/" className="logo" aria-label="AI Talent Academy home">
            <span className="logo-mark"><LogoMark size={22} /></span>
            <span className="logo-text"><b>AI Talent</b><i>Academy</i></span>
          </a>
          <nav className="nav" aria-label="Main menu">
            {nav.map(([p, label, , I]) => <a key={p} href={`#/${p}`} className={top === p ? "on" : ""} aria-current={top === p ? "page" : undefined}><I size={16} />{label}</a>)}
          </nav>
          <div className="top-actions">
            <button className="icon-btn search-btn" onClick={() => openSearch()} aria-label="Search (Ctrl K)" title="Search (Ctrl K)"><SearchIcon size={18} /><span>Search</span></button>
            <button className={`icon-btn explain-toggle${explainOn ? " on" : ""}`} onClick={() => setExplainOn(!explainOn)} aria-pressed={explainOn} aria-label="Explain mode: tap any text for a simple line-by-line explanation" title="Explain mode"><Lightbulb size={18} /><span>Explain</span></button>
            <button className="icon-btn" onClick={toggle} aria-label={dark ? "Light mode" : "Dark mode"}>{dark ? <Sun size={18} /> : <Moon size={18} />}</button>
            {cloudEnabled && (auth.session
              ? <a href="#/account" className="avatar" aria-label="Account">{initial}</a>
              : <a href="#/account" className="btn sm primary">Sign in</a>)}
          </div>
        </div>
      </header>
      <ExplainBar />
      <main className="shell">{page}</main>
      <ExplainMode />
      <ExplainPanel />
      <Assistant />
      <Search />
      <nav className="bottom-nav" aria-label="Main menu">
        {nav.map(([p, , short, I]) => <a key={p} href={`#/${p}`} className={top === p ? "on" : ""} aria-current={top === p ? "page" : undefined}><span className="bn-ico"><I size={20} /></span><span className="bn-label">{short}</span></a>)}
      </nav>
    </>
  );
}
