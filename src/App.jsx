import { useEffect, useState } from "react";
import { House, LayoutGrid, Moon, Sun, Terminal, Target, FileSearch, Briefcase } from "lucide-react";
import Home from "./screens/Home.jsx";
import Modules from "./screens/Modules.jsx";
import Skill from "./screens/Skill.jsx";
import Cv from "./screens/Cv.jsx";
import Certificates from "./screens/Certificates.jsx";
import Account from "./screens/Account.jsx";
import Teacher from "./screens/Teacher.jsx";
import Pictures from "./screens/Pictures.jsx";
import Practice from "./screens/Practice.jsx";
import Career from "./screens/Career.jsx";
import CvLab from "./screens/CvLab.jsx";
import LogoMark from "./components/Logo.jsx";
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

const CAREER = ["career", "cv", "certificates", "pictures", "account", "teacher"];

export default function App() {
  const route = useRoute();
  const [dark, toggle] = useTheme();
  const auth = useAuth();
  const isTeacher = auth.profile?.role === "teacher";
  const top = route[0] === "skill" ? (route[1]?.startsWith("py-") ? "python" : "modules") : CAREER.includes(route[0]) ? "career" : route[0] || "";

  // [route, label, short label for the phone bar, icon]
  const nav = [["", "Home", "Home", House], ["modules", "AI Skills", "Skills", LayoutGrid], ["python", "Python", "Python", Terminal], ["practice", "Practice", "Practice", Target], ["cvlab", "CV Lab", "CV Lab", FileSearch], ["career", "Career", "Career", Briefcase]];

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
    case "practice": page = <Practice route={route} />; break;
    case "career": page = <Career />; break;
    case "cvlab": page = <CvLab />; break;
    default: page = <Home />;
  }
  const initial = (auth.profile?.full_name || auth.session?.user?.email || "?").trim()[0]?.toUpperCase();

  return (
    <>
      <header className="topbar">
        <div className="topbar-in">
          <a href="#/" className="logo"><span className="logo-mark"><LogoMark /></span>AI Talent Academy</a>
          <nav className="nav">
            {nav.map(([p, label, , I]) => <a key={p} href={`#/${p}`} className={top === p ? "on" : ""}><I size={17} />{label}</a>)}
          </nav>
          <div className="top-actions">
            <button className="icon-btn" onClick={toggle} aria-label={dark ? "Light mode" : "Dark mode"}>{dark ? <Sun size={18} /> : <Moon size={18} />}</button>
            {cloudEnabled && (auth.session
              ? <a href="#/account" className="avatar" aria-label="Account">{initial}</a>
              : <a href="#/account" className="btn sm primary">Sign in</a>)}
          </div>
        </div>
      </header>
      <main className="shell">{page}</main>
      <nav className="bottom-nav">
        {nav.map(([p, , short, I]) => <a key={p} href={`#/${p}`} className={top === p ? "on" : ""}><I size={20} />{short}</a>)}
      </nav>
    </>
  );
}
