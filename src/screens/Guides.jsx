// How-to guides for each task type: list (in Practice) and one page per guide.
import { Scale, SlidersHorizontal, ListChecks, PenLine, SearchCheck, Tags, Image as ImageIcon, MessageSquareText, Mic, ArrowLeft, ArrowRight, CheckCircle2, XCircle, Clock, Volume2, Lightbulb, Play } from "lucide-react";
import { useEffect } from "react";
import { GUIDES, guideById } from "../guides/howto.js";
import { savePath, getState } from "../lib/store.js";
import { speak } from "../components/Walkthrough.jsx";
import { openExplain } from "../components/ai/bus.js";
import LessonPhoto from "../components/visual/LessonPhoto.jsx";
import LessonVideo from "../components/visual/LessonVideo.jsx";
import { lessonSlides } from "../visual/slides.js";
import { matchTheme } from "../visual/themes.js";

export const GUIDE_ICONS = { Scale, SlidersHorizontal, ListChecks, PenLine, SearchCheck, Tags, ImageIcon, MessageSquareText, Mic };

export function GuideGrid() {
  return (
    <div className="grid g3">
      {GUIDES.map((g) => {
        const I = GUIDE_ICONS[g.icon] || ListChecks;
        return (
          <a key={g.id} className="card guide-card" href={`#/practice/how-to/${g.id}`}>
            <span className="guide-ico"><I size={20} /></span>
            <b>{g.title}</b>
            <span className="small muted">{g.what}</span>
            <span className="guide-meta small"><Clock size={13} /> {g.time} · {g.steps.length} steps</span>
          </a>
        );
      })}
    </div>
  );
}

export function GuidePage({ id }) {
  const g = guideById[id];
  useEffect(() => { if (g && !getState().path?.[`seen:guide-${id}`]) savePath(`seen:guide-${id}`, Date.now()); }, [id]); // eslint-disable-line react-hooks/exhaustive-deps
  if (!g) return <div className="page card">Guide not found. <a href="#/practice" style={{ color: "var(--brand)" }}>Back to Practice</a></div>;
  const I = GUIDE_ICONS[g.icon] || ListChecks;
  const k = GUIDES.indexOf(g);
  const next = GUIDES[k + 1];
  const slides = lessonSlides({ title: g.title, summary: g.what, blocks: [{ t: "h", x: "Step by step" }, { t: "list", x: g.steps }, { t: "h", x: "Do and don't" }, { t: "list", x: [...g.dos.map((d) => `Do: ${d}`), ...g.donts.map((d) => `Don't: ${d}`)] }] });
  const all = [g.title, g.what, ...g.steps].join("\n");
  return (
    <div className="page narrow">
      <a href="#/practice" className="btn sm ghost" style={{ paddingLeft: 0 }}><ArrowLeft size={16} /> Practice</a>
      <div className="row" style={{ marginTop: 10, alignItems: "flex-start" }}>
        <span className="guide-ico big"><I size={26} /></span>
        <div className="grow"><div className="eyebrow">How to do the task</div><h1 style={{ marginTop: 6, fontSize: "clamp(1.7rem, 5vw, 2.4rem)" }}>{g.title}</h1></div>
      </div>
      <p className="muted">{g.what}</p>
      <div className="row wrap small faint" style={{ gap: 14 }}><span><Clock size={14} style={{ verticalAlign: -2 }} /> {g.time}</span><span>{g.steps.length} steps</span></div>
      <div style={{ marginTop: 14 }}><LessonPhoto theme={matchTheme(g.title, g.what)} title={g.title} seed={g.id} height={200} /></div>
      <div style={{ marginTop: 16 }}><LessonVideo key={g.id} title={`Video guide: ${g.title}`} slides={slides} /></div>

      <section className="section card">
        <div className="row wrap"><h2 className="grow">Step by step</h2>
          <button className="chip-btn" onClick={() => speak(g.steps.map((s, n) => `Step ${n + 1}. ${s}`).join(" "))}><Volume2 size={15} /> Read aloud</button>
          <button className="chip-btn" onClick={() => openExplain(all)}><Lightbulb size={15} /> Explain line by line</button></div>
        <ol className="guide-steps">{g.steps.map((s, n) => <li key={n}><span className="guide-n">{n + 1}</span><span>{s}</span></li>)}</ol>
      </section>

      <section className="section grid g2">
        <div className="card"><div className="lbl" style={{ color: "var(--ok)" }}>Do</div>{g.dos.map((d) => <div key={d} className="fb-note ok"><CheckCircle2 size={16} /><span>{d}</span></div>)}</div>
        <div className="card"><div className="lbl" style={{ color: "var(--bad)" }}>Don't</div>{g.donts.map((d) => <div key={d} className="fb-note bad"><XCircle size={16} /><span>{d}</span></div>)}</div>
      </section>

      {g.example && <section className="section card stack">
        <h2>Worked example</h2>
        <div className="context"><b>Prompt:</b> {g.example.prompt}</div>
        <div className="resp"><div className="resp-label">Response A</div>{g.example.a}</div>
        <div className="resp"><div className="resp-label">Response B</div>{g.example.b}</div>
        <div className="callout tip"><Lightbulb size={18} /><div><b>Verdict:</b> {g.example.verdict}</div></div>
      </section>}

      <section className="section card">
        <h2>Practise it</h2>
        <div className="stack" style={{ marginTop: 10 }}>{g.practice.map(([label, href]) => <a key={href} className="btn" href={href} style={{ justifyContent: "flex-start" }}><Play size={15} /> {label}</a>)}</div>
      </section>

      {next && <a className="card as-link section" href={`#/practice/how-to/${next.id}`}><span className="grow"><span className="small faint">Next guide</span><b>{next.title}</b></span><ArrowRight size={18} /></a>}
    </div>
  );
}
