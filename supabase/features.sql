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
