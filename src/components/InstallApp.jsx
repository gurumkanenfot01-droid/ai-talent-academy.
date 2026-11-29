import { useState } from "react";
import { Download, Share, PlusSquare, X, WifiOff } from "lucide-react";
import { useInstall } from "../lib/install.js";

export function InstallButton({ className = "btn sm", label = "Install the app" }) {
  const ins = useInstall();
  const [help, setHelp] = useState(false);
  if (!ins.show) return null;
  return (
    <>
      <button className={className} onClick={() => (ins.canPrompt ? ins.install() : setHelp(true))}><Download size={15} /> {label}</button>
      {help && <div className="modal-back" onClick={() => setHelp(false)}><div className="card modal install-help" onClick={(e) => e.stopPropagation()}>
        <div className="row"><b className="grow">Add AI Talent Academy to your home screen</b><button className="icon-btn" aria-label="Close" onClick={() => setHelp(false)}><X size={16} /></button></div>
        <ol><li>Open this site in <b>Safari</b>.</li><li>Tap the <b>Share</b> button <Share size={14} style={{ verticalAlign: -2 }} /> at the bottom.</li><li>Tap <b>Add to Home Screen</b> <PlusSquare size={14} style={{ verticalAlign: -2 }} />, then <b>Add</b>.</li></ol>
        <p className="small muted" style={{ margin: 0 }}>It opens full-screen like an app, and lessons you've opened keep working without internet.</p>
      </div></div>}
    </>
  );
}

export function OfflineBar() {
  const ins = useInstall();
  if (ins.online) return null;
  return <div className="offline-bar"><WifiOff size={15} /> You're offline. Lessons, notes and practice you've opened still work; the AI features and Community need internet.</div>;
}
