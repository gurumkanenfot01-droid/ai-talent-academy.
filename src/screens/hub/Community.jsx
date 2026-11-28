import { useMemo, useState } from "react";
import { Heart, MessageCircle, Pin, PinOff, Search, CalendarDays, ImagePlus, Trash2, Pencil, Loader2, ArrowLeft, Send, X } from "lucide-react";
import { HubTabs, DemoNote, NeedsSignIn, Avatar, Modal, RichText } from "./shared.jsx";
import { CATEGORIES, catName, useData, listPosts, savePost, deletePost, setPinned, toggleLike, listComments, addComment, deleteComment, listEvents, uploadImage, me, isTeacher } from "../../community/api.js";
import { occurrences, timeAgo } from "../../community/media.js";

function useBusy() {
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState(null);
  const run = async (fn) => { setBusy(true); setErr(null); try { return await fn(); } catch (e) { setErr(e.message); } finally { setBusy(false); } };
  return { busy, err, run, setErr };
}

function PostEditor({ post, onClose }) {
  const [f, setF] = useState({ title: post?.title || "", body: post?.body || "", category: post?.category || "general", image_url: post?.image_url || "" });
  const { busy, err, run } = useBusy();
  const cats = CATEGORIES.filter(([id]) => id !== "announcements" || isTeacher());
  const pick = (e) => { const file = e.target.files[0]; e.target.value = ""; if (file) run(async () => setF({ ...f, image_url: await uploadImage(file) })); };
  const submit = (e) => { e.preventDefault(); run(async () => { await savePost({ ...f, id: post?.id }); onClose(); }); };
  return (
    <Modal title={post?.id ? "Edit post" : "Write something"} onClose={onClose}>
      <form className="stack" onSubmit={submit}>
        <div className="field"><label htmlFor="pe-title">Title</label><input id="pe-title" className="input" value={f.title} maxLength={200} onChange={(e) => setF({ ...f, title: e.target.value })} autoFocus required /></div>
        <div className="field"><label htmlFor="pe-body">Post</label><textarea id="pe-body" className="input" rows={7} value={f.body} maxLength={20000} onChange={(e) => setF({ ...f, body: e.target.value })} placeholder="Share a question, a win, a tip, or introduce yourself…" /></div>
        <div className="field"><label htmlFor="pe-cat">Category</label>
          <select id="pe-cat" className="input" value={f.category} onChange={(e) => setF({ ...f, category: e.target.value })}>{cats.map(([id, n]) => <option key={id} value={id}>{n}</option>)}</select>
        </div>
        {f.image_url
          ? <div className="post-img-edit"><img src={f.image_url} alt="" /><button type="button" className="icon-btn sm" onClick={() => setF({ ...f, image_url: "" })} aria-label="Remove picture"><X size={15} /></button></div>
          : <label className="btn sm" style={{ width: "fit-content" }}><ImagePlus size={16} /> Add a picture<input type="file" accept="image/*" hidden onChange={pick} /></label>}
        {err && <div className="notice bad">{err}</div>}
        <div className="row" style={{ justifyContent: "flex-end" }}>
          <button type="button" className="btn ghost" onClick={onClose}>Cancel</button>
          <button className="btn primary" disabled={busy}>{busy && <Loader2 size={16} className="spin" />}{post?.id ? "Save" : "Post"}</button>
        </div>
      </form>
    </Modal>
  );
}

function Byline({ p }) {
  return (
    <div className="row" style={{ gap: 10 }}>
      <Avatar name={p.author_name} points={p.author_points} />
      <div className="grow" style={{ lineHeight: 1.3 }}>
        <div style={{ fontWeight: 600 }}>{p.author_name}{p.author_role === "teacher" && <span className="chip coral" style={{ marginLeft: 6 }}>Teacher</span>}</div>
        <div className="faint small">{timeAgo(p.created_at)} · {catName(p.category)}</div>
      </div>
      {p.pinned && <span className="chip"><Pin size={12} /> Pinned</span>}
    </div>
  );
}

