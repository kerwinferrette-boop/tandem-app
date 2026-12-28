-- migrations/0030_multi_duels.sql
-- Multiple simultaneous duels. Kerwin, 2026-11-15: "Would also like 'duel' feature to have
-- multiple duels at once available, so if I have multiple friends on the app, can go against
-- them all at once." His rulings (2026-11-15 .. 2026-12-20, thread "Let you duel several
-- friends at once"):
--   * separate score per duel; everyone is equal ("the app is meant to serve as a workout
--     competition app among peers, friends, couples or even possibly strangers");
--   * the dueling pair sets the length; invite by a link he texts; Accept / Decline / Remove;
--   * everyone in a duel sees the same thing: score, sessions, PRs with lifts, day dots.
--     Health data is not shared (avg steps is shown because steps earn points);
--   * long duels keep a running week-by-week scorecard and show BOTH weeks won and total
--     points; weeks won decides the winner, total points breaks a tie;
--   * a workout logged late still counts for a 24-hour grace period after the duel ends,
--     then the result is final;
--   * "Build it" (2026-12-20).
--
-- WHAT THIS DOES
--   1. Duels live in public.challenges, the table 0008 kept on purpose as this feature's
--      landing zone (0 rows when this was written). New columns: invite_token, accepted_at,
--      repeat_weekly, time_zone, final_scores, finalized_at, ended_by, hidden_by.
--   2. Writes go ONLY through the SECURITY DEFINER functions below. The old FOR ALL policy
--      challenges_write_own had no WITH CHECK, so any user could insert a duel naming anyone
--      as the opponent, or edit winner_id / the values of a duel they were in. It is dropped
--      and table writes are revoked from app roles; challenges_read_participant stays.
--   3. ONE scoring rule: private.duel_points(user, from, to) is 0028's weekly formula
--      (10 per completed non-void session, 15 per PR, round(min(avg steps / 8000, 1) * 15))
--      over any date window. competition_leaderboard now calls it for the current Monday
--      week, so the view and every duel cannot drift apart. Same columns, same types.
--   4. A duel is scored in 7-day blocks from its start date. A block is "decided" once its
--      last day is over in the duel's time zone. The winner is weeks won, then total points.
--   5. 24-hour grace: a duel finalizes at (end date + 1 day, local midnight) + 24 hours. Its
--      scores are then frozen in final_scores. A repeating weekly duel starts its next week
--      at the same moment. pg_cron runs the sweep every 15 minutes, and every duel read runs
--      it for the caller first, so nothing waits on the cron.
--   6. Every existing mutual partner pair gets one active, weekly-repeating duel starting this
--      Monday, so the couples' weekly duel looks the same on day one. Partner pairing and
--      everything partner RLS shows is untouched.
--
-- No account id anywhere: this applies to every user. Rollback: 0030_multi_duels_ROLLBACK.sql

-- ── 1. table shape ─────────────────────────────────────────────────────────────────────
alter table public.challenges
  add column if not exists invite_token  text unique,
  add column if not exists accepted_at   timestamptz,
  add column if not exists repeat_weekly boolean not null default false,
  add column if not exists time_zone     text not null default 'America/Los_Angeles',
  add column if not exists final_scores  jsonb,
  add column if not exists finalized_at  timestamptz,
  add column if not exists ended_by      uuid references public.users(id) on delete set null,
  add column if not exists hidden_by     uuid[] not null default '{}';

alter table public.challenges alter column challenge_type set default 'duel';
alter table public.challenges alter column challenge_name set default 'Duel';
alter table public.challenges alter column status set default 'invited';

alter table public.challenges drop constraint if exists challenges_duel_status_check;
alter table public.challenges add constraint challenges_duel_status_check
  check (status in ('invited', 'active', 'finished', 'declined', 'cancelled'));
alter table public.challenges drop constraint if exists challenges_duel_dates_check;
alter table public.challenges add constraint challenges_duel_dates_check
  check (end_date >= start_date and end_date - start_date <= 366);
alter table public.challenges drop constraint if exists challenges_duel_not_self_check;
alter table public.challenges add constraint challenges_duel_not_self_check
  check (opponent_id is null or opponent_id <> challenger_id);

create index if not exists challenges_challenger_idx on public.challenges (challenger_id);
create index if not exists challenges_opponent_idx   on public.challenges (opponent_id);

-- ── 2. writes only through the functions below ─────────────────────────────────────────
drop policy if exists challenges_write_own on public.challenges;
revoke insert, update, delete, truncate on public.challenges from anon, authenticated;

-- ── 3. who may see a person's duel numbers ─────────────────────────────────────────────
-- Yourself, your mutual partner, or someone you share an active or finished duel with.
-- auth.uid() is null only for the server's own roles (service role, cron, SQL editor): app
-- roles always carry a user id, and anon has no execute grant on anything that calls this.
create or replace function private.duel_can_see(p_user uuid)
 returns boolean
 language sql
 stable security definer
 set search_path to 'public', 'pg_temp'
as $$
  select (select auth.uid()) is null
      or p_user = (select auth.uid())
      or p_user = private.current_partner_id()
      or exists (
           select 1 from public.challenges c
            where c.status in ('active', 'finished')
              and ((c.challenger_id = (select auth.uid()) and c.opponent_id = p_user)
                or (c.opponent_id = (select auth.uid()) and c.challenger_id = p_user)));
$$;
revoke all on function private.duel_can_see(uuid) from public, anon, authenticated;

-- ── 4. THE scoring rule (one home) ─────────────────────────────────────────────────────
create or replace function private.duel_points(p_user uuid, p_from date, p_to date)
 returns table (sessions integer, prs integer, avg_steps integer, steps_points integer, points integer)
 language plpgsql
 stable security definer
 set search_path to 'public', 'pg_temp'
as $$
declare
  v_sessions bigint;
  v_prs      bigint;
  v_steps    numeric;
begin
  if p_user is null or not private.duel_can_see(p_user) then
    raise exception 'not allowed to read this person''s duel points' using errcode = '42501';
  end if;

  select count(*) into v_sessions
    from public.workout_sessions ws
   where ws.user_id = p_user
     and ws.completed = true
     and coalesce(ws.session_type, 'strength') not in ('skipped', 'abandoned')
     and ws.session_date between p_from and p_to;

  select count(*) into v_prs
    from public.personal_records pr
   where pr.user_id = p_user
     and pr.achieved_date between p_from and p_to;

  select coalesce(avg(hs.steps), 0::numeric) into v_steps
    from public.health_snapshots hs
   where hs.user_id = p_user
     and hs.steps is not null
     and hs.snapshot_date between p_from and p_to;

  sessions     := v_sessions::integer;
  prs          := v_prs::integer;
  avg_steps    := round(v_steps)::integer;
  steps_points := round(least(v_steps / 8000.0, 1.0) * 15::numeric)::integer;
  points       := (v_sessions * 10 + v_prs * 15)::integer + steps_points;
  return next;
end;
$$;
revoke all on function private.duel_points(uuid, date, date) from public, anon;
grant execute on function private.duel_points(uuid, date, date) to authenticated;

-- The view keeps its columns, order and types; it now reads the one rule above.
create or replace view public.competition_leaderboard
with (security_invoker = on) as
with week_start as (
  select date_trunc('week', current_date::timestamptz)::date as start_date
)
select u.id as user_id,
       u.name,
       coalesce(u.theme_color, '#1B5E38')::text as theme_color,
       dp.sessions as sessions_completed,
       dp.prs as prs_earned,
       dp.avg_steps,
       coalesce(st.current_streak_days, 0) as current_streak,
       dp.points::bigint as total_points
  from public.users u
  cross join week_start w
  cross join lateral private.duel_points(u.id, w.start_date, w.start_date + 6) dp
  left join public.streaks st on st.user_id = u.id;

-- ── 5. one duel's scorecard, by 7-day blocks ───────────────────────────────────────────
-- Returns challenger/opponent totals, weeks won and one row per started week. A finalized
-- duel returns its frozen final_scores, so a workout saved after the grace period can never
-- change a finished result.
create or replace function private.duel_summary(p_id uuid)
 returns jsonb
 language plpgsql
 stable security definer
 set search_path to 'public', 'pg_temp'
as $$
declare
  c         public.challenges%rowtype;
  v_today   date;
  v_from    date;
  v_to      date;
  v_last    date;
  v_n       integer := 0;
  a_s integer; a_p integer; a_a integer; a_sp integer; a_pts integer;
  b_s integer; b_p integer; b_a integer; b_sp integer; b_pts integer;
  a_tot jsonb := jsonb_build_object('points', 0, 'sessions', 0, 'prs', 0, 'steps_points', 0, 'weeks_won', 0);
  b_tot jsonb := jsonb_build_object('points', 0, 'sessions', 0, 'prs', 0, 'steps_points', 0, 'weeks_won', 0);
  v_weeks   jsonb := '[]'::jsonb;
  v_decided boolean;
  v_winner  text;
begin
  select * into c from public.challenges where id = p_id;
  if not found then return null; end if;
  if c.final_scores is not null then return c.final_scores; end if;
  if c.opponent_id is null or c.status not in ('active', 'finished') then return null; end if;

  v_today := (now() at time zone c.time_zone)::date;
  v_from  := c.start_date;
  while v_from <= c.end_date and v_from <= v_today loop
    v_n := v_n + 1;
    v_to := least(v_from + 6, c.end_date);
    select dp.sessions, dp.prs, dp.avg_steps, dp.steps_points, dp.points
      into a_s, a_p, a_a, a_sp, a_pts from private.duel_points(c.challenger_id, v_from, v_to) dp;
    select dp.sessions, dp.prs, dp.avg_steps, dp.steps_points, dp.points
      into b_s, b_p, b_a, b_sp, b_pts from private.duel_points(c.opponent_id, v_from, v_to) dp;
    v_decided := v_to < v_today;
    v_winner := case when a_pts > b_pts then 'challenger' when b_pts > a_pts then 'opponent' end;

    a_tot := jsonb_build_object(
      'points', (a_tot->>'points')::int + a_pts, 'sessions', (a_tot->>'sessions')::int + a_s,
      'prs', (a_tot->>'prs')::int + a_p, 'steps_points', (a_tot->>'steps_points')::int + a_sp,
      'weeks_won', (a_tot->>'weeks_won')::int + case when v_decided and v_winner = 'challenger' then 1 else 0 end);
    b_tot := jsonb_build_object(
      'points', (b_tot->>'points')::int + b_pts, 'sessions', (b_tot->>'sessions')::int + b_s,
      'prs', (b_tot->>'prs')::int + b_p, 'steps_points', (b_tot->>'steps_points')::int + b_sp,
      'weeks_won', (b_tot->>'weeks_won')::int + case when v_decided and v_winner = 'opponent' then 1 else 0 end);

    v_weeks := v_weeks || jsonb_build_array(jsonb_build_object(
      'n', v_n, 'from', v_from, 'to', v_to, 'decided', v_decided, 'leader', v_winner,
      'challenger', jsonb_build_object('points', a_pts, 'sessions', a_s, 'prs', a_p, 'avg_steps', a_a, 'steps_points', a_sp),
      'opponent',   jsonb_build_object('points', b_pts, 'sessions', b_s, 'prs', b_p, 'avg_steps', b_a, 'steps_points', b_sp)));
    v_from := v_from + 7;
  end loop;

  -- Whole-duel average steps per side (display only; points come from the weekly blocks).
  v_last := least(c.end_date, v_today);
  if v_last >= c.start_date then
    select dp.avg_steps into a_a from private.duel_points(c.challenger_id, c.start_date, v_last) dp;
    select dp.avg_steps into b_a from private.duel_points(c.opponent_id,   c.start_date, v_last) dp;
  else
    a_a := 0; b_a := 0;
  end if;

  return jsonb_build_object(
    'total_weeks', ceil((c.end_date - c.start_date + 1) / 7.0)::int,
    'weeks', v_weeks,
    'challenger', a_tot || jsonb_build_object('avg_steps', a_a),
    'opponent',   b_tot || jsonb_build_object('avg_steps', b_a));
end;
$$;
revoke all on function private.duel_summary(uuid) from public, anon, authenticated;

-- ── 6. finalize duels whose grace period is over; roll repeating duels forward ─────────
create or replace function private.finalize_due_duels(p_user uuid default null)
 returns integer
 language plpgsql
 security definer
 set search_path to 'public', 'pg_temp'
as $$
declare
  c       public.challenges%rowtype;
  s       jsonb;
  a_w int; b_w int; a_p int; b_p int;
  v_win   uuid;
  v_n     integer := 0;
begin
  for i in 1..200 loop
    select * into c from public.challenges
     where status = 'active'
       and opponent_id is not null
       and now() >= ((end_date + 1)::timestamp at time zone time_zone) + interval '24 hours'
       and (p_user is null or p_user in (challenger_id, opponent_id))
     order by end_date
     limit 1
     for update skip locked;
    exit when not found;

    s := private.duel_summary(c.id);
    a_w := (s->'challenger'->>'weeks_won')::int; b_w := (s->'opponent'->>'weeks_won')::int;
    a_p := (s->'challenger'->>'points')::int;    b_p := (s->'opponent'->>'points')::int;
    v_win := case when a_w > b_w then c.challenger_id
                  when b_w > a_w then c.opponent_id
                  when a_p > b_p then c.challenger_id
                  when b_p > a_p then c.opponent_id end;

    update public.challenges
       set status = 'finished', final_scores = s, finalized_at = now(), winner_id = v_win,
           challenger_value = a_p, opponent_value = b_p
     where id = c.id;

    if c.repeat_weekly then
      insert into public.challenges
        (challenger_id, opponent_id, challenge_type, challenge_name, start_date, end_date,
         status, accepted_at, repeat_weekly, time_zone)
      values
        (c.challenger_id, c.opponent_id, 'duel', c.challenge_name, c.end_date + 1, c.end_date + 7,
         'active', now(), true, c.time_zone);
    end if;
    v_n := v_n + 1;
  end loop;
  return v_n;
end;
$$;
revoke all on function private.finalize_due_duels(uuid) from public, anon, authenticated;

-- ── 7. the app's calls ─────────────────────────────────────────────────────────────────

-- Create an invite. Returns the token the inviter texts as a link. The opponent is unknown
-- until someone opens the link and accepts.
create or replace function public.create_duel(
  p_start date, p_end date, p_repeat_weekly boolean default false, p_time_zone text default null)
 returns jsonb
 language plpgsql
 security definer
 set search_path to 'public', 'pg_temp'
as $$
declare
  me      uuid := auth.uid();
  v_tz    text := 'America/Los_Angeles';
  v_today date;
  v_end   date := p_end;
  v_token text;
  v_id    uuid;
begin
  if me is null then return jsonb_build_object('error', 'not_signed_in'); end if;
  if p_time_zone is not null and exists (select 1 from pg_timezone_names where name = p_time_zone) then
    v_tz := p_time_zone;
  end if;
  v_today := (now() at time zone v_tz)::date;
  if p_start is null or p_start < v_today or p_start > v_today + 60 then
    return jsonb_build_object('error', 'bad_start');
  end if;
  if p_repeat_weekly then v_end := p_start + 6; end if;
  if v_end is null or v_end < p_start or v_end - p_start > 366 then
    return jsonb_build_object('error', 'bad_end');
  end if;
  if (select count(*) from public.challenges where challenger_id = me and status = 'invited') >= 20 then
    return jsonb_build_object('error', 'too_many_open_invites');
  end if;

  v_token := replace(gen_random_uuid()::text, '-', '') || replace(gen_random_uuid()::text, '-', '');
  insert into public.challenges
    (challenger_id, challenge_type, challenge_name, start_date, end_date, status,
     invite_token, repeat_weekly, time_zone)
  values
    (me, 'duel', case when p_repeat_weekly then 'Weekly duel' else 'Duel' end, p_start, v_end, 'invited',
     v_token, coalesce(p_repeat_weekly, false), v_tz)
  returning id into v_id;
  return jsonb_build_object('id', v_id, 'token', v_token, 'start_date', p_start, 'end_date', v_end);
end;
$$;

-- What the link shows before you answer it: who invited you and when.
create or replace function public.duel_invite_preview(p_token text)
 returns jsonb
 language plpgsql
 stable security definer
 set search_path to 'public', 'pg_temp'
as $$
declare
  me uuid := auth.uid();
  c  public.challenges%rowtype;
  v_name text;
begin
  if me is null then return jsonb_build_object('status', 'not_signed_in'); end if;
  select * into c from public.challenges where invite_token = p_token;
  if not found then return jsonb_build_object('status', 'missing'); end if;
  if c.status <> 'invited' then return jsonb_build_object('status', c.status); end if;
  select coalesce(nullif(trim(name), ''), 'A friend') into v_name from public.users where id = c.challenger_id;
  return jsonb_build_object(
    'status', c.status, 'challenger_name', coalesce(v_name, 'A friend'),
    'start_date', c.start_date, 'end_date', c.end_date, 'repeat_weekly', c.repeat_weekly,
    'is_own', c.challenger_id = me);
end;
$$;

-- Accept or decline an invite from its link.
create or replace function public.respond_to_duel(p_token text, p_accept boolean)
 returns jsonb
 language plpgsql
 security definer
 set search_path to 'public', 'pg_temp'
as $$
declare
  me uuid := auth.uid();
  c  public.challenges%rowtype;
begin
  if me is null then return jsonb_build_object('error', 'not_signed_in'); end if;
  select * into c from public.challenges where invite_token = p_token for update;
  if not found then return jsonb_build_object('error', 'missing'); end if;
  if c.status <> 'invited' then return jsonb_build_object('error', 'already_answered', 'status', c.status); end if;
  if c.challenger_id = me then return jsonb_build_object('error', 'own_invite'); end if;

  update public.challenges
     set opponent_id  = me,
         status       = case when p_accept then 'active' else 'declined' end,
         accepted_at  = case when p_accept then now() end,
         invite_token = null
   where id = c.id;
  return jsonb_build_object('id', c.id, 'status', case when p_accept then 'active' else 'declined' end);
end;
$$;

-- Remove: cancels an open invite, ends an active duel for both people, or hides a finished
-- one from your own list. Either person in the duel may do it.
create or replace function public.remove_duel(p_id uuid)
 returns jsonb
 language plpgsql
 security definer
 set search_path to 'public', 'pg_temp'
as $$
declare
  me uuid := auth.uid();
  c  public.challenges%rowtype;
begin
  if me is null then return jsonb_build_object('error', 'not_signed_in'); end if;
  select * into c from public.challenges
   where id = p_id and me in (challenger_id, opponent_id) for update;
  if not found then return jsonb_build_object('error', 'missing'); end if;

  if c.status in ('invited', 'active') then
    update public.challenges
       set status = 'cancelled', ended_by = me, repeat_weekly = false, invite_token = null,
           hidden_by = array_append(hidden_by, me)
     where id = c.id;
    return jsonb_build_object('id', c.id, 'status', 'cancelled');
  end if;

  if not (me = any(c.hidden_by)) then
    update public.challenges set hidden_by = array_append(hidden_by, me) where id = c.id;
  end if;
  return jsonb_build_object('id', c.id, 'status', c.status, 'hidden', true);
end;
$$;

-- Your duels: open invites you sent, active duels and the last 60 days of ended ones.
create or replace function public.my_duels()
 returns jsonb
 language plpgsql
 security definer
 set search_path to 'public', 'pg_temp'
as $$
declare
  me uuid := auth.uid();
  v_out jsonb;
begin
  if me is null then return '[]'::jsonb; end if;
  perform private.finalize_due_duels(me);

  select coalesce(jsonb_agg(d order by d->>'sort'), '[]'::jsonb) into v_out from (
    select jsonb_build_object(
      'id', c.id,
      'status', c.status,
      'you_are', case when c.challenger_id = me then 'challenger' else 'opponent' end,
      'start_date', c.start_date,
      'end_date', c.end_date,
      'repeat_weekly', c.repeat_weekly,
      'time_zone', c.time_zone,
      'invite_token', case when c.status = 'invited' and c.challenger_id = me then c.invite_token end,
      'winner', case when c.winner_id is null then null when c.winner_id = me then 'you' else 'them' end,
      'ended_by_you', c.ended_by = me,
      'them', case when o.id is null then null
                   else jsonb_build_object('id', o.id, 'name', coalesce(nullif(trim(o.name), ''), 'Friend'),
                                           'theme_color', o.theme_color) end,
      'summary', case when c.status in ('active', 'finished') then private.duel_summary(c.id) end,
      'sort', case c.status when 'active' then '1' when 'invited' then '2' else '3' end || c.end_date::text
    ) as d
    from public.challenges c
    left join public.users o
      on o.id = case when c.challenger_id = me then c.opponent_id else c.challenger_id end
   where me in (c.challenger_id, c.opponent_id)
     and not (me = any(c.hidden_by))
     and (c.status in ('invited', 'active')
          or coalesce(c.finalized_at, c.accepted_at, c.created_at) > now() - interval '60 days')
  ) x;
  return v_out;
end;
$$;

-- One duel's full breakdown: the scorecard, both people's names, colours and live-streak
-- inputs, the PRs inside the duel window, and which days each side trained this week.
create or replace function public.duel_scoreboard(p_id uuid)
 returns jsonb
 language plpgsql
 security definer
 set search_path to 'public', 'pg_temp'
as $$
declare
  me      uuid := auth.uid();
  c       public.challenges%rowtype;
  v_today date;
  v_wk_from date;
  v_wk_to   date;
  v_last    date;
begin
  if me is null then return jsonb_build_object('error', 'not_signed_in'); end if;
  perform private.finalize_due_duels(me);
  select * into c from public.challenges where id = p_id and me in (challenger_id, opponent_id);
  if not found then return jsonb_build_object('error', 'missing'); end if;
  if c.opponent_id is null or c.status not in ('active', 'finished') then
    return jsonb_build_object('error', 'not_started', 'status', c.status);
  end if;

  v_today := (now() at time zone c.time_zone)::date;
  v_last  := least(c.end_date, v_today);
  -- The 7-day block holding today, or the duel's last block once it is over.
  v_wk_from := c.start_date + (((v_last - c.start_date) / 7) * 7);
  v_wk_to   := least(v_wk_from + 6, c.end_date);

  return jsonb_build_object(
    'id', c.id, 'status', c.status, 'start_date', c.start_date, 'end_date', c.end_date,
    'repeat_weekly', c.repeat_weekly, 'time_zone', c.time_zone, 'today', v_today,
    'you_are', case when c.challenger_id = me then 'challenger' else 'opponent' end,
    'winner', case when c.winner_id is null then null when c.winner_id = me then 'you' else 'them' end,
    'summary', private.duel_summary(c.id),
    'people', (select jsonb_object_agg(
                 case when u.id = c.challenger_id then 'challenger' else 'opponent' end,
                 jsonb_build_object('id', u.id, 'name', coalesce(nullif(trim(u.name), ''), 'Friend'),
                                    'theme_color', u.theme_color,
                                    'streak', (select jsonb_build_object('current_streak_days', st.current_streak_days,
                                                                         'last_session_date', st.last_session_date)
                                                 from public.streaks st where st.user_id = u.id)))
                 from public.users u where u.id in (c.challenger_id, c.opponent_id)),
    'week', jsonb_build_object('from', v_wk_from, 'to', v_wk_to),
    'days', (select coalesce(jsonb_agg(distinct jsonb_build_object(
                      'date', ws.session_date,
                      'side', case when ws.user_id = c.challenger_id then 'challenger' else 'opponent' end)), '[]'::jsonb)
               from public.workout_sessions ws
              where ws.user_id in (c.challenger_id, c.opponent_id)
                and ws.completed = true
                and coalesce(ws.session_type, 'strength') not in ('skipped', 'abandoned')
                and ws.session_date between v_wk_from and v_wk_to),
    'prs', (select coalesce(jsonb_agg(x order by x->>'achieved_date' desc), '[]'::jsonb) from (
              select jsonb_build_object(
                       'side', case when pr.user_id = c.challenger_id then 'challenger' else 'opponent' end,
                       'exercise_name', pr.exercise_name,
                       'best_estimated_1rm_lbs', pr.best_estimated_1rm_lbs,
                       'achieved_date', pr.achieved_date) as x
                from public.personal_records pr
               where pr.user_id in (c.challenger_id, c.opponent_id)
                 and pr.achieved_date between c.start_date and v_last
               order by pr.achieved_date desc
               limit 20) p));
end;
$$;

revoke all on function public.create_duel(date, date, boolean, text) from public, anon;
revoke all on function public.duel_invite_preview(text)              from public, anon;
revoke all on function public.respond_to_duel(text, boolean)         from public, anon;
revoke all on function public.remove_duel(uuid)                      from public, anon;
revoke all on function public.my_duels()                             from public, anon;
revoke all on function public.duel_scoreboard(uuid)                  from public, anon;
grant execute on function public.create_duel(date, date, boolean, text) to authenticated;
grant execute on function public.duel_invite_preview(text)              to authenticated;
grant execute on function public.respond_to_duel(text, boolean)         to authenticated;
grant execute on function public.remove_duel(uuid)                      to authenticated;
grant execute on function public.my_duels()                             to authenticated;
grant execute on function public.duel_scoreboard(uuid)                  to authenticated;

-- ── 8. existing partner pairs keep their weekly duel ───────────────────────────────────
insert into public.challenges
  (challenger_id, opponent_id, challenge_type, challenge_name, start_date, end_date,
   status, accepted_at, repeat_weekly, time_zone)
select u.id, u.partner_id, 'duel', 'Weekly duel',
       date_trunc('week', (now() at time zone 'America/Los_Angeles')::date::timestamp)::date,
       date_trunc('week', (now() at time zone 'America/Los_Angeles')::date::timestamp)::date + 6,
       'active', now(), true, 'America/Los_Angeles'
  from public.users u
  join public.users p on p.id = u.partner_id and p.partner_id = u.id
 where u.id < u.partner_id
   and not exists (
         select 1 from public.challenges c
          where c.status in ('invited', 'active') and c.repeat_weekly
            and ((c.challenger_id = u.id and c.opponent_id = u.partner_id)
              or (c.challenger_id = u.partner_id and c.opponent_id = u.id)));

-- ── 9. the sweep runs on its own too ───────────────────────────────────────────────────
select cron.unschedule(jobid) from cron.job where jobname = 'tandem-finalize-duels';
select cron.schedule('tandem-finalize-duels', '*/15 * * * *', 'select private.finalize_due_duels()');

-- VERIFY (read-only):
-- select status, repeat_weekly, start_date, end_date from public.challenges;   -- one active weekly row per mutual pair
-- select user_id, sessions_completed, prs_earned, avg_steps, total_points from public.competition_leaderboard;
-- select jobname, schedule from cron.job where jobname = 'tandem-finalize-duels';
