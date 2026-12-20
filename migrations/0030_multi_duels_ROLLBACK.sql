-- migrations/0030_multi_duels_ROLLBACK.sql — undoes 0030_multi_duels.sql.
-- Puts back 0028's leaderboard view and 0008's challenges_write_own policy, removes the duel
-- functions and the cron sweep. The duel rows and the added columns are KEPT on purpose:
-- dropping them would delete people's duels, and that is Kerwin's call, not a rollback's.

select cron.unschedule(jobid) from cron.job where jobname = 'tandem-finalize-duels';

create or replace view public.competition_leaderboard
with (security_invoker = on) as
with week_start as (
  select date_trunc('week', current_date::timestamptz)::date as start_date
), sessions_this_week as (
  select ws.user_id, count(*) as sessions_completed
    from public.workout_sessions ws, week_start
   where ws.completed = true
     and coalesce(ws.session_type, 'strength') not in ('skipped', 'abandoned')
     and ws.session_date >= week_start.start_date
   group by ws.user_id
), prs_this_week as (
  select pr.user_id, count(*) as prs_earned
    from public.personal_records pr, week_start
   where pr.achieved_date >= week_start.start_date
   group by pr.user_id
), avg_steps_this_week as (
  select hs.user_id, coalesce(avg(hs.steps), 0::numeric) as avg_steps
    from public.health_snapshots hs, week_start
   where hs.snapshot_date >= week_start.start_date and hs.steps is not null
   group by hs.user_id
)
select u.id as user_id,
       u.name,
       coalesce(u.theme_color, '#1B5E38')::text as theme_color,
       coalesce(s.sessions_completed, 0::bigint)::integer as sessions_completed,
       coalesce(p.prs_earned, 0::bigint)::integer as prs_earned,
       round(coalesce(a.avg_steps, 0::numeric))::integer as avg_steps,
       coalesce(st.current_streak_days, 0) as current_streak,
       coalesce(s.sessions_completed, 0::bigint) * 10
         + coalesce(p.prs_earned, 0::bigint) * 15
         + round(least(coalesce(a.avg_steps, 0::numeric) / 8000.0, 1.0) * 15::numeric)::integer as total_points
  from public.users u
  left join sessions_this_week s on s.user_id = u.id
  left join prs_this_week p on p.user_id = u.id
  left join avg_steps_this_week a on a.user_id = u.id
  left join public.streaks st on st.user_id = u.id;

drop function if exists public.duel_scoreboard(uuid);
drop function if exists public.my_duels();
drop function if exists public.remove_duel(uuid);
drop function if exists public.respond_to_duel(text, boolean);
drop function if exists public.duel_invite_preview(text);
drop function if exists public.create_duel(date, date, boolean, text);
drop function if exists private.finalize_due_duels(uuid);
drop function if exists private.duel_summary(uuid);
drop function if exists private.duel_points(uuid, date, date);
drop function if exists private.duel_can_see(uuid);

grant insert, update, delete on public.challenges to authenticated;
create policy "challenges_write_own" on public.challenges
  for all using ((auth.uid() = challenger_id) or (auth.uid() = opponent_id));
