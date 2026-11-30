// Study groups (with a group chat) and the study-buddy board. Routes: #/groups, #/groups/<id>, #/groups/buddies
import { useEffect, useRef, useState } from "react";
import { Users, Plus, ArrowLeft, Send, Trash2, LogOut, LogIn, Loader2, HeartHandshake, X } from "lucide-react";
import { HubTabs, NeedsSignIn, Avatar } from "./shared.jsx";
import { listGroups, createGroup, joinGroup, leaveGroup, deleteGroup, groupMessages, groupMemberNames, postMessage, deleteMessage, listBuddies, saveBuddy, removeBuddy, onSocial, myId } from "../../social/api.js";
import { GOALS } from "../Welcome.jsx";
import { useAuth } from "../../lib/auth.js";
import { useStore } from "../../lib/store.js";

export function useSocial(load, deps = []) {
  const [s, setS] = useState({ loading: true });
  const [tick, setTick] = useState(0);
  useEffect(() => onSocial(() => setTick((t) => t + 1)), []);
  useEffect(() => { let live = true; load().then((data) => live && setS({ data }), (e) => live && setS({ error: e.message })); return () => { live = false; }; }, [...deps, tick]); // eslint-disable-line react-hooks/exhaustive-deps
  return s;
}
const goalName = (g) => GOALS.find((x) => x[0] === g)?.[1] || "";
const ago = (iso) => { const m = (Date.now() - new Date(iso)) / 6e4; return m < 1 ? "now" : m < 60 ? `${Math.floor(m)}m` : m < 1440 ? `${Math.floor(m / 60)}h` : new Date(iso).toLocaleDateString(); };

export default function Groups({ route }) {
  const sub = route[1];
  return (
    <div className="page">
      <HubTabs on="groups" />
      <NeedsSignIn>
        {sub && sub !== "buddies" ? <GroupPage id={sub} /> : <GroupsHome tab={sub === "buddies" ? "buddies" : "groups"} />}
      </NeedsSignIn>
    </div>
  );
}

function GroupsHome({ tab }) {
  return (
    <>
      <div className="section-head" style={{ marginTop: 18 }}><div><div className="eyebrow">Learn together</div><h1 style={{ fontSize: "1.8rem" }}>Study groups & buddies</h1>
        <p className="muted small" style={{ margin: "4px 0 0" }}>People who study together finish. Join a group for daily accountability, or find one study buddy.</p></div></div>
      <nav className="seg-tabs" aria-label="Groups sections">
        <a href="#/groups" className={tab === "groups" ? "on seg-a" : "seg-a"} aria-current={tab === "groups" ? "page" : undefined}><Users size={16} /> Study groups</a>
        <a href="#/groups/buddies" className={tab === "buddies" ? "on seg-a" : "seg-a"} aria-current={tab === "buddies" ? "page" : undefined}><HeartHandshake size={16} /> Find a study buddy</a>
      </nav>
      {tab === "groups" ? <GroupList /> : <Buddies />}
    </>
  );
}

function GroupList() {
  const { data, error, loading } = useSocial(listGroups);
  const [form, setForm] = useState(null);
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState(null);
  const me = myId();
  const create = async (e) => {
    e.preventDefault(); setBusy(true); setErr(null);
    try { const id = await createGroup(form); setForm(null); location.hash = `#/groups/${id}`; } catch (x) { setErr(x.message); }
    setBusy(false);
  };
  if (loading) return <p className="muted"><Loader2 size={16} className="spin" /> Loading…</p>;
  if (error) return <div className="notice bad">{error}</div>;
  const mine = data.filter((g) => g.members.includes(me));
  const others = data.filter((g) => !g.members.includes(me));
  return (
    <div className="stack">
      {form ? (
        <form className="card stack" onSubmit={create}>
          <h2 className="h3like">Start a study group</h2>
          <div className="field"><label htmlFor="g-n">Name</label><input id="g-n" className="input" required maxLength={80} value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} placeholder="e.g. Morning raters club" /></div>
          <div className="field"><label htmlFor="g-d">What the group does</label><textarea id="g-d" className="input" rows={2} maxLength={500} value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} placeholder="When you meet, what you practise, how you keep each other going." /></div>
          <div className="field"><label htmlFor="g-g">Goal</label><select id="g-g" className="input" value={form.goal} onChange={(e) => setForm({ ...form, goal: e.target.value })}><option value="">Any</option>{GOALS.map(([id, t]) => <option key={id} value={id}>{t}</option>)}</select></div>
          {err && <div className="notice bad">{err}</div>}
          <div className="row" style={{ gap: 8 }}><button className="btn primary" disabled={busy}>{busy && <Loader2 size={15} className="spin" />} Create group</button><button type="button" className="btn ghost" onClick={() => setForm(null)}>Cancel</button></div>
        </form>
      ) : <button className="btn primary" style={{ width: "fit-content" }} onClick={() => setForm({ name: "", description: "", goal: "" })}><Plus size={15} /> Start a group</button>}
      {mine.length > 0 && <><h2 className="h3like">Your groups</h2><div className="grid g2">{mine.map((g) => <GroupCard key={g.id} g={g} joined />)}</div></>}
      <h2 className="h3like">{mine.length ? "More groups" : "Groups you can join"}</h2>
      {others.length ? <div className="grid g2">{others.map((g) => <GroupCard key={g.id} g={g} />)}</div> : <p className="muted small">No other groups yet. Start one!</p>}
    </div>
  );
}

