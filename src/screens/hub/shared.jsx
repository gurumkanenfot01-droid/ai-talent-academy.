import { MessagesSquare, GraduationCap, CalendarDays, Users, X, Loader2, UsersRound, HelpCircle, Trophy } from "lucide-react";
import { useEffect } from "react";
import { cloudEnabled } from "../../lib/supa.js";
import { useAuth } from "../../lib/auth.js";
import { DEMO } from "../../community/api.js";
import { levelOf } from "../../community/levels.js";

export const COLORS = ["teal", "violet", "orange", "pink", "blue", "green", "indigo", "amber"];

export function HubTabs({ on }) {
  const tabs = [["community", "Community", MessagesSquare], ["groups", "Study groups", UsersRound], ["ask", "Ask a teacher", HelpCircle], ["leaderboard", "Leaderboard", Trophy], ["calendar", "Calendar", CalendarDays], ["members", "Members", Users], ["classroom", "Classroom", GraduationCap]];
  return (
    <div className="hub-tabs" role="navigation" aria-label="Community sections">
      {tabs.map(([r, label, I]) => <a key={r} href={`#/${r}`} className={on === r ? "on" : ""}><I size={16} />{label}</a>)}
    </div>
  );
}

export function DemoNote() {
  if (!DEMO) return null;
  return <div className="notice small" style={{ marginTop: 14 }}><b>Demo mode.</b> This community is an example saved on this device only, and you're the teacher so you can try everything. Connect Supabase (see HOW_TO_GO_LIVE.md) to share it with real members.</div>;
}

// Shared screens need an account when Supabase is on.
export function NeedsSignIn({ children }) {
  const auth = useAuth();
  if (!cloudEnabled) return children;
  if (auth.loading) return <div className="muted row" style={{ marginTop: 30 }}><Loader2 className="spin" size={18} /> Loading…</div>;
  if (!auth.session) return (
    <div className="card stack" style={{ marginTop: 20, textAlign: "center" }}>
      <h3>Join the community</h3>
      <p className="muted" style={{ margin: 0 }}>Sign in to read posts, join live events and see other members.</p>
      <div><a className="btn primary" href="#/account">Sign in or create an account</a></div>
    </div>
  );
  return children;
}

export function Avatar({ name = "?", points, size = 40 }) {
  const initial = (name.trim()[0] || "?").toUpperCase();
  const hue = [...name].reduce((a, c) => a + c.charCodeAt(0), 0) % COLORS.length;
  const lv = points === undefined ? null : levelOf(points).level;
  return (
    <span className="av" style={{ width: size, height: size, fontSize: size * 0.42, background: `var(--c-${COLORS[hue]})` }}>
      {initial}
      {lv && <b className="av-lv" title={`Level ${lv}`}>{lv}</b>}
    </span>
  );
}

export function Modal({ title, onClose, children, wide }) {
  useEffect(() => {
    const f = (e) => e.key === "Escape" && onClose();
    addEventListener("keydown", f);
    document.body.style.overflow = "hidden";
    return () => { removeEventListener("keydown", f); document.body.style.overflow = ""; };
  }, [onClose]);
  return (
    <div className="modal-back" onMouseDown={(e) => e.target === e.currentTarget && onClose()}>
      <div className={`modal card${wide ? " wide" : ""}`} role="dialog" aria-modal="true" aria-label={title}>
        <div className="row" style={{ marginBottom: 14 }}>
          <h3 className="grow">{title}</h3>
          <button className="icon-btn sm" onClick={onClose} aria-label="Close"><X size={16} /></button>
        </div>
        {children}
      </div>
    </div>
  );
}

// Plain text with line breaks and clickable links.
export function RichText({ text }) {
  const parts = (text || "").split(/(https?:\/\/[^\s)]+|#\/[\w/-]+)/g);
  return <div className="rich-text">{parts.map((p, i) => (/^(https?:\/\/|#\/)/.test(p)
    ? <a key={i} href={p} target={p.startsWith("#") ? undefined : "_blank"} rel="noreferrer">{p.startsWith("#") ? "Open" : p}</a>
    : <span key={i}>{p}</span>))}</div>;
}

// Generated banner art for course cards: our own shapes in the course colour.
export function Banner({ color = "teal", seed = "", image, icon: Icon, height = 130 }) {
  if (image) return <div className="banner" style={{ height, backgroundImage: `url(${image})` }} />;
  let h = 0;
  for (const c of seed) h = (h * 31 + c.charCodeAt(0)) >>> 0;
  const r = (n) => ((h = (h * 1103515245 + 12345) >>> 0) % n);
  const shapes = Array.from({ length: 7 }, (_, i) => ({ x: r(400), y: r(160), s: 18 + r(70), k: i % 3, o: 0.1 + r(25) / 100 }));
  return (
    <div className="banner" style={{ height, background: `linear-gradient(135deg, var(--c-${color}), color-mix(in srgb, var(--c-${color}) 55%, #0B2545))` }}>
      <svg viewBox="0 0 400 160" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
        {shapes.map((s, i) => s.k === 0 ? <circle key={i} cx={s.x} cy={s.y} r={s.s / 2} fill="#fff" opacity={s.o} />
          : s.k === 1 ? <rect key={i} x={s.x} y={s.y} width={s.s} height={s.s} rx={s.s / 4} fill="#fff" opacity={s.o} transform={`rotate(${r(60)} ${s.x} ${s.y})`} />
          : <path key={i} d={`M${s.x} ${s.y} q ${s.s} ${-s.s} ${s.s * 2} 0`} stroke="#fff" strokeWidth="6" fill="none" strokeLinecap="round" opacity={s.o} />)}
      </svg>
      {Icon && <span className="banner-icon"><Icon size={34} /></span>}
    </div>
  );
}
