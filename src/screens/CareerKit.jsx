// Career kit pages built from the 7-Day course:
//  - SampleCvs (#/cvlab/samples): 12 sample CVs, every line explained, plus the job-to-AI word map and the ChatGPT method.
//  - LinkedIn (#/linkedin): headline / About / banner / skills builder and a profile checklist.
//  - Setup (#/setup, #/setup/accounts, #/setup/tracker): honest setup checklist, sign-up guides, application tracker, messages.
//  - Playbook (#/interviews/playbook): answer method, bridge phrases, common and role questions, mock scorecard.
import { useEffect, useMemo, useState } from "react";
import { Copy, Check, CheckCircle2, Circle, FileText, Lightbulb, ShieldCheck, Plus, Trash2, Mic, Eye, Volume2, ArrowRight, Users, ListChecks, Mail, CalendarDays, AlertTriangle, Sparkles } from "lucide-react";
import PageHero from "../components/PageHero.jsx";
import { ROLES12, role12ById, ROLE_QS, COMMON_QS, BRIDGES } from "../bootcamp/roles.js";
import { useStore, savePath, setKit, getState } from "../lib/store.js";
import { speak, stopSpeaking } from "../components/Walkthrough.jsx";

function CopyBtn({ text, label = "Copy" }) {
  const [ok, setOk] = useState(false);
  return <button className="btn sm" onClick={() => navigator.clipboard?.writeText(text).then(() => { setOk(true); setTimeout(() => setOk(false), 1500); })}>{ok ? <><Check size={14} /> Copied</> : <><Copy size={14} /> {label}</>}</button>;
}
function RolePicker({ value, onChange }) {
  return <div className="kit-roles">{ROLES12.map((r) => <button key={r.id} className={`chip-btn${value === r.id ? " on" : ""}`} onClick={() => onChange(r.id)}>{r.name}</button>)}</div>;
}
function Check1({ id, label, detail }) {
  const st = useStore();
  const on = !!st.path?.[id];
  return <button className={`boot-hw${on ? " on" : ""}`} onClick={() => savePath(id, on ? null : Date.now())}>{on ? <CheckCircle2 size={18} /> : <Circle size={18} />}<span><b>{label}</b>{detail && <span className="small muted" style={{ display: "block" }}>{detail}</span>}</span></button>;
}

// ---------------- Sample CVs ----------------
const MAP = [["Marked scripts with a marking scheme", "Rating with a rubric"], ["Wrote model answers", "Writing ideal responses"], ["Proofread or edited documents", "Reviewing and rewriting AI text"], ["Checked invoices, records or data", "Fact-checking and attention to detail"], ["Followed company procedures", "Following guidelines"], ["Reported problems to a supervisor", "Flagging tasks"], ["Trained new staff", "Understanding quality standards"], ["Explained things to customers or students", "Clear written explanations"], ["Tested products or code", "Evaluating outputs"]];
const GPT_PROMPT = "The second attachment is the CV I want to optimise. The first attachment is the CV I want to use as a model. Look at the background and experience in the second CV and rewrite it for an AI training role, using the layout and style of the first CV. Keep it to 2 pages. Do not add unnecessary information. Do not invent jobs, dates, degrees, certificates, numbers or skills I don't have. Make it a CV that Mercor, micro1 and other AI training platforms would accept.";

