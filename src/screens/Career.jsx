import { Mic, FileSearch, FileText, Award, Images, UserRound, Users } from "lucide-react";
import PageHero from "../components/PageHero.jsx";
import Pip from "../components/Pip.jsx";
import { cloudEnabled } from "../lib/supa.js";
import { useAuth } from "../lib/auth.js";

export default function Career() {
  const auth = useAuth();
  const items = [
    ["interview", Mic, "Interview Prep", "Add your CV and practise a live mock interview (by voice or typing) for Mercor, micro1, Handshake AI, Outlier and more, with feedback after every answer."],
    ["cvlab", FileSearch, "CV Intelligence Lab", "Upload your CV and get an evidence-based analysis: skills, strengths, role alignment, quality score and improvements."],
    ["cv", FileText, "My CV & profile builder", "Choose honest skill levels and turn your progress into CV and platform-profile text."],
    ["certificates", Award, "Certificates", "Download certificates for the parts and courses you complete."],
    ["pictures", Images, "Picture guide", "Cartoon explanations of the big ideas in coding and AI."],
  ];
  if (cloudEnabled) items.push(["account", UserRound, "Account", "Sign in to save progress online and join your class."]);
  if (auth.profile?.role === "teacher") items.push(["teacher", Users, "Teacher dashboard", "See every learner's progress and scores."]);
  return (
    <div className="page">
      <PageHero eyebrow="Career" title="Get job-ready" photo="writing" accent="coral"
        text="Turn what you've learned into an honest, evidence-based CV, verified skills and certificates, then practise the interview." />
      <div className="grid g2" style={{ marginTop: 20 }}>
        {items.map(([href, I, title, text]) => (
          <a key={href} href={`#/${href}`} className="card row" style={{ alignItems: "flex-start" }}>
            <span className="swatch" style={{ background: "var(--brand-soft)", color: "var(--brand)" }}><I size={22} /></span>
            <div><h3>{title}</h3><p className="muted" style={{ margin: "6px 0 0" }}>{text}</p></div>
          </a>
        ))}
      </div>
    </div>
  );
}
