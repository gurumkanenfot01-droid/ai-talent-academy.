// Leaderboard (this week / all time), your level, and the weekly challenge.
import { useState } from "react";
import { Trophy, Flame, Loader2, Crown, Medal, Target, Gift, Check } from "lucide-react";
import { HubTabs, Avatar, NeedsSignIn } from "./hub/shared.jsx";
import { useStore, setKit } from "../lib/store.js";
import { totalXp, weekXp, levelFor, challengeState } from "../lib/xp.js";
import { listLeaderboard, myId } from "../social/api.js";
import { useSocial } from "./hub/Groups.jsx";

export function ChallengeCard({ compact = false }) {
  const st = useStore();
  const s = challengeState(st);
  const claim = () => setKit("challenges", { ...(st.kit?.challenges || {}), [s.id]: true });
  return (
    <section className={`card ch-card${s.complete ? " done" : ""}`}>
      <div className="row" style={{ gap: 10, alignItems: "flex-start" }}>
        <span className="ch-ico"><Target size={20} /></span>
        <span className="grow"><span className="small muted">Weekly challenge · {s.daysLeft} day{s.daysLeft === 1 ? "" : "s"} left</span><b style={{ display: "block" }}>{s.c.title}</b><span className="small">{s.c.text}</span></span>
        <span className="chip"><Gift size={12} /> +100 XP</span>
      </div>
      <div className="ch-bar" role="progressbar" aria-valuenow={s.done} aria-valuemin={0} aria-valuemax={s.c.target} aria-label="Challenge progress"><i style={{ width: `${(s.done / s.c.target) * 100}%` }} /></div>
      <div className="row wrap" style={{ gap: 8 }}>
        <span className="small"><b>{s.done}/{s.c.target}</b> done</span><span className="grow" />
        {s.claimed ? <span className="chip ok"><Check size={12} /> Claimed</span>
          : s.complete ? <button className="btn sm primary" onClick={claim}><Gift size={14} /> Claim +100 XP</button>
          : !compact && <a className="btn sm" href={s.c.href}>Go</a>}
        {compact && !s.complete && <a className="btn sm" href={s.c.href}>Go</a>}
      </div>
    </section>
  );
}

export default function Leaderboard() {
  const st = useStore();
  const total = totalXp(st), week = weekXp(st);
  const lvl = levelFor(total);
  const [tab, setTab] = useState("week");
  const { data, loading, error } = useSocial(() => listLeaderboard({ total, week }), [total, week]);
  const me = myId();
  const key = tab === "week" ? "week_xp" : "total_xp";
  const rows = (data || []).filter((r) => r[key] != null).sort((a, b) => b[key] - a[key]);
  const myRank = rows.findIndex((r) => r.id === me) + 1;
  const RankIcon = ({ i }) => (i === 0 ? <Crown size={18} color="#F59E0B" /> : i < 3 ? <Medal size={18} color={i === 1 ? "#94A3B8" : "#B45309"} /> : <span className="lb-n">{i + 1}</span>);
  return (
    <div className="page">
      <HubTabs on="leaderboard" />
      <section className="m-hero" style={{ marginTop: 16 }}>
        <div>
          <div className="m-eyebrow">Your level</div>
          <h1>Level {lvl.n}: {lvl.name}</h1>
          <p>{total.toLocaleString()} XP total · {week.toLocaleString()} XP this week{lvl.next ? ` · ${(lvl.next - total).toLocaleString()} XP to ${lvl.nextName}` : " · top level reached!"}</p>
          <div className="lb-lvl" aria-hidden="true"><i style={{ width: `${Math.round(lvl.pct * 100)}%` }} /></div>
        </div>
        <div className="m-hero-stats"><div><b>{myRank || "–"}</b><span>{tab === "week" ? "rank this week" : "rank overall"}</span></div></div>
      </section>
      <div style={{ marginTop: 14 }}><ChallengeCard /></div>
      <nav className="seg-tabs" aria-label="Leaderboard period">
        <button aria-pressed={tab === "week"} className={tab === "week" ? "on" : ""} onClick={() => setTab("week")}><Flame size={16} /> This week</button>
        <button aria-pressed={tab === "all"} className={tab === "all" ? "on" : ""} onClick={() => setTab("all")}><Trophy size={16} /> All time</button>
      </nav>
      <NeedsSignIn>
        {loading && <p className="muted"><Loader2 size={16} className="spin" /> Loading…</p>}
        {error && <div className="notice bad">{error}</div>}
        {tab === "week" && data && !rows.length && <div className="notice small">The weekly leaderboard needs a one-time database update (supabase/leaderboard.sql). All-time works now.</div>}
        <ol className="lb-list">
          {rows.slice(0, 50).map((r, i) => (
            <li key={r.id} className={`lb-row${r.id === me ? " me" : ""}`}>
              <span className="lb-rank"><RankIcon i={i} /></span>
              <Avatar name={r.full_name} size={34} />
              <span className="grow"><b>{r.id === me ? "You" : r.full_name}</b><span className="small muted"> · {levelFor(r.total_xp || 0).name}</span></span>
              <b className="lb-xp">{(r[key] || 0).toLocaleString()} XP</b>
            </li>
          ))}
        </ol>
        <p className="small muted">XP: lesson and practice tasks right (+10), extra practice (+5), core skills (+20), tests passed (+50), weekly challenge (+100). Teachers aren't ranked.</p>
      </NeedsSignIn>
    </div>
  );
}
