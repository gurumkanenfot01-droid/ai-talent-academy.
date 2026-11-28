import { Mic, FileSearch, FileText, Award, Images, UserRound, Users } from "lucide-react";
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
      <div className="row" style={{ alignItems: "flex-end" }}>
        <Pip size={64} mood="point" />
        <div className="grow"><div className="eyebrow">Career</div><h1 style={{ fontSize: "2.1rem", marginTop: 6 }}>Get job-ready</h1></div>
      </div>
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
