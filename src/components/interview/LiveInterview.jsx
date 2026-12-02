// Live AI video interview, like the AI video interviews expert-hiring platforms run:
// device check → video call with an AI interviewer who speaks each question → live captions of your
// spoken answer → spoken follow-ups → report (competencies, summary, per-question feedback, recording).
// Camera, microphone and the optional recording stay on this device.
import { useEffect, useMemo, useReducer, useRef, useState } from "react";
import { Mic, MicOff, Video, VideoOff, PhoneOff, Check, RotateCcw, SkipForward, MessageSquareText, Captions, Loader2, CheckCircle2, XCircle, AlertTriangle, Download, FileText, Play, Keyboard, Clock, Sparkles, ShieldCheck, Volume2, ChevronDown, Star, Building2, FileUp, Briefcase } from "lucide-react";
import { speak, cloudVoice, stopSpeaking as stopVoice } from "../Walkthrough.jsx";
import { ROLES } from "../../interview/roles.js";
import { useInterview, addAttempt, setInterview } from "../../interview/storage.js";
import { greeting, ack, liveFollowUp, transcriptText, cvReport, cvReportText, INTERVIEWER } from "../../interview/live.js";
import { buildFromCv, genericInterview } from "../../interview/cvQuestions.js";
import { extractText } from "../../cvlab/extract.js";
import { useCvLab } from "../../cvlab/storage.js";
import { aiStatus, liveInterviewAi } from "../../ai/client.js";
import { useAuth } from "../../lib/auth.js";
import { toPdf, saveBlob } from "../../cvlab/export.js";

const SR = typeof window !== "undefined" && (window.SpeechRecognition || window.webkitSpeechRecognition);
const fmt = (ms) => `${String(Math.floor(ms / 60000)).padStart(2, "0")}:${String(Math.floor(ms / 1000) % 60).padStart(2, "0")}`;
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

// The most natural-sounding English voice this device has (Edge "Natural"/"Online", Google, Apple premium voices).
function pickVoice() {
  const vs = (typeof speechSynthesis !== "undefined" && speechSynthesis.getVoices()) || [];
  const en = vs.filter((x) => /^en[-_](US|GB|AU|CA|IE|NG|ZA)/i.test(x.lang));
  const rank = (x) => (/natural|neural/i.test(x.name) ? 60 : 0) + (/online/i.test(x.name) ? 25 : 0) + (/premium|enhanced|siri/i.test(x.name) ? 30 : 0) + (/google (us|uk) english/i.test(x.name) ? 22 : 0)
    + (/aria|jenny|ava|emma|sonia|libby|michelle|samantha|serena|karen/i.test(x.name) ? 12 : 0) + (/en[-_]US/i.test(x.lang) ? 3 : 0) - (/compact|espeak|robot/i.test(x.name) ? 50 : 0);
  return en.sort((a, b) => rank(b) - rank(a))[0] || vs.find((x) => /^en/i.test(x.lang));
}

// ---------- the AI interviewer's face: an animated orb that moves when it speaks ----------
function Interviewer({ state, orbRef }) {
  return (
    <div className={`li-ai ${state}`}>
      <div className="li-orb" ref={orbRef}><span /><span /><span /><em /><i /></div>
      <div className="li-bars" aria-hidden="true">{[0, 1, 2, 3, 4, 5, 6].map((k) => <b key={k} style={{ animationDelay: `${k * 0.09}s` }} />)}</div>
    </div>
  );
}

