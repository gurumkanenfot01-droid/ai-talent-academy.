import { useEffect, useRef, useState } from "react";
import QRCode from "qrcode";
import { Download, Lock, Share2, ShieldCheck, BadgePlus, Link2, Check } from "lucide-react";
import { registerCertificates, verifyUrl, linkedInAddUrl, DEMO as SOCIAL_DEMO } from "../social/api.js";
import { useStore, updateCv } from "../lib/store.js";
import { useAuth } from "../lib/auth.js";
import { certificateList, drawCertificate } from "../lib/certs.js";

function Cert({ cert, name, online }) {
  const ref = useRef(null);
  const [copied, setCopied] = useState(false);
  useEffect(() => {
    if (!cert.unlocked) return;
    let live = true;
    (async () => {
      await document.fonts.ready;
      let qr = null;
      if (online) {
        const url = await QRCode.toDataURL(verifyUrl(cert.id), { margin: 1, width: 300, color: { dark: "#0B2545", light: "#FFFDF8" } }).catch(() => null);
        if (url) qr = await new Promise((res) => { const im = new Image(); im.onload = () => res(im); im.onerror = () => res(null); im.src = url; });
      }
      if (live && ref.current) drawCertificate(ref.current, cert, name, qr);
    })();
    return () => { live = false; };
  }, [cert, name, online]);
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
            {online && <>
              <a className="btn sm" href={linkedInAddUrl({ code: cert.id, title: cert.title, issued_at: cert.date })} target="_blank" rel="noreferrer"><BadgePlus size={15} /> Add to LinkedIn</a>
              <a className="btn sm ghost" href={`#/verify/${cert.id}`}><ShieldCheck size={15} /> Verify page</a>
              <button className="btn sm ghost" onClick={() => { navigator.clipboard?.writeText(verifyUrl(cert.id)); setCopied(true); setTimeout(() => setCopied(false), 1500); }}>{copied ? <Check size={15} /> : <Link2 size={15} />} Copy verify link</button>
            </>}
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
  const userId = auth.session?.user?.id || "";
  const certs = certificateList(st, name, userId);
  const online = SOCIAL_DEMO || !!auth.session;
  const [registered, setRegistered] = useState(false);
  // Record earned certificates online so anyone can verify them with the code / QR
  const earnedKey = certs.filter((c) => c.unlocked).map((c) => c.id).join();
  useEffect(() => {
    if (!online || !earnedKey || !name.trim()) return;
    registerCertificates(certs.filter((c) => c.unlocked).map((c) => ({ code: c.id, holder_name: name.trim(), title: c.title, subtitle: c.subtitle, score: c.score, issued_at: new Date(c.date).toISOString() })))
      .then(() => setRegistered(true)).catch(() => setRegistered(false));
  }, [earnedKey, name, online]); // eslint-disable-line react-hooks/exhaustive-deps
  return (
    <div className="page">
      <div className="eyebrow">Certificates</div>
      <h1 style={{ fontSize: "2.1rem", marginTop: 6 }}>Your certificates</h1>
      <p className="muted">Complete every module in a part (70%+ each) to earn its certificate. Finish them all for the AI Talent Professional certificate.</p>
      <div className="field" style={{ maxWidth: 420, marginTop: 16 }}>
        <label htmlFor="cert-name">Name on certificates</label>
        <input id="cert-name" className="input" value={st.cv.name || ""} placeholder={auth.profile?.full_name || "Your full name"} onChange={(e) => updateCv({ name: e.target.value })} />
      </div>
      {online
        ? <div className="notice" style={{ marginTop: 12 }}><ShieldCheck size={15} /> Your certificates are <b>verified</b>: each has a QR code and a link anyone (a recruiter, a platform) can open to check it's real. Add them to LinkedIn with one tap.</div>
        : <div className="notice" style={{ marginTop: 12 }}><ShieldCheck size={15} /> <a href="#/account">Sign in</a> to make your certificates verifiable (QR code, verify link and Add to LinkedIn).</div>}
      {/* Earlier courses: shown only to students who already earned them, so their verify links keep working */}
      {certs.some((c) => (c.key === "bootcamp" || c.key === "week2") && c.unlocked) && <>
        <h2 style={{ marginTop: 32 }}>Earned earlier</h2>
        <div className="grid g2" style={{ marginTop: 16 }}>
          {certs.filter((c) => (c.key === "bootcamp" || c.key === "week2") && c.unlocked).map((c) => <Cert key={c.key} cert={c} name={name} online={online && registered} />)}
        </div>
      </>}
      <h2 style={{ marginTop: 40 }}>AI Platform Skills</h2>
      <div className="grid g2" style={{ marginTop: 16 }}>
        {certs.filter((c) => c.course !== "python" && c.key !== "bootcamp" && c.key !== "week2").reverse().map((c) => <Cert key={c.key} cert={c} name={name} online={online && registered} />)}
      </div>
      <h2 style={{ marginTop: 40 }}>Python Programming</h2>
      <div className="grid g2" style={{ marginTop: 16 }}>
        {certs.filter((c) => c.course === "python").reverse().map((c) => <Cert key={c.key} cert={c} name={name} online={online && registered} />)}
      </div>
    </div>
  );
}
