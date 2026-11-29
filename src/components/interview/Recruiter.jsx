// Recruiter mock interview: a recruiter for a real job ad, in character until "End the interview",
// then a debrief. Uses the AI when it's switched on; otherwise an offline recruiter built from the ad and CV.
import { useEffect, useRef, useState } from "react";
import { Briefcase, Copy, Check, Mic, MicOff, Send, Square, Volume2, VolumeX, Loader2, ShieldCheck, Upload, RotateCcw, Pencil, CheckCircle2, XCircle, MinusCircle, UserRound, Sparkles, ThumbsUp, ThumbsDown } from "lucide-react";
import { speak, stopSpeaking } from "../Walkthrough.jsx";
import { useDictation, MicHelp } from "../pathway/Tools.jsx";
import { extractText } from "../../cvlab/extract.js";
import { jobTitles } from "../../interview/plan.js";
import { setInterview } from "../../interview/storage.js";
import { LEVELS, recruiterPrompt, buildQuestions, followUp, ack, debrief, answerCandidate } from "../../interview/recruiter.js";
import { aiStatus, recruiterWithAi } from "../../ai/client.js";
import { useAuth } from "../../lib/auth.js";

const count = (s) => (String(s || "").trim().match(/\S+/g) || []).length;
const END_RE = /\bend (the|this) interview\b/i;

