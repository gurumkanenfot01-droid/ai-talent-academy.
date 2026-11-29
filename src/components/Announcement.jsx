// The teacher's announcement (Teacher admin → Settings), shown above every page until hidden.
import { useState } from "react";
import { Megaphone, X } from "lucide-react";
import { useAdminData, getSettings } from "../admin/api.js";

export default function Announcement() {
  const { data } = useAdminData(getSettings, []);
  const a = data?.announcement;
  const id = a?.at || a?.text;
  const [hidden, setHidden] = useState(() => { try { return localStorage.getItem("ata-ann-hidden") || ""; } catch { return ""; } });
  if (!a?.on || !a.text || String(id) === hidden) return null;
  const close = () => { try { localStorage.setItem("ata-ann-hidden", String(id)); } catch { /* ignore */ } setHidden(String(id)); };
  return (
    <div className="ann-bar" role="status">
      <Megaphone size={17} aria-hidden /><span className="grow">{a.text}</span>
      <button className="icon-btn sm" aria-label="Hide announcement" onClick={close}><X size={15} /></button>
    </div>
  );
}

// A teacher paused or removed this account.
export function Blocked({ status }) {
  return (
    <div className="page narrow card stack" style={{ marginTop: 30 }}>
      <h1 style={{ fontSize: "1.6rem" }}>{status === "removed" ? "This account was removed" : "Your account is paused"}</h1>
      <p className="muted" style={{ margin: 0 }}>{status === "removed" ? "Your teacher removed this account from the academy." : "Your teacher has paused this account for now, so you can't use the lessons or save progress."} If you think this is a mistake, please contact your teacher.</p>
      <a className="btn" href="#/account" style={{ width: "fit-content" }}>Account / sign out</a>
    </div>
  );
}
