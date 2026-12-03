// Account state: the Supabase session and the user's profile row.
import { useEffect, useState } from "react";
import { supa } from "./supa.js";
import { connectUser, disconnectUser } from "./store.js";

let current = { session: null, profile: null, loading: !!supa };
const subs = new Set();
const set = (patch) => { current = { ...current, ...patch }; subs.forEach((f) => f(current)); };

async function loadProfile(session) {
  if (!session) { set({ session: null, profile: null, loading: false }); return; }
  const { data } = await supa.from("profiles").select("*").eq("id", session.user.id).maybeSingle();
  set({ session, profile: data, loading: false });
  await connectUser(session.user.id);
}

if (supa) {
  supa.auth.getSession().then(({ data }) => loadProfile(data.session));
  supa.auth.onAuthStateChange((event, session) => {
    if (event === "SIGNED_IN" || event === "SIGNED_OUT") loadProfile(session);
  });
}

export const getAuth = () => current;
export function onAuth(f) { subs.add(f); return () => subs.delete(f); }

export function useAuth() {
  const [s, setS] = useState(current);
  useEffect(() => { subs.add(setS); setS(current); return () => subs.delete(setS); }, []);
  return s;
}

export async function signUp(email, password, fullName) {
  // emailRedirectTo: the confirmation link brings people back to THIS site (not the Supabase project's default Site URL).
  return supa.auth.signUp({ email, password, options: { data: { full_name: fullName }, emailRedirectTo: `${location.origin}/` } });
}
export async function signIn(email, password) {
  return supa.auth.signInWithPassword({ email, password });
}
export async function resetPassword(email) {
  return supa.auth.resetPasswordForEmail(email, { redirectTo: `${location.origin}/` });
}
export async function signOut() {
  await supa.auth.signOut();
  disconnectUser();
}
