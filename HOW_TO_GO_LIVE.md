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
3. When it's ready, open **SQL Editor → New query**, paste everything from `supabase/schema.sql`, click **Run**. You should see "Success".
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

## 5. Make yourself the teacher
1. Open your site, click **Sign in → Create an account** with your email, and confirm it from your inbox.
2. In Supabase **SQL Editor**, run (with your email):
   ```sql
   update public.profiles set role = 'teacher' where email = 'you@example.com';
   ```
3. Refresh the site: a **Teacher** tab appears with every learner's progress, the hardest modules and a CSV export.
4. As teacher you can also: pin posts and write **Announcements** in Community, create **courses and lessons** in Classroom (paste YouTube, Vimeo, Loom or Google Drive video links), and add **live events** in Calendar. Members only see these after signing in.

## Learners
Share the link. They create an account to save progress online, or just start learning (progress is then kept on that device only).
