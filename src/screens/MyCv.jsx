// "Study my CV": upload a CV, then learn every role, skill and line on it before anything else.
// Reached from Interview, Learn and the menu. Practise the interview afterwards.
import { useMemo } from "react";
import { FileText, RotateCcw, ArrowRight, Sparkles, CalendarDays } from "lucide-react";
import { buildStudy } from "../interview/cvStudy.js";
import { buildTimetable } from "../interview/timetable.js";
import PageHero from "../components/PageHero.jsx";
import CvStudy from "../components/interview/CvStudy.jsx";
import { CvStep } from "./Interview.jsx";
import { useInterview, setInterview } from "../interview/storage.js";

export default function MyCv() {
  const iv = useInterview();
  const has = iv.cv && iv.cv.report !== null;
  return (
    <div className="page narrow">
      <PageHero eyebrow="Step 4 of 5 · Interview" title="Study my CV"
        text="Upload your CV and get your study timetable instantly. We teach you every role, every skill and every line on it: what it means, what interviewers will ask, and how to answer. Learn your own CV first, then explore other skills." />
      {!has ? <>
        <ol className="mc-how">
          <li><b>1</b><span><strong>Upload your CV</strong>PDF, Word or pasted text. It stays on your device.</span></li>
          <li><b>2</b><span><strong>Get your timetable instantly</strong>A day-by-day study plan made from your CV, ready the moment it's read.</span></li>
          <li><b>3</b><span><strong>Study it, day by day</strong>Your story, your jobs, every line and every skill on your CV.</span></li>
          <li><b>4</b><span><strong>Practise the interview</strong>Questions built from your CV.</span></li>
        </ol>
        <div className="card mc-upload"><h2 className="h3like" style={{ marginTop: 0 }}><FileText size={20} /> Add your CV</h2>
          <CvStep iv={iv} next={() => { try { localStorage.setItem("ata-cvstudy-tab", "plan"); } catch { /* ignore */ } window.scrollTo(0, 0); }} /></div>
      </> : <>
        <div className="card row wrap mc-using">
          <FileText size={20} /><span className="grow"><b>{iv.cv.name}</b><span className="small muted"> · added {new Date(iv.cv.at).toLocaleDateString()}</span></span>
          <button className="btn sm" onClick={() => setInterview({ cv: null, role: null, studied: false })}><RotateCcw size={14} /> Use a different CV</button>
        </div>
        <CvStudy iv={iv} next={() => { setInterview({ studied: true, mode: "coach" }); location.hash = "#/interview"; }} />
      </>}
    </div>
  );
}

// Small card for Learn / Interview pages: points to "Study my CV", with the CV's skills once uploaded.
export function MyCvCard({ compact }) {
  const iv = useInterview();
  const has = iv.cv && iv.cv.report !== null;
  const today = useMemo(() => {
    if (!has) return null;
    try { const st = buildStudy(iv.cv); return st ? buildTimetable(st, iv, iv.plan || {}) : null; } catch { return null; }
  }, [has, iv]);
  const d = today?.days?.[0];
  const open = () => { try { localStorage.setItem("ata-cvstudy-tab", "plan"); } catch { /* ignore */ } };
  return (
    <a className="mc-card" href="#/mycv" onClick={open}>
      <span className="mc-card-ico">{has ? <CalendarDays size={24} /> : <Sparkles size={24} />}</span>
      <span className="grow">
        <span className="mc-card-eye">{has ? "Your CV timetable · today" : "Start with your CV"}</span>
        <b>{has ? (d ? `Today: ${d.tasks.length} task${d.tasks.length > 1 ? "s" : ""} · ${d.mins} min — next: ${d.tasks[0].label}` : "Your CV plan is done — keep practising") : "Upload your CV — get your study timetable instantly"}</b>
        {!compact && <span className="small">{has ? (today ? `${today.done}/${today.total} tasks done · finish by ${today.finish.toLocaleDateString(undefined, { weekday: "short", day: "numeric", month: "short" })}` : `Using ${iv.cv.name}.`) : "A day-by-day plan from your CV: your story, each job, each skill and each line, with the questions interviewers ask and your answers."}</span>}
      </span>
      <span className="btn mc-card-btn">{has ? "Open my timetable" : "Upload CV"} <ArrowRight size={16} /></span>
    </a>
  );
}
