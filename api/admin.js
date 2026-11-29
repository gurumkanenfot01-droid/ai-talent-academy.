// Teacher-only actions that need Supabase's secret "service_role" key, which must never reach the browser:
// sending invite emails and deleting a student's account completely.
// Set SUPABASE_SERVICE_ROLE_KEY in Vercel (Settings -> Environment Variables). Without it the admin page
// still works: students are paused/removed instead of deleted, and you share the sign-up link yourself.
const SUPA_URL = process.env.SUPABASE_URL || process.env.VITE_SUPABASE_URL || process.env.NEXT_PUBLIC_SUPABASE_URL;
const ANON = process.env.SUPABASE_PUBLISHABLE_KEY || process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY
  || process.env.SUPABASE_ANON_KEY || process.env.VITE_SUPABASE_ANON_KEY || process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
// New-style secret key (sb_secret_…, added by Vercel's Supabase integration) first; legacy service_role as a fallback.
const SERVICE = process.env.SUPABASE_SECRET_KEY || process.env.SUPABASE_SERVICE_ROLE_KEY;
const ON = !!(SUPA_URL && ANON && SERVICE);

const admin = (path, init = {}) => fetch(`${SUPA_URL}${path}`, {
  ...init,
  // Old-style service_role keys are JWTs (start with "eyJ") and also go in Authorization;
  // new-style secret keys (sb_secret_…) go only in the apikey header.
  headers: { apikey: SERVICE, ...(SERVICE.startsWith("eyJ") ? { Authorization: `Bearer ${SERVICE}` } : {}), "Content-Type": "application/json", ...(init.headers || {}) },
});

async function callerIsTeacher(req) {
  const token = (req.headers.authorization || "").replace(/^Bearer\s+/i, "");
  if (!token) return null;
  const r = await fetch(`${SUPA_URL}/auth/v1/user`, { headers: { apikey: ANON, Authorization: `Bearer ${token}` } });
  if (!r.ok) return null;
  const u = await r.json();
  if (!u?.id) return null;
  const p = await admin(`/rest/v1/profiles?id=eq.${encodeURIComponent(u.id)}&select=role`);
  const rows = p.ok ? await p.json() : [];
  return rows[0]?.role === "teacher" ? u : null;
}

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export default async function handler(req, res) {
  if (req.method === "GET") {
    if (!String(req.url || "").includes("check=1")) return res.status(200).json({ enabled: ON });
    // System check for the Teacher admin page. Returns only yes/no answers, never a key.
    const out = { enabled: ON, keyType: !SERVICE ? null : SERVICE.startsWith("sb_secret_") ? "secret" : "legacy", keyWorks: null, legacyKeyWorks: null };
    try {
      if (ON) { const r = await admin("/auth/v1/admin/users?page=1&per_page=1"); out.keyWorks = r.ok; }
      // Is the old (legacy) service_role key still accepted by Supabase? It should be switched off.
      const legacy = process.env.SUPABASE_SERVICE_ROLE_KEY;
      if (SUPA_URL && legacy && legacy.startsWith("eyJ")) {
        const r = await fetch(`${SUPA_URL}/auth/v1/admin/users?page=1&per_page=1`, { headers: { apikey: legacy, Authorization: `Bearer ${legacy}` } });
        out.legacyKeyWorks = r.ok;
      }
    } catch { /* network problem: leave as unknown */ }
    return res.status(200).json(out);
  }
  if (req.method !== "POST") return res.status(405).json({ error: "Method not allowed" });
  if (!ON) return res.status(503).json({ error: "Add SUPABASE_SERVICE_ROLE_KEY in Vercel to send invites and delete accounts." });
  const teacher = await callerIsTeacher(req).catch(() => null);
  if (!teacher) return res.status(403).json({ error: "Only teachers can do this." });
  const body = typeof req.body === "string" ? JSON.parse(req.body || "{}") : req.body || {};
  try {
    if (body.action === "invite") {
      const people = (Array.isArray(body.people) ? body.people : []).slice(0, 200);
      const redirectTo = typeof body.redirectTo === "string" && /^https?:\/\//.test(body.redirectTo) ? body.redirectTo : undefined;
      const results = [];
      for (const p of people) {
        const email = String(p.email || "").trim().toLowerCase();
        if (!EMAIL.test(email)) { results.push({ email, ok: false, error: "Not a valid email" }); continue; }
        const r = await admin(`/auth/v1/invite${redirectTo ? `?redirect_to=${encodeURIComponent(redirectTo)}` : ""}`, {
          method: "POST", body: JSON.stringify({ email, data: { full_name: String(p.full_name || "").slice(0, 120) } }),
        });
        const j = await r.json().catch(() => ({}));
        results.push({ email, ok: r.ok, error: r.ok ? null : j.msg || j.message || j.error_description || "Invite failed" });
      }
      return res.status(200).json({ results });
    }
    if (body.action === "delete") {
      const id = String(body.userId || "");
      if (!/^[0-9a-f-]{36}$/i.test(id)) return res.status(400).json({ error: "Unknown student." });
      if (id === teacher.id) return res.status(400).json({ error: "You can't delete your own account here." });
      const r = await admin(`/auth/v1/admin/users/${id}`, { method: "DELETE" });
      if (!r.ok) { const j = await r.json().catch(() => ({})); return res.status(502).json({ error: j.msg || j.message || "Could not delete the account." }); }
      return res.status(200).json({ ok: true });
    }
    return res.status(400).json({ error: "Unknown action." });
  } catch (e) {
    return res.status(500).json({ error: e.message || "Something went wrong." });
  }
}