const CV_IMG = { generalist: "d3-p012-006", education: "d3-p014-007", finance: "d3-p016-008", legal: "d3-p018-009", coding: "d3-p020-010", data: "d3-p022-011", marketing: "d3-p024-012", engineering: "d3-p026-013", writing: "d3-p028-014", agriculture: "d3-p030-015", chemistry: "d3-p032-016", hausa: "d3-p034-017" };
export function SampleCvs() {
  const [id, setId] = useState("generalist");
  const [why, setWhy] = useState(true);
  const r = role12ById[id];
  const text = [`Nenfot Jabari`, r.cvTitle, "City, Country · phone · email · linkedin.com/in/yourname", "", "EXPERIENCE", ...r.lines.map(([l]) => `• ${l}`)].join("\n");
  return (
    <div className="page narrow">
      <PageHero eyebrow="CV Lab · From the 7-Day Bootcamp" title="12 sample CVs, line by line" photo="writing" accent="teal"
        text="Pick the role closest to yours. Every experience point shows why it works. Copy the shape, never the facts: use your own true jobs, dates and numbers." />
      <div className="row wrap" style={{ gap: 8, marginTop: 14 }}><a className="btn sm" href="#/cvlab">← Back to CV Lab</a><a className="btn sm" href="#/bootcamp/3">Day 3: CV Optimisation</a></div>
      <section className="card stack" style={{ marginTop: 16 }}>
        <RolePicker value={id} onChange={setId} />
        <figure className="mk-pic" style={{ margin: 0 }}><a href={`bootcamp/${CV_IMG[id]}.webp`} target="_blank" rel="noreferrer"><img src={`bootcamp/${CV_IMG[id]}.webp`} alt={`Full sample CV: ${r.name}`} loading="lazy" /></a><figcaption>The full sample CV for {r.name} (fictional details). Tap to open it full size. Below: every point explained.</figcaption></figure>
        <div className="kit-cv">
          <div className="cv-doc">
            <div className="cv-doc-name">Nenfot Jabari</div>
            <div className="cv-doc-contact"><b>{r.cvTitle}</b></div>
            <div className="cv-doc-contact">City, Country · phone · email · linkedin.com/in/yourname</div>
            <div className="cv-doc-h">SUMMARY</div>
            <p className="cv-doc-p">{r.about.replace(/^I am an? /, "").replace(/^./, (c) => c.toUpperCase())} Hands-on practice in AI training: {r.top5.slice(0, 3).join(", ").toLowerCase()}.</p>
            <div className="cv-doc-h">CORE SKILLS</div>
            <p className="cv-doc-p">{r.top5.join(" · ")}</p>
            <div className="cv-doc-h">EXPERIENCE (every point explained)</div>
            {r.lines.map(([l, w], k) => <div key={k} className="kit-line"><div className="cv-doc-li">{l}</div>{why && <div className="kit-why"><Lightbulb size={13} /> {w}</div>}</div>)}
          </div>
        </div>
        <div className="row wrap" style={{ gap: 8 }}><button className="btn sm ghost" onClick={() => setWhy(!why)}><Eye size={14} /> {why ? "Hide" : "Show"} explanations</button><CopyBtn text={text} label="Copy the experience points" /></div>
        <div className="small muted">The first 3–4 points are AI training practice (shown honestly, as training); the rest map real job duties to AI training skills.</div>
      </section>
      <section className="card stack" style={{ marginTop: 16 }}>
        <h2 style={{ fontSize: "1.2rem" }}>Map your job to AI training words</h2>
        <div className="mk-table-wrap"><table className="mk-table"><thead><tr><th>What you did at work</th><th>AI training word</th></tr></thead><tbody>{MAP.map(([a, b]) => <tr key={a}><td>{a}</td><td><b>{b}</b></td></tr>)}</tbody></table></div>
      </section>
      <section className="card stack" style={{ marginTop: 16 }}>
        <h2 style={{ fontSize: "1.2rem" }}>The ChatGPT method</h2>
        <ol className="small" style={{ margin: 0 }}><li>Upload a model CV first (one of the samples above), then your old CV.</li><li>Use the prompt below.</li><li>Read the answer line by line: put back anything dropped, delete anything untrue.</li><li>Add keywords from the job post last.</li><li>Scan it in CV Lab and optimise it to 90+.</li></ol>
        <div className="boot-a">{GPT_PROMPT}</div>
        <div className="row wrap" style={{ gap: 8 }}><CopyBtn text={GPT_PROMPT} label="Copy the prompt" /><a className="btn sm primary" href="#/cvlab">Scan my CV <ArrowRight size={14} /></a></div>
        <div className="fb-note bad"><AlertTriangle size={15} /><span>AI tools sometimes add made-up numbers ("improved results by 40%"). Delete any number you can't prove: the interviewer will ask about it.</span></div>
      </section>
    </div>
  );
}

