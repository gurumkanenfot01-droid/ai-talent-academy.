// Public profile / portfolio. #/profile = edit yours; #/p/<link> = the public page anyone can open.
import { useEffect, useState } from "react";
import { Globe, Copy, Check, Eye, EyeOff, Plus, Trash2, Loader2, ShieldCheck, Award, Rocket, Brain, FileText, Star, KeyRound, Mic, ExternalLink, Share2, MapPin, Target, ClipboardCheck, BookOpen } from "lucide-react";
import { useStore } from "../lib/store.js";
import { useAuth } from "../lib/auth.js";
import { certificateList } from "../lib/certs.js";
import { CORE } from "../core/index.js";
import { TESTS, PASS } from "../assess/tests.js";
import { overallPractice } from "../practice/index.js";
import { BADGES, missionStats } from "../bootcamp/missions.js";
import { GOALS } from "./Welcome.jsx";
import { DEMO, getMyProfile, saveMyProfile, getProfileBySlug, profileUrl, slugify, verifyUrl } from "../social/api.js";

import { BADGE_ICONS } from "../bootcamp/badgeIcons.js";

// What the learner has earned, from their progress
function snapshot(st, name, userId) {
  const badges = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14].filter((n) => missionStats(st, n).done);
  const certs = certificateList(st, name, userId).filter((c) => c.unlocked).map((c) => ({ code: c.id, title: c.title, date: new Date(c.date).toISOString() }));
  const core = CORE.filter((s) => (st.path?.[s.id]?.best ?? 0) >= 1).map((s) => s.title);
  const tests = TESTS.filter((t) => (st.path?.[`assess:${t.id}`]?.best ?? 0) >= PASS).map((t) => ({ title: t.title, score: st.path[`assess:${t.id}`].best }));
  const pr = overallPractice({ answers: {}, sessions: [], ...(st.practice || {}) });
  return { badges, certs, core, tests, practice: { mastered: pr.correct, accuracy: pr.accuracy } };
}

