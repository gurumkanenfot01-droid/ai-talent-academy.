import { useState } from "react";
import { Search, Trophy, Pencil, Loader2 } from "lucide-react";
import { HubTabs, DemoNote, NeedsSignIn, Avatar } from "./shared.jsx";
import { useData, listMembers, saveBio, me } from "../../community/api.js";
import { levelOf, LEVELS } from "../../community/levels.js";

function MyCard({ m }) {
  const lv = levelOf(m.points);
  const [edit, setEdit] = useState(false);
  const [bio, setBio] = useState(m.bio || "");
  const [busy, setBusy] = useState(false);
  return (
    <div className="card my-level">
      <div className="row" style={{ alignItems: "flex-start" }}>
        <Avatar name={m.full_name} points={m.points} size={64} />
        <div className="grow">
          <h3>{m.full_name}</h3>
          <div className="small muted">Level {lv.level} · {lv.name} · {m.points} points</div>
          {edit ? (
            <form className="row" style={{ marginTop: 10 }} onSubmit={async (e) => { e.preventDefault(); setBusy(true); try { await saveBio(bio); setEdit(false); } catch (x) { alert(x.message); } setBusy(false); }}>
              <input className="input grow" value={bio} maxLength={300} onChange={(e) => setBio(e.target.value)} placeholder="One line about you" aria-label="Your bio" autoFocus />
              <button className="btn primary sm" disabled={busy}>{busy ? <Loader2 size={15} className="spin" /> : "Save"}</button>
            </form>
          ) : (
            <p style={{ margin: "8px 0 0" }}>{m.bio || <span className="faint">No bio yet.</span>} <button className="btn ghost sm" onClick={() => setEdit(true)}><Pencil size={14} /> Edit</button></p>
          )}
        </div>
      </div>
      <div style={{ marginTop: 16 }}>
        <div className="row small"><span className="grow">{lv.next ? `${lv.toNext} points to level ${lv.level + 1}` : "Top level reached!"}</span></div>
        <div className="bar" style={{ marginTop: 6 }}><i style={{ width: `${lv.pct * 100}%` }} /></div>
      </div>
      <div className="levels">
        {LEVELS.map(([pts, name], i) => <div key={i} className={`lv${lv.level === i + 1 ? " on" : lv.level > i + 1 ? " done" : ""}`}><b>{i + 1}</b><span>{name}</span><span className="faint">{pts}+</span></div>)}
      </div>
      <p className="small faint" style={{ margin: "12px 0 0" }}>Earn points: 1 per passed lesson task, 1 per correct practice task, 1 per passed live Pathway task, 2 per like on your posts.</p>
    </div>
  );
}

function MembersView() {
  const { data, error, loading } = useData(listMembers);
  const [q, setQ] = useState("");
  const myId = me()?.id;
  const members = data || [];
  const mine = members.find((m) => m.id === myId);
  const shown = members.filter((m) => !q || `${m.full_name} ${m.bio}`.toLowerCase().includes(q.toLowerCase()));
  return (
    <>
      {error && <div className="notice bad" style={{ marginTop: 14 }}>{error}</div>}
      {loading && !data && <div className="muted row" style={{ marginTop: 20 }}><Loader2 className="spin" size={18} /> Loading…</div>}
      <div className="members-layout">
        <div>
          {mine && <MyCard m={mine} />}
          <div className="card" style={{ marginTop: 16 }}>
            <h3 className="row"><Trophy size={18} color="var(--c-amber)" /> Leaderboard</h3>
            <ol className="leader">{members.slice(0, 10).map((m, i) => <li key={m.id} className={m.id === myId ? "me" : ""}><span className="rank">{i + 1}</span><Avatar name={m.full_name} points={m.points} size={30} /><span className="grow">{m.full_name}</span><b>{m.points}</b></li>)}</ol>
          </div>
        </div>
        <div>
          <div className="row wrap"><h3 className="grow">{members.length} members</h3>
            <label className="search"><Search size={16} /><input placeholder="Search members" value={q} onChange={(e) => setQ(e.target.value)} aria-label="Search members" /></label>
          </div>
          <div className="stack" style={{ marginTop: 12 }}>
            {shown.map((m) => { const lv = levelOf(m.points); return (
              <div key={m.id} className="card member-row">
                <Avatar name={m.full_name} points={m.points} size={48} />
                <div className="grow">
                  <div style={{ fontWeight: 600 }}>{m.full_name}{m.role === "teacher" && <span className="chip coral" style={{ marginLeft: 6 }}>Teacher</span>}{m.id === myId && <span className="chip" style={{ marginLeft: 6 }}>You</span>}</div>
                  <div className="small muted">{m.bio || "—"}</div>
                  <div className="small faint">Level {lv.level} {lv.name} · {m.points} pts · joined {new Date(m.created_at).toLocaleDateString([], { month: "short", year: "numeric" })}</div>
                </div>
              </div>); })}
          </div>
        </div>
      </div>
    </>
  );
}

export default function Members() {
  return <div className="page"><HubTabs on="members" /><DemoNote /><NeedsSignIn><MembersView /></NeedsSignIn></div>;
}