// ---------------- LinkedIn ----------------
export function LinkedInPage() {
  const [id, setId] = useState("generalist");
  const r = role12ById[id];
  const [title, setTitle] = useState(r.headline.split(" | ")[0]);
  const [skills, setSkills] = useState(r.headline.split(" | ")[1] || "");
  const [strength, setStrength] = useState(r.headline.split(" | ")[2] || "");
  const [p1, setP1] = useState(r.about), [p2, setP2] = useState(""), [p3, setP3] = useState("I am open to remote AI training, response evaluation and content review roles.");
  useEffect(() => { const [a, b, c] = r.headline.split(" | "); setTitle(a); setSkills(b || ""); setStrength(c || ""); setP1(r.about); }, [id]); // eslint-disable-line react-hooks/exhaustive-deps
  const headline = [title, skills, strength].filter(Boolean).join(" | ");
  const about = [p1, p2, p3].filter((x) => x.trim()).join("\n\n");
  const aboutWords = about.split(/\s+/).filter(Boolean).length;
  const ask = "Hi [Name], I hope you're well. I'm moving into AI training work, where attention to detail and clear writing matter a lot. Would you be happy to write a short LinkedIn recommendation about my work on [team/role], especially [one or two strengths]? Thank you so much. [Your name]";
  return (
    <div className="page narrow">
      <PageHero eyebrow="Career · From Day 4" title="LinkedIn optimiser" photo="team" accent="teal" text="Your LinkedIn is your CV online, and they must tell the same story. Build your headline and About here, then tick off every part of your profile." />
      <section className="card stack" style={{ marginTop: 16 }}>
        <div className="small faint" style={{ fontWeight: 700 }}>START FROM A ROLE</div>
        <RolePicker value={id} onChange={setId} />
      </section>
      <section className="card stack" style={{ marginTop: 16 }}>
        <h2 style={{ fontSize: "1.2rem" }}>1. Headline</h2>
        <p className="small muted" style={{ margin: 0 }}>Formula: [AI training title] | [2 key skills] | [your strength or field]. It shows under your name everywhere.</p>
        <div className="grid g3"><input className="input" value={title} onChange={(e) => setTitle(e.target.value)} placeholder="AI training title" /><input className="input" value={skills} onChange={(e) => setSkills(e.target.value)} placeholder="2 key skills" /><input className="input" value={strength} onChange={(e) => setStrength(e.target.value)} placeholder="Strength or field" /></div>
        <div className="boot-a"><b>{headline}</b></div>
        <div className="row wrap" style={{ gap: 8 }}><span className={`small ${headline.length > 220 ? "" : "faint"}`} style={headline.length > 220 ? { color: "var(--bad)" } : undefined}>{headline.length}/220 characters</span><CopyBtn text={headline} /></div>
      </section>
      <section className="card stack" style={{ marginTop: 16 }}>
        <h2 style={{ fontSize: "1.2rem" }}>2. About (3 short paragraphs, 150–250 words)</h2>
        <label className="small faint" htmlFor="li-p1">1 · Who you are: role and years of experience</label><textarea id="li-p1" className="input" rows={2} value={p1} onChange={(e) => setP1(e.target.value)} />
        <label className="small faint" htmlFor="li-p2">2 · What you do well, with one real example ("In AI training practice I … At work I [one real result with a number].")</label><textarea id="li-p2" className="input" rows={3} value={p2} onChange={(e) => setP2(e.target.value)} placeholder="In AI training practice I rate and compare AI responses using rubrics and write short justifications. At work I followed detailed guidelines on 40–60 cases a day and trained new staff on quality rules." />
        <label className="small faint" htmlFor="li-p3">3 · What you want: the roles you're open to</label><textarea id="li-p3" className="input" rows={2} value={p3} onChange={(e) => setP3(e.target.value)} />
        <div className="row wrap" style={{ gap: 8 }}><span className="small" style={{ color: aboutWords < 150 || aboutWords > 250 ? "var(--bad)" : "var(--ok)" }}>{aboutWords} words {aboutWords < 150 ? "(add more)" : aboutWords > 250 ? "(shorten)" : "✓"}</span><CopyBtn text={about} label="Copy About" /></div>
      </section>
      <section className="card stack" style={{ marginTop: 16 }}>
        <h2 style={{ fontSize: "1.2rem" }}>3. Banner and top 5 skills</h2>
        <div><div className="small faint">Banner keywords (make it free on Canva: search "LinkedIn banner")</div><div className="boot-a">{r.banner}</div></div>
        <div><div className="small faint">Top 5 skills, most relevant first</div><div className="kit-roles">{r.top5.map((s) => <span key={s} className="chip brand-chip">{s}</span>)}</div></div>
      </section>
      <section className="card stack" style={{ marginTop: 16 }}>
        <h2 style={{ fontSize: "1.2rem" }}>4. Profile checklist</h2>
        {[["photo", "Photo: clear face, plain background, light in front", "No group photos, sunglasses, filters or logos."], ["banner", "Banner with 3–4 keywords", null], ["headline", "Headline using the formula", null], ["about", "About: 3 paragraphs, 150–250 words", null], ["exp", "Experience matches my CV exactly (titles and dates)", "Add AI Training Practice honestly, type Training."], ["skills", "Top 5 relevant skills first", null], ["certs", "Only real certifications, with issuer and date", null], ["link", "Custom link set (Me → View profile → Edit public profile & URL) and on my CV", null], ["otw", "Open to Work: AI Trainer, AI Evaluator, Data Annotator, Content Reviewer; Remote; Contract", null], ["rec", "Asked 1–2 people for a recommendation", null], ["2fa", "Two-step verification on (Settings → Sign in & security)", null]].map(([k, l, d]) => <Check1 key={k} id={`li:${k}`} label={l} detail={d} />)}
      </section>
      <section className="card stack" style={{ marginTop: 16 }}>
        <h2 style={{ fontSize: "1.2rem" }}>Recommendation request</h2>
        <div className="boot-a">{ask}</div><CopyBtn text={ask} />
        <div className="fb-note bad"><ShieldCheck size={15} /><span>Never post project tasks, prompts, client names or screenshots: projects are confidential. Ignore anyone offering a "guaranteed AI job" for a fee.</span></div>
      </section>
    </div>
  );
}