function GroupCard({ g, joined }) {
  const [busy, setBusy] = useState(false);
  return (
    <div className="card grp-card">
      <a href={`#/groups/${g.id}`} className="grp-head"><span className="grp-ico"><Users size={20} /></span><span className="grow"><b>{g.name}</b><span className="small muted">{g.members.length} member{g.members.length === 1 ? "" : "s"}{g.goal ? ` · ${goalName(g.goal)}` : ""}</span></span></a>
      {g.description && <p className="small muted" style={{ margin: 0 }}>{g.description}</p>}
      {joined ? <a className="btn sm" href={`#/groups/${g.id}`}>Open group chat</a>
        : <button className="btn sm primary" disabled={busy} onClick={async () => { setBusy(true); try { await joinGroup(g.id); location.hash = `#/groups/${g.id}`; } catch (e) { alert(e.message); } setBusy(false); }}><LogIn size={14} /> Join</button>}
    </div>
  );
}

function GroupPage({ id }) {
  const auth = useAuth();
  const groups = useSocial(listGroups);
  const g = groups.data?.find((x) => x.id === id);
  const me = myId();
  const joined = g?.members.includes(me);
  const teacher = auth.profile?.role === "teacher" || !auth.session;
  const msgs = useSocial(() => (joined || teacher ? groupMessages(id) : Promise.resolve([])), [id, joined]);
  const names = useSocial(() => groupMemberNames(g?.members || []), [g?.members?.join()]);
  const [text, setText] = useState("");
  const [busy, setBusy] = useState(false);
  const end = useRef(null);
  useEffect(() => { end.current?.scrollIntoView({ block: "nearest" }); }, [msgs.data?.length]);
  if (groups.loading) return <p className="muted"><Loader2 size={16} className="spin" /> Loading…</p>;
  if (!g) return <div className="card" style={{ marginTop: 16 }}>This group was not found. <a href="#/groups">All groups</a></div>;
  const send = async (e) => { e.preventDefault(); if (!text.trim()) return; setBusy(true); try { await postMessage(id, text); setText(""); } catch (x) { alert(x.message); } setBusy(false); };
  return (
    <div className="stack" style={{ marginTop: 16 }}>
      <a className="btn sm ghost" style={{ paddingLeft: 0, width: "fit-content" }} href="#/groups"><ArrowLeft size={16} /> All groups</a>
      <section className="card grp-top">
        <span className="grp-ico big"><Users size={26} /></span>
        <div className="grow"><h1 style={{ fontSize: "1.5rem" }}>{g.name}</h1><p className="small muted" style={{ margin: "4px 0" }}>{g.description || "A study group."}</p>
          <div className="grp-members">{g.members.slice(0, 12).map((u) => <span key={u} title={names.data?.[u]?.full_name}><Avatar name={names.data?.[u]?.full_name || "?"} size={28} /></span>)}<span className="small faint">{g.members.length} member{g.members.length === 1 ? "" : "s"}</span></div></div>
        <div className="row wrap" style={{ gap: 6 }}>
          {joined ? <button className="btn sm" onClick={() => confirm("Leave this group?") && leaveGroup(id)}><LogOut size={14} /> Leave</button> : <button className="btn sm primary" onClick={() => joinGroup(id).catch((e) => alert(e.message))}><LogIn size={14} /> Join</button>}
          {(g.created_by === me || teacher) && <button className="btn sm ghost" style={{ color: "var(--bad)" }} onClick={() => confirm("Delete this group and its chat?") && deleteGroup(id).then(() => { location.hash = "#/groups"; })}><Trash2 size={14} /> Delete</button>}
        </div>
      </section>
      {!joined && !teacher ? <div className="card">Join the group to read and write in its chat.</div> : (
        <section className="card grp-chat">
          <h2 className="h3like">Group chat</h2>
          <div className="grp-msgs" aria-live="polite">
            {msgs.loading && <p className="muted small"><Loader2 size={14} className="spin" /> Loading…</p>}
            {msgs.data?.length === 0 && <p className="muted small">No messages yet. Say hello and share today's goal!</p>}
            {msgs.data?.map((m) => (
              <div key={m.id} className={`grp-msg${m.author_id === me ? " mine" : ""}`}>
                <Avatar name={m.author.full_name} size={30} />
                <div className="grp-bubble"><div className="small"><b>{m.author_id === me ? "You" : m.author.full_name}</b>{m.author.role === "teacher" && <span className="chip ok" style={{ marginLeft: 6 }}>Teacher</span>} <span className="faint">{ago(m.created_at)}</span></div><p>{m.body}</p></div>
                {(m.author_id === me || teacher) && <button className="icon-btn sm" aria-label="Delete message" onClick={() => deleteMessage(m.id)}><X size={13} /></button>}
              </div>
            ))}
            <div ref={end} />
          </div>
          <form className="row" style={{ gap: 8 }} onSubmit={send}>
            <input className="input grow" aria-label="Message" maxLength={2000} placeholder="Share your progress, ask for help…" value={text} onChange={(e) => setText(e.target.value)} />
            <button className="btn primary" disabled={busy || !text.trim()} aria-label="Send"><Send size={16} /></button>
          </form>
        </section>
      )}
    </div>
  );
}

function Buddies() {
  const st = useStore();
  const { data, loading, error } = useSocial(listBuddies);
  const mine = data?.find((b) => b.mine);
  const [f, setF] = useState(null);
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState(null);
  const start = () => setF({ goal: mine?.goal || st.kit?.plan?.goal || "", note: mine?.note || "", contact: mine?.contact || "" });
  const save = async (e) => { e.preventDefault(); setBusy(true); setMsg(null); try { await saveBuddy(f); setF(null); } catch (x) { setMsg(x.message); } setBusy(false); };
  if (loading) return <p className="muted"><Loader2 size={16} className="spin" /> Loading…</p>;
  if (error) return <div className="notice bad">{error}</div>;
  return (
    <div className="stack">
      <p className="small muted" style={{ margin: 0 }}>Post that you're looking for a study buddy: your goal, when you study, and how to reach you. Pair up with someone with the same goal and check in daily.</p>
      {f ? (
        <form className="card stack" onSubmit={save}>
          <div className="field"><label htmlFor="b-g">My goal</label><select id="b-g" className="input" value={f.goal} onChange={(e) => setF({ ...f, goal: e.target.value })}><option value="">Any</option>{GOALS.map(([id, t]) => <option key={id} value={id}>{t}</option>)}</select></div>
          <div className="field"><label htmlFor="b-n">When you study and what you want</label><textarea id="b-n" className="input" rows={2} maxLength={300} value={f.note} onChange={(e) => setF({ ...f, note: e.target.value })} placeholder="Evenings after 7pm (WAT). Want to quiz each other before tests." /></div>
          <div className="field"><label htmlFor="b-c">How to reach you (optional)</label><input id="b-c" className="input" maxLength={120} value={f.contact} onChange={(e) => setF({ ...f, contact: e.target.value })} placeholder="e.g. message me in the Raters club group" />
            <span className="small faint">Only members who are signed in can see this. Don't post your phone number publicly; a group chat is safer.</span></div>
          {msg && <div className="notice bad">{msg}</div>}
          <div className="row" style={{ gap: 8 }}><button className="btn primary" disabled={busy}>Post</button><button type="button" className="btn ghost" onClick={() => setF(null)}>Cancel</button></div>
        </form>
      ) : <div className="row wrap" style={{ gap: 8 }}><button className="btn primary" onClick={start}><HeartHandshake size={15} /> {mine ? "Edit my buddy post" : "I'm looking for a buddy"}</button>{mine && <button className="btn" onClick={() => removeBuddy()}>Remove my post</button>}</div>}
      <div className="grid g2">
        {(data || []).map((b) => (
          <div key={b.user_id} className={`card buddy${b.mine ? " mine" : ""}`}>
            <div className="row" style={{ gap: 10 }}><Avatar name={b.person.full_name} size={38} /><span className="grow"><b>{b.mine ? "You" : b.person.full_name}</b><span className="small muted" style={{ display: "block" }}>{goalName(b.goal) || "Any goal"}</span></span></div>
            {b.note && <p className="small" style={{ margin: "8px 0 0" }}>{b.note}</p>}
            {b.contact && <p className="small muted" style={{ margin: "6px 0 0" }}><b>Reach me:</b> {b.contact}</p>}
          </div>
        ))}
        {!data?.length && <p className="muted small">No one has posted yet. Be the first!</p>}
      </div>
    </div>
  );
}