function LikeBtn({ p }) {
  const { busy, run } = useBusy();
  return <button className={`like${p.liked ? " on" : ""}`} disabled={busy} onClick={(e) => { e.preventDefault(); run(() => toggleLike(p)); }} aria-pressed={p.liked}>
    <Heart size={17} fill={p.liked ? "currentColor" : "none"} /> {p.like_count}
  </button>;
}

function PostCard({ p }) {
  return (
    <a href={`#/community/post/${p.id}`} className={`card post-card${p.pinned ? " pinned" : ""}`}>
      <Byline p={p} />
      <div className="post-main">
        <div className="grow">
          <h3 style={{ marginTop: 12 }}>{p.title}</h3>
          {p.body && <p className="muted post-excerpt">{p.body}</p>}
        </div>
        {p.image_url && <img className="post-thumb" src={p.image_url} alt="" loading="lazy" />}
      </div>
      <div className="row" style={{ marginTop: 10, gap: 16 }}>
        <LikeBtn p={p} />
        <span className="row faint" style={{ gap: 6 }}><MessageCircle size={17} /> {p.comment_count}</span>
      </div>
    </a>
  );
}

function NextEvent() {
  const { data } = useData(listEvents);
  const next = useMemo(() => data && occurrences(data, new Date())[0], [data]);
  if (!next) return null;
  const days = Math.round((new Date(next.at).setHours(0, 0, 0, 0) - new Date().setHours(0, 0, 0, 0)) / 86400000);
  const when = days <= 0 ? "today" : days === 1 ? "tomorrow" : `in ${days} days`;
  return (
    <a href="#/calendar" className="event-banner">
      <CalendarDays size={18} />
      <span className="grow"><b>{next.title}</b> is happening {when} · {next.at.toLocaleTimeString([], { hour: "numeric", minute: "2-digit" })}</span>
      <span className="small" style={{ fontWeight: 600 }}>See calendar →</span>
    </a>
  );
}

function Feed() {
  const { data, error, loading } = useData(listPosts);
  const [cat, setCat] = useState("all");
  const [q, setQ] = useState("");
  const [writing, setWriting] = useState(false);
  const who = me();
  const shown = (data || []).filter((p) => (cat === "all" || p.category === cat) && (!q || `${p.title} ${p.body} ${p.author_name}`.toLowerCase().includes(q.toLowerCase())));
  return (
    <>
      <NextEvent />
      <button className="card composer" onClick={() => setWriting(true)}>
        <Avatar name={who?.full_name || "?"} /><span className="faint grow" style={{ textAlign: "left" }}>Write something…</span>
      </button>
      <div className="row wrap" style={{ marginTop: 16, gap: 8 }}>
        <div className="chips grow">
          {[["all", "All"], ...CATEGORIES].map(([id, n]) => <button key={id} className={`pick${cat === id ? " on" : ""}`} onClick={() => setCat(id)}>{n}</button>)}
        </div>
        <label className="search"><Search size={16} /><input placeholder="Search posts" value={q} onChange={(e) => setQ(e.target.value)} aria-label="Search posts" /></label>
      </div>
      {error && <div className="notice bad" style={{ marginTop: 14 }}>{error}</div>}
      {loading && !data && <div className="muted row" style={{ marginTop: 20 }}><Loader2 className="spin" size={18} /> Loading posts…</div>}
      <div className="stack" style={{ marginTop: 16 }}>
        {shown.map((p) => <PostCard key={p.id} p={p} />)}
        {data && !shown.length && <div className="card muted" style={{ textAlign: "center" }}>No posts here yet. Be the first!</div>}
      </div>
      {writing && <PostEditor onClose={() => setWriting(false)} />}
    </>
  );
}

