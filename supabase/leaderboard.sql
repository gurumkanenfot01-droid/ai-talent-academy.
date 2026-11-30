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