// ---------------- Setup, accounts and tracker ----------------
const SETUP = [
  ["laptop", "Laptop with the latest Chrome", "Menu ⋮ → Help → About Google Chrome. No phone browser for interviews."],
  ["cam", "Camera and mic tested; light in front; camera at eye level", "Chrome: Settings → Privacy and security → Site settings → Camera / Microphone."],
  ["ext", "VPN, ad blockers and privacy extensions off for interviews", null],
  ["corner", "Quiet interview corner ready, headphones with mic", null],
  ["net", "Internet 10+ Mbps down / 3+ up, backup mobile data ready", null],
  ["phone", "My own mobile number, in my name, in my country (not VoIP)", "Never share a one-time code (OTP) with anyone."],
  ["email", "Professional email with two-step verification and an \"AI Work\" folder", null],
  ["id", "Valid ID in my own name; sharp photo with all 4 corners", "Never edit an ID or use anyone else's."],
  ["names", "Names match on ID, CV, LinkedIn, profiles, phone and bank", null],
  ["pay", "Payment account ready in my name (bank, PayPal, Payoneer, Wise or Stripe as allowed)", null],
  ["tax", "I know how I'll report income (UK: HMRC Self Assessment)", null],
  ["country", "I know which platforms accept my country", "No VPN, proxy, RDP or fake details: be where you are."],
];
const PLATFORMS = [
  { name: "Mercor", url: "work.mercor.com", steps: ["Sign up with your professional email or Google; verify your email (check spam).", "Upload your CV (PDF); fix every auto-filled field by hand.", "Add LinkedIn, city and country, and hours per week.", "Explore jobs: search for your 3 roles and read each post fully, then Apply.", "Take the free practice interview first (Assessments tab), then the AI interview (~20 min) for each role type, then any assessments.", "Offer: accept → contract → ID → payment → onboarding."] },
  { name: "micro1", url: "micro1.ai", steps: ["Open the jobs or experts page and choose a role that matches your skill.", "Create your account and upload your CV.", "Choose ONE core skill: your strongest real skill.", "Use Interview Prep and watch the demo.", "Interview with Zara (AI recruiter): field + scenario questions, with a data or coding exercise for some roles.", "Not passed? Ask for feedback. Matched? Onboarding, ID, payment."] },
  { name: "Handshake AI", url: "Handshake AI Fellowship page", steps: ["Sign up with email or Google; connecting a school is optional.", "Verify your phone by text code; answer work authorisation questions honestly (read 'International fellows' first if outside the US).", "Complete expertise and profile; CV as a PDF under 50 MB; accept the terms and contractor agreement.", "Complete ID verification and Stripe payout setup, then wait for a project invitation by email."] },
  { name: "Outlier", url: "outlier.ai", steps: ["Check the country list first (working location policy).", "Sign up, upload your CV and link LinkedIn.", "Verify your ID through Persona (5–10 min; review 1–2 days) with ID from the country you work in.", "Choose your strongest 5–10 real skills; take the short video skill screenings."] },
  { name: "Workada", url: "workada.com", steps: ["Apply with your details, LinkedIn and CV (eligible countries aren't listed publicly, so check first).", "If shortlisted: a real interview, then onboarding and training.", "Join a project team with a team lead and weekly check-ins; pay per approved task or project."] },
  { name: "Others", url: "Mindrift · Pareto AI · OpenTrain AI · RWS TrainAI", steps: ["Each has its own steps: sign up, test or train, then match to tasks.", "Mindrift: AI tutor and writing tasks. Pareto: mostly written assessments. OpenTrain: you set your own rate. RWS TrainAI: data and language tasks.", "Never pay to get a job, and never buy 'verified accounts'."] },
];
const MESSAGES = [
  ["Polite follow-up to support", "Subject: Application status — [Your name]\n\nHello, I applied for the [role] role on [date] and completed the AI interview the same day. My profile has shown \"under review\" for three weeks. Could you let me know if anything else is needed from me? Thank you for your help.\n\nKind regards,\n[Your name] ([email])"],
  ["Accepting an offer", "Hello, thank you for the offer for [project]. I'm happy to accept and will complete the contract, ID check and payment setup today. I'm available up to [hours] hours a week from [day].\n\nKind regards,\n[Your name]"],
  ["Asking for interview feedback", "Hello, thank you for the interview opportunity. I'd appreciate any feedback on how I could improve, so I can prepare better next time.\n\nKind regards,\n[Your name]"],
];
const TKEY = "ata-tracker-v1";
const loadT = () => { try { return JSON.parse(localStorage.getItem(TKEY) || "[]"); } catch { return []; } };

