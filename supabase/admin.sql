-- AI Talent Academy: Teacher / Admin controls and lecture videos.
-- Run this once in Supabase (SQL Editor -> New query -> paste -> Run) AFTER setup-all.sql.
-- It is safe to run again. (setup-all.sql already includes it.)

-- ------------------------------------------------------------ student status and cohort
alter table public.profiles add column if not exists status text not null default 'active';
alter table public.profiles add column if not exists cohort text not null default '';
do $$ begin
  alter table public.profiles add constraint profiles_status_check check (status in ('active', 'suspended', 'removed'));
exception when duplicate_object then null; end $$;

-- Is the signed-in user paused or removed by a teacher?
create or replace function public.is_blocked() returns boolean
language sql stable security definer set search_path = public as $$
  select exists (select 1 from public.profiles where id = auth.uid() and status <> 'active');
$$;

-- Students may change only their own name and bio, never their role, status or cohort.
drop policy if exists "update own name" on public.profiles;
create policy "update own name" on public.profiles
  for update using (id = auth.uid())
  with check (
    id = auth.uid()
    and role = (select p.role from public.profiles p where p.id = auth.uid())
    and status = (select p.status from public.profiles p where p.id = auth.uid())
    and cohort = (select p.cohort from public.profiles p where p.id = auth.uid())
  );

-- Teachers can change any profile (name, cohort, status, make teacher).
drop policy if exists "teachers update profiles" on public.profiles;
create policy "teachers update profiles" on public.profiles
  for update using (public.is_teacher()) with check (public.is_teacher());

-- Paused or removed students cannot save progress.
drop policy if exists "insert own progress" on public.progress;
create policy "insert own progress" on public.progress
  for insert with check (user_id = auth.uid() and not public.is_blocked());
drop policy if exists "update own progress" on public.progress;
create policy "update own progress" on public.progress
  for update using (user_id = auth.uid()) with check (user_id = auth.uid() and not public.is_blocked());

-- Teachers can reset a student's progress.
drop policy if exists "teachers reset progress" on public.progress;
create policy "teachers reset progress" on public.progress
  for update using (public.is_teacher()) with check (public.is_teacher());
drop policy if exists "teachers delete progress" on public.progress;
create policy "teachers delete progress" on public.progress
  for delete using (public.is_teacher());

-- ------------------------------------------------------------ private teacher notes about a student
create table if not exists public.student_notes (
  student_id uuid primary key references auth.users on delete cascade,
  note text not null default '',
  updated_at timestamptz not null default now()
);
alter table public.student_notes enable row level security;
drop policy if exists "teachers manage notes" on public.student_notes;
create policy "teachers manage notes" on public.student_notes for all to authenticated
  using (public.is_teacher()) with check (public.is_teacher());

-- ------------------------------------------------------------ class list (students added by a teacher)
create table if not exists public.roster (
  email text primary key,
  full_name text not null default '',
  cohort text not null default '',
  added_by uuid references auth.users on delete set null default auth.uid(),
  created_at timestamptz not null default now()
);
alter table public.roster enable row level security;
drop policy if exists "teachers manage roster" on public.roster;
create policy "teachers manage roster" on public.roster for all to authenticated
  using (public.is_teacher()) with check (public.is_teacher());

-- ------------------------------------------------------------ site settings (invite-only, announcement)
create table if not exists public.site_settings (
  key text primary key,
  value jsonb not null default 'null'::jsonb,
  updated_at timestamptz not null default now()
);
alter table public.site_settings enable row level security;
drop policy if exists "everyone reads settings" on public.site_settings;
create policy "everyone reads settings" on public.site_settings for select using (true);
drop policy if exists "teachers manage settings" on public.site_settings;
create policy "teachers manage settings" on public.site_settings for all to authenticated
  using (public.is_teacher()) with check (public.is_teacher());

-- New sign-ups: take the name and cohort from the class list; when the site is invite-only,
-- only emails on the class list can create an account.
create or replace function public.handle_new_user() returns trigger
language plpgsql security definer set search_path = public as $$
declare
  r public.roster%rowtype;
  invite_only boolean;
begin
  select (value = 'true'::jsonb) into invite_only from public.site_settings where key = 'invite_only';
  select * into r from public.roster where lower(email) = lower(new.email);
  if coalesce(invite_only, false) and r.email is null then
    raise exception 'INVITE_ONLY: this academy is invite-only. Ask your teacher to add your email.';
  end if;
  insert into public.profiles (id, email, full_name, cohort)
  values (new.id, new.email,
          coalesce(nullif(new.raw_user_meta_data->>'full_name', ''), r.full_name, ''),
          coalesce(r.cohort, ''))
  on conflict (id) do nothing;
  return new;
end;
$$;

-- ------------------------------------------------------------ lecture videos
-- Videos a teacher adds to any lecture on the site (Bootcamp day, skill module, Python module,
-- core skill, practice type, role track, platform step). lecture_key says which one, e.g. "boot:3".
create table if not exists public.lecture_videos (
  id uuid primary key default gen_random_uuid(),
  lecture_key text not null,
  title text not null,
  url text not null,
  note text not null default '',
  position int not null default 0,
  created_by uuid references auth.users on delete set null default auth.uid(),
  created_at timestamptz not null default now()
);
create index if not exists lecture_videos_key on public.lecture_videos (lecture_key, position);
alter table public.lecture_videos enable row level security;
drop policy if exists "everyone reads lecture videos" on public.lecture_videos;
create policy "everyone reads lecture videos" on public.lecture_videos for select using (true);
drop policy if exists "teachers manage lecture videos" on public.lecture_videos;
create policy "teachers manage lecture videos" on public.lecture_videos for all to authenticated
  using (public.is_teacher()) with check (public.is_teacher());

-- Public bucket for uploaded lecture video files. Only teachers can upload or delete.
insert into storage.buckets (id, name, public) values ('lectures', 'lectures', true)
  on conflict (id) do nothing;
drop policy if exists "teachers upload lectures" on storage.objects;
create policy "teachers upload lectures" on storage.objects for insert to authenticated
  with check (bucket_id = 'lectures' and public.is_teacher());
drop policy if exists "teachers delete lectures" on storage.objects;
create policy "teachers delete lectures" on storage.objects for delete to authenticated
  using (bucket_id = 'lectures' and public.is_teacher());