function Setup({ iv, aiOn, start }) {
  const saved = iv.recruiter?.setup || {};
  const [f, setF] = useState({ company: saved.company || "", title: saved.title || "", level: saved.level || "junior", jd: saved.jd || "", cv: saved.cv || iv.cv?.text || "" });
  const [copied, setCopied] = useState(false);
  const [busy, setBusy] = useState(false);
  const set = (k) => (e) => setF({ ...f, [k]: e.target.value });
  const ready = f.company.trim() && f.title.trim() && count(f.jd) >= 40;
  const save = () => setInterview({ recruiter: { ...(iv.recruiter || {}), setup: f } });
  const copy = async () => {
    save();
    try { await navigator.clipboard.writeText(recruiterPrompt(f)); setCopied(true); setTimeout(() => setCopied(false), 2500); } catch { /* clipboard blocked */ }
  };
  const upload = async (file) => {
    setBusy(true);
    try { const t = await extractText(file); if (t) setF((x) => ({ ...x, cv: t.trim() })); } catch { /* keep what's there */ }
    setBusy(false);
  };
  return (
    <div className="stack">
      <div className="card rc-intro">
        <div className="rc-badge"><Briefcase size={22} /></div>
        <div className="grow">
          <b>A full mock interview, not coaching.</b>
          <p className="small muted" style={{ margin: "4px 0 0" }}>The recruiter stays in character, asks one short question at a time, follows up on what you actually say, and applies real pressure for your level. Say or type <b>"End the interview"</b> at any time to get a debrief: scores, what they were listening for, your weakest answer, and whether you'd go to the next round.</p>
        </div>
      </div>
      <div className="notice ok small"><ShieldCheck size={14} /> The job ad and your CV stay on this device.{aiOn ? " They're only sent to the AI recruiter while you interview." : ""}</div>
      <div className="grid g2">
        <label className="field"><span>Company name</span><input className="input" value={f.company} onChange={set("company")} placeholder="e.g. Mercor" /></label>
        <label className="field"><span>Job title</span><input className="input" value={f.title} onChange={set("title")} placeholder="e.g. AI Trainer (Finance)" /></label>
      </div>
      <div className="row wrap"><b className="small">Level:</b>{LEVELS.map((l) => <button key={l} className={`pick${f.level === l ? " on" : ""}`} onClick={() => setF({ ...f, level: l })}>{l[0].toUpperCase() + l.slice(1)}</button>)}</div>
      <label className="field"><span>Job description <i className="faint">(paste the full job ad, not a summary)</i></span>
        <textarea className="input" rows={8} value={f.jd} onChange={set("jd")} placeholder="Paste the whole job ad here…" />
        <span className={`small ${count(f.jd) >= 40 ? "faint" : "muted"}`}>{count(f.jd)} words{count(f.jd) < 40 ? " · paste at least 40 words" : ""}</span>
      </label>
      <label className="field"><span>Your CV <i className="faint">(the recruiter only uses what's here and what you say)</i></span>
        <textarea className="input" rows={6} value={f.cv} onChange={set("cv")} placeholder="Paste your CV, or upload it below…" />
      </label>
      <label className="btn sm" style={{ width: "fit-content" }}>{busy ? <Loader2 size={15} className="spin" /> : <Upload size={15} />} Upload CV (PDF, Word or text)
        <input type="file" hidden accept=".pdf,.docx,.txt,.md,image/jpeg,image/png,image/webp" onChange={(e) => { const x = e.target.files[0]; e.target.value = ""; if (x) upload(x); }} />
      </label>
      <div className="rc-mode small">{aiOn ? <><Sparkles size={14} /> AI recruiter: follows up on everything you say.</> : <><UserRound size={14} /> Practice recruiter: questions and follow-ups built from this job ad and your CV.</>}</div>
      <div className="row wrap">
        <button className="btn primary big-next" disabled={!ready} onClick={() => { save(); start(f); }}><Mic size={18} /> Start the interview</button>
        <button className="btn" disabled={!ready} onClick={copy}>{copied ? <><Check size={15} /> Copied</> : <><Copy size={15} /> Copy as a prompt for any AI chat</>}</button>
      </div>
      {!ready && <p className="small faint" style={{ margin: 0 }}>Fill in the company, the job title and the full job ad to start.</p>}
    </div>
  );
}

function Live({ setup, aiOn, cvTitles, onEnd, onQuit }) {
  const [msgs, setMsgs] = useState([]); // {who: "rec"|"me", text}
  const [draft, setDraft] = useState("");
  const [busy, setBusy] = useState(false);
  const [voice, setVoice] = useState(true);
  const [err, setErr] = useState(null);
  const [main, setMain] = useState(1);
  const [stage, setStage] = useState("interview");
  const eng = useRef(null); // offline engine state
  const ai = useRef(aiOn);
  const list = useRef(null);
  const latest = useRef("");
  latest.current = draft;
  const dict = useDictation((t) => setDraft((a) => (a ? `${a} ${t}` : t)));

  const ctx = { ...setup, company: setup.company, title: setup.title };
  const qs = useRef(buildQuestions({ ...setup, cvTitles }).map((q) => ({ ...q, company: setup.company })));
  const total = qs.current.length;

  const say = (text) => {
    setMsgs((m) => [...m, { who: "rec", text }]);
    if (voice) speak(text);
  };
  const history = (m) => m.map((x) => ({ role: x.who === "rec" ? "assistant" : "user", content: x.text }));

  const offlineOpen = () => {
    eng.current = { idx: 0, followed: false, turns: [{ q: qs.current[0], answers: [] }] };
    say(`Hi, I'm the recruiter for the ${setup.title} role at ${setup.company}. Thanks for making the time. This will take about 20 minutes. ${qs.current[0].text}`);
  };
  useEffect(() => {
    (async () => {
      if (ai.current) {
        setBusy(true);
        try { const r = await recruiterWithAi({ setup, messages: [] }); say(r.say); setMain(r.main || 1); }
        catch (e) { ai.current = false; setErr(`${e.message} Using the practice recruiter instead.`); offlineOpen(); }
        setBusy(false);
      } else offlineOpen();
    })();
    document.body.classList.add("rc-live");
    return () => { stopSpeaking(); document.body.classList.remove("rc-live"); };
  }, []); // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => { list.current?.lastElementChild?.scrollIntoView({ block: "nearest", behavior: "smooth" }); }, [msgs, busy]);

  const offlineReply = (answer) => {
    const e = eng.current;
    if (stage === "candidate") return say(answerCandidate(answer, setup));
    const q = qs.current[e.idx];
    e.turns[e.idx].answers.push(answer);
    const fu = !e.followed ? followUp(q, answer, setup) : null;
    if (fu) { e.followed = true; return say(`${ack(e.idx)} ${fu}`); }
    e.idx += 1; e.followed = false;
    if (e.idx < total) {
      e.turns.push({ q: qs.current[e.idx], answers: [] });
      setMain(e.idx + 1);
      return say(`${ack(e.idx + 3)} ${qs.current[e.idx].text}`);
    }
    setStage("candidate");
    return say("That's all my questions. What would you like to ask me?");
  };

  const end = async (all) => {
    dict?.stop(); stopSpeaking(); setBusy(true);
    let d = null;
    if (ai.current) {
      try { d = { ...(await recruiterWithAi({ setup, messages: history(all), end: true })), engine: "ai" }; }
      catch (e) { setErr(`${e.message} Using the practice debrief instead.`); }
    }
    if (!d) {
      const turns = eng.current ? eng.current.turns.filter((t) => t.answers.length) : [];
      // AI interview that fell back: rebuild turns from the transcript (each recruiter question + the answer after it).
      const fromChat = turns.length ? turns : all.reduce((acc, m, k) => (m.who === "me" && all[k - 1]?.who === "rec" ? [...acc, { q: { kind: "situation", text: all[k - 1].text, listen: "a specific example, what you did yourself, and a result" }, answers: [m.text] }] : acc), []);
      d = debrief(fromChat, { ...ctx, planned: eng.current ? total : 0 });
    }
    setBusy(false);
    onEnd({ at: Date.now(), setup: { company: setup.company, title: setup.title, level: setup.level }, debrief: d, transcript: all });
  };

  const send = async () => {
    const text = (latest.current || "").trim();
    if (!text || busy) return;
    dict?.stop(); stopSpeaking();
    const all = [...msgs, { who: "me", text }];
    setMsgs(all); setDraft("");
    if (END_RE.test(text)) return end(all);
    if (!ai.current) return offlineReply(text);
    setBusy(true);
    try {
      const r = await recruiterWithAi({ setup, messages: history(all) });
      say(r.say); if (r.main) setMain(r.main); if (r.stage) setStage(r.stage);
    } catch (e) { setErr(e.message); }
    setBusy(false);
  };

  const last = [...msgs].reverse().find((m) => m.who === "rec");
  return (
    <div className="stack">
      <div className="rc-top card">
        <div className="rc-avatar"><Briefcase size={20} /></div>
        <div className="grow">
          <b>Recruiter · {setup.company}</b>
          <div className="small muted">{setup.title} · {setup.level} · {stage === "candidate" ? "Your questions" : `Main question ${Math.min(main, ai.current ? 8 : total)} of ${ai.current ? "6–8" : total}`}</div>
        </div>
        <button className="btn sm ghost" title={voice ? "Mute the recruiter" : "Read questions aloud"} onClick={() => { setVoice(!voice); stopSpeaking(); }}>{voice ? <Volume2 size={16} /> : <VolumeX size={16} />}</button>
      </div>
      {!ai.current && stage === "interview" && <div className="iv-progress">{qs.current.map((_, k) => <i key={k} className={k + 1 < main ? "done" : k + 1 === main ? "on" : ""} />)}</div>}
      <div className="rc-chat" ref={list} aria-live="polite">
        {msgs.map((m, k) => <div key={k} className={`rc-msg ${m.who}`}>{m.who === "rec" && <span className="rc-who">Recruiter</span>}{m.text}</div>)}
        {busy && <div className="rc-msg rec typing"><span /><span /><span /></div>}
      </div>
      {err && <div className="notice small">{err}</div>}
      <div className="card stack rc-compose">
        <div className="row wrap" style={{ gap: 8 }}>
          {dict && <button className={`btn sm${dict.on ? " coral" : ""}`} onClick={dict.toggle}>{dict.on ? <><MicOff size={15} /> Stop mic</> : <><Mic size={15} /> Answer out loud</>}</button>}
          {dict?.on && <span className="iv-rec"><span /> Listening…</span>}
          {last && <button className="btn sm ghost" onClick={() => speak(last.text)}><Volume2 size={15} /> Repeat</button>}
        </div>
        <MicHelp dict={dict} />
        <textarea className="input" rows={3} value={draft} onChange={(e) => setDraft(e.target.value)} placeholder={stage === "candidate" ? "Ask the recruiter a question…" : dict ? "Speak, or type your answer…" : "Type your answer…"} aria-label="Your answer"
          onKeyDown={(e) => { if (e.key === "Enter" && (e.ctrlKey || e.metaKey)) send(); }} />
        <div className="row wrap">
          <button className="btn danger-ghost sm" onClick={() => end([...msgs])} disabled={busy || !msgs.some((m) => m.who === "me")}><Square size={13} /> End the interview</button>
          <span className="grow" />
          <button className="btn primary" onClick={send} disabled={busy || !draft.trim()}>Send <Send size={15} /></button>
        </div>
      </div>
      <button className="btn ghost sm" style={{ width: "fit-content" }} onClick={() => { stopSpeaking(); onQuit(); }}>Leave without a debrief</button>
    </div>
  );
}

const GIVEN = { Yes: [CheckCircle2, "ok"], Partly: [MinusCircle, "mid"], No: [XCircle, "bad"] };
const SCORE_NAMES = [["clarity", "Clarity"], ["evidence", "Evidence"], ["relevance", "Relevance to the role"], ["fit", "Overall fit"]];

function Debrief({ run, again, edit }) {
  const d = run.debrief;
  const [copied, setCopied] = useState(false);
  const text = () => [
    `Debrief: ${run.setup.title} at ${run.setup.company} (${run.setup.level})`,
    ...SCORE_NAMES.map(([k, n]) => `${n}: ${d.scores[k]}/5. ${d.lines[k]}`),
    "", ...d.items.map((x, k) => `${k + 1}. ${x.q}\n   Listening for: ${x.listen}\n   Given: ${x.given}${x.missing?.length ? `. Missing: ${x.missing.join("; ")}` : ""}`),
    "", `Weakest answer: ${d.weakest?.q}\nMissing: ${d.weakest?.missing?.join("; ")}`,
    "", `Next round: ${d.nextRound.yes ? "Yes" : "No"}. ${d.nextRound.why}`,
  ].join("\n");
  return (
    <div className="stack fadeup">
      <div className={`card rc-verdict ${d.nextRound.yes ? "yes" : "no"}`}>
        <div className="rc-verdict-ico">{d.nextRound.yes ? <ThumbsUp size={26} /> : <ThumbsDown size={26} />}</div>
        <div className="grow">
          <div className="small muted">Would I move you to the next round?</div>
          <div className="rc-verdict-big">{d.nextRound.yes ? "Yes" : "Not yet"}</div>
          <p style={{ margin: "4px 0 0" }}>{d.nextRound.why}</p>
        </div>
      </div>
      <div className="rc-scores">
        {SCORE_NAMES.map(([k, n]) => (
          <div key={k} className="card rc-score">
            <div className="row"><b className="grow">{n}</b><span className={`rc-num s${d.scores[k]}`}>{d.scores[k]}<small>/5</small></span></div>
            <div className="rc-dots">{[1, 2, 3, 4, 5].map((x) => <i key={x} className={x <= d.scores[k] ? "on" : ""} />)}</div>
            <p className="small muted" style={{ margin: 0 }}>{d.lines[k]}</p>
          </div>
        ))}
      </div>
      {d.weakest && <div className="card rc-weak"><div className="lbl">Your weakest answer</div><b>{d.weakest.q}</b>
        <ul className="small" style={{ margin: "8px 0 0" }}>{d.weakest.missing.map((m, k) => <li key={k}>Missing: {m}</li>)}</ul></div>}
      <div className="card"><h3>Question by question</h3>
        <div className="stack" style={{ marginTop: 10 }}>{d.items.map((x, k) => {
          const [Ico, cls] = GIVEN[x.given] || GIVEN.No;
          return (
            <div key={k} className="rc-item">
              <span className={`rc-given ${cls}`}><Ico size={16} /> {x.given}</span>
              <div className="grow"><b>{x.q}</b><div className="small muted">Listening for: {x.listen}</div>
                {x.given !== "Yes" && x.missing?.length > 0 && <div className="small" style={{ marginTop: 4 }}>Missing: {x.missing.join("; ")}</div>}</div>
            </div>
          );
        })}</div>
      </div>
      <details className="card"><summary><b>Transcript</b></summary>
        <div className="rc-chat" style={{ marginTop: 10 }}>{run.transcript.map((m, k) => <div key={k} className={`rc-msg ${m.who}`}>{m.who === "rec" && <span className="rc-who">Recruiter</span>}{m.text}</div>)}</div>
      </details>
      <p className="small faint">{d.engine === "ai" ? "Debrief by the AI recruiter." : "Debrief from the practice recruiter: it checks for examples, results, numbers, your own role, and the job ad's key words."}</p>
      <div className="row wrap">
        <button className="btn primary" onClick={again}><RotateCcw size={15} /> Interview again</button>
        <button className="btn" onClick={edit}><Pencil size={15} /> Change the job</button>
        <button className="btn" onClick={async () => { try { await navigator.clipboard.writeText(text()); setCopied(true); } catch { /* blocked */ } }}>{copied ? <><Check size={15} /> Copied</> : <><Copy size={15} /> Copy debrief</>}</button>
      </div>
    </div>
  );
}

export default function Recruiter({ iv }) {
  const auth = useAuth();
  const [aiOn, setAiOn] = useState(false);
  const [phase, setPhase] = useState(iv.recruiter?.runs?.length ? "debrief" : "setup");
  const [setup, setSetup] = useState(null);
  const [run, setRun] = useState(iv.recruiter?.runs?.[iv.recruiter.runs.length - 1] || null);
  useEffect(() => { aiStatus().then((s) => setAiOn(s.enabled && (!s.signin || !!auth.session))); }, [auth.session]);
  const go = (p) => { setPhase(p); window.scrollTo(0, 0); };
  const finish = (r) => {
    setRun(r);
    const rec = iv.recruiter || {};
    setInterview({ recruiter: { ...rec, runs: [...(rec.runs || []), r].slice(-8) } });
    go("debrief");
  };
  if (phase === "live" && setup) return <Live setup={setup} aiOn={aiOn} cvTitles={jobTitles(iv.cv?.report)} onEnd={finish} onQuit={() => go("setup")} />;
  if (phase === "debrief" && run) return <Debrief run={run} again={() => { setSetup(iv.recruiter?.setup || run.setup); go(iv.recruiter?.setup?.jd ? "live" : "setup"); }} edit={() => go("setup")} />;
  return <Setup iv={iv} aiOn={aiOn} start={(f) => { setSetup(f); go("live"); }} />;
}
