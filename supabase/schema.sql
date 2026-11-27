-- AI Talent Academy database. Run this once in Supabase: SQL Editor -> New query -> paste -> Run.

-- 1. Profiles: one row per learner, created automatically on sign-up.
create table if not exists public.profiles (
  id uuid primary key references auth.users on delete cascade,
  email text,
  full_name text,
  role text not null default 'student' check (role in ('student', 'teacher')),
  created_at timestamptz not null default now()
);

-- 2. Progress: the learner's answers, scores and CV details (JSON).
create table if not exists public.progress (
  user_id uuid primary key references auth.users on delete cascade,
  data jsonb not null default '{}'::jsonb,
  updated_at timestamptz not null default now()
);

-- Is the signed-in user a teacher? (security definer avoids policy recursion)
create or replace function public.is_teacher() returns boolean
language sql stable security definer set search_path = public as $$
  select exists (select 1 from public.profiles where id = auth.uid() and role = 'teacher');
$$;

-- Create the profile row when someone signs up.
create or replace function public.handle_new_user() returns trigger
language plpgsql security definer set search_path = public as $$
begin
  insert into public.profiles (id, email, full_name)
  values (new.id, new.email, coalesce(new.raw_user_meta_data->>'full_name', ''))
  on conflict (id) do nothing;
  return new;
end;
$$;
drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created after insert on auth.users
  for each row execute function public.handle_new_user();

-- Security rules: learners see only their own data; teachers can read everyone's.
alter table public.profiles enable row level security;
alter table public.progress enable row level security;

drop policy if exists "read own profile or teacher" on public.profiles;
create policy "read own profile or teacher" on public.profiles
  for select using (id = auth.uid() or public.is_teacher());

drop policy if exists "update own name" on public.profiles;
create policy "update own name" on public.profiles
  for update using (id = auth.uid())
  with check (id = auth.uid() and role = (select role from public.profiles where id = auth.uid()));

drop policy if exists "read own progress or teacher" on public.progress;
create policy "read own progress or teacher" on public.progress
  for select using (user_id = auth.uid() or public.is_teacher());

drop policy if exists "insert own progress" on public.progress;
create policy "insert own progress" on public.progress
  for insert with check (user_id = auth.uid());

drop policy if exists "update own progress" on public.progress;
create policy "update own progress" on public.progress
  for update using (user_id = auth.uid()) with check (user_id = auth.uid());

-- To make yourself a teacher, sign up in the app first, then run (with your email):
-- update public.profiles set role = 'teacher' where email = 'you@example.com';