// ---------- setup: the CV comes first; every question is built from it ----------
const TARGETS = ["AI Response Evaluator (LLM Rater)", "Preference Ranking Specialist (RLHF)", "Data Annotator", "Data Quality Analyst", "AI Coding Evaluator", "Subject-Matter Expert", "Prompt Writer / Engineer", "Audio Annotator / Transcriber", "Translator / Multilingual AI Trainer", "Content Moderator (Trust & Safety)", "Research Analyst"];
function Setup({ start }) {
  const iv = useInterview();
  const lab = useCvLab();
  const labCv = lab.versions.find((v) => v.primary)?.text || "";
  const [text, setText] = useState(iv.cv || "");
  const [fileName, setFileName] = useState(iv.cvName || "");
  const [paste, setPaste] = useState(false);
  const [busy, setBusy] = useState(false), [err, setErr] = useState(""), [ocr, setOcr] = useState("");
  const [n, setN] = useState(iv.liveN || 8);
  const [limit, setLimit] = useState(iv.liveLimit || 180);
  const [handsFree, setHandsFree] = useState(iv.liveHandsFree !== false);
  const fileRef = useRef(null);
  const plan = useMemo(() => { if (!text || text.trim().split(/\s+/).length < 60) return null; try { return buildFromCv(text, null, 10); } catch { return null; } }, [text]);
  const [target, setTarget] = useState(iv.liveTarget || "");
  const tgt = target || plan?.report.alignment?.[0]?.name || TARGETS[0];
  const [name, setName] = useState("");
  const shownName = name || plan?.name || "";
  const onFile = async (f) => { if (!f) return; setBusy(true); setErr(""); try { const t = await extractText(f, setOcr); setText(t); setFileName(f.name); } catch (e) { setErr(e.message); } setBusy(false); };
  const go = () => {
    const built = buildFromCv(text, tgt, n);
    setInterview({ cv: text, cvName: fileName, liveN: n, liveLimit: limit, liveTarget: target });
    start({ role: { id: "cv", name: tgt }, target: tgt, n, limit, handsFree, name: shownName.trim(), cv: text, questions: built.questions });
  };
  const roles = [...new Set([...(plan?.report.alignment || []).map((a) => a.name), ...TARGETS])];
  return (
    <div className="stack" style={{ marginTop: 14 }}>
      <ol className="li-steps"><li className="on">1. Upload your CV</li><li className={plan ? "on" : ""}>2. Review your interview</li><li>3. Camera & mic</li><li>4. Interview</li><li>5. Graded report</li></ol>
      <section className="card stack">
        <div className="row"><FileUp size={20} color="var(--brand)" /><h2 className="grow" style={{ fontSize: "1.2rem" }}>Upload your CV</h2>{plan && <span className="chip ok-chip"><CheckCircle2 size={12} /> CV read</span>}</div>
        <p className="muted small" style={{ margin: 0 }}>Like a real AI recruiter interview, every question is built from your CV: your roles, the claims and numbers you wrote, the tools you list and your field. Be ready to explain everything on it.</p>
        <div className="row wrap" style={{ gap: 8 }}>
          <input ref={fileRef} type="file" accept=".pdf,.docx,.txt,.md,image/jpeg,image/png,image/webp" hidden onChange={(e) => onFile(e.target.files[0])} />
          <button className="btn primary" onClick={() => fileRef.current.click()} disabled={busy}>{busy ? <Loader2 size={16} className="spin" /> : <FileUp size={16} />} {text ? "Upload a different CV" : "Upload CV (PDF, Word or photo)"}</button>
          {labCv && labCv !== text && <button className="btn" onClick={() => { setText(labCv); setFileName("CV from CV Lab"); }}><FileText size={16} /> Use my CV from CV Lab</button>}
          <button className="btn ghost" onClick={() => setPaste(!paste)}>Paste text</button>
        </div>
        {paste && <textarea className="input" rows={8} value={text} onChange={(e) => { setText(e.target.value); setFileName("Pasted CV"); }} placeholder="Paste your full CV text…" />}
        {busy && ocr && <div className="notice"><Loader2 size={14} className="spin" /> {ocr}</div>}
        {err && <div className="notice bad">{err}</div>}
        {text && !plan && <div className="notice">That CV is too short to build an interview from. Upload the full CV, or practise a general interview below.</div>}
        <div className="row small muted" style={{ alignItems: "flex-start" }}><ShieldCheck size={16} style={{ flex: "none", marginTop: 2 }} /> Your CV is read on this device and never uploaded{fileName ? ` (${fileName})` : ""}.</div>
      </section>
      {!plan && <section className="card stack li-nocv">
        <div className="row"><Sparkles size={20} color="var(--brand)" /><h2 className="grow" style={{ fontSize: "1.2rem" }}>No CV yet? Practise a general interview</h2></div>
        <p className="muted small" style={{ margin: 0 }}>The questions every platform asks: your background, following guidelines, catching mistakes, comparing two AI answers, spotting a false fact, a guideline scenario, working to deadlines, and your availability. Graded the same way.</p>
        <div className="grid g2">
          <label className="stack" style={{ gap: 4 }}><span className="small faint">Role you're practising for</span><select className="input" value={tgt} onChange={(e) => setTarget(e.target.value)}>{TARGETS.map((r) => <option key={r}>{r}</option>)}</select></label>
          <label className="stack" style={{ gap: 4 }}><span className="small faint">Your first name</span><input className="input" value={shownName} onChange={(e) => setName(e.target.value)} /></label>
        </div>
        <button className="btn" style={{ width: "fit-content" }} onClick={() => { const g = genericInterview(tgt, 8); start({ role: { id: "general", name: tgt }, target: tgt, n: g.questions.length, limit, handsFree, name: shownName.trim(), cv: "", questions: g.questions }); }}><Video size={16} /> Start a general interview</button>
      </section>}
      {plan && <section className="card stack">
        <div className="row"><Sparkles size={20} color="var(--brand)" /><h2 className="grow" style={{ fontSize: "1.2rem" }}>Your interview, built from your CV</h2></div>
        <div className="li-found">
          {plan.jobs.slice(0, 4).map((j, k) => <span key={k} className="chip"><Briefcase size={12} /> {j.title || "Role"}{j.company ? ` · ${j.company}` : ""}</span>)}
          {plan.report.technical.slice(0, 6).map((t) => <span key={t.name} className="chip brand-chip">{t.name}</span>)}
          {plan.report.domains.slice(0, 2).map((d) => <span key={d.name} className="chip">{d.name}</span>)}
        </div>
        <div className="li-outline">{Object.entries(buildFromCv(text, tgt, n).outline).map(([k, v]) => <div key={k}><b>{v}</b><span>{k}</span></div>)}</div>
        <p className="small faint" style={{ margin: 0 }}>The exact questions stay hidden until the interview, like the real thing. Expect to be asked how you achieved each result on your CV, and technical questions on every tool you list.</p>
        <div className="grid g2">
          <label className="stack" style={{ gap: 4 }}><span className="small faint">Role you're interviewing for</span><select className="input" value={tgt} onChange={(e) => setTarget(e.target.value)}>{roles.map((r) => <option key={r}>{r}</option>)}</select></label>
          <label className="stack" style={{ gap: 4 }}><span className="small faint">Your first name</span><input className="input" value={shownName} onChange={(e) => setName(e.target.value)} /></label>
          <label className="stack" style={{ gap: 4 }}><span className="small faint">Length</span><select className="input" value={n} onChange={(e) => setN(+e.target.value)}>{[6, 8, 10].map((x) => <option key={x} value={x}>{x} questions (about {Math.round(x * 2.5)} min)</option>)}</select></label>
          <label className="stack" style={{ gap: 4 }}><span className="small faint">Time per answer</span><select className="input" value={limit} onChange={(e) => setLimit(+e.target.value)}>{[[120, "2 minutes"], [180, "3 minutes"], [240, "4 minutes"]].map(([v, l]) => <option key={v} value={v}>{l}</option>)}</select></label>
        </div>
        <label className="row small" style={{ gap: 8, alignItems: "flex-start" }}><input type="checkbox" checked={handsFree} onChange={(e) => setHandsFree(e.target.checked)} style={{ marginTop: 3 }} /> <span><b>Reply when I pause</b> (like Mercor): {INTERVIEWER} moves on by herself about 4 seconds after you stop talking. Turn off to press "Done" after each answer.</span></label>
        <div className="li-what">
          <div><Video size={18} /><span>Camera and mic on; stay on this tab (leaving it is flagged)</span></div>
          <div><Volume2 size={18} /><span>{INTERVIEWER} asks each question out loud, with follow-ups</span></div>
          <div><Captions size={18} /><span>Your spoken answer is transcribed live</span></div>
          <div><CheckCircle2 size={18} /><span>Every answer graded: what was right, what was wrong, and why</span></div>
        </div>
        <button className="btn primary" style={{ width: "fit-content" }} onClick={go}><Video size={16} /> Continue to camera & microphone</button>
      </section>}
    </div>
  );
}

