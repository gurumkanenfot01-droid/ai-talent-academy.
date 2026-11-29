import { useState } from "react";
import { LogOut, Mail, KeyRound, Loader2, Cloud } from "lucide-react";
import { cloudEnabled } from "../lib/supa.js";
import { useAuth, signIn, signUp, signOut, resetPassword } from "../lib/auth.js";
import { useStore, overall } from "../lib/store.js";

export default function Account() {
  const auth = useAuth();
  const st = useStore();
  const [mode, setMode] = useState("in");
  const [form, setForm] = useState({ name: "", email: "", password: "" });
  const [msg, setMsg] = useState(null);
  const [busy, setBusy] = useState(false);
  const set = (k) => (e) => setForm({ ...form, [k]: e.target.value });

  if (!cloudEnabled) {
    return <div className="page narrow card">Accounts are not switched on for this site yet. Your progress is saved on this device.</div>;
  }
  if (auth.loading) return <div className="page narrow muted"><Loader2 className="spin" size={18} /> Loading…</div>;

  if (auth.session) {
    const o = overall(st);
    return (
      <div className="page narrow">
        <div className="eyebrow">Account</div>
        <h1 style={{ fontSize: "2rem", marginTop: 6 }}>{auth.profile?.full_name || "Your account"}</h1>
        <div className="card stack" style={{ marginTop: 20 }}>
          <div className="row"><Mail size={18} className="faint" />{auth.session.user.email}</div>
          <div className="row"><Cloud size={18} className="faint" />Progress is saved online and syncs across your devices.</div>
          <div className="muted">{o.passed} of {o.total} modules passed · role: {auth.profile?.role || "student"}</div>
          <div><button className="btn" onClick={signOut}><LogOut size={16} /> Sign out</button></div>
        </div>
      </div>
    );
  }

  const submit = async (e) => {
    e.preventDefault();
    setBusy(true); setMsg(null);
    let res;
    if (mode === "up") res = await signUp(form.email.trim(), form.password, form.name.trim());
    else if (mode === "in") res = await signIn(form.email.trim(), form.password);
    else res = await resetPassword(form.email.trim());
    setBusy(false);
    if (res.error) return setMsg({ bad: true, text: /INVITE_ONLY|saving new user/i.test(res.error.message) ? "This academy is invite-only. Ask your teacher to add your email to the class list, then try again." : res.error.message });
    if (mode === "up" && !res.data.session) setMsg({ text: "Check your email to confirm your account, then sign in." });
    if (mode === "reset") setMsg({ text: "If that email has an account, a reset link is on its way." });
  };

  return (
    <div className="page" style={{ maxWidth: 440, marginLeft: "auto", marginRight: "auto" }}>
      <div className="eyebrow">Account</div>
      <h1 style={{ fontSize: "2rem", marginTop: 6 }}>{mode === "up" ? "Create your account" : mode === "in" ? "Welcome back" : "Reset password"}</h1>
      <p className="muted">Sign in to save your progress online, use any device, and appear in your class.</p>
      <form className="card stack" onSubmit={submit} style={{ marginTop: 16 }}>
        {mode === "up" && (
          <div className="field"><label htmlFor="a-name">Full name</label><input id="a-name" className="input" required value={form.name} onChange={set("name")} autoComplete="name" /></div>
        )}
        <div className="field"><label htmlFor="a-email">Email</label><input id="a-email" type="email" className="input" required value={form.email} onChange={set("email")} autoComplete="email" /></div>
        {mode !== "reset" && (
          <div className="field"><label htmlFor="a-pass">Password</label><input id="a-pass" type="password" minLength={6} className="input" required value={form.password} onChange={set("password")} autoComplete={mode === "up" ? "new-password" : "current-password"} /></div>
        )}
        {msg && <div className={`notice ${msg.bad ? "bad" : "ok"}`}>{msg.text}</div>}
        <button className="btn primary" disabled={busy}>{busy ? <Loader2 size={16} className="spin" /> : <KeyRound size={16} />}{mode === "up" ? "Create account" : mode === "in" ? "Sign in" : "Send reset link"}</button>
        <div className="row wrap small" style={{ justifyContent: "space-between" }}>
          {mode !== "up" ? <button type="button" className="btn sm ghost" onClick={() => setMode("up")}>New here? Create an account</button> : <button type="button" className="btn sm ghost" onClick={() => setMode("in")}>Have an account? Sign in</button>}
          {mode === "in" && <button type="button" className="btn sm ghost" onClick={() => setMode("reset")}>Forgot password?</button>}
        </div>
      </form>
    </div>
  );
}