function Tracker() {
  const st = useStore();
  const rows = st.kit?.tracker || [];
  // one-time move of rows saved by the older, device-only tracker
  useEffect(() => { const old = loadT(); if (old.length) { const have = new Set((getState().kit?.tracker || []).map((r) => r.id)); setKit("tracker", [...old.filter((r) => !have.has(r.id)), ...(getState().kit?.tracker || [])]); try { localStorage.removeItem(TKEY); } catch { /* ignore */ } } }, []);
  const [f, setF] = useState({ platform: "Mercor", role: "", status: "Applied", next: "" });
  const save = (r) => setKit("tracker", r);
  const remove = (id) => { setKit("removed", [...(getState().kit?.removed || []), id]); save(rows.filter((x) => x.id !== id)); };
  const STATUS = ["Applied", "Interview done", "Assessment", "Under review", "Offer", "Active", "Not selected"];
  const old = (r) => (Date.now() - r.at) / 86400000 > 14 && ["Applied", "Interview done", "Under review", "Assessment"].includes(r.status);
  return (
    <section className="card stack" style={{ marginTop: 16 }}>
      <div className="row"><ListChecks size={20} color="var(--brand)" /><h2 className="grow" style={{ fontSize: "1.2rem" }}>Application tracker</h2><span className="chip">{rows.length}</span></div>
      <p className="small muted" style={{ margin: 0 }}>One row per application. Check it for 10 minutes a day; follow up on anything waiting more than 2 weeks. Saved with your progress, and synced to your account when you're signed in.</p>
      <div className="kit-tform">
        <select className="input" value={f.platform} onChange={(e) => setF({ ...f, platform: e.target.value })}>{["Mercor", "micro1", "Handshake AI", "Outlier", "Workada", "Mindrift", "Pareto AI", "OpenTrain AI", "RWS TrainAI", "Other"].map((p) => <option key={p}>{p}</option>)}</select>
        <input className="input" placeholder="Role (e.g. AI Response Evaluator)" value={f.role} onChange={(e) => setF({ ...f, role: e.target.value })} />
        <select className="input" value={f.status} onChange={(e) => setF({ ...f, status: e.target.value })}>{STATUS.map((s) => <option key={s}>{s}</option>)}</select>
        <input className="input" placeholder="Next step" value={f.next} onChange={(e) => setF({ ...f, next: e.target.value })} />
        <button className="btn primary" disabled={!f.role.trim()} onClick={() => { save([{ ...f, id: Date.now(), at: Date.now() }, ...rows]); setF({ ...f, role: "", next: "" }); }}><Plus size={15} /> Add</button>
      </div>
      {rows.map((r) => (
        <div key={r.id} className={`kit-trow${old(r) ? " old" : ""}`}>
          <div className="grow"><b>{r.platform}</b> · {r.role}<div className="small faint">{new Date(r.at).toLocaleDateString()}{r.next ? ` · Next: ${r.next}` : ""}{old(r) ? " · Waiting 2+ weeks: follow up politely" : ""}</div></div>
          <select className="input" value={r.status} onChange={(e) => save(rows.map((x) => (x.id === r.id ? { ...x, status: e.target.value, edited: Date.now() } : x)))}>{STATUS.map((s) => <option key={s}>{s}</option>)}</select>
          <button className="icon-btn" aria-label="Delete" onClick={() => remove(r.id)}><Trash2 size={15} /></button>
        </div>
      ))}
    </section>
  );
}

export function Setup({ route }) {
  const st = useStore();
  const tab = route[1] || "checklist";
  const done = SETUP.filter(([k]) => st.path?.[`setup:${k}`]).length;
  const TABS = [["checklist", "Honest setup", ShieldCheck], ["accounts", "Create accounts", Users], ["tracker", "Tracker & messages", ListChecks], ["worklog", "Work log", CalendarDays], ["typing", "Typing test", Sparkles]];
  return (
    <div className="page narrow">
      <PageHero eyebrow="Get set up · From Days 5–6" title="Set up honestly, sign up everywhere you're accepted" photo="setup" accent="teal"
        text="Device, phone, email, ID and payment ready in your own name; step-by-step sign-up for each platform; a tracker for every application; a work log for pay and tax; and a typing test." stats={[[`${done}/${SETUP.length}`, "setup items done"]]} />
      <nav className="cv-tabs" role="tablist" style={{ marginTop: 14 }}>{TABS.map(([id, l, I]) => <a key={id} role="tab" aria-selected={tab === id} className={tab === id ? "on" : ""} href={`#/setup${id === "checklist" ? "" : `/${id}`}`}><I size={15} /> {l}</a>)}</nav>
      {tab === "checklist" && <section className="card stack" style={{ marginTop: 16 }}>
        <h2 style={{ fontSize: "1.2rem" }}>Final setup checklist</h2>
        {SETUP.map(([k, l, d]) => <Check1 key={k} id={`setup:${k}`} label={l} detail={d} />)}
        <div className="fb-note bad"><AlertTriangle size={15} /><span>Platforms compare your ID country, IP, phone and bank. Using a VPN, proxy, RDP or someone else's details gets accounts closed and pay held back. If a platform doesn't accept your country, move on: there are many others.</span></div>
        <div className="row wrap" style={{ gap: 8 }}><a className="btn" href="#/bootcamp/5">Day 5: Honest setup</a><a className="btn" href="#/interviews/live">Test camera & mic in a practice interview</a></div>
      </section>}
      {tab === "accounts" && <>
        <section className="card stack" style={{ marginTop: 16 }}>
          <h2 style={{ fontSize: "1.2rem" }}>The 6 steps every platform uses</h2>
          <ol style={{ margin: 0 }}><li>Sign up with email (or Google)</li><li>Verify email and phone</li><li>Profile + CV (PDF); check every field</li><li>ID check (sometimes a selfie)</li><li>Tests or interview</li><li>Payment setup (often after acceptance)</li></ol>
          <div className="fb-note mid"><Lightbulb size={15} /><span>One account per person, per platform. Never share an account or let anyone else work on yours. Platform steps were checked in November 2026; always confirm on each platform's own pages.</span></div>
        </section>
        {PLATFORMS.map((p) => <section key={p.name} className="card stack" style={{ marginTop: 12 }}>
          <div className="row"><b className="grow" style={{ fontSize: "1.05rem" }}>{p.name}</b><span className="small faint">{p.url}</span></div>
          <ol className="small" style={{ margin: 0 }}>{p.steps.map((s) => <li key={s}>{s}</li>)}</ol>
          <Check1 id={`acct:${p.name}`} label={`I've created my ${p.name} account${p.name === "Others" ? "s" : ""}`} />
        </section>)}
      </>}
      {tab === "worklog" && <WorkLog />}
      {tab === "typing" && <TypingTest />}
      {tab === "tracker" && <>
        <Tracker />
        <section className="card stack" style={{ marginTop: 16 }}>
          <div className="row"><Mail size={20} color="var(--brand)" /><h2 className="grow" style={{ fontSize: "1.2rem" }}>Useful messages</h2></div>
          {MESSAGES.map(([t, m]) => <div key={t}><b>{t}</b><div className="boot-a" style={{ whiteSpace: "pre-wrap", marginTop: 6 }}>{m}</div><div style={{ marginTop: 6 }}><CopyBtn text={m} /></div></div>)}
        </section>
      </>}
    </div>
  );
}