// ---------- device check ----------
function DeviceCheck({ cfg, onJoin, onBack }) {
  const vid = useRef(null), meter = useRef(null), streamRef = useRef(null);
  const [cam, setCam] = useState("wait"), [mic, setMic] = useState("wait"), [err, setErr] = useState("");
  const [record, setRecord] = useState(true);
  const [voiceOk, setVoiceOk] = useState(false);
  useEffect(() => {
    let raf, ctx, alive = true;
    (async () => {
      try {
        const s = await navigator.mediaDevices.getUserMedia({ video: { width: 1280, height: 720, facingMode: "user" }, audio: { echoCancellation: true, noiseSuppression: true } });
        if (!alive) { s.getTracks().forEach((t) => t.stop()); return; }
        streamRef.current = s; if (vid.current) vid.current.srcObject = s;
        setCam(s.getVideoTracks().length ? "ok" : "no"); setMic(s.getAudioTracks().length ? "ok" : "no");
        ctx = new (window.AudioContext || window.webkitAudioContext)();
        const an = ctx.createAnalyser(); an.fftSize = 512; ctx.createMediaStreamSource(s).connect(an);
        const buf = new Uint8Array(an.fftSize);
        const tick = () => { an.getByteTimeDomainData(buf); let m = 0; for (const v of buf) m = Math.max(m, Math.abs(v - 128)); if (meter.current) meter.current.style.width = `${Math.min(100, m * 1.6)}%`; raf = requestAnimationFrame(tick); };
        tick();
      } catch (e) {
        setErr(e.name === "NotAllowedError" ? "You blocked the camera or microphone. Allow them in your browser's site settings (the lock icon by the address), then reload." : "No camera or microphone was found, or another app is using it.");
        setCam("no"); setMic("no");
      }
    })();
    return () => { alive = false; cancelAnimationFrame(raf); ctx?.close(); };
  }, []);
  const testVoice = () => { const u = new SpeechSynthesisUtterance(`Hi${cfg.name ? ` ${cfg.name}` : ""}, I'm ${INTERVIEWER}. Can you hear me clearly?`); u.lang = "en-US"; u.onend = () => setVoiceOk(true); speechSynthesis.cancel(); speechSynthesis.speak(u); setTimeout(() => setVoiceOk(true), 3500); };
  const Row = ({ ok, label, detail }) => <div className={`li-check ${ok === true ? "ok" : ok === false ? "bad" : ""}`}>{ok === true ? <CheckCircle2 size={18} /> : ok === false ? <XCircle size={18} /> : <Loader2 size={18} className="spin" />}<div><b>{label}</b><div className="small muted">{detail}</div></div></div>;
  const leave = (fn) => { fn(streamRef.current); };
  return (
    <div className="li-device">
      <div className="li-preview card">
        <video ref={vid} autoPlay muted playsInline className="li-self-video" />
        {cam !== "ok" && <div className="li-nocam"><VideoOff size={34} /><span>{cam === "wait" ? "Starting camera…" : "Camera off"}</span></div>}
        <div className="li-meter"><Mic size={14} /><span><i ref={meter} /></span></div>
      </div>
      <section className="card stack">
        <h2 style={{ fontSize: "1.25rem" }}>Check your setup</h2>
        <Row ok={cam === "wait" ? null : cam === "ok"} label="Camera" detail={cam === "ok" ? "You're on camera. Centre your face, light in front of you." : "Real AI interviews expect your camera on."} />
        <Row ok={mic === "wait" ? null : mic === "ok"} label="Microphone" detail={mic === "ok" ? "Say something: the green bar should move." : "Needed to answer by voice."} />
        <Row ok={!!SR} label="Live captions" detail={SR ? "Your speech is turned into text as you talk." : "This browser can't transcribe speech. Use Chrome or Edge, or type your answers."} />
        <Row ok={voiceOk || null} label="Speakers" detail={<>{voiceOk ? "You can hear the interviewer." : "Turn your volume up, then test."} <button className="btn sm" onClick={testVoice}><Volume2 size={13} /> Test voice</button></>} />
        {err && <div className="notice bad">{err}</div>}
        <label className="row small" style={{ gap: 8 }}><input type="checkbox" checked={record} onChange={(e) => setRecord(e.target.checked)} /> Record this interview so I can watch myself back (saved only on this device)</label>
        <div className="row small muted" style={{ alignItems: "flex-start" }}><ShieldCheck size={16} style={{ flex: "none", marginTop: 2 }} /> Your video and voice are never uploaded. Only the text of your answers is sent to the AI when the site's AI is switched on.</div>
        <div className="row wrap" style={{ gap: 8 }}>
          <button className="btn primary" disabled={cam === "wait" && mic === "wait"} onClick={() => leave((s) => onJoin(s, record))}><Video size={16} /> Join interview</button>
          <button className="btn ghost" onClick={() => leave((s) => { s?.getTracks().forEach((t) => t.stop()); onBack(); })}>Back</button>
        </div>
      </section>
    </div>
  );
}

