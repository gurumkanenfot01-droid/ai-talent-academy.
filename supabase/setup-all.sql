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