function PostPage({ id }) {
  const posts = useData(listPosts);
  const comments = useData(() => listComments(id), [id]);
  const [text, setText] = useState("");
  const [editing, setEditing] = useState(false);
  const { busy, err, run } = useBusy();
  const p = posts.data?.find((x) => x.id === id);
  const who = me();
  if (posts.loading && !posts.data) return <div className="muted row" style={{ marginTop: 20 }}><Loader2 className="spin" size={18} /> Loading…</div>;
  if (!p) return <div className="card" style={{ marginTop: 20 }}>This post was deleted or doesn't exist. <a href="#/community" style={{ color: "var(--brand)" }}>Back to the community</a></div>;
  const mine = p.author_id === who?.id;
  return (
    <div style={{ maxWidth: 760, margin: "0 auto" }}>
      <a href="#/community" className="btn ghost sm" style={{ marginTop: 16 }}><ArrowLeft size={16} /> All posts</a>
      <article className="card" style={{ marginTop: 8 }}>
        <Byline p={p} />
        <h2 style={{ marginTop: 16 }}>{p.title}</h2>
        <div style={{ marginTop: 10 }}><RichText text={p.body} /></div>
        {p.image_url && <img className="post-img" src={p.image_url} alt="" />}
        <div className="row wrap" style={{ marginTop: 16, gap: 8 }}>
          <LikeBtn p={p} />
          <span className="grow" />
          {isTeacher() && <button className="btn sm" disabled={busy} onClick={() => run(() => setPinned(p.id, !p.pinned))}>{p.pinned ? <><PinOff size={15} /> Unpin</> : <><Pin size={15} /> Pin</>}</button>}
          {mine && <button className="btn sm" onClick={() => setEditing(true)}><Pencil size={15} /> Edit</button>}
          {(mine || isTeacher()) && <button className="btn sm" disabled={busy} onClick={() => confirm("Delete this post and its comments?") && run(async () => { await deletePost(p.id); location.hash = "#/community"; })}><Trash2 size={15} /> Delete</button>}
        </div>
        {err && <div className="notice bad" style={{ marginTop: 10 }}>{err}</div>}
      </article>

      <h3 style={{ marginTop: 26 }}>{p.comment_count} comment{p.comment_count === 1 ? "" : "s"}</h3>
      <div className="stack" style={{ marginTop: 12 }}>
        {(comments.data || []).map((c) => (
          <div key={c.id} className="comment">
            <Avatar name={c.author_name} points={c.author_points} size={34} />
            <div className="grow">
              <div className="comment-bubble">
                <div className="small" style={{ fontWeight: 600 }}>{c.author_name}{c.author_role === "teacher" && <span className="chip coral" style={{ marginLeft: 6 }}>Teacher</span>} <span className="faint" style={{ fontWeight: 400 }}>· {timeAgo(c.created_at)}</span></div>
                <RichText text={c.body} />
              </div>
              {(c.author_id === who?.id || isTeacher()) && <button className="btn ghost sm" onClick={() => run(() => deleteComment(c.id))}>Delete</button>}
            </div>
          </div>
        ))}
      </div>
      <form className="comment" style={{ marginTop: 16 }} onSubmit={(e) => { e.preventDefault(); run(async () => { await addComment(p.id, text); setText(""); }); }}>
        <Avatar name={who?.full_name || "?"} size={34} />
        <textarea className="input grow" rows={2} placeholder="Your comment" value={text} onChange={(e) => setText(e.target.value)} maxLength={5000} aria-label="Your comment" />
        <button className="btn primary" disabled={busy || !text.trim()} aria-label="Send comment"><Send size={16} /></button>
      </form>
      {editing && <PostEditor post={p} onClose={() => setEditing(false)} />}
    </div>
  );
}

export default function Community({ route }) {
  return (
    <div className="page">
      <HubTabs on="community" />
      <DemoNote />
      <NeedsSignIn>{route[1] === "post" ? <PostPage id={route[2]} /> : <Feed />}</NeedsSignIn>
    </div>
  );
}
