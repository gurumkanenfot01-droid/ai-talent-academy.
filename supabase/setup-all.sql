-- AI Talent Academy: COMPLETE database setup (accounts + community). Run this ONCE in Supabase:
-- SQL Editor -> New query -> paste everything -> Run. Safe to run again.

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


-- AI Talent Academy: Community, Classroom, Calendar and Members.
-- Run this AFTER schema.sql, once, in Supabase: SQL Editor -> New query -> paste -> Run.
-- It is safe to run again.

-- Profiles get a short bio that members can show.
alter table public.profiles add column if not exists bio text not null default '';

-- ---------------------------------------------------------------- posts
create table if not exists public.posts (
  id uuid primary key default gen_random_uuid(),
  author_id uuid not null default auth.uid() references public.profiles on delete cascade,
  category text not null default 'general'
    check (category in ('general', 'announcements', 'wins', 'questions', 'introductions')),
  title text not null check (char_length(title) between 1 and 200),
  body text not null default '' check (char_length(body) <= 20000),
  image_url text,
  pinned boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index if not exists posts_created_idx on public.posts (created_at desc);

create table if not exists public.comments (
  id uuid primary key default gen_random_uuid(),
  post_id uuid not null references public.posts on delete cascade,
  author_id uuid not null default auth.uid() references public.profiles on delete cascade,
  body text not null check (char_length(body) between 1 and 5000),
  created_at timestamptz not null default now()
);
create index if not exists comments_post_idx on public.comments (post_id, created_at);

create table if not exists public.post_likes (
  post_id uuid not null references public.posts on delete cascade,
  user_id uuid not null default auth.uid() references public.profiles on delete cascade,
  created_at timestamptz not null default now(),
  primary key (post_id, user_id)
);

-- Only teachers may pin posts or post in Announcements. Nobody can change who wrote a post.
create or replace function public.guard_post() returns trigger
language plpgsql security definer set search_path = public as $$
begin
  if tg_op = 'INSERT' then
    new.author_id := auth.uid();
    new.created_at := now();
    if not public.is_teacher() then new.pinned := false; end if;
  else
    new.author_id := old.author_id;
    new.created_at := old.created_at;
    if not public.is_teacher() then new.pinned := old.pinned; end if;
  end if;
  if new.category = 'announcements' and not public.is_teacher()
     and (tg_op = 'INSERT' or old.category <> 'announcements') then
    raise exception 'Only teachers can post announcements';
  end if;
  new.updated_at := now();
  return new;
end;
$$;
drop trigger if exists guard_post on public.posts;
create trigger guard_post before insert or update on public.posts
  for each row execute function public.guard_post();

-- -------------------------------------------------------------- calendar
create table if not exists public.events (
  id uuid primary key default gen_random_uuid(),
  title text not null check (char_length(title) between 1 and 200),
  description text not null default '',
  starts_at timestamptz not null,
  duration_min integer not null default 60 check (duration_min between 5 and 1440),
  link text,
  repeat_weeks integer not null default 0 check (repeat_weeks between 0 and 52),
  created_by uuid default auth.uid() references public.profiles on delete set null,
  created_at timestamptz not null default now()
);

-- ------------------------------------------------------------- classroom
create table if not exists public.courses (
  id uuid primary key default gen_random_uuid(),
  title text not null check (char_length(title) between 1 and 200),
  description text not null default '',
  image_url text,
  color text not null default 'teal',
  position integer not null default 0,
  published boolean not null default true,
  created_by uuid default auth.uid() references public.profiles on delete set null,
  created_at timestamptz not null default now()
);

create table if not exists public.lessons (
  id uuid primary key default gen_random_uuid(),
  course_id uuid not null references public.courses on delete cascade,
  title text not null check (char_length(title) between 1 and 200),
  video_url text,
  body text not null default '',
  resources text not null default '',
  position integer not null default 0,
  created_at timestamptz not null default now()
);
create index if not exists lessons_course_idx on public.lessons (course_id, position);

-- ------------------------------------------------------------- security
alter table public.posts enable row level security;
alter table public.comments enable row level security;
alter table public.post_likes enable row level security;
alter table public.events enable row level security;
alter table public.courses enable row level security;
alter table public.lessons enable row level security;

-- Visitors who are not signed in see nothing.
revoke all on public.posts, public.comments, public.post_likes, public.events, public.courses, public.lessons from anon;

drop policy if exists "members read posts" on public.posts;
create policy "members read posts" on public.posts for select to authenticated using (true);
drop policy if exists "write own posts" on public.posts;
create policy "write own posts" on public.posts for insert to authenticated with check (author_id = auth.uid());
drop policy if exists "edit own posts or teacher" on public.posts;
create policy "edit own posts or teacher" on public.posts for update to authenticated
  using (author_id = auth.uid() or public.is_teacher());
drop policy if exists "delete own posts or teacher" on public.posts;
create policy "delete own posts or teacher" on public.posts for delete to authenticated
  using (author_id = auth.uid() or public.is_teacher());

drop policy if exists "members read comments" on public.comments;
create policy "members read comments" on public.comments for select to authenticated using (true);
drop policy if exists "write own comments" on public.comments;
create policy "write own comments" on public.comments for insert to authenticated with check (author_id = auth.uid());
drop policy if exists "delete own comments or teacher" on public.comments;
create policy "delete own comments or teacher" on public.comments for delete to authenticated
  using (author_id = auth.uid() or public.is_teacher());

drop policy if exists "members read likes" on public.post_likes;
create policy "members read likes" on public.post_likes for select to authenticated using (true);
drop policy if exists "like as yourself" on public.post_likes;
create policy "like as yourself" on public.post_likes for insert to authenticated with check (user_id = auth.uid());
drop policy if exists "unlike your own" on public.post_likes;
create policy "unlike your own" on public.post_likes for delete to authenticated using (user_id = auth.uid());

drop policy if exists "members read events" on public.events;
create policy "members read events" on public.events for select to authenticated using (true);
drop policy if exists "teachers manage events" on public.events;
create policy "teachers manage events" on public.events for all to authenticated
  using (public.is_teacher()) with check (public.is_teacher());

drop policy if exists "members read published courses" on public.courses;
create policy "members read published courses" on public.courses for select to authenticated
  using (published or public.is_teacher());
drop policy if exists "teachers manage courses" on public.courses;
create policy "teachers manage courses" on public.courses for all to authenticated
  using (public.is_teacher()) with check (public.is_teacher());

drop policy if exists "members read lessons" on public.lessons;
create policy "members read lessons" on public.lessons for select to authenticated
  using (exists (select 1 from public.courses c where c.id = course_id and (c.published or public.is_teacher())));
drop policy if exists "teachers manage lessons" on public.lessons;
create policy "teachers manage lessons" on public.lessons for all to authenticated
  using (public.is_teacher()) with check (public.is_teacher());

-- ------------------------------------------------------------ members
-- What members may see about each other: name, bio, role and points. Never email or answers.
-- Points: 1 per passed lesson task, 1 per correct practice task, 1 per passed live Pathway task,
-- 2 per like on their posts.
create or replace view public.members as
select
  p.id,
  coalesce(nullif(p.full_name, ''), 'Member') as full_name,
  p.bio,
  p.role,
  p.created_at,
  (
    coalesce((select count(*) from jsonb_each(pr.data -> 'tasks') t
              where jsonb_typeof(t.value -> 'score') = 'number' and (t.value ->> 'score')::numeric >= 0.7), 0)
    + coalesce((select count(*) from jsonb_each(pr.data -> 'practice' -> 'answers') a
                where (a.value ->> 'ok') = 'true'), 0)
    + coalesce((select count(*) from jsonb_each(pr.data -> 'path') t
                where position(':' in t.key) = 0 and jsonb_typeof(t.value -> 'best') = 'number'
                  and (t.value ->> 'best')::numeric >= 0.7), 0)
    + 2 * (select count(*) from public.post_likes l join public.posts po on po.id = l.post_id where po.author_id = p.id)
  )::integer as points
from public.profiles p
left join public.progress pr on pr.user_id = p.id;

-- The feed: posts with author, like and comment counts, and whether *you* liked it.
create or replace view public.post_feed as
select
  po.*,
  m.full_name as author_name,
  m.role as author_role,
  m.points as author_points,
  (select count(*) from public.post_likes l where l.post_id = po.id)::integer as like_count,
  (select count(*) from public.comments c where c.post_id = po.id)::integer as comment_count,
  exists (select 1 from public.post_likes l where l.post_id = po.id and l.user_id = auth.uid()) as liked
from public.posts po
join public.members m on m.id = po.author_id;

create or replace view public.comment_feed as
select c.*, m.full_name as author_name, m.role as author_role, m.points as author_points
from public.comments c
join public.members m on m.id = c.author_id;

revoke all on public.members, public.post_feed, public.comment_feed from anon, public;
grant select on public.members, public.post_feed, public.comment_feed to authenticated;

-- ------------------------------------------------------------ pictures
-- Public bucket for post and course pictures. Each person uploads into a folder named after their id.
insert into storage.buckets (id, name, public) values ('community', 'community', true)
  on conflict (id) do nothing;

drop policy if exists "community upload own folder" on storage.objects;
create policy "community upload own folder" on storage.objects for insert to authenticated
  with check (bucket_id = 'community' and (storage.foldername(name))[1] = auth.uid()::text);
drop policy if exists "community delete own files" on storage.objects;
create policy "community delete own files" on storage.objects for delete to authenticated
  using (bucket_id = 'community' and (storage.foldername(name))[1] = auth.uid()::text);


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


-- AI Talent Academy: verified certificates, public profiles, study groups, study buddies and Ask-a-teacher.
-- Run once in Supabase (SQL Editor -> New query -> paste -> Run) after setup-all.sql / admin.sql.
-- Safe to run again. (setup-all.sql already includes it.)

-- ------------------------------------------------------------ verified certificates
-- One row per certificate a learner earns. Anyone with the code can check it on the Verify page.
create table if not exists public.certificates (
  code text primary key check (code ~ '^ATA-[A-Z0-9]{6,12}$'),
  user_id uuid not null default auth.uid() references auth.users on delete cascade,
  holder_name text not null check (char_length(holder_name) between 1 and 120),
  title text not null check (char_length(title) between 1 and 200),
  subtitle text not null default '',
  score real not null default 0 check (score between 0 and 1),
  issued_at timestamptz not null default now(),
  revoked boolean not null default false,
  created_at timestamptz not null default now()
);
create index if not exists certificates_user on public.certificates (user_id);
alter table public.certificates enable row level security;
drop policy if exists "anyone verifies certificates" on public.certificates;
create policy "anyone verifies certificates" on public.certificates for select using (true);
drop policy if exists "learners add own certificates" on public.certificates;
create policy "learners add own certificates" on public.certificates for insert to authenticated
  with check (user_id = auth.uid() and not public.is_blocked());
drop policy if exists "owner or teacher updates certificates" on public.certificates;
create policy "owner or teacher updates certificates" on public.certificates for update to authenticated
  using (user_id = auth.uid() or public.is_teacher()) with check (user_id = auth.uid() or public.is_teacher());
-- Learners can't un-revoke or move a certificate; only teachers revoke.
create or replace function public.guard_certificate() returns trigger
language plpgsql security definer set search_path = public as $$
begin
  if tg_op = 'UPDATE' then
    new.user_id := old.user_id; new.code := old.code; new.created_at := old.created_at;
    if not public.is_teacher() then new.revoked := old.revoked; new.issued_at := old.issued_at; end if;
  else
    new.user_id := auth.uid(); new.revoked := false; new.created_at := now();
  end if;
  return new;
end;
$$;
drop trigger if exists guard_certificate on public.certificates;
create trigger guard_certificate before insert or update on public.certificates
  for each row execute function public.guard_certificate();

-- ------------------------------------------------------------ public profiles (portfolio)
create table if not exists public.public_profiles (
  user_id uuid primary key default auth.uid() references auth.users on delete cascade,
  slug text not null unique check (slug ~ '^[a-z0-9][a-z0-9-]{2,39}$'),
  published boolean not null default false,
  data jsonb not null default '{}'::jsonb,
  updated_at timestamptz not null default now()
);
alter table public.public_profiles enable row level security;
drop policy if exists "read published profiles" on public.public_profiles;
create policy "read published profiles" on public.public_profiles for select
  using (published or user_id = auth.uid() or public.is_teacher());
drop policy if exists "manage own profile" on public.public_profiles;
create policy "manage own profile" on public.public_profiles for all to authenticated
  using (user_id = auth.uid()) with check (user_id = auth.uid());
drop policy if exists "teachers unpublish profiles" on public.public_profiles;
create policy "teachers unpublish profiles" on public.public_profiles for update to authenticated
  using (public.is_teacher()) with check (public.is_teacher());

-- ------------------------------------------------------------ study groups
create table if not exists public.study_groups (
  id uuid primary key default gen_random_uuid(),
  name text not null check (char_length(name) between 2 and 80),
  description text not null default '' check (char_length(description) <= 500),
  goal text not null default '',
  created_by uuid default auth.uid() references auth.users on delete set null,
  created_at timestamptz not null default now()
);
create table if not exists public.group_members (
  group_id uuid not null references public.study_groups on delete cascade,
  user_id uuid not null default auth.uid() references auth.users on delete cascade,
  joined_at timestamptz not null default now(),
  primary key (group_id, user_id)
);
create table if not exists public.group_messages (
  id uuid primary key default gen_random_uuid(),
  group_id uuid not null references public.study_groups on delete cascade,
  author_id uuid not null default auth.uid() references auth.users on delete cascade,
  body text not null check (char_length(body) between 1 and 2000),
  created_at timestamptz not null default now()
);
create index if not exists group_messages_idx on public.group_messages (group_id, created_at);
alter table public.study_groups enable row level security;
alter table public.group_members enable row level security;
alter table public.group_messages enable row level security;
drop policy if exists "members read groups" on public.study_groups;
create policy "members read groups" on public.study_groups for select to authenticated using (true);
drop policy if exists "members create groups" on public.study_groups;
create policy "members create groups" on public.study_groups for insert to authenticated
  with check (created_by = auth.uid() and not public.is_blocked());
drop policy if exists "owner or teacher edits groups" on public.study_groups;
create policy "owner or teacher edits groups" on public.study_groups for update to authenticated
  using (created_by = auth.uid() or public.is_teacher()) with check (created_by = auth.uid() or public.is_teacher());
drop policy if exists "owner or teacher deletes groups" on public.study_groups;
create policy "owner or teacher deletes groups" on public.study_groups for delete to authenticated
  using (created_by = auth.uid() or public.is_teacher());
drop policy if exists "members read group members" on public.group_members;
create policy "members read group members" on public.group_members for select to authenticated using (true);
drop policy if exists "join groups yourself" on public.group_members;
create policy "join groups yourself" on public.group_members for insert to authenticated
  with check (user_id = auth.uid() and not public.is_blocked());
drop policy if exists "leave groups" on public.group_members;
create policy "leave groups" on public.group_members for delete to authenticated
  using (user_id = auth.uid() or public.is_teacher());
-- Is the signed-in user in this group? (security definer avoids policy recursion)
create or replace function public.in_group(g uuid) returns boolean
language sql stable security definer set search_path = public as $$
  select exists (select 1 from public.group_members where group_id = g and user_id = auth.uid());
$$;
drop policy if exists "group members read messages" on public.group_messages;
create policy "group members read messages" on public.group_messages for select to authenticated
  using (public.in_group(group_id) or public.is_teacher());
drop policy if exists "group members post" on public.group_messages;
create policy "group members post" on public.group_messages for insert to authenticated
  with check (author_id = auth.uid() and public.in_group(group_id) and not public.is_blocked());
drop policy if exists "delete own messages or teacher" on public.group_messages;
create policy "delete own messages or teacher" on public.group_messages for delete to authenticated
  using (author_id = auth.uid() or public.is_teacher());

-- ------------------------------------------------------------ study buddies
create table if not exists public.buddy_board (
  user_id uuid primary key default auth.uid() references auth.users on delete cascade,
  goal text not null default '',
  note text not null default '' check (char_length(note) <= 300),
  contact text not null default '' check (char_length(contact) <= 120),
  created_at timestamptz not null default now()
);
alter table public.buddy_board enable row level security;
drop policy if exists "members read buddy board" on public.buddy_board;
create policy "members read buddy board" on public.buddy_board for select to authenticated using (true);
drop policy if exists "manage own buddy post" on public.buddy_board;
create policy "manage own buddy post" on public.buddy_board for all to authenticated
  using (user_id = auth.uid() or public.is_teacher()) with check (user_id = auth.uid());

-- ------------------------------------------------------------ Ask a teacher (mentor Q&A)
create table if not exists public.qa_questions (
  id uuid primary key default gen_random_uuid(),
  author_id uuid not null default auth.uid() references auth.users on delete cascade,
  title text not null check (char_length(title) between 3 and 200),
  body text not null default '' check (char_length(body) <= 4000),
  topic text not null default 'general',
  answered boolean not null default false,
  created_at timestamptz not null default now()
);
create table if not exists public.qa_answers (
  id uuid primary key default gen_random_uuid(),
  question_id uuid not null references public.qa_questions on delete cascade,
  author_id uuid not null default auth.uid() references auth.users on delete cascade,
  body text not null check (char_length(body) between 1 and 4000),
  created_at timestamptz not null default now()
);
create index if not exists qa_answers_idx on public.qa_answers (question_id, created_at);
alter table public.qa_questions enable row level security;
alter table public.qa_answers enable row level security;
drop policy if exists "members read questions" on public.qa_questions;
create policy "members read questions" on public.qa_questions for select to authenticated using (true);
drop policy if exists "members ask" on public.qa_questions;
create policy "members ask" on public.qa_questions for insert to authenticated
  with check (author_id = auth.uid() and not public.is_blocked());
drop policy if exists "author or teacher updates question" on public.qa_questions;
create policy "author or teacher updates question" on public.qa_questions for update to authenticated
  using (author_id = auth.uid() or public.is_teacher()) with check (author_id = auth.uid() or public.is_teacher());
drop policy if exists "author or teacher deletes question" on public.qa_questions;
create policy "author or teacher deletes question" on public.qa_questions for delete to authenticated
  using (author_id = auth.uid() or public.is_teacher());
drop policy if exists "members read answers" on public.qa_answers;
create policy "members read answers" on public.qa_answers for select to authenticated using (true);
drop policy if exists "members answer" on public.qa_answers;
create policy "members answer" on public.qa_answers for insert to authenticated
  with check (author_id = auth.uid() and not public.is_blocked());
drop policy if exists "delete own answer or teacher" on public.qa_answers;
create policy "delete own answer or teacher" on public.qa_answers for delete to authenticated
  using (author_id = auth.uid() or public.is_teacher());
-- A teacher's answer marks the question answered automatically.
create or replace function public.mark_answered() returns trigger
language plpgsql security definer set search_path = public as $$
begin
  if public.is_teacher() then update public.qa_questions set answered = true where id = new.question_id; end if;
  return new;
end;
$$;
drop trigger if exists mark_answered on public.qa_answers;
create trigger mark_answered after insert on public.qa_answers for each row execute function public.mark_answered();


-- AI Talent Academy: weekly leaderboard. Run once in Supabase (SQL Editor -> New query -> paste -> Run).
-- Safe to run again. Each learner's app saves its XP (total and this week) into their progress;
-- this view shows only names and those numbers, never answers or emails.
create or replace view public.leaderboard as
select p.id,
  coalesce(nullif(p.full_name, ''), 'Member') as full_name,
  case when coalesce((pr.data -> 'kit' -> 'xp' ->> 'since')::bigint, 0)
            >= (extract(epoch from date_trunc('week', now())) * 1000)::bigint - 86400000
       then coalesce((pr.data -> 'kit' -> 'xp' ->> 'week')::int, 0) else 0 end as week_xp,
  coalesce((pr.data -> 'kit' -> 'xp' ->> 'total')::int, 0) as total_xp
from public.profiles p
left join public.progress pr on pr.user_id = p.id
where p.role <> 'teacher' and coalesce(p.status, 'active') = 'active';
revoke all on public.leaderboard from anon, public;
grant select on public.leaderboard to authenticated;
