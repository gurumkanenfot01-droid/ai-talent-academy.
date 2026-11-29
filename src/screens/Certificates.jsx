import { useEffect, useRef } from "react";
import { Download, Lock, Share2 } from "lucide-react";
import { useStore, updateCv } from "../lib/store.js";
import { useAuth } from "../lib/auth.js";
import { certificateList, drawCertificate } from "../lib/certs.js";

function Cert({ cert, name }) {
  const ref = useRef(null);
  useEffect(() => {
    if (!cert.unlocked) return;
    document.fonts.ready.then(() => ref.current && drawCertificate(ref.current, cert, name));
  }, [cert, name]);
  const file = `${cert.title.replace(/\W+/g, "-")}-certificate.png`;
  const download = () => {
    const a = document.createElement("a");
    a.href = ref.current.toDataURL("image/png");
    a.download = file;
    a.click();
  };
  const share = () => ref.current.toBlob(async (blob) => {
    const f = new File([blob], file, { type: "image/png" });
    if (navigator.canShare?.({ files: [f] })) await navigator.share({ files: [f], title: cert.title });
    else download();
  });
  return (
    <div className={`card cert ${cert.unlocked ? "" : "locked"}`} style={cert.major ? { gridColumn: "1 / -1" } : undefined}>
      <div className="row">
        <div className="grow"><div className="faint small">{cert.subtitle}</div><h3>{cert.title}</h3></div>
        {!cert.unlocked && <Lock size={18} className="faint" />}
      </div>
      {cert.unlocked ? (
        <>
          <canvas ref={ref} aria-label={`${cert.title} certificate`} />
          <div className="row wrap">
            <button className="btn primary sm" onClick={download}><Download size={15} /> Download</button>
            <button className="btn sm" onClick={share}><Share2 size={15} /> Share</button>
          </div>
        </>
      ) : (
        <>
          <div className="bar"><i style={{ width: `${cert.progress * 100}%` }} /></div>
          <div className="faint small">{Math.round(cert.progress * 100)}% of modules passed. Pass every module in this part to unlock.</div>
        </>
      )}
    </div>
  );
}

export default function Certificates() {
  const st = useStore();
  const auth = useAuth();
  const name = st.cv.name || auth.profile?.full_name || "";
  const certs = certificateList(st, name);
  return (
    <div className="page">
      <div className="eyebrow">Certificates</div>
      <h1 style={{ fontSize: "2.1rem", marginTop: 6 }}>Your certificates</h1>
      <p className="muted">Complete every module in a part (70%+ each) to earn its certificate. Finish all 40 for the AI Talent Professional certificate, and all 7 Bootcamp days for the Bootcamp certificate.</p>
      <div className="field" style={{ maxWidth: 420, marginTop: 16 }}>
        <label htmlFor="cert-name">Name on certificates</label>
        <input id="cert-name" className="input" value={st.cv.name || ""} placeholder={auth.profile?.full_name || "Your full name"} onChange={(e) => updateCv({ name: e.target.value })} />
      </div>
      <h2 style={{ marginTop: 32 }}>7-Day Bootcamp</h2>
      <div className="grid g2" style={{ marginTop: 16 }}>
        {certs.filter((c) => c.key === "bootcamp").map((c) => <Cert key={c.key} cert={c} name={name} />)}
      </div>
      <h2 style={{ marginTop: 40 }}>AI Platform Skills</h2>
      <div className="grid g2" style={{ marginTop: 16 }}>
        {certs.filter((c) => c.course !== "python" && c.key !== "bootcamp").reverse().map((c) => <Cert key={c.key} cert={c} name={name} />)}
      </div>
      <h2 style={{ marginTop: 40 }}>Python Programming</h2>
      <div className="grid g2" style={{ marginTop: 16 }}>
        {certs.filter((c) => c.course === "python").reverse().map((c) => <Cert key={c.key} cert={c} name={name} />)}
      </div>
    </div>
  );
}
