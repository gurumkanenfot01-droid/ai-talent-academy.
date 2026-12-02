# How to put AI Talent Academy online

This uses **new accounts**, separate from your earlier projects. All are free.
Order: **1 Email → 2 GitHub → 3 Supabase → 4 Vercel → 5 Make yourself teacher.** About 30 minutes.

---

## 1. New email address
Create a new Gmail (https://accounts.google.com/signup) or another email. Use it for every account below.

## 2. GitHub (where the code lives)
1. Sign up at https://github.com/signup with the new email.
2. Create an **empty** repository: https://github.com/new
   - Name: `ai-talent-academy`. Choose **Private** or **Public**.
   - Do **not** tick "Add a README" (it must be empty).
3. Install the Claude GitHub app on the new account so Claude can upload the code:
   https://github.com/apps/claude/installations/select_target → choose your new account → *Only select repositories* → `ai-talent-academy` → Install.
4. Make sure claude.ai is connected to this GitHub account (claude.ai → Settings → Connectors → GitHub).
5. Tell Claude the repository name, e.g. `your-new-username/ai-talent-academy`.

## 3. Supabase (accounts and saved progress)
1. Sign up at https://supabase.com with the new email (or "Continue with GitHub").
2. **New project** → name `ai-talent-academy` → set a strong database password (save it) → region close to your learners (e.g. *West EU* or *South Africa*) → Create.
3. When it's ready, open **SQL Editor → New query**, paste everything from `supabase/setup-all.sql` (accounts + community in one file), click **Run**. You should see "Success".
   Easiest: in Vercel open the project → **Storage → Create Database → Supabase** and connect it to the project; the keys are then added for you automatically.
   Then open another **New query**, paste everything from `supabase/community.sql` and click **Run**. This switches on the Community, Classroom, Calendar and Members area (posts, comments, likes, events, your own courses, member levels and picture uploads). It's safe to run again.
4. Open **Project Settings → API** (or **Connect**). Copy:
   - **Project URL** → this is `VITE_SUPABASE_URL`
   - **anon public** key → this is `VITE_SUPABASE_ANON_KEY` (safe to use in the website; the database rules protect the data)
   - Never share the **service_role** key.
5. **Authentication → URL Configuration**: after step 4 below, set **Site URL** to your Vercel link (e.g. `https://ai-talent-academy.vercel.app`) so confirmation and password emails link to your site.

## 4. Vercel (the website)
1. Sign up at https://vercel.com/signup → **Continue with GitHub** (the new GitHub account).
2. https://vercel.com/new → import `ai-talent-academy`.
3. Framework: **Vite** (found automatically). Leave Root Directory as it is.
4. Open **Environment Variables** and add the two values from Supabase:
   - `VITE_SUPABASE_URL` = your Project URL
   - `VITE_SUPABASE_ANON_KEY` = your anon public key
5. Click **Deploy**. After 1–2 minutes you get your link. Every change pushed to GitHub updates the site automatically.

## 5. Switch on the AI (optional)
The site already explains every line in simple words using its built-in glossary, and the **Ask AI** button answers from the site's own guides. To get full AI explanations and a real AI assistant (powered by Claude):
1. Create an account at https://platform.claude.com, add billing, and create an **API key**. Keep it secret.
2. In Vercel: **Project → Settings → Environment Variables** → add `ANTHROPIC_API_KEY` = your key. It has **no** `VITE_` prefix on purpose: it stays on the server and is never sent to learners' browsers.
   - **No Anthropic key yet?** Use Google Gemini as a backup: create a free key at https://aistudio.google.com/apikey and add `GEMINI_API_KEY` = that key instead (optional `GEMINI_MODEL`, default `gemini-flash-latest`). When both keys are set, Claude is used. Redeploy after adding either.
3. Redeploy (Deployments → ⋯ → Redeploy).
4. Check: open `https://your-site/api/ai`. It should say `"enabled":true`.

Good to know:
- **Cost:** you pay Anthropic for each explanation and answer. The site uses Claude Opus 5.5 at low effort, keeps answers short, caches explanations on each learner's device, and limits each person to about 40 AI requests every 10 minutes. Set a monthly spend limit in the Claude Console.
- **Who can use it:** when Supabase accounts are on, only signed-in learners can use the AI. To let visitors use it without signing in, add `AI_ALLOW_ANONYMOUS` = `true` (not recommended: anyone could use up your credit).
- To use a different Claude model, add `AI_MODEL` (default `claude-opus-5-5`).
- If a request is declined by Claude's safety checks, the site retries automatically on a fallback model (server-side fallback is switched on).

## 6. Make yourself the teacher
1. Open your site, click **Sign in → Create an account** with your email, and confirm it from your inbox.
2. In Supabase **SQL Editor**, run (with your email):
   ```sql
   update public.profiles set role = 'teacher' where email = 'you@example.com';
   ```
3. Refresh the site: **Teacher admin** appears in the sidebar (on phones under **More**).
4. As teacher you can also: pin posts and write **Announcements** in Community, create **courses and lessons** in Classroom (paste YouTube, Vimeo, Loom or Google Drive video links), and add **live events** in Calendar. Members only see these after signing in.

## 7. Teacher admin (manage students and lecture videos)
If you set up Supabase **before** this feature existed, run `supabase/admin.sql` once (SQL Editor → New query → paste → Run). New setups get it from `setup-all.sql`.

**Teacher admin** has five tabs:
- **Overview:** number of students, who was active this week, Bootcamp completion per day (and the question missed most), students who need a nudge, and the hardest modules.
- **Students:** every student with their Bootcamp, core skills, AI skills, Python, practice and pathway progress. Search, filter by cohort or status, sort, export to CSV. Tick students to **set a cohort, pause, activate, reset progress, remove or email** them. Click a name to see everything they've done, keep a **private note**, change their name or cohort, or make them a teacher.
- **Add students:** add one student or paste a whole list (name, email per line). They get their name and cohort automatically when they sign up with that email. Copy the ready-made invitation or share it on WhatsApp.
- **Lecture videos:** pick any lecture (7 Bootcamp days, 40 AI skill modules, every Python module, 30 core skills, role tracks, practice types, how-to guides, platform steps) and add a YouTube, Vimeo, Loom or Google Drive link, or upload a video file (up to 50 MB each on Supabase's free plan). Students see them on that lecture under **Videos from your teacher**. You can reorder, edit and delete. Tip: upload to YouTube as **Unlisted**.
- **Settings:** **Invite-only** (only people on your class list can create an account) and an **announcement** shown at the top of every page.

**Optional: invite emails and permanent deletes.** In Supabase open **Project Settings → API** and copy the **service_role** secret key. In Vercel open **Settings → Environment Variables**, add `SUPABASE_SERVICE_ROLE_KEY` with that value and **Redeploy**. Keep this key secret: never paste it anywhere else. Without it, "Remove" blocks the account instead of deleting it, and you share the sign-up link yourself.

## 8. Certificates, portfolios, study groups and Ask a teacher
If you set up Supabase before these features existed, run `supabase/features.sql` once (SQL Editor → New query → paste → Run). New setups get it from `setup-all.sql`. Then **Teacher admin → Settings → System check** should show "Database update 2" in green.
- **Verified certificates:** each earned certificate gets a code, a QR code and a public Verify page (`#/verify/<code>`), plus "Add to LinkedIn". Teachers can revoke one from the student's page in Teacher admin.
- **Public profile:** learners build a portfolio at `#/profile` and share `#/p/<their-link>`.
- **Study groups** (`#/groups`) with a group chat, a **study-buddy board**, and **Ask a teacher** (`#/ask`), where a teacher's answer marks the question answered.

## Learners
Share the link. They create an account to save progress online, or just start learning (progress is then kept on that device only).

## Human-quality voice for videos, lessons and the AI interviewer (optional)

Without this, the app uses the voice built into each phone or computer (free, but robotic on many devices).
To switch on a natural, human-sounding voice, add ONE key in Vercel → Project → Settings → Environment Variables, then redeploy:

- `ELEVENLABS_API_KEY`: most natural voices. Get it at elevenlabs.io → your profile → API keys.
  Optional: `ELEVENLABS_VOICE_A` (teacher voice id) and `ELEVENLABS_VOICE_B` (second speaker).
- or `OPENAI_API_KEY`: OpenAI text-to-speech. Get it at platform.openai.com → API keys.
  Optional: `OPENAI_TTS_VOICE_A` (default `nova`), `OPENAI_TTS_VOICE_B` (default `onyx`).

Each sentence is generated once and then cached by Vercel for a year, so repeat plays cost nothing.
If the service fails or runs out of credit, the app falls back to the device voice automatically.
