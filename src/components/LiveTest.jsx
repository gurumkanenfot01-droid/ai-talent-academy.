// Hands-on test of the live site: steps only a real person on the real site can check.
// Results are kept on this device; "Copy results" makes a summary to paste to support.
import { useState } from "react";
import { Check, X, Copy, ClipboardCheck } from "lucide-react";

const STEPS = [
  ["Sign in", "Sign out, sign in again. Your progress (lessons, practice, tests) is still there.", "#/account"],
  ["Teacher admin", "Teacher admin appears in the menu and the Students tab lists your students.", "#/teacher/students"],
  ["Lecture video (link)", "Teacher admin → Lecture videos → pick any lesson → paste any YouTube link → Save. Open that lesson: the video plays.", "#/teacher/videos"],
  ["Lecture video (upload)", "Upload a short MP4 (under 50 MB) to any lecture. It plays on that lecture page.", "#/teacher/videos"],
  ["Verified certificate", "Finish anything that earns a certificate (or use a student account that has one). Open Certificates → Verify page. Then open the same verify link in a private/incognito window: it says 'Valid certificate'.", "#/certificates"],
  ["Portfolio", "Get hired → Publish your portfolio → Publish. Open your link in a private window: the page shows.", "#/profile"],
  ["Study group", "Create a study group and post a message. From a second account (or a friend's), join it and see the message.", "#/groups"],
  ["Ask a teacher", "From a student account, ask a question. From the teacher account, answer it: it shows ✓ answered.", "#/ask"],
  ["Add + invite a student", "Add students → add your second email with 'Send invite email' ticked. The invite email arrives.", "#/teacher/add"],
  ["Translate", "Open any lesson → Translate → Yoruba (or your language): text changes; English (original) brings it back.", "#/skill/response-evaluation"],
  ["AI features", "Press 'Ask AI' and ask a question: an answer appears. In a lesson's written task, AI feedback appears after you submit.", "#/classroom"],
  ["Pause a student", "Pause a test student in Teacher admin. On their account they see 'Your account is paused'. Activate again.", "#/teacher/students"],
  ["Install on phone", "On your phone: 'Install the app' (or browser menu → Add to Home screen). It opens like an app.", "#/"],
];
const KEY = "ata-live-test";
const load = () => { try { return JSON.parse(localStorage.getItem(KEY) || "{}"); } catch { return {}; } };

export default function LiveTest() {
  const [res, setRes] = useState(load);
  const [copied, setCopied] = useState(false);
  const set = (i, v) => { const r = { ...res, [i]: { ...(res[i] || {}), ...v } }; setRes(r); try { localStorage.setItem(KEY, JSON.stringify(r)); } catch { /* ignore */ } };
  const ok = STEPS.filter((_, i) => res[i]?.s === "ok").length, bad = STEPS.filter((_, i) => res[i]?.s === "bad").length;
  const summary = () => STEPS.map(([t], i) => `${res[i]?.s === "ok" ? "✓" : res[i]?.s === "bad" ? "✗" : "–"} ${i + 1}. ${t}${res[i]?.note ? `: ${res[i].note}` : ""}`).join("\n");
  return (
    <div className="card stack" style={{ marginTop: 16 }} id="live-test">
      <div className="row wrap"><ClipboardCheck size={20} color="var(--brand)" /><h2 className="h3like grow">Hands-on test of the live site</h2><span className="chip">{ok} ✓ · {bad} ✗ · {STEPS.length - ok - bad} to do</span></div>
      <p className="small muted" style={{ margin: 0 }}>Do these on your real site. Mark each one; if something fails, write what you saw. Then press <b>Copy results</b> and paste them to Claude.</p>
      <ol className="lt-list">
        {STEPS.map(([t, how, href], i) => (
          <li key={i} className={`lt-item ${res[i]?.s || ""}`}>
            <div className="grow"><b>{t}</b><span className="small muted">{how}</span>
              {res[i]?.s === "bad" && <input className="input" aria-label={`What went wrong in step ${i + 1}`} placeholder="What did you see? (error message, what happened)" value={res[i]?.note || ""} onChange={(e) => set(i, { note: e.target.value })} />}
            </div>
            <div className="lt-btns">
              <a className="btn sm ghost" href={href}>Open</a>
              <button className={`btn sm${res[i]?.s === "ok" ? " primary" : ""}`} aria-pressed={res[i]?.s === "ok"} onClick={() => set(i, { s: res[i]?.s === "ok" ? null : "ok" })}><Check size={14} /> Worked</button>
              <button className={`btn sm${res[i]?.s === "bad" ? " lt-bad" : ""}`} aria-pressed={res[i]?.s === "bad"} onClick={() => set(i, { s: res[i]?.s === "bad" ? null : "bad" })}><X size={14} /> Problem</button>
            </div>
          </li>
        ))}
      </ol>
      <button className="btn primary" style={{ width: "fit-content" }} onClick={() => { navigator.clipboard?.writeText(`Live test results\n${summary()}`); setCopied(true); setTimeout(() => setCopied(false), 1800); }}>{copied ? <Check size={15} /> : <Copy size={15} />} Copy results</button>
    </div>
  );
}
