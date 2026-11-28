// Live AI video interview, like the AI video interviews expert-hiring platforms run:
// device check → video call with an AI interviewer who speaks each question → live captions of your
// spoken answer → spoken follow-ups → report (competencies, summary, per-question feedback, recording).
// Camera, microphone and the optional recording stay on this device.
import { useEffect, useReducer, useRef, useState } from "react";
import { Mic, MicOff, Video, VideoOff, PhoneOff, Check, RotateCcw, SkipForward, MessageSquareText, Captions, Loader2, CheckCircle2, XCircle, AlertTriangle, Download, FileText, Play, Keyboard, Clock, Sparkles, ShieldCheck, Volume2, ChevronDown, Star, Building2 } from "lucide-react";
import { ROLES, DOMAINS, PLATFORM_ROLES, roleById } from "../../interview/roles.js";
import { useInterview, addAttempt, setInterview } from "../../interview/storage.js";
import { planQuestions, greeting, ack, liveFollowUp, liveReport, transcriptText, reportText, INTERVIEWER } from "../../interview/live.js";
import { aiStatus, liveInterviewAi } from "../../ai/client.js";
import { useAuth } from "../../lib/auth.js";
import { toPdf, saveBlob } from "../../cvlab/export.js";
import { analyseCv } from "../../cvlab/analyse.js";

const SR = typeof window !== "undefined" && (window.SpeechRecognition || window.webkitSpeechRecognition);
const fmt = (ms) => `${String(Math.floor(ms / 60000)).padStart(2, "0")}:${String(Math.floor(ms / 1000) % 60).padStart(2, "0")}`;
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

// ---------- the AI interviewer's face: an animated orb that moves when it speaks ----------
function Interviewer({ state }) {
  return (
    <div className={`li-ai ${state}`}>
      <div className="li-orb"><span /><span /><span /><i /></div>
      <div className="li-bars" aria-hidden="true">{[0, 1, 2, 3, 4, 5, 6].map((k) => <b key={k} style={{ animationDelay: `${k * 0.09}s` }} />)}</div>
    </div>
  );
}

