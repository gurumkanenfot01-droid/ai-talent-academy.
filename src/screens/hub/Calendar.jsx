import { useMemo, useState } from "react";
import { ChevronLeft, ChevronRight, Plus, Clock, Link2, CalendarPlus, Download, Pencil, Trash2, Repeat, Loader2 } from "lucide-react";
import { HubTabs, DemoNote, NeedsSignIn, Modal, RichText } from "./shared.jsx";
import { useData, listEvents, saveEvent, deleteEvent, isTeacher } from "../../community/api.js";
import { occurrences, googleCalendarUrl, downloadIcs, isHttpUrl } from "../../community/media.js";

const sameDay = (a, b) => a.getFullYear() === b.getFullYear() && a.getMonth() === b.getMonth() && a.getDate() === b.getDate();
const fmtTime = (d) => d.toLocaleTimeString([], { hour: "numeric", minute: "2-digit" });
const fmtDay = (d) => d.toLocaleDateString([], { weekday: "short", day: "numeric", month: "short" });
const localInput = (d) => { const x = new Date(d); x.setMinutes(x.getMinutes() - x.getTimezoneOffset()); return x.toISOString().slice(0, 16); };

function EventForm({ ev, onClose }) {
  const start = new Date(Date.now() + 86400000); start.setMinutes(0, 0, 0);
  const [f, setF] = useState({ title: "", description: "", starts_at: localInput(start), duration_min: 60, link: "", repeat_weeks: 0, ...ev, ...(ev?.starts_at ? { starts_at: localInput(ev.starts_at) } : {}) });
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState(null);
  const set = (k) => (e) => setF({ ...f, [k]: e.target.value });
  return (
    <Modal title={ev?.id ? "Edit event" : "New event"} onClose={onClose}>
      <form className="stack" onSubmit={async (e) => { e.preventDefault(); setBusy(true); setErr(null); try { await saveEvent(f); onClose(); } catch (x) { setErr(x.message); } setBusy(false); }}>
        <div className="field"><label htmlFor="ef-t">Title</label><input id="ef-t" className="input" required value={f.title} onChange={set("title")} autoFocus /></div>
        <div className="row wrap" style={{ alignItems: "flex-start" }}>
          <div className="field grow"><label htmlFor="ef-s">Starts (your time)</label><input id="ef-s" type="datetime-local" className="input" required value={f.starts_at} onChange={set("starts_at")} /></div>
          <div className="field" style={{ width: 130 }}><label htmlFor="ef-d">Minutes</label><input id="ef-d" type="number" min={5} max={1440} className="input" value={f.duration_min} onChange={set("duration_min")} /></div>
        </div>
        <div className="field"><label htmlFor="ef-r">Repeat weekly</label>
          <select id="ef-r" className="input" value={f.repeat_weeks} onChange={set("repeat_weeks")}>
            <option value={0}>Does not repeat</option>
            {[3, 7, 11, 25, 51].map((n) => <option key={n} value={n}>Every week, {n + 1} times</option>)}
          </select>
        </div>
        <div className="field"><label htmlFor="ef-l">Join link (Zoom, Meet, Teams, YouTube…)</label><input id="ef-l" className="input" value={f.link || ""} onChange={set("link")} placeholder="https://…" /></div>
        <div className="field"><label htmlFor="ef-x">Description</label><textarea id="ef-x" className="input" rows={4} value={f.description} onChange={set("description")} /></div>
        {err && <div className="notice bad">{err}</div>}
        <div className="row" style={{ justifyContent: "flex-end" }}>
          <button type="button" className="btn ghost" onClick={onClose}>Cancel</button>
          <button className="btn primary" disabled={busy}>{busy && <Loader2 size={16} className="spin" />}Save</button>
        </div>
      </form>
    </Modal>
  );
}

function EventDetail({ o, onClose, onEdit }) {
  const live = new Date() >= o.at && new Date() <= o.end;
  return (
    <Modal title={o.title} onClose={onClose}>
      <div className="stack">
        <div className="row"><Clock size={17} className="faint" />{fmtDay(o.at)} · {fmtTime(o.at)} – {fmtTime(o.end)}{live && <span className="chip ok">Live now</span>}</div>
        {o.repeat_weeks > 0 && <div className="row"><Repeat size={17} className="faint" />Weekly, {o.repeat_weeks + 1} times</div>}
        {o.description && <RichText text={o.description} />}
        <div className="row wrap" style={{ gap: 8 }}>
          {isHttpUrl(o.link) && <a className="btn primary" href={o.link} target="_blank" rel="noreferrer"><Link2 size={16} /> Join</a>}
          {!o.link && <span className="faint small">The join link will be added before the event.</span>}
        </div>
        <div className="row wrap" style={{ gap: 8 }}>
          <a className="btn sm" href={googleCalendarUrl(o, new Date(o.starts_at))} target="_blank" rel="noreferrer"><CalendarPlus size={15} /> Add to Google Calendar</a>
          <button className="btn sm" onClick={() => downloadIcs(o)}><Download size={15} /> Calendar file (.ics)</button>
        </div>
        {isTeacher() && <div className="row" style={{ gap: 8, borderTop: "1px solid var(--line)", paddingTop: 12 }}>
          <button className="btn sm" onClick={onEdit}><Pencil size={15} /> Edit</button>
          <button className="btn sm" onClick={async () => { if (confirm("Delete this event (all repeats)?")) { await deleteEvent(o.id); onClose(); } }}><Trash2 size={15} /> Delete</button>
        </div>}
      </div>
    </Modal>
  );
}