// ---------- the call ----------
function Room({ cfg, stream, record, onEnd }) {
  const auth = useAuth();
  const [, render] = useReducer((x) => x + 1, 0);
  const S = useRef({ phase: "intro", idx: 0, followed: false, caption: "", interim: "", final: "", log: [], turns: [], started: Date.now(), answerStart: 0, token: 0, ai: false, mic: true, cam: true, typing: !SR, integrity: { switches: 0, awayMs: 0 }, awayAt: 0, warn: 0, pulse: 0, lvl: 0, lastVoice: 0, lastAi: "", closing: false, handsFree: cfg.handsFree !== false }).current;
  const selfVid = useRef(null), meter = useRef(null), orbRef = useRef(null), recRef = useRef(null), srRef = useRef(null), chunks = useRef([]);
  const [showLog, setShowLog] = useState(typeof window !== "undefined" && window.innerWidth > 1200);
  const [typed, setTyped] = useState("");
  const qs = useRef(cfg.questions).current;
  const set = (p) => { Object.assign(S, p); render(); };
  const say = (text) => new Promise((resolve) => {
    S.log.push({ who: "ai", text, t: Date.now() }); set({ phase: "speaking", caption: text, lastAi: text });
    if (cloudVoice()) { let fired = false; const f = () => { if (!fired) { fired = true; resolve(); } }; const pulse = setInterval(() => { S.pulse = 0.6 + Math.random() * 0.4; }, 180); speak(text, () => { clearInterval(pulse); f(); }, 1); setTimeout(() => { clearInterval(pulse); f(); }, 4000 + text.split(/\s+/).length * 450); return; }
    if (!("speechSynthesis" in window)) { setTimeout(resolve, 900 + text.length * 45); return; }
    const u = new SpeechSynthesisUtterance(text); u.lang = "en-US"; u.rate = 1; u.pitch = 1;
    const v = pickVoice();
    if (v) u.voice = v;
    u.onboundary = () => { S.pulse = 1; };
    let done = false; const fin = () => { if (!done) { done = true; resolve(); } };
    u.onend = fin; u.onerror = fin; setTimeout(fin, 2500 + text.split(/\s+/).length * 430);
    speechSynthesis.cancel(); speechSynthesis.speak(u);
  });

  // speech recognition, restarted if the browser stops it while we're still listening
  const listen = () => {
    set({ phase: "listening", interim: "", final: "", answerStart: Date.now(), lastVoice: 0 });
    if (!SR || S.typing || !S.mic) return;
    const r = new SR(); r.lang = "en-US"; r.continuous = true; r.interimResults = true;
    r.onresult = (e) => { S.lastVoice = Date.now(); let fin = "", inter = ""; for (let i = e.resultIndex; i < e.results.length; i++) { const t = e.results[i][0].transcript; if (e.results[i].isFinal) fin += t + " "; else inter += t; } S.final += fin; S.interim = inter; render(); };
    r.onend = () => { if (S.phase === "listening" && srRef.current === r && S.mic && !S.typing) { try { r.start(); } catch { /* already running */ } } };
    r.onerror = (e) => { if (e.error === "not-allowed") set({ typing: true }); };
    srRef.current = r; try { r.start(); } catch { /* ignore */ }
  };
  const stopListen = () => { const r = srRef.current; srRef.current = null; try { r?.stop(); } catch { /* ignore */ } };

  const answerText = () => `${S.final} ${S.interim}`.replace(/\s+/g, " ").trim() || (S.typedText || "").trim();

  const ask = async (prefix = "") => {
    const tok = ++S.token;
    S.followed = false;
    await say(`${prefix}${qs[S.idx].text}`);
    if (tok !== S.token) return;
    listen();
  };
  const finishAnswer = async (skip) => {
    if (S.phase !== "listening") return;
    const tok = ++S.token;
    const text = skip ? "" : answerText();
    stopListen(); setTyped(""); S.typedText = "";
    if (text) S.log.push({ who: "you", text, t: Date.now() });
    if (S.closing) return wrapUp(text);
    const turn = S.turns[S.idx] || (S.turns[S.idx] = { q: qs[S.idx], answers: [], follow: null });
    turn.answers.push(text);
    set({ phase: "thinking", interim: "", final: "" });
    let follow = null, ackText = ack(S.idx);
    if (!skip && text && !S.followed) {
      if (S.ai) { try { const r = await liveInterviewAi({ stage: "turn", role: cfg.role.name, question: qs[S.idx].text, answer: text }, 7000); follow = r.followup?.trim() || null; ackText = r.ack || ackText; } catch { follow = liveFollowUp(qs[S.idx], text, S.idx); } }
      else { await sleep(700); follow = liveFollowUp(qs[S.idx], text, S.idx); }
    } else await sleep(500);
    if (tok !== S.token) return;
    if (follow) { S.followed = true; turn.follow = follow; await say(follow); if (tok === S.token) listen(); return; }
    S.idx += 1;
    if (S.idx >= qs.length) { S.idx = qs.length - 1; return closingQuestion(); }
    ask(`${ackText} ${/^last question/i.test(qs[S.idx].text) ? "" : S.idx === qs.length - 1 ? "Last question. " : "Next question. "}`);
  };
  // Like the real thing: the interviewer invites your questions, then closes and lets you disconnect.
  const closingQuestion = async () => {
    const tok = ++S.token; S.closing = true;
    await say(`${ack(S.idx + 1)} That covers all my questions. Before we wrap up, are there any areas within your domain you'd like to discuss further, or any questions you have for me? Feel free to share.`);
    if (tok === S.token) listen();
  };
  const wrapUp = async (text) => {
    const tok = ++S.token;
    set({ phase: "thinking", interim: "", final: "" });
    await sleep(600);
    const none = !text || /^(no|nope|nothing|none|i'?m good|that'?s all|not really)\b/i.test(text.trim());
    const reply = none ? "No problem at all." : /\?|how|what|when|who|will|can|do you|is there/i.test(text) ? "That's a good question. I've noted it for the hiring team, and they'll follow up with you on it." : "Thank you for sharing that. I've added it to your interview notes.";
    if (tok !== S.token) return;
    await say(`${reply} Alright then, if you feel that we've covered everything, we can conclude here. Thanks for your time and insights${cfg.name ? `, ${cfg.name}` : ""}. When you're ready, feel free to disconnect. Have a great day!`);
    if (tok === S.token) set({ phase: "wrap" });
  };
  const end = async (early, quiet) => {
    const tok = ++S.token; stopListen();
    if (S.phase === "listening" && !early) { /* handled */ }
    for (let i = S.turns.length; i < (early ? S.idx + (S.turns[S.idx] ? 1 : 0) : qs.length); i++) S.turns[i] = S.turns[i] || { q: qs[i], answers: [""], follow: null };
    if (early && S.phase === "listening") { const t = answerText(); const turn = S.turns[S.idx] || (S.turns[S.idx] = { q: qs[S.idx], answers: [], follow: null }); if (t) { turn.answers.push(t); S.log.push({ who: "you", text: t, t: Date.now() }); } }
    if (!quiet) await say(early ? "Okay, we'll stop here. Thank you for your time. I'm preparing your report." : `That's the end of the interview. Thank you${cfg.name ? `, ${cfg.name}` : ""}. I'm preparing your report now.`);
    if (tok !== S.token) return;
    set({ phase: "done" });
    const blob = await new Promise((res) => { const r = recRef.current; if (!r || r.state === "inactive") return res(null); r.onstop = () => res(new Blob(chunks.current, { type: r.mimeType || "video/webm" })); r.stop(); });
    stream?.getTracks().forEach((t) => t.stop());
    const all = early ? S.turns.filter(Boolean) : S.turns;
    onEnd({ turns: all.length ? all : [{ q: qs[0], answers: [""] }], log: S.log, ms: Date.now() - S.started, at: S.started, recording: blob, ai: S.ai, planned: qs.length, integrity: S.integrity });
  };

  // start: camera, mic meter, recorder, then the greeting
  useEffect(() => {
    let raf, ctx, timer;
    if (selfVid.current && stream) selfVid.current.srcObject = stream;
    let an, buf;
    if (stream?.getAudioTracks().length) {
      try { ctx = new (window.AudioContext || window.webkitAudioContext)(); an = ctx.createAnalyser(); an.fftSize = 512; ctx.createMediaStreamSource(stream).connect(an); buf = new Uint8Array(an.fftSize); } catch { an = null; }
    }
    // The orb breathes with the voice: word pulses while the interviewer speaks, your mic level while you answer.
    const tick = () => {
      let m = 0;
      if (an) { an.getByteTimeDomainData(buf); for (const v of buf) m = Math.max(m, Math.abs(v - 128)); if (meter.current) meter.current.style.transform = `scaleX(${Math.min(1, m / 50)})`; }
      let target = 0;
      if (S.phase === "speaking") { S.pulse *= 0.9; target = 0.35 + 0.45 * S.pulse + 0.12 * Math.sin(Date.now() / 140); }
      else if (S.phase === "listening" && S.mic) target = Math.min(0.5, m / 90);
      else if (S.phase === "thinking") target = 0.15 + 0.1 * Math.sin(Date.now() / 220);
      S.lvl += (target - S.lvl) * 0.18;
      orbRef.current?.style.setProperty("--lvl", Math.max(0, S.lvl).toFixed(3));
      raf = requestAnimationFrame(tick);
    };
    tick();
    if (record && stream && window.MediaRecorder) { try { const r = new MediaRecorder(stream); r.ondataavailable = (e) => e.data.size && chunks.current.push(e.data); r.start(1000); recRef.current = r; } catch { /* recording unsupported */ } }
    const vis = () => { if (document.hidden) { S.integrity.switches += 1; S.awayAt = Date.now(); } else if (S.awayAt) { S.integrity.awayMs += Date.now() - S.awayAt; S.awayAt = 0; set({ warn: Date.now() }); } };
    document.addEventListener("visibilitychange", vis);
    timer = setInterval(() => {
      render();
      if (S.phase !== "listening") return;
      if (Date.now() - S.answerStart > cfg.limit * 1000) return finishAnswer(false);
      // hands-free: reply after about 4 seconds of silence once you've said something
      if (S.handsFree && !S.typing && S.lastVoice && answerText() && Date.now() - S.lastVoice > 4000) finishAnswer(false);
    }, 500);
    (async () => {
      const st = await aiStatus(); S.ai = !!st.enabled && (!st.signin || !!auth.session);
      await sleep(600);
      const tok = ++S.token;
      await say(greeting(cfg.name, cfg.role.name, qs.length, qs.length * 3));
      if (tok === S.token) ask("");
    })();
    return () => { document.removeEventListener("visibilitychange", vis); cancelAnimationFrame(raf); ctx?.close(); clearInterval(timer); S.token++; stopListen(); speechSynthesis?.cancel(); stopVoice(); try { recRef.current?.state !== "inactive" && recRef.current?.stop(); } catch { /* ignore */ } };
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  const toggleMic = () => { const on = !S.mic; stream?.getAudioTracks().forEach((t) => (t.enabled = on)); set({ mic: on }); if (!on) stopListen(); else if (S.phase === "listening") { const keep = S.final; listen(); S.final = keep; } };
  const toggleCam = () => { const on = !S.cam; stream?.getVideoTracks().forEach((t) => (t.enabled = on)); set({ cam: on }); };
  const repeat = async () => { if (S.phase !== "listening") return; stopListen(); const tok = ++S.token; const keep = S.final; await say(S.followed && S.turns[S.idx]?.follow ? S.turns[S.idx].follow : qs[S.idx].text); if (tok === S.token) { listen(); S.final = keep; } };

  const elapsed = Date.now() - S.started;
  const left = S.phase === "listening" ? Math.max(0, cfg.limit * 1000 - (Date.now() - S.answerStart)) : cfg.limit * 1000;
  const aiState = S.phase === "speaking" ? "speaking" : S.phase === "thinking" ? "thinking" : S.phase === "listening" ? "listening" : "";
  const quiet = S.phase === "listening" && S.handsFree && !S.typing && S.lastVoice && live0() ? Date.now() - S.lastVoice : 0;
  const live = `${S.final} ${S.interim}`.trim();
  function live0() { return `${S.final} ${S.interim}`.trim(); }
  return (
    <div className="li-room" role="dialog" aria-label="Live AI interview">
      <header className="li-top">
        <span className="li-rec"><i /> {recRef.current ? "REC" : "LIVE"} {fmt(elapsed)}</span>
        <b className="li-title">{cfg.role.name}</b>
        <span className="li-q">Question {Math.min(S.idx + 1, qs.length)} of {qs.length}</span>
      </header>
      <div className={`li-stage ${showLog ? "with-log" : ""}`}>
        <div className="li-main">
          <div className="li-tile ai">
            {S.lastAi && <div className="li-cc" aria-live="polite"><b>{INTERVIEWER}</b> {S.lastAi}</div>}
            <Interviewer state={aiState} orbRef={orbRef} />
            <div className="li-name"><Sparkles size={13} /> {INTERVIEWER} · AI interviewer {S.ai && <span className="li-badge">AI</span>}</div>
            <div className="li-status">{aiState === "speaking" ? "Speaking…" : aiState === "thinking" ? "Thinking…" : aiState === "listening" ? (quiet > 1500 ? `Replying in ${Math.max(1, Math.ceil((4000 - quiet) / 1000))}…` : "Listening to you") : S.phase === "wrap" ? "Interview complete" : "Connecting…"}</div>
          </div>
          <div className={`li-tile self ${S.cam ? "" : "off"}`}>
            <video ref={selfVid} autoPlay muted playsInline className="li-self-video" />
            {!S.cam && <div className="li-nocam"><VideoOff size={22} /></div>}
            <div className="li-name">{cfg.name || "You"} {!S.mic && <MicOff size={12} />}</div>
            <div className="li-level"><i ref={meter} /></div>
          </div>
          {S.warn > 0 && Date.now() - S.warn < 6000 && <div className="li-warn"><AlertTriangle size={15} /> You left the interview tab. Real AI interviews record this.</div>}
          <div className="li-captions" aria-live="polite">
            {S.phase === "wrap" && <div className="li-wrap"><p>The interview is complete. Press <b>End interview</b> to disconnect and see your graded report.</p><button className="li-endpill big" onClick={() => end(false, true)}><PhoneOff size={18} /> End interview</button></div>}
            {S.phase === "thinking" && <p className="li-cap-ai faint"><Loader2 size={14} className="spin" /> …</p>}
            {S.phase === "listening" && (S.typing || !SR
              ? <div className="li-type"><textarea className="input" rows={3} value={typed} onChange={(e) => { setTyped(e.target.value); S.typedText = e.target.value; }} placeholder="Type your answer (live captions aren't available in this browser)…" autoFocus /></div>
              : <p className="li-cap-you">{live ? <><b>You:</b> {live}</> : <span className="faint">Listening… start speaking when you're ready.</span>}</p>)}
            {S.phase === "listening" && <div className="li-timer"><Clock size={13} /> {fmt(left)} left for this answer</div>}
          </div>
        </div>
        {showLog && <aside className="li-log">
          <div className="li-log-h"><MessageSquareText size={15} /> Live transcript</div>
          {qs.map((q, k) => <div key={k} className={`li-qitem ${k === S.idx ? "on" : k < S.idx ? "done" : ""}`}>{k < S.idx ? <CheckCircle2 size={13} /> : <span>{k + 1}</span>}<span className="grow">{k <= S.idx ? q.text : `${q.cat}: asked later`}</span></div>)}
          <div className="li-log-lines">{S.log.map((l, k) => <p key={k} className={l.who}><b>{l.who === "ai" ? INTERVIEWER : "You"}</b> {l.text}</p>)}{S.phase === "listening" && live && <p className="you interim"><b>You</b> {live}</p>}</div>
        </aside>}
      </div>
      <footer className="li-controls">
        <button className={`li-btn ${S.mic ? "" : "off"}`} onClick={toggleMic} aria-label={S.mic ? "Mute microphone" : "Unmute microphone"}>{S.mic ? <Mic size={20} /> : <MicOff size={20} />}</button>
        <button className={`li-btn ${S.cam ? "" : "off"}`} onClick={toggleCam} aria-label={S.cam ? "Turn camera off" : "Turn camera on"}>{S.cam ? <Video size={20} /> : <VideoOff size={20} />}</button>
        <button className="li-btn" onClick={repeat} disabled={S.phase !== "listening"} aria-label="Repeat the question" title="Repeat the question"><RotateCcw size={19} /></button>
        <button className="li-done" onClick={() => finishAnswer(false)} disabled={S.phase !== "listening" || (!live && !typed.trim())}><Check size={18} /> {S.closing ? "Done" : "Done answering"}</button>
        <button className="li-btn" onClick={() => finishAnswer(true)} disabled={S.phase !== "listening"} aria-label="Skip this question" title="Skip"><SkipForward size={19} /></button>
        {SR && <button className={`li-btn ${S.typing ? "on" : ""}`} onClick={() => { const t = !S.typing; if (t) stopListen(); set({ typing: t }); if (!t && S.phase === "listening") listen(); }} aria-label="Type instead of speaking" title="Type instead"><Keyboard size={19} /></button>}
        <button className="li-btn" onClick={() => setShowLog(!showLog)} aria-label="Show transcript" title="Transcript"><MessageSquareText size={19} /></button>
        <button className="li-endpill" onClick={() => { if (S.phase === "wrap") return end(false, true); if (confirm("End the interview now? You'll get a report on the questions you answered.")) end(true); }}><PhoneOff size={17} /> End interview</button>
      </footer>
    </div>
  );
}

// ---------- report: graded point by point, with the reason for each ----------
function Report({ cfg, result, onNew, onRetry }) {
  const [rep, setRep] = useState(() => cvReport(result.turns, result));
  const [aiBusy, setAiBusy] = useState(false);
  const [open, setOpen] = useState(0);
  const url = useRef(result.recording ? URL.createObjectURL(result.recording) : null).current;
  useEffect(() => {
    addAttempt({ role: "cv-live", score: rep.overall, at: result.at, mode: "live" });
    if (result.ai) {
      setAiBusy(true);
      liveInterviewAi({ stage: "report", role: cfg.target, cv: cfg.cv, turns: result.turns.map((t) => ({ q: t.q.text, claim: t.q.claim || "", criteria: t.q.points.map((p) => p.label), a: t.answers.filter(Boolean).join(" ") })) }, 60000)
        .then((r) => setRep((o) => {
          const items = o.items.map((x, k) => { const a = r.items?.[k]; return a ? { ...x, score: a.score, verdict: a.verdict, points: a.points?.length ? a.points : x.points, consistency: a.consistency ? [{ ok: !/(contradict|doesn'?t match|inconsistent|not mention|couldn'?t)/i.test(a.consistency), why: a.consistency }] : x.consistency, model: a.better_answer || x.model } : x; });
          return { ...o, items, summary: r.summary || o.summary, recommendation: r.recommendation || o.recommendation, overall: Math.round(items.reduce((s, x) => s + x.score, 0) / Math.max(1, items.length)), engine: "ai" };
        }))
        .catch(() => {}).finally(() => setAiBusy(false));
    }
    return () => url && URL.revokeObjectURL(url);
  }, []); // eslint-disable-line react-hooks/exhaustive-deps
  const recCol = rep.recommendation === "Advance" ? "ok" : rep.recommendation === "Borderline" ? "mid" : "bad";
  const base = `interview-${new Date(result.at).toISOString().slice(0, 10)}`;
  const vcol = (v) => (v === "Strong" ? "ok" : v === "Acceptable" ? "mid" : "bad");
  return (
    <div className="stack li-report">
      <section className="card stack">
        <div className="row wrap" style={{ gap: 10 }}><CheckCircle2 size={22} color="var(--ok)" /><h2 className="grow" style={{ fontSize: "1.35rem" }}>Interview complete</h2>{aiBusy && <span className="chip"><Loader2 size={12} className="spin" /> AI is grading…</span>}{rep.engine === "ai" && <span className="chip brand-chip"><Sparkles size={12} /> Graded by AI</span>}</div>
        <div className="small faint">Role interviewed for</div><b style={{ marginTop: -8 }}>{cfg.target}</b>
        <div className="li-tiles">
          <div><b>{rep.overall}</b><span>score /100</span></div>
          <div><b>{rep.stats.questions}</b><span>questions</span></div>
          <div><b>{rep.stats.responses}</b><span>answered</span></div>
          <div><b>{rep.stats.minutes}m</b><span>duration</span></div>
        </div>
        <div className={`fb-note ${recCol}`}><Star size={16} /><span><b>Recommendation: {rep.recommendation}.</b> {rep.recommendation === "Advance" ? "Answers like these would likely move you to the next stage." : rep.recommendation === "Borderline" ? "Close. Fix the points marked ✗ below." : "Not yet. Work through the ✗ points below and try again."}</span></div>
        {rep.integrity.switches > 0 && <div className="fb-note bad"><AlertTriangle size={16} /><span><b>Focus check:</b> you left the interview tab {rep.integrity.switches} time(s) ({Math.round(rep.integrity.awayMs / 1000)}s away). Real AI interviews record this and it can disqualify you.</span></div>}
      </section>
      <section className="card stack">
        <div className="eyebrow">Skills assessed</div>
        {rep.competencies.map((c) => <div key={c.name} className="li-comp"><div className="row"><b className="grow">{c.name}</b><span className="li-dots">{[1, 2, 3, 4, 5].map((k) => <i key={k} className={k <= c.score ? "on" : ""} />)}</span><span className="small faint">{c.score}/5</span></div><div className="small muted">{c.note}</div></div>)}
      </section>
      <section className="card stack"><div className="eyebrow">Recruiter summary</div><p style={{ margin: 0 }}>{rep.summary}</p></section>
      <section className="card stack">
        <div className="eyebrow">Every answer, graded</div>
        {rep.items.map((x, k) => (
          <div key={k} className="li-item">
            <button className="li-item-h" onClick={() => setOpen(open === k ? null : k)} aria-expanded={open === k}><span className={`li-score ${vcol(x.verdict)}`}>{x.score}</span><span className="grow"><span className="li-cat">{x.cat} · {x.verdict}</span>{x.q}</span><ChevronDown size={16} className={open === k ? "rot" : ""} /></button>
            {open === k && <div className="stack" style={{ gap: 10, padding: "4px 0 12px 46px" }}>
              <div className="small faint"><b>Why you were asked this:</b> {x.why}</div>
              <div><div className="small faint">Your answer</div><p className="li-answer">{x.answer || <i className="faint">No answer.</i>}</p></div>
              {x.follow && <div className="small"><b>Follow-up asked:</b> {x.follow}</div>}
              <div className="stack" style={{ gap: 6 }}>
                <div className="small" style={{ fontWeight: 700 }}>What was right and wrong</div>
                {x.points.map((p, j) => <div key={j} className={`li-point ${p.ok ? "ok" : "bad"}`}>{p.ok ? <CheckCircle2 size={16} /> : <XCircle size={16} />}<span><b>{p.label}.</b> {p.why}</span></div>)}
                {x.consistency.map((c, j) => <div key={`c${j}`} className={`li-point ${c.ok ? "ok" : "bad"}`}>{c.ok ? <CheckCircle2 size={16} /> : <AlertTriangle size={16} />}<span><b>Matches your CV?</b> {c.why}</span></div>)}
                {(x.delivery || []).filter((d) => !d.ok).map((d, j) => <div key={`d${j}`} className="li-point bad"><AlertTriangle size={16} /><span><b>Delivery.</b> {d.why}</span></div>)}
              </div>
              {x.model && <div><div className="small faint">{x.model.includes("[") ? "A strong answer (fill the [brackets] with your real details)" : "A strong answer"}</div><p className="li-model">{x.model}</p></div>}
            </div>}
          </div>
        ))}
      </section>
      {url && <section className="card stack"><div className="eyebrow">Your recording</div><video src={url} controls playsInline className="li-playback" /><div className="small muted">Watch your eye contact, pace and filler words. Saved only on this device until you leave the page.</div><button className="btn sm" style={{ width: "fit-content" }} onClick={() => saveBlob(result.recording, `${base}.webm`)}><Download size={14} /> Download recording</button></section>}
      <div className="row wrap" style={{ gap: 8 }}>
        <button className="btn" onClick={() => saveBlob(new Blob([transcriptText(result.log, cfg.target, result)], { type: "text/plain" }), `${base}-transcript.txt`)}><FileText size={16} /> Download transcript</button>
        <button className="btn" onClick={async () => saveBlob(await toPdf(cvReportText(rep, cfg.target, result)), `${base}-report.pdf`)}><Download size={16} /> Download PDF report</button>
        {rep.items.some((x) => x.score < 70) && <button className="btn primary" onClick={() => onRetry(result.turns.filter((t, k) => (rep.items[k]?.score ?? 0) < 70).map((t) => t.q))}><RotateCcw size={16} /> Practise my {rep.items.filter((x) => x.score < 70).length} weak answers again</button>}
        <button className={`btn${rep.items.some((x) => x.score < 70) ? "" : " primary"}`} onClick={onNew}><Play size={16} /> New interview</button>
        <a className="btn ghost" href="#/cvlab">Improve my CV</a>
      </div>
    </div>
  );
}

export default function LiveInterview({ roleId }) {
  const [phase, setPhase] = useState("setup");
  const [cfg, setCfg] = useState(null);
  const [media, setMedia] = useState(null);
  const [result, setResult] = useState(null);
  useEffect(() => { document.body.classList.toggle("li-lock", phase === "room"); return () => document.body.classList.remove("li-lock"); }, [phase]);
  const start = (c) => { setCfg(c); setPhase("check"); window.scrollTo(0, 0); };
  return (
    <div className="page li-page">
      {phase !== "room" && <div className="li-head"><div className="eyebrow">Step 4 of 5 · Interview</div><h1>AI recruiter video interview</h1><p className="muted">Practise the AI recruiter interviews platforms like micro1 and Mercor use: upload your CV, an AI interviewer asks questions built from it out loud, you answer on camera, and every answer is graded with what was right, what was wrong, and why.</p></div>}
      {phase === "setup" && <Setup start={start} />}
      {phase === "check" && <DeviceCheck cfg={cfg} onBack={() => setPhase("setup")} onJoin={(s, rec) => { setMedia({ stream: s, record: rec }); setPhase("room"); }} />}
      {phase === "room" && <Room cfg={cfg} stream={media?.stream} record={media?.record} onEnd={(r) => { setResult(r); setPhase("report"); window.scrollTo(0, 0); }} />}
      {phase === "report" && <Report cfg={cfg} result={result} onNew={() => { setResult(null); setPhase("setup"); }} onRetry={(qs) => { setResult(null); setCfg({ ...cfg, n: qs.length, questions: qs.map((q, i) => ({ ...q, i })) }); setPhase("check"); window.scrollTo(0, 0); }} />}
    </div>
  );
}
export { ROLES };