// ---------- setup ----------
function Setup({ start, initialRole }) {
  const iv = useInterview();
  const auth = useAuth();
  const [roleId, setRoleId] = useState(initialRole && roleById[initialRole] ? initialRole : iv.liveRole || "mercor");
  const [n, setN] = useState(iv.liveN || 6);
  const [limit, setLimit] = useState(iv.liveLimit || 180);
  const [name, setName] = useState((auth.profile?.full_name || "").split(/\s+/)[0] || "");
  const [cv, setCv] = useState(iv.cv || "");
  const [showCv, setShowCv] = useState(false);
  const role = roleById[roleId];
  const Group = ({ title, list }) => (
    <div className="li-group"><div className="li-group-t">{title}</div>
      {list.map((r) => <button key={r.id} className={`li-role ${roleId === r.id ? "on" : ""}`} onClick={() => setRoleId(r.id)}>{r.domain ? <Star size={15} /> : <Building2 size={15} />}<span className="grow"><b>{r.name}</b><span>{r.pool.length} questions</span></span>{roleId === r.id && <Check size={16} />}</button>)}
    </div>
  );
  return (
    <div className="li-setup">
      <aside className="li-roles card"><Group title="Platform interviews" list={PLATFORM_ROLES} /><Group title="Expert (domain) interviews" list={DOMAINS} /></aside>
      <section className="card stack">
        <div className="eyebrow">Live AI video interview</div>
        <h2>{role.name}</h2>
        <p className="muted" style={{ margin: 0 }}>{role.blurb}</p>
        <div className="li-what">
          <div><Video size={18} /><span>Camera and microphone on, like the real thing</span></div>
          <div><Volume2 size={18} /><span>{INTERVIEWER}, the AI interviewer, speaks each question</span></div>
          <div><Captions size={18} /><span>Your answer is transcribed live as you speak</span></div>
          <div><MessageSquareText size={18} /><span>Follow-up questions on what you actually said</span></div>
        </div>
        <div className="grid g2">
          <label className="stack" style={{ gap: 4 }}><span className="small faint">Your first name</span><input className="input" value={name} onChange={(e) => setName(e.target.value)} placeholder="So the interviewer can greet you" /></label>
          <label className="stack" style={{ gap: 4 }}><span className="small faint">Questions</span><select className="input" value={n} onChange={(e) => setN(+e.target.value)}>{[4, 6, 8].map((x) => <option key={x} value={x}>{x} questions (about {x * 3} min)</option>)}</select></label>
          <label className="stack" style={{ gap: 4 }}><span className="small faint">Time per answer</span><select className="input" value={limit} onChange={(e) => setLimit(+e.target.value)}>{[[120, "2 minutes"], [180, "3 minutes (like most AI interviews)"], [240, "4 minutes"]].map(([v, l]) => <option key={v} value={v}>{l}</option>)}</select></label>
        </div>
        <button className="btn ghost sm" style={{ width: "fit-content" }} onClick={() => setShowCv(!showCv)}><ChevronDown size={14} className={showCv ? "rot" : ""} /> {cv ? "Your CV is added" : "Add your CV (optional): the interviewer asks about it"}</button>
        {showCv && <textarea className="input" rows={6} value={cv} onChange={(e) => setCv(e.target.value)} placeholder="Paste your CV text. It stays on this device." />}
        <div className="row wrap" style={{ gap: 8 }}>
          <button className="btn primary" onClick={() => { setInterview({ liveRole: roleId, liveN: n, liveLimit: limit, cv: cv || iv.cv }); start({ role, n, limit, name: name.trim(), cv }); }}><Video size={16} /> Check camera & microphone</button>
          <span className="small faint">Real AI interviews: quiet room, good light, camera at eye level.</span>
        </div>
      </section>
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
  const S = useRef({ phase: "intro", idx: 0, followed: false, caption: "", interim: "", final: "", log: [], turns: [], started: Date.now(), answerStart: 0, token: 0, ai: false, mic: true, cam: true, typing: !SR }).current;
  const selfVid = useRef(null), meter = useRef(null), recRef = useRef(null), srRef = useRef(null), chunks = useRef([]);
  const [showLog, setShowLog] = useState(typeof window !== "undefined" && window.innerWidth > 1000);
  const [typed, setTyped] = useState("");
  const qs = useRef(planQuestions(cfg.role, cfg.n, cfg.cvTitle)).current;
  const set = (p) => { Object.assign(S, p); render(); };
  const say = (text) => new Promise((resolve) => {
    S.log.push({ who: "ai", text, t: Date.now() }); set({ phase: "speaking", caption: text });
    if (!("speechSynthesis" in window)) { setTimeout(resolve, 900 + text.length * 45); return; }
    const u = new SpeechSynthesisUtterance(text); u.lang = "en-US"; u.rate = 1; u.pitch = 1;
    const v = speechSynthesis.getVoices().find((x) => /en[-_](US|GB)/i.test(x.lang) && /female|samantha|google us|aria|jenny|zira/i.test(x.name)) || speechSynthesis.getVoices().find((x) => /^en/i.test(x.lang));
    if (v) u.voice = v;
    let done = false; const fin = () => { if (!done) { done = true; resolve(); } };
    u.onend = fin; u.onerror = fin; setTimeout(fin, 2500 + text.split(/\s+/).length * 430);
    speechSynthesis.cancel(); speechSynthesis.speak(u);
  });

  // speech recognition, restarted if the browser stops it while we're still listening
  const listen = () => {
    set({ phase: "listening", interim: "", final: "", answerStart: Date.now() });
    if (!SR || S.typing || !S.mic) return;
    const r = new SR(); r.lang = "en-US"; r.continuous = true; r.interimResults = true;
    r.onresult = (e) => { let fin = "", inter = ""; for (let i = e.resultIndex; i < e.results.length; i++) { const t = e.results[i][0].transcript; if (e.results[i].isFinal) fin += t + " "; else inter += t; } S.final += fin; S.interim = inter; render(); };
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
    if (S.idx >= qs.length) return end(false);
    ask(`${ackText} ${S.idx === qs.length - 1 ? "Last question. " : "Next question. "}`);
  };
  const end = async (early) => {
    const tok = ++S.token; stopListen();
    if (S.phase === "listening" && !early) { /* handled */ }
    for (let i = S.turns.length; i < (early ? S.idx + (S.turns[S.idx] ? 1 : 0) : qs.length); i++) S.turns[i] = S.turns[i] || { q: qs[i], answers: [""], follow: null };
    if (early && S.phase === "listening") { const t = answerText(); const turn = S.turns[S.idx] || (S.turns[S.idx] = { q: qs[S.idx], answers: [], follow: null }); if (t) { turn.answers.push(t); S.log.push({ who: "you", text: t, t: Date.now() }); } }
    await say(early ? "Okay, we'll stop here. Thank you for your time. I'm preparing your report." : `That's the end of the interview. Thank you${cfg.name ? `, ${cfg.name}` : ""}. I'm preparing your report now.`);
    if (tok !== S.token) return;
    set({ phase: "done" });
    const blob = await new Promise((res) => { const r = recRef.current; if (!r || r.state === "inactive") return res(null); r.onstop = () => res(new Blob(chunks.current, { type: r.mimeType || "video/webm" })); r.stop(); });
    stream?.getTracks().forEach((t) => t.stop());
    const all = early ? S.turns.filter(Boolean) : S.turns;
    onEnd({ turns: all.length ? all : [{ q: qs[0], answers: [""] }], log: S.log, ms: Date.now() - S.started, at: S.started, recording: blob, ai: S.ai, planned: qs.length });
  };

  // start: camera, mic meter, recorder, then the greeting
  useEffect(() => {
    let raf, ctx, timer;
    if (selfVid.current && stream) selfVid.current.srcObject = stream;
    if (stream?.getAudioTracks().length) {
      ctx = new (window.AudioContext || window.webkitAudioContext)();
      const an = ctx.createAnalyser(); an.fftSize = 512; ctx.createMediaStreamSource(stream).connect(an);
      const buf = new Uint8Array(an.fftSize);
      const tick = () => { an.getByteTimeDomainData(buf); let m = 0; for (const v of buf) m = Math.max(m, Math.abs(v - 128)); if (meter.current) meter.current.style.transform = `scaleX(${Math.min(1, m / 50)})`; raf = requestAnimationFrame(tick); };
      tick();
    }
    if (record && stream && window.MediaRecorder) { try { const r = new MediaRecorder(stream); r.ondataavailable = (e) => e.data.size && chunks.current.push(e.data); r.start(1000); recRef.current = r; } catch { /* recording unsupported */ } }
    timer = setInterval(() => { render(); if (S.phase === "listening" && Date.now() - S.answerStart > cfg.limit * 1000) finishAnswer(false); }, 500);
    (async () => {
      const st = await aiStatus(); S.ai = !!st.enabled && (!st.signin || !!auth.session);
      await sleep(600);
      const tok = ++S.token;
      await say(greeting(cfg.name, cfg.role.name, qs.length, qs.length * 3));
      if (tok === S.token) ask("");
    })();
    return () => { cancelAnimationFrame(raf); ctx?.close(); clearInterval(timer); S.token++; stopListen(); speechSynthesis?.cancel(); try { recRef.current?.state !== "inactive" && recRef.current?.stop(); } catch { /* ignore */ } };
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  const toggleMic = () => { const on = !S.mic; stream?.getAudioTracks().forEach((t) => (t.enabled = on)); set({ mic: on }); if (!on) stopListen(); else if (S.phase === "listening") { const keep = S.final; listen(); S.final = keep; } };
  const toggleCam = () => { const on = !S.cam; stream?.getVideoTracks().forEach((t) => (t.enabled = on)); set({ cam: on }); };
  const repeat = async () => { if (S.phase !== "listening") return; stopListen(); const tok = ++S.token; const keep = S.final; await say(S.followed && S.turns[S.idx]?.follow ? S.turns[S.idx].follow : qs[S.idx].text); if (tok === S.token) { listen(); S.final = keep; } };

  const elapsed = Date.now() - S.started;
  const left = S.phase === "listening" ? Math.max(0, cfg.limit * 1000 - (Date.now() - S.answerStart)) : cfg.limit * 1000;
  const aiState = S.phase === "speaking" ? "speaking" : S.phase === "thinking" ? "thinking" : S.phase === "listening" ? "listening" : "";
  const live = `${S.final} ${S.interim}`.trim();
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
            <Interviewer state={aiState} />
            <div className="li-name"><Sparkles size={13} /> {INTERVIEWER} · AI interviewer {S.ai && <span className="li-badge">Claude</span>}</div>
            <div className="li-status">{aiState === "speaking" ? "Speaking…" : aiState === "thinking" ? "Thinking…" : aiState === "listening" ? "Listening to you" : "Connecting…"}</div>
          </div>
          <div className={`li-tile self ${S.cam ? "" : "off"}`}>
            <video ref={selfVid} autoPlay muted playsInline className="li-self-video" />
            {!S.cam && <div className="li-nocam"><VideoOff size={22} /></div>}
            <div className="li-name">{cfg.name || "You"} {!S.mic && <MicOff size={12} />}</div>
            <div className="li-level"><i ref={meter} /></div>
          </div>
          <div className="li-captions" aria-live="polite">
            {S.phase === "speaking" && <p className="li-cap-ai"><b>{INTERVIEWER}:</b> {S.caption}</p>}
            {S.phase === "thinking" && <p className="li-cap-ai faint"><Loader2 size={14} className="spin" /> …</p>}
            {S.phase === "listening" && (S.typing || !SR
              ? <div className="li-type"><textarea className="input" rows={3} value={typed} onChange={(e) => { setTyped(e.target.value); S.typedText = e.target.value; }} placeholder="Type your answer (live captions aren't available in this browser)…" autoFocus /></div>
              : <p className="li-cap-you">{live ? <><b>You:</b> {live}</> : <span className="faint">Listening… start speaking when you're ready.</span>}</p>)}
            {S.phase === "listening" && <div className="li-timer"><Clock size={13} /> {fmt(left)} left for this answer</div>}
          </div>
        </div>
        {showLog && <aside className="li-log">
          <div className="li-log-h"><MessageSquareText size={15} /> Live transcript</div>
          {qs.map((q, k) => <div key={k} className={`li-qitem ${k === S.idx ? "on" : k < S.idx ? "done" : ""}`}>{k < S.idx ? <CheckCircle2 size={13} /> : <span>{k + 1}</span>}<span className="grow">{q.text}</span></div>)}
          <div className="li-log-lines">{S.log.map((l, k) => <p key={k} className={l.who}><b>{l.who === "ai" ? INTERVIEWER : "You"}</b> {l.text}</p>)}{S.phase === "listening" && live && <p className="you interim"><b>You</b> {live}</p>}</div>
        </aside>}
      </div>
      <footer className="li-controls">
        <button className={`li-btn ${S.mic ? "" : "off"}`} onClick={toggleMic} aria-label={S.mic ? "Mute microphone" : "Unmute microphone"}>{S.mic ? <Mic size={20} /> : <MicOff size={20} />}</button>
        <button className={`li-btn ${S.cam ? "" : "off"}`} onClick={toggleCam} aria-label={S.cam ? "Turn camera off" : "Turn camera on"}>{S.cam ? <Video size={20} /> : <VideoOff size={20} />}</button>
        <button className="li-btn" onClick={repeat} disabled={S.phase !== "listening"} aria-label="Repeat the question" title="Repeat the question"><RotateCcw size={19} /></button>
        <button className="li-done" onClick={() => finishAnswer(false)} disabled={S.phase !== "listening" || (!live && !typed.trim())}><Check size={18} /> Done answering</button>
        <button className="li-btn" onClick={() => finishAnswer(true)} disabled={S.phase !== "listening"} aria-label="Skip this question" title="Skip"><SkipForward size={19} /></button>
        {SR && <button className={`li-btn ${S.typing ? "on" : ""}`} onClick={() => { const t = !S.typing; if (t) stopListen(); set({ typing: t }); if (!t && S.phase === "listening") listen(); }} aria-label="Type instead of speaking" title="Type instead"><Keyboard size={19} /></button>}
        <button className="li-btn" onClick={() => setShowLog(!showLog)} aria-label="Show transcript" title="Transcript"><MessageSquareText size={19} /></button>
        <button className="li-btn end" onClick={() => { if (confirm("End the interview now? You'll get a report on the questions you answered.")) end(true); }} aria-label="End interview"><PhoneOff size={20} /></button>
      </footer>
    </div>
  );
}

// ---------- report ----------
function Report({ cfg, result, onNew }) {
  const [rep, setRep] = useState(() => liveReport(result.turns, cfg.role, result));
  const [aiBusy, setAiBusy] = useState(false);
  const [open, setOpen] = useState(null);
  const url = useRef(result.recording ? URL.createObjectURL(result.recording) : null).current;
  useEffect(() => {
    addAttempt({ role: cfg.role.id, score: rep.overall, at: result.at, mode: "live" });
    if (result.ai) {
      setAiBusy(true);
      liveInterviewAi({ stage: "report", role: cfg.role.name, turns: result.turns.map((t) => ({ q: t.q.text, a: t.answers.filter(Boolean).join(" ") })) }, 45000)
        .then((r) => setRep((o) => {
          const comps = (r.competencies || []).map((c) => ({ ...c, score: Math.max(1, Math.min(5, c.score)) }));
          const items = o.items.map((x, k) => (r.items?.[k] ? { ...x, score: r.items[k].score, good: r.items[k].good, improve: r.items[k].improve, better: r.items[k].better_answer || x.better } : x));
          return { ...o, competencies: comps.length ? comps : o.competencies, summary: r.summary || o.summary, recommendation: r.recommendation || o.recommendation, items, overall: Math.round(items.reduce((a, x) => a + x.score, 0) / Math.max(1, items.length)), engine: "ai" };
        }))
        .catch(() => {}).finally(() => setAiBusy(false));
    }
    return () => url && URL.revokeObjectURL(url);
  }, []); // eslint-disable-line react-hooks/exhaustive-deps
  const recCol = rep.recommendation === "Advance" ? "ok" : rep.recommendation === "Borderline" ? "mid" : "bad";
  const base = `interview-${cfg.role.id}-${new Date(result.at).toISOString().slice(0, 10)}`;
  return (
    <div className="stack li-report">
      <section className="card stack">
        <div className="row wrap" style={{ gap: 10 }}><CheckCircle2 size={22} color="var(--ok)" /><h2 className="grow" style={{ fontSize: "1.35rem" }}>Interview complete</h2>{aiBusy && <span className="chip"><Loader2 size={12} className="spin" /> AI is reviewing…</span>}</div>
        <div className="small faint">Role interviewed for</div><b style={{ marginTop: -8 }}>{cfg.role.name}</b>
        <div className="li-tiles">
          <div><b>{rep.overall}</b><span>score /100</span></div>
          <div><b>{rep.stats.questions}</b><span>questions</span></div>
          <div><b>{rep.stats.responses}</b><span>responses</span></div>
          <div><b>{rep.stats.minutes}m</b><span>duration</span></div>
        </div>
        <div className={`fb-note ${recCol}`}><Star size={16} /><span><b>Recommendation: {rep.recommendation}.</b> {rep.recommendation === "Advance" ? "Answers like these would likely move you to the next stage." : rep.recommendation === "Borderline" ? "Close. Strengthen the weakest answers below." : "Not yet. Practise the questions below and try again."}</span></div>
      </section>
      <section className="card stack">
        <div className="eyebrow">Rated competencies</div>
        {rep.competencies.map((c) => (
          <div key={c.name} className="li-comp"><div className="row"><b className="grow">{c.name}</b><span className="li-dots">{[1, 2, 3, 4, 5].map((k) => <i key={k} className={k <= c.score ? "on" : ""} />)}</span><span className="small faint">{c.score}/5</span></div><div className="small muted">{c.note}</div></div>
        ))}
      </section>
      <section className="card stack"><div className="eyebrow">Summary</div><p style={{ margin: 0 }}>{rep.summary}</p></section>
      {url && <section className="card stack"><div className="eyebrow">Your recording</div><video src={url} controls playsInline className="li-playback" /><div className="small muted">Watch your eye contact, pace and filler words. Saved only on this device until you leave the page.</div><button className="btn sm" style={{ width: "fit-content" }} onClick={() => saveBlob(result.recording, `${base}.webm`)}><Download size={14} /> Download recording</button></section>}
      <section className="card stack">
        <div className="eyebrow">Question by question</div>
        {rep.items.map((x, k) => (
          <div key={k} className="li-item">
            <button className="li-item-h" onClick={() => setOpen(open === k ? null : k)} aria-expanded={open === k}><span className={`li-score ${x.score >= 75 ? "ok" : x.score >= 55 ? "mid" : "bad"}`}>{x.score}</span><span className="grow">{x.q}</span><ChevronDown size={16} className={open === k ? "rot" : ""} /></button>
            {open === k && <div className="stack" style={{ gap: 8, padding: "4px 0 8px 46px" }}>
              <div><div className="small faint">Your answer</div><p style={{ margin: 0 }}>{x.answer || <i className="faint">No answer.</i>}</p></div>
              {x.follow && <div className="small"><b>Follow-up asked:</b> {x.follow}</div>}
              {x.good && <div className="fb-note ok"><CheckCircle2 size={15} /><span>{x.good}</span></div>}
              {x.improve && <div className="fb-note mid"><AlertTriangle size={15} /><span>{x.improve}</span></div>}
              {x.better && <div><div className="small faint">{x.better.includes("[") ? "Your answer, made stronger (fill in the [brackets])" : "Example of a strong answer (adapt it to your own experience)"}</div><p className="li-model">{x.better}</p></div>}
            </div>}
          </div>
        ))}
      </section>
      <div className="row wrap" style={{ gap: 8 }}>
        <button className="btn" onClick={() => saveBlob(new Blob([transcriptText(result.log, cfg.role.name, result)], { type: "text/plain" }), `${base}-transcript.txt`)}><FileText size={16} /> Download transcript</button>
        <button className="btn" onClick={async () => saveBlob(await toPdf(reportText(rep, cfg.role.name, result)), `${base}-report.pdf`)}><Download size={16} /> Download PDF report</button>
        <button className="btn primary" onClick={onNew}><Play size={16} /> New interview</button>
        <a className="btn ghost" href={`#/interviews/${cfg.role.id}`}>Study these questions</a>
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
  const start = (c) => {
    let cvTitle = null;
    if (c.cv && c.cv.trim().length > 200) { try { cvTitle = analyseCv(c.cv).suggestions.find((s) => s.kind === "experience")?.title?.split(/[·—|]/)[0].trim() || null; } catch { /* ignore */ } }
    setCfg({ ...c, cvTitle }); setPhase("check");
  };
  return (
    <div className="page li-page">
      {phase !== "room" && <div className="li-head"><div className="eyebrow">Interviews</div><h1>Live AI video interview</h1><p className="muted">Practise the AI video interviews hiring platforms use: an AI interviewer asks questions out loud, you answer on camera, and you get an honest report.</p></div>}
      {phase === "setup" && <Setup start={start} initialRole={roleId} />}
      {phase === "check" && <DeviceCheck cfg={cfg} onBack={() => setPhase("setup")} onJoin={(s, rec) => { setMedia({ stream: s, record: rec }); setPhase("room"); }} />}
      {phase === "room" && <Room cfg={cfg} stream={media?.stream} record={media?.record} onEnd={(r) => { setResult(r); setPhase("report"); window.scrollTo(0, 0); }} />}
      {phase === "report" && <Report cfg={cfg} result={result} onNew={() => { setResult(null); setPhase("setup"); }} />}
    </div>
  );
}
export { ROLES };