export function ProfileEditor() {
  const st = useStore();
  const auth = useAuth();
  const name = (st.cv?.name || auth.profile?.full_name || "").trim();
  const [f, setF] = useState(null);
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState(null);
  const [copied, setCopied] = useState(false);
  const canUse = DEMO || !!auth.session;
  useEffect(() => {
    if (!canUse) return;
    getMyProfile().then((p) => {
      const d = p?.data || {};
      const goal = GOALS.find((g) => g[0] === st.kit?.plan?.goal)?.[1] || "";
      setF({ slug: p?.slug || slugify(name || "my-profile"), published: p?.published ?? false, headline: d.headline || (goal ? `Aspiring ${goal}` : "AI trainer in training"), about: d.about || "", location: d.location || "", linkedin: d.linkedin || "", samples: d.samples || [], show: d.show || { badges: true, certs: true, scores: true, skills: true }, saved: !!p });
    }).catch((e) => setMsg({ bad: true, text: e.message }));
  }, [canUse]); // eslint-disable-line react-hooks/exhaustive-deps
  if (!canUse) return <div className="page narrow card">Please <a href="#/account">sign in</a> to create your public profile.</div>;
  if (!f) return <div className="page narrow muted"><Loader2 size={16} className="spin" /> Loading…</div>;
  const set = (k) => (e) => setF({ ...f, [k]: e.target.value });
  const save = async (published = f.published) => {
    setBusy(true); setMsg(null);
    try {
      const data = { name: name || "AI Talent Academy learner", headline: f.headline.trim(), about: f.about.trim(), location: f.location.trim(), linkedin: f.linkedin.trim(), samples: f.samples.filter((s) => s.title.trim() || s.text.trim()), show: f.show, ...snapshot(st, name, auth.session?.user?.id || "") };
      await saveMyProfile({ slug: f.slug, published, data });
      setF({ ...f, published, slug: slugify(f.slug), saved: true });
      setMsg({ text: published ? "Saved and published. Anyone with the link can see it." : "Saved (not public yet)." });
    } catch (e) { setMsg({ bad: true, text: e.message }); }
    setBusy(false);
  };
  const url = profileUrl(slugify(f.slug));
  return (
    <div className="page narrow">
      <div className="eyebrow">Step 5 · Get hired</div>
      <h1 style={{ fontSize: "2rem", marginTop: 6 }}>Your public profile</h1>
      <p className="muted">A one-page portfolio to send to recruiters or put on LinkedIn: your badges, verified certificates, scores and best work. Your progress is filled in automatically; press <b>Save</b> again after you earn more.</p>
      {!name && <div className="notice">Add your name first: <a href="#/certificates">Certificates → Name on certificates</a>.</div>}

      <div className="card stack" style={{ marginTop: 14 }}>
        <div className="field"><label htmlFor="pf-slug">Your link</label>
          <div className="row" style={{ gap: 6 }}><span className="small faint pf-prefix">…/#/p/</span><input id="pf-slug" className="input grow" value={f.slug} onChange={(e) => setF({ ...f, slug: e.target.value.toLowerCase() })} /></div>
          <span className="small faint">Letters, numbers and dashes, e.g. ada-obi.</span></div>
        <div className="field"><label htmlFor="pf-h">Headline</label><input id="pf-h" className="input" maxLength={120} value={f.headline} onChange={set("headline")} placeholder="AI response evaluator · Nurse · English & Yoruba" /></div>
        <div className="field"><label htmlFor="pf-a">About you (3–5 sentences)</label><textarea id="pf-a" className="input" rows={4} maxLength={900} value={f.about} onChange={set("about")} placeholder="Who you are, what you're good at, one real result, and the roles you want." /></div>
        <div className="grid g2">
          <div className="field"><label htmlFor="pf-l">Location (optional)</label><input id="pf-l" className="input" value={f.location} onChange={set("location")} placeholder="Lagos, Nigeria" /></div>
          <div className="field"><label htmlFor="pf-li">LinkedIn link (optional)</label><input id="pf-li" className="input" value={f.linkedin} onChange={set("linkedin")} placeholder="https://www.linkedin.com/in/…" /></div>
        </div>
        <fieldset className="pf-show"><legend className="small">Show on my profile</legend>
          {[["badges", "Mission badges"], ["certs", "Verified certificates"], ["scores", "Test scores and practice"], ["skills", "Core skills passed"]].map(([k, l]) => (
            <label key={k} className="check"><input type="checkbox" checked={!!f.show[k]} onChange={(e) => setF({ ...f, show: { ...f.show, [k]: e.target.checked } })} /><span>{l}</span></label>))}
        </fieldset>
        <div>
          <div className="row"><b className="grow">Work samples (up to 3)</b>{f.samples.length < 3 && <button className="btn sm" onClick={() => setF({ ...f, samples: [...f.samples, { title: "", text: "" }] })}><Plus size={14} /> Add sample</button>}</div>
          <p className="small muted" style={{ margin: "4px 0 8px" }}>Show how you work, e.g. a justification you wrote in a practice task, a rubric, or an ideal answer. Don't paste real client or platform work (it's confidential).</p>
          {f.samples.map((s, i) => (
            <div key={i} className="pf-sample">
              <input className="input" aria-label={`Sample ${i + 1} title`} placeholder="Title, e.g. Justification: preference rating" value={s.title} onChange={(e) => setF({ ...f, samples: f.samples.map((x, j) => (j === i ? { ...x, title: e.target.value } : x)) })} />
              <textarea className="input" aria-label={`Sample ${i + 1} text`} rows={3} maxLength={1500} value={s.text} onChange={(e) => setF({ ...f, samples: f.samples.map((x, j) => (j === i ? { ...x, text: e.target.value } : x)) })} />
              <button className="btn sm ghost" style={{ color: "var(--bad)", width: "fit-content" }} onClick={() => setF({ ...f, samples: f.samples.filter((_, j) => j !== i) })}><Trash2 size={14} /> Remove</button>
            </div>
          ))}
        </div>
        {msg && <div className={`notice ${msg.bad ? "bad" : ""}`} role="status">{msg.text}</div>}
        <div className="row wrap" style={{ gap: 8 }}>
          <button className="btn primary" disabled={busy || !name} onClick={() => save(true)}>{busy ? <Loader2 size={15} className="spin" /> : <Globe size={15} />} {f.published ? "Save & update" : "Publish my profile"}</button>
          {f.published ? <button className="btn" disabled={busy} onClick={() => save(false)}><EyeOff size={15} /> Make private</button> : <button className="btn" disabled={busy || !name} onClick={() => save(false)}>Save as private</button>}
          {f.saved && <a className="btn ghost" href={`#/p/${slugify(f.slug)}`}><Eye size={15} /> Preview</a>}
        </div>
      </div>
      {f.saved && f.published && (
        <div className="card stack" style={{ marginTop: 14 }}>
          <b>Share your profile</b>
          <code className="pf-url">{url}</code>
          <div className="row wrap" style={{ gap: 8 }}>
            <button className="btn sm" onClick={() => { navigator.clipboard?.writeText(url); setCopied(true); setTimeout(() => setCopied(false), 1500); }}>{copied ? <Check size={15} /> : <Copy size={15} />} Copy link</button>
            <a className="btn sm" href={`https://wa.me/?text=${encodeURIComponent(`My AI-training portfolio: ${url}`)}`} target="_blank" rel="noreferrer"><Share2 size={15} /> WhatsApp</a>
            <a className="btn sm" href={`https://www.linkedin.com/sharing/share-offsite/?url=${encodeURIComponent(url)}`} target="_blank" rel="noreferrer"><Share2 size={15} /> LinkedIn</a>
          </div>
          <span className="small muted">Tip: add it to your LinkedIn "Featured" section and your CV.</span>
        </div>
      )}
    </div>
  );
}