// ---------------- Work log (Day 1 & 5: keep a log for tax and to see which work pays best) ----------------
function WorkLog() {
  const st = useStore();
  const rows = st.kit?.worklog || [];
  const today = new Date().toISOString().slice(0, 10);
  const [f, setF] = useState({ date: today, platform: "Mercor", project: "", hours: "", pay: "" });
  const cur = st.kit?.currency || "£";
  const save = (r) => setKit("worklog", r);
  const hours = rows.reduce((a, r) => a + (+r.hours || 0), 0), pay = rows.reduce((a, r) => a + (+r.pay || 0), 0);
  const byP = Object.values(rows.reduce((m, r) => { const k = r.platform; m[k] = m[k] || { platform: k, hours: 0, pay: 0 }; m[k].hours += +r.hours || 0; m[k].pay += +r.pay || 0; return m; }, {})).sort((a, b) => b.pay / (b.hours || 1) - a.pay / (a.hours || 1));
  const csv = () => { const lines = [["Date", "Platform", "Project", "Hours", `Paid (${cur})`], ...rows.map((r) => [r.date, r.platform, r.project, r.hours, r.pay])]; const blob = new Blob([lines.map((l) => l.map((v) => `"${String(v ?? "").replace(/"/g, '""')}"`).join(",")).join("\n")], { type: "text/csv" }); const a = Object.assign(document.createElement("a"), { href: URL.createObjectURL(blob), download: `ai-work-log-${today}.csv` }); a.click(); };
  return (
    <section className="card stack" style={{ marginTop: 16 }}>
      <div className="row wrap" style={{ gap: 8 }}><CalendarDays size={20} color="var(--brand)" /><h2 className="grow" style={{ fontSize: "1.2rem" }}>Work log</h2>
        <select className="input" style={{ width: "auto" }} value={cur} onChange={(e) => setKit("currency", e.target.value)} aria-label="Currency">{["£", "$", "€", "₦", "₵", "KSh", "R"].map((c) => <option key={c}>{c}</option>)}</select>
        {rows.length > 0 && <button className="btn sm" onClick={csv}><FileText size={14} /> Download CSV</button>}</div>
      <p className="small muted" style={{ margin: 0 }}>Log every work session from day one. It makes your tax return easy (UK: HMRC Self Assessment; elsewhere, your local rules) and shows which platform pays best for your time. Synced with your progress.</p>
      <div className="kit-tform kit-wform">
        <input className="input" type="date" value={f.date} onChange={(e) => setF({ ...f, date: e.target.value })} aria-label="Date" />
        <select className="input" value={f.platform} onChange={(e) => setF({ ...f, platform: e.target.value })}>{["Mercor", "micro1", "Handshake AI", "Outlier", "Workada", "Mindrift", "Pareto AI", "OpenTrain AI", "RWS TrainAI", "Other"].map((p) => <option key={p}>{p}</option>)}</select>
        <input className="input" placeholder="Project" value={f.project} onChange={(e) => setF({ ...f, project: e.target.value })} />
        <input className="input" type="number" min="0" step="0.25" placeholder="Hours" value={f.hours} onChange={(e) => setF({ ...f, hours: e.target.value })} />
        <input className="input" type="number" min="0" step="0.01" placeholder={`Paid (${cur}), if known`} value={f.pay} onChange={(e) => setF({ ...f, pay: e.target.value })} />
        <button className="btn primary" disabled={!(+f.hours > 0)} onClick={() => { save([{ ...f, id: Date.now(), at: Date.now() }, ...rows].sort((a, b) => b.date.localeCompare(a.date))); setF({ ...f, project: "", hours: "", pay: "" }); }}><Plus size={15} /> Log</button>
      </div>
      {rows.length > 0 && <>
        <div className="li-tiles"><div><b>{hours.toFixed(1)}</b><span>hours logged</span></div><div><b>{cur}{pay.toFixed(2)}</b><span>paid</span></div><div><b>{hours ? `${cur}${(pay / hours).toFixed(2)}` : "–"}</b><span>per hour overall</span></div><div><b>{rows.length}</b><span>sessions</span></div></div>
        {byP.length > 1 && <div className="mk-table-wrap"><table className="mk-table"><thead><tr><th>Platform</th><th>Hours</th><th>Paid</th><th>Per hour</th></tr></thead><tbody>{byP.map((x) => <tr key={x.platform}><td>{x.platform}</td><td>{x.hours.toFixed(1)}</td><td>{cur}{x.pay.toFixed(2)}</td><td><b>{x.hours ? `${cur}${(x.pay / x.hours).toFixed(2)}` : "–"}</b></td></tr>)}</tbody></table></div>}
        {rows.map((r) => <div key={r.id} className="kit-trow"><div className="grow"><b>{r.date}</b> · {r.platform}{r.project ? ` · ${r.project}` : ""}<div className="small faint">{r.hours} h{r.pay ? ` · ${cur}${(+r.pay).toFixed(2)}` : " · pay not entered yet"}</div></div><button className="icon-btn" aria-label="Delete" onClick={() => save(rows.filter((x) => x.id !== r.id))}><Trash2 size={15} /></button></div>)}
      </>}
    </section>
  );
}