function CalendarView() {
  const { data, error } = useData(listEvents);
  const [month, setMonth] = useState(() => { const d = new Date(); return new Date(d.getFullYear(), d.getMonth(), 1); });
  const [open, setOpen] = useState(null);
  const [form, setForm] = useState(null);
  const first = new Date(month);
  const gridStart = new Date(first); gridStart.setDate(1 - ((first.getDay() + 6) % 7)); // weeks start Monday
  const days = Array.from({ length: 42 }, (_, i) => { const d = new Date(gridStart); d.setDate(gridStart.getDate() + i); return d; });
  const occ = useMemo(() => occurrences(data || [], days[0], new Date(days[41].getTime() + 86400000)), [data, month]); // eslint-disable-line react-hooks/exhaustive-deps
  const upcoming = useMemo(() => occurrences(data || [], new Date()).slice(0, 6), [data]);
  const today = new Date();
  const move = (n) => setMonth(new Date(month.getFullYear(), month.getMonth() + n, 1));
  return (
    <>
      <div className="row wrap" style={{ marginTop: 20 }}>
        <div className="grow"><h2>Calendar</h2><p className="muted" style={{ margin: "4px 0 0" }}>Live classes and events. Times are shown in your time zone.</p></div>
        {isTeacher() && <button className="btn primary" onClick={() => setForm({})}><Plus size={16} /> New event</button>}
      </div>
      {error && <div className="notice bad" style={{ marginTop: 12 }}>{error}</div>}
      <div className="cal-layout">
        <div className="card">
          <div className="row" style={{ marginBottom: 12 }}>
            <button className="icon-btn sm" onClick={() => move(-1)} aria-label="Previous month"><ChevronLeft size={17} /></button>
            <h3 className="grow" style={{ textAlign: "center" }}>{month.toLocaleDateString([], { month: "long", year: "numeric" })}</h3>
            <button className="icon-btn sm" onClick={() => move(1)} aria-label="Next month"><ChevronRight size={17} /></button>
          </div>
          <div className="cal-grid">
            {["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"].map((d) => <div key={d} className="cal-dow">{d}</div>)}
            {days.map((d) => {
              const evs = occ.filter((o) => sameDay(o.at, d));
              return (
                <div key={d.toISOString()} className={`cal-day${d.getMonth() !== month.getMonth() ? " out" : ""}${sameDay(d, today) ? " today" : ""}`}>
                  <span className="cal-num">{d.getDate()}</span>
                  {evs.map((o) => <button key={o.id + o.n} className="cal-ev" onClick={() => setOpen(o)} title={o.title}><span className="cal-ev-t">{fmtTime(o.at)}</span> {o.title}</button>)}
                </div>
              );
            })}
          </div>
        </div>
        <div>
          <h3>Coming up</h3>
          <div className="stack" style={{ marginTop: 12 }}>
            {upcoming.map((o) => (
              <button key={o.id + o.n} className="card up-ev" onClick={() => setOpen(o)}>
                <span className="up-date"><b>{o.at.getDate()}</b>{o.at.toLocaleDateString([], { month: "short" })}</span>
                <span className="grow" style={{ textAlign: "left" }}><b>{o.title}</b><br /><span className="faint small">{fmtDay(o.at)} · {fmtTime(o.at)}</span></span>
              </button>
            ))}
            {data && !upcoming.length && <div className="card muted">No upcoming events.</div>}
          </div>
        </div>
      </div>
      {open && <EventDetail o={open} onClose={() => setOpen(null)} onEdit={() => { setForm(data.find((e) => e.id === open.id)); setOpen(null); }} />}
      {form && <EventForm ev={form.id ? form : null} onClose={() => setForm(null)} />}
    </>
  );
}

export default function Calendar() {
  return <div className="page"><HubTabs on="calendar" /><DemoNote /><NeedsSignIn><CalendarView /></NeedsSignIn></div>;
}