export function PublicProfile({ slug }) {
  const [s, setS] = useState({ loading: true });
  useEffect(() => { getProfileBySlug(slug).then((p) => setS({ p }), (e) => setS({ error: e.message })); }, [slug]);
  if (s.loading) return <div className="page narrow muted"><Loader2 size={16} className="spin" /> Loading profile…</div>;
  if (s.error) return <div className="page narrow notice bad">Could not load this profile: {s.error}</div>;
  if (!s.p) return <div className="page narrow card"><h1 className="h3like">Profile not found</h1><p className="muted" style={{ margin: "6px 0 0" }}>This profile doesn't exist or is private.</p></div>;
  const d = s.p.data || {};
  const show = d.show || {};
  const initials = (d.name || "?").split(/\s+/).map((w) => w[0]).slice(0, 2).join("").toUpperCase();
  return (
    <div className="page narrow pf">
      {!s.p.published && <div className="notice">Preview: this profile is private. Only you can see it.</div>}
      <section className="pf-hero">
        <span className="pf-avatar" aria-hidden="true">{initials}</span>
        <div className="grow">
          <h1>{d.name}</h1>
          {d.headline && <p className="pf-headline">{d.headline}</p>}
          <div className="pf-meta">{d.location && <span><MapPin size={14} /> {d.location}</span>}{d.linkedin && /^https?:\/\//.test(d.linkedin) && <a href={d.linkedin} target="_blank" rel="noreferrer nofollow"><ExternalLink size={14} /> LinkedIn</a>}</div>
        </div>
      </section>
      {d.about && <section className="card"><h2 className="h3like">About</h2><p style={{ whiteSpace: "pre-wrap", margin: "6px 0 0" }}>{d.about}</p></section>}
      {show.badges && d.badges?.length > 0 && (
        <section className="card"><h2 className="h3like">Mission badges ({d.badges.length}/14)</h2>
          <div className="pf-badges">{d.badges.map((n) => { const [label, ic] = BADGES[n]; const I = BADGE_ICONS[ic]; return <span key={n} className="pf-badge"><span className="m-badge on"><I size={20} /></span>{label}</span>; })}</div>
        </section>
      )}
      {show.certs && d.certs?.length > 0 && (
        <section className="card"><h2 className="h3like">Verified certificates</h2>
          {d.certs.map((c) => <a key={c.code} className="pf-cert" href={verifyUrl(c.code)}><ShieldCheck size={18} /><span className="grow"><b>{c.title}</b><span className="small muted">{new Date(c.date).toLocaleDateString(undefined, { month: "long", year: "numeric" })} · {c.code}</span></span><span className="small">Verify →</span></a>)}
        </section>
      )}
      {show.scores && (d.tests?.length > 0 || d.practice?.mastered > 0) && (
        <section className="card"><h2 className="h3like">Scores</h2>
          <div className="mini-stats">
            <div><b>{d.tests?.length || 0}</b><span>screening tests passed</span></div>
            <div><b>{d.practice?.mastered || 0}</b><span>practice tasks mastered</span></div>
            <div><b>{d.practice?.accuracy == null ? "–" : `${Math.round(d.practice.accuracy * 100)}%`}</b><span>practice accuracy</span></div>
            <div><b>{d.core?.length || 0}/30</b><span>core skills</span></div>
          </div>
          {d.tests?.length > 0 && <ul className="pf-list">{d.tests.map((t) => <li key={t.title}><ClipboardCheck size={15} /> {t.title}: {Math.round(t.score * 100)}%</li>)}</ul>}
        </section>
      )}
      {show.skills && d.core?.length > 0 && <section className="card"><h2 className="h3like">Skills checked</h2><div className="pf-chips">{d.core.map((c) => <span key={c} className="chip">{c}</span>)}</div></section>}
      {d.samples?.length > 0 && <section className="card"><h2 className="h3like">Work samples</h2>{d.samples.map((x, i) => <div key={i} className="pf-sample-view"><b>{x.title}</b><p>{x.text}</p></div>)}</section>}
      <p className="small muted" style={{ textAlign: "center" }}>Portfolio made with <a href="#/about">AI Talent Academy</a> · updated {new Date(s.p.updated_at).toLocaleDateString()}</p>
    </div>
  );
}