// ---------------- Typing test (Day 2, skill 10: aim for 40+ words per minute) ----------------
const PASSAGES = [
  "Read the guidelines twice before you start. Check every answer against the six checks: correct, complete, follows instructions, clear, safe and helpful. Then write a short justification that names the exact problem.",
  "A is better because it gives exactly three tips as the prompt asked. B gives five tips and adds an unrelated story, which breaks the instruction and makes the answer harder to read.",
  "When a task is outside your expertise, flag it with a short note instead of guessing. A wrong answer hurts your quality score more than a skip, and reviewers notice careful work.",
  "Fact-check every number, name and date in trusted sources. The River Severn, not the Thames, is the longest river in the United Kingdom, and the standard rate of VAT is twenty percent.",
];
function TypingTest() {
  const st = useStore();
  const [k, setK] = useState(0);
  const [text, setText] = useState("");
  const [t0, setT0] = useState(null);
  const [res, setRes] = useState(null);
  const target = PASSAGES[k];
  const best = st.path?.["typing:best"];
  const finish = (val) => {
    const mins = (Date.now() - t0) / 60000;
    const typed = val.trim().split(/\s+/), want = target.split(/\s+/);
    const right = typed.filter((w, i) => w === want[i]).length;
    const acc = right / want.length;
    const wpm = Math.round(typed.length / Math.max(mins, 1 / 60));
    const net = Math.round(wpm * acc);
    setRes({ wpm, acc, net });
    if (!best || net > (best.net || 0)) savePath("typing:best", { net, wpm, acc: Math.round(acc * 100), at: Date.now() });
  };
  const reset = (next) => { setText(""); setT0(null); setRes(null); if (next) setK((k + 1) % PASSAGES.length); };
  return (
    <section className="card stack" style={{ marginTop: 16 }}>
      <div className="row wrap" style={{ gap: 8 }}><ListChecks size={20} color="var(--brand)" /><h2 className="grow" style={{ fontSize: "1.2rem" }}>Typing speed test</h2>{best && <span className="chip">Best: {best.net} wpm</span>}</div>
      <p className="small muted" style={{ margin: 0 }}>AI training work is lots of reading and writing. Aim for 40+ words per minute with high accuracy. Type the passage exactly; the timer starts on your first key.</p>
      <div className="boot-a typing-target">{target.split(" ").map((w, i) => { const typed = text.split(/\s+/); const state = i < typed.length - 1 ? (typed[i] === w ? "ok" : "bad") : i === typed.length - 1 ? "now" : ""; return <span key={i} className={`tw ${state}`}>{w} </span>; })}</div>
      {!res ? <textarea className="input" rows={4} value={text} placeholder="Start typing here…" onChange={(e) => { const v = e.target.value; if (!t0) setT0(Date.now()); setText(v); if (v.trim().length >= target.length) finish(v); }} onKeyDown={(e) => { if (e.key === "Enter") { e.preventDefault(); if (t0) finish(text); } }} aria-label="Type the passage" spellCheck={false} autoCorrect="off" autoCapitalize="off" />
        : <div className="stack" style={{ gap: 8 }}>
          <div className="li-tiles"><div><b>{res.net}</b><span>words per minute (accuracy-adjusted)</span></div><div><b>{res.wpm}</b><span>raw wpm</span></div><div><b>{Math.round(res.acc * 100)}%</b><span>accuracy</span></div></div>
          <div className={`fb-note ${res.net >= 40 && res.acc >= 0.95 ? "ok" : "mid"}`}><Sparkles size={15} /><span>{res.net >= 40 && res.acc >= 0.95 ? "On target: 40+ words per minute with high accuracy." : res.acc < 0.95 ? "Slow down a little: accuracy matters more than speed. Aim for 95%+." : "Keep practising 10 minutes a day. 40+ words per minute is the target."}</span></div>
          <div className="row wrap" style={{ gap: 8 }}><button className="btn" onClick={() => reset(false)}>Try again</button><button className="btn primary" onClick={() => reset(true)}>Next passage</button></div>
        </div>}
      {!res && <span className="small faint">Press Enter when you've finished.</span>}
    </section>
  );
}

// ---------------- Interview playbook ----------------
function QCard({ q, a }) {
  const [open, setOpen] = useState(false);
  return (
    <div className="kit-q">
      <div className="row" style={{ gap: 8, alignItems: "flex-start" }}><b className="grow">“{q}”</b><button className="icon-btn sm" aria-label="Hear the question" onClick={() => speak(q)}><Volume2 size={14} /></button></div>
      {open ? <div className="boot-a">{a}</div> : <button className="btn sm" style={{ width: "fit-content" }} onClick={() => setOpen(true)}><Eye size={14} /> Answer out loud first, then show the model answer</button>}
    </div>
  );
}
export function Playbook() {
  const [id, setId] = useState("generalist");
  useEffect(() => () => stopSpeaking(), []);
  return (
    <div className="page narrow">
      <PageHero eyebrow="Interviews · From Day 7" title="Interview playbook" photo="language" accent="violet" text="The answer method, bridge phrases, 10 common questions and 2 questions for each of 12 roles, all with model answers. Practise out loud, then do the AI interview built from your CV." />
      <div className="row wrap" style={{ gap: 8, marginTop: 14 }}><a className="btn primary" href="#/interviews/live"><Mic size={16} /> AI recruiter interview from my CV</a><a className="btn" href="#/bootcamp/7">Day 7 notes & task bank</a></div>
      <section className="card stack" style={{ marginTop: 16 }}>
        <h2 style={{ fontSize: "1.2rem" }}>The answer method</h2>
        <ol style={{ margin: 0 }}><li><b>Main point first:</b> answer the question in your first sentence.</li><li><b>STAR example:</b> Situation, Task, <b>Action</b> (most of your time), Result.</li><li><b>60–90 seconds</b> per answer.</li><li><b>No long silences:</b> use a bridge phrase.</li><li><b>Close clearly:</b> “That's my answer.”</li></ol>
        <div className="mk-table-wrap"><table className="mk-table"><thead><tr><th>When</th><th>Say</th></tr></thead><tbody>{BRIDGES.map(([a, b]) => <tr key={a}><td>{a}</td><td>“{b}”</td></tr>)}</tbody></table></div>
      </section>
      <section className="card stack" style={{ marginTop: 16 }}>
        <h2 style={{ fontSize: "1.2rem" }}>10 common questions</h2>
        {COMMON_QS.map(([q, a]) => <QCard key={q} q={q} a={a} />)}
      </section>
      <section className="card stack" style={{ marginTop: 16 }}>
        <h2 style={{ fontSize: "1.2rem" }}>Questions for your role</h2>
        <RolePicker value={id} onChange={setId} />
        {(ROLE_QS[id] || []).map(([q, a]) => <QCard key={q} q={q} a={a} />)}
      </section>
      <section className="card stack" style={{ marginTop: 16 }}>
        <h2 style={{ fontSize: "1.2rem" }}>Mock interview scorecard</h2>
        <p className="small muted" style={{ margin: 0 }}>Record yourself answering 5 questions, then tick what you did. Fix the gaps and record again.</p>
        {[["main", "Main point in the first sentence"], ["star", "A real STAR example, mostly Action"], ["time", "60–90 seconds"], ["silence", "No long silences (used a bridge phrase)"], ["close", "Clear close: “That's my answer.”"], ["light", "Light in front, quiet room, eye contact with the camera"], ["honest", "Only claims I can explain; no AI tools"]].map(([k, l]) => <Check1 key={k} id={`mock:${k}`} label={l} />)}
      </section>
      <section className="card stack" style={{ marginTop: 16 }}>
        <h2 style={{ fontSize: "1.2rem" }}>Interview day: 30 minutes before</h2>
        {[["charged", "Laptop charged and plugged in; latest Chrome"], ["vpn", "VPN and blocker extensions off"], ["camtest", "Camera and mic tested; light in front"], ["quiet", "Quiet room; family told; phone silent"], ["water", "Water nearby; CV open to remind me (not to read from)"], ["backup", "Backup data ready"]].map(([k, l]) => <Check1 key={k} id={`iday:${k}`} label={l} />)}
        <div className="fb-note mid"><Sparkles size={15} /><span>After: note the hard questions (never share them), update your tracker, ask for feedback if you don't pass, practise and keep applying. One interview is not the end.</span></div>
      </section>
    </div>
  );
}
