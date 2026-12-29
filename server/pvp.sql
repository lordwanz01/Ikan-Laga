-- Arena: matches against copies of other players' fish. Run after support.sql and gifts.sql.
-- The phone plays the match and tells how it ended; the server picks the opponent, allows five a day, counts points, ranks, the weekly board and the prizes.
-- Times are Malaysian. A week starts on Monday; a season is two months (Jan-Feb, Mar-Apr, ...).
create table public.ikan_pvp (
  user_id uuid primary key references public.ikan_players on delete cascade,
  points int not null default 0 check (points >= 0),
  best smallint not null default 0,      -- the highest rank ever reached; each pays once
  shield smallint not null default 0,
  day date, used smallint not null default 0,
  season int not null,
  wins int not null default 0, losses int not null default 0,
  look smallint, hp smallint, atk smallint, fish text, sent timestamptz -- the copy others meet
);
create index ikan_pvp_power on public.ikan_pvp ((hp + atk)) where look is not null;
create table public.ikan_pvp_fights (
  id bigint generated always as identity primary key,
  user_id uuid not null references public.ikan_players on delete cascade,
  foe uuid references public.ikan_players on delete set null,
  bot boolean not null, gap smallint not null,
  at timestamptz not null default now(),
  won boolean, delta smallint
);
create index ikan_pvp_fights_user on public.ikan_pvp_fights (user_id, id desc);
create table public.ikan_pvp_week (
  week date not null, user_id uuid not null references public.ikan_players on delete cascade,
  points int not null default 0, fights smallint not null default 0, at timestamptz not null default now(), place smallint,
  primary key (week, user_id)
);
create index ikan_pvp_week_board on public.ikan_pvp_week (week, points desc, at);
-- Coins the game still has to put into the save; the save remembers the last id it added (user.pvpPaid).
create table public.ikan_pvp_pay (
  id bigint generated always as identity primary key,
  user_id uuid not null references public.ikan_players on delete cascade,
  kind text not null, n smallint not null, coins int not null, week date, at timestamptz not null default now(),
  unique (user_id, kind, n, week)
);
create unique index ikan_pvp_pay_rank on public.ikan_pvp_pay (user_id, n) where kind = 'rank';
alter table public.ikan_pvp enable row level security;
alter table public.ikan_pvp_fights enable row level security;
alter table public.ikan_pvp_week enable row level security;
alter table public.ikan_pvp_pay enable row level security;
revoke all on public.ikan_pvp, public.ikan_pvp_fights, public.ikan_pvp_week, public.ikan_pvp_pay from public, anon, authenticated;

-- Closed until the owner opens it: update public.ikan_cfg set pvp = true. The owner may play before that. The phone learns it from ikan_daily_info.
alter table public.ikan_cfg add column pvp boolean not null default false;
create function public.ikan_h_pvp_open(u uuid) returns boolean language sql stable set search_path = '' as $$ select pvp or public.ikan_h_admin(u) from public.ikan_cfg $$;

create function public.ikan_h_today() returns date language sql stable set search_path = '' as $$ select (now() at time zone 'Asia/Kuala_Lumpur')::date $$;
-- The same steps as RANKS in v11/pvp.js.
create function public.ikan_h_rank(p int) returns int language sql immutable set search_path = '' as $$
  select case when p >= 1500 then 5 when p >= 1000 then 4 when p >= 600 then 3 when p >= 300 then 2 when p >= 100 then 1 else 0 end $$;
create function public.ikan_h_step(r int) returns int language sql immutable set search_path = '' as $$ select (array[0, 100, 300, 600, 1000, 1500])[greatest(0, least(5, r)) + 1] $$;
create function public.ikan_h_season() returns int language sql stable set search_path = '' as $$
  select (extract(year from public.ikan_h_today())::int * 12 + extract(month from public.ikan_h_today())::int - 1) / 2 $$;

-- My row, brought up to today: a new day gives five matches, a new season costs one rank.
create function public.ikan_h_pvp(u uuid) returns public.ikan_pvp language plpgsql set search_path = '' as $$
declare m public.ikan_pvp; s int := public.ikan_h_season(); t date := public.ikan_h_today();
begin
  insert into public.ikan_pvp (user_id, season) values (u, s) on conflict do nothing;
  select * into m from public.ikan_pvp where user_id = u for update;
  if m.season <> s then m.points := public.ikan_h_step(public.ikan_h_rank(m.points) - 1); m.shield := 0; m.season := s; end if;
  if m.day is distinct from t then m.day := t; m.used := 0; end if;
  update public.ikan_pvp set points = m.points, shield = m.shield, season = m.season, day = m.day, used = m.used where user_id = u;
  return m;
end $$;

-- Keep the copy of my fish that others meet. Numbers are held within what the game can make.
create function public.ikan_h_pvp_fish(u uuid, f jsonb) returns void language plpgsql set search_path = '' as $$
begin
  if jsonb_typeof(f) is distinct from 'object' then return; end if;
  update public.ikan_pvp set look = greatest(0, least(999, (f ->> 'look')::numeric::int)), hp = greatest(30, least(100, (f ->> 'hpG')::numeric::int)), atk = greatest(30, least(100, (f ->> 'atkG')::numeric::int)),
    fish = nullif(left(regexp_replace(coalesce(f ->> 'name', ''), '[^[:alnum:] ._-]', '', 'g'), 24), ''), sent = now() where user_id = u;
exception when others then return;
end $$;

-- Prizes of the week that ended: ten matches at least, the first ten places.
create function public.ikan_h_pvp_prize(u uuid) returns void language plpgsql set search_path = '' as $$
declare w date := date_trunc('week', public.ikan_h_today())::date - 7; r public.ikan_pvp_week; n int;
begin
  select * into r from public.ikan_pvp_week where week = w and user_id = u for update;
  if not found or r.place is not null then return; end if;
  select count(*) + 1 into n from public.ikan_pvp_week x join public.ikan_players p using (user_id) where x.week = w and x.fights >= 10 and not p.banned and (x.points > r.points or (x.points = r.points and x.at < r.at));
  if r.fights < 10 then n := 0; end if;
  update public.ikan_pvp_week set place = least(n, 9999) where week = w and user_id = u;
  if n between 1 and 10 then
    insert into public.ikan_pvp_pay (user_id, kind, n, coins, week) values (u, 'week', n, (case n when 1 then 1500 when 2 then 1000 when 3 then 600 else 250 end), w) on conflict do nothing;
  end if;
end $$;

create function public.ikan_h_pvp_view(u uuid) returns jsonb language sql stable set search_path = '' as $$
  with w as (select date_trunc('week', public.ikan_h_today())::date d),
  b as (select row_number() over (order by x.points desc, x.at) n, x.user_id, x.points, x.fights from public.ikan_pvp_week x join public.ikan_players p using (user_id), w where x.week = w.d and x.points > 0 and not p.banned order by x.points desc, x.at limit 100)
  select jsonb_build_object('points', m.points, 'best', m.best, 'shield', m.shield, 'left', 5 - m.used, 'wins', m.wins, 'losses', m.losses,
    'week', coalesce((select jsonb_build_object('points', x.points, 'fights', x.fights) from public.ikan_pvp_week x, w where x.week = w.d and x.user_id = u), '{"points":0,"fights":0}'),
    'place', (select n from b where user_id = u),
    'ends', extract(epoch from ((select d from w) + 7)::timestamp - (now() at time zone 'Asia/Kuala_Lumpur'))::int,
    'day', extract(epoch from (public.ikan_h_today() + 1)::timestamp - (now() at time zone 'Asia/Kuala_Lumpur'))::int,
    'board', (select coalesce(jsonb_agg(jsonb_build_object('n', b.n, 'name', p.name, 'tag', p.tag, 'points', b.points, 'rank', public.ikan_h_rank(o.points), 'look', o.look, 'me', b.user_id = u) order by b.n), '[]')
      from b join public.ikan_players p using (user_id) left join public.ikan_pvp o using (user_id) where b.n <= 10),
    'pays', (select coalesce(jsonb_agg(jsonb_build_object('id', id, 'kind', kind, 'n', n, 'coins', coins) order by id), '[]') from (select * from public.ikan_pvp_pay where user_id = u order by id desc limit 20) q))
  from public.ikan_pvp m where m.user_id = u $$;

-- A match that never got its end counts as lost. My points change here and nowhere else.
create function public.ikan_h_pvp_close(m public.ikan_pvp, f public.ikan_pvp_fights, p_won boolean) returns void language plpgsql set search_path = '' as $$
declare r int := public.ikan_h_rank(m.points); d int; q int; s int := m.shield; k int; w date := date_trunc('week', public.ikan_h_today())::date;
begin
  if p_won then
    d := case when f.gap > 2 then 25 when f.gap < -2 then 15 else 20 end; if f.bot then d := d / 2; end if;
    q := m.points + d; k := public.ikan_h_rank(q);
    if k > r and k >= 3 then s := 3; end if;
    if k > m.best then
      insert into public.ikan_pvp_pay (user_id, kind, n, coins) values (m.user_id, 'rank', k, (array[150, 300, 600, 1000, 2000])[k]) on conflict do nothing;
      if k >= 3 then insert into public.ikan_feed (kind, user_id, fish, rank, how) values ('find', m.user_id, k, 0, 'rank'); end if;
    end if;
  else
    d := case when f.bot then -5 else -10 end; q := greatest(0, m.points + d);
    if q < public.ikan_h_step(r) then
      if r < 3 then q := public.ikan_h_step(r);                    -- the first three ranks are never lost
      elsif s > 0 then s := s - 1; q := public.ikan_h_step(r); end if; -- above them three losses are forgiven
    end if;
  end if;
  update public.ikan_pvp set points = q, shield = s, best = greatest(best, public.ikan_h_rank(q)), wins = wins + (p_won)::int, losses = losses + (not p_won)::int where user_id = m.user_id;
  update public.ikan_pvp_fights set won = p_won, delta = q - m.points where id = f.id;
  insert into public.ikan_pvp_week (week, user_id, points, fights) values (w, m.user_id, greatest(0, d), 1)
    on conflict (week, user_id) do update set points = public.ikan_pvp_week.points + excluded.points, fights = public.ikan_pvp_week.fights + 1, at = case when excluded.points > 0 then now() else public.ikan_pvp_week.at end;
end $$;
create function public.ikan_h_pvp_late(u uuid, p_all boolean) returns void language plpgsql set search_path = '' as $$
declare f public.ikan_pvp_fights; m public.ikan_pvp;
begin
  for f in select * from public.ikan_pvp_fights where user_id = u and won is null and (p_all or at < now() - interval '5 minutes') order by id loop
    select * into m from public.ikan_pvp where user_id = u; perform public.ikan_h_pvp_close(m, f, false);
  end loop;
end $$;

create function public.ikan_pvp_info(p_fish jsonb default null) returns jsonb language plpgsql security definer set search_path = '' as $$
declare p public.ikan_players := public.ikan_h_me();
begin
  if not public.ikan_h_pvp_open(p.user_id) then raise exception using errcode = 'P0001', message = 'Arena belum dibuka.'; end if;
  perform public.ikan_h_pvp(p.user_id); perform public.ikan_h_pvp_fish(p.user_id, p_fish);
  perform public.ikan_h_pvp_late(p.user_id, false); perform public.ikan_h_pvp_prize(p.user_id);
  return public.ikan_h_pvp_view(p.user_id);
end $$;

-- An opponent: another player's fish within 5 of mine, else within 10, not one of my last three; else the computer.
create function public.ikan_pvp_find(p_fish jsonb) returns jsonb language plpgsql security definer set search_path = '' as $$
declare p public.ikan_players := public.ikan_h_me(); m public.ikan_pvp; f record; i bigint; mine numeric; g int;
begin
  if not public.ikan_h_pvp_open(p.user_id) then return jsonb_build_object('error', 'Arena belum dibuka.'); end if;
  if p.banned then return jsonb_build_object('error', 'Akaun ini disekat.'); end if;
  perform public.ikan_h_pvp(p.user_id); perform public.ikan_h_pvp_fish(p.user_id, p_fish); perform public.ikan_h_pvp_late(p.user_id, true); perform public.ikan_h_pvp_prize(p.user_id);
  select * into m from public.ikan_pvp where user_id = p.user_id;
  if m.look is null then return jsonb_build_object('error', 'Pilih ikan dewasa dahulu.'); end if;
  if m.used >= 5 then return jsonb_build_object('error', 'Lawan hari ini dah habis. Datang esok!'); end if;
  mine := (m.hp + m.atk) / 2.0;
  select x.*, w.name as who, w.tag as wtag, (x.hp + x.atk) / 2.0 - mine as d into f from public.ikan_pvp x join public.ikan_players w using (user_id)
    where x.user_id <> p.user_id and x.look is not null and not w.banned and x.sent > now() - interval '30 days' and x.hp + x.atk between 2 * mine - 20 and 2 * mine + 20
      and x.user_id not in (select foe from (select foe from public.ikan_pvp_fights where user_id = p.user_id order by id desc limit 3) l where foe is not null)
    order by abs((x.hp + x.atk) / 2.0 - mine) > 5, abs(public.ikan_h_rank(x.points) - public.ikan_h_rank(m.points)) > 1, random() limit 1;
  update public.ikan_pvp set used = used + 1 where user_id = p.user_id;
  if found and f.user_id is not null then
    insert into public.ikan_pvp_fights (user_id, foe, bot, gap) values (p.user_id, f.user_id, false, round(f.d)) returning id into i;
    return jsonb_build_object('id', i, 'bot', false, 'name', f.who, 'tag', f.wtag, 'rank', public.ikan_h_rank(f.points), 'points', f.points, 'look', f.look, 'fish', f.fish, 'hpG', f.hp, 'atkG', f.atk, 'left', 4 - m.used, 'mine', m.points);
  end if;
  g := floor(random() * 9)::int - 4;
  insert into public.ikan_pvp_fights (user_id, bot, gap) values (p.user_id, true, g) returning id into i;
  return jsonb_build_object('id', i, 'bot', true, 'rank', public.ikan_h_rank(m.points), 'points', m.points, 'hpG', greatest(30, least(100, round(mine + g))), 'atkG', greatest(30, least(100, round(mine + g))), 'left', 4 - m.used, 'mine', m.points);
end $$;

create function public.ikan_pvp_end(p_id bigint, p_won boolean) returns jsonb language plpgsql security definer set search_path = '' as $$
declare p public.ikan_players := public.ikan_h_me(); m public.ikan_pvp; f public.ikan_pvp_fights; a public.ikan_pvp;
begin
  m := public.ikan_h_pvp(p.user_id);
  select * into f from public.ikan_pvp_fights where id = p_id and user_id = p.user_id for update;
  if not found then return jsonb_build_object('error', 'Laga tidak dijumpai.'); end if;
  if f.won is null then
    -- No match can be won in a few seconds, and none lasts five minutes.
    perform public.ikan_h_pvp_close(m, f, coalesce(p_won, false) and now() between f.at + interval '8 seconds' and f.at + interval '5 minutes');
    select * into f from public.ikan_pvp_fights where id = p_id;
  end if;
  select * into a from public.ikan_pvp where user_id = p.user_id;
  return public.ikan_h_pvp_view(p.user_id) || jsonb_build_object('won', f.won, 'delta', f.delta, 'was', a.points - f.delta, 'bot', f.bot);
end $$;

-- The rank goes with the name in the talk (r), from Gangsa up.
create or replace function public.ikan_h_row(f public.ikan_feed, p public.ikan_players) returns jsonb language sql stable set search_path = '' as $$
  select jsonb_strip_nulls(jsonb_build_object('id', f.id, 'kind', f.kind, 'name', p.name, 'tag', p.tag, 'body', f.body, 'fish', f.fish,
    'rank', f.rank, 'how', f.how, 'at', (extract(epoch from f.at) * 1000)::bigint,
    'owner', case when public.ikan_h_admin(p.user_id) then true end,
    'r', (select nullif(public.ikan_h_rank(v.points), 0) from public.ikan_pvp v where v.user_id = p.user_id),
    'sup', case when p.user_id is not null then nullif(public.ikan_h_level(p.user_id), 0) end)) $$;

create or replace function public.ikan_daily_info() returns jsonb language plpgsql security definer set search_path = '' as $$
declare p public.ikan_players := public.ikan_h_me();
begin
  return public.ikan_h_daily(p.user_id) || jsonb_build_object('pvp', public.ikan_h_pvp_open(p.user_id), 'gifts', (select coalesce(jsonb_agg(jsonb_build_object('id', id, 'coins', coins, 'note', note) order by id), '[]')
    from public.ikan_gifts where at > p.created_at));
end $$;

revoke execute on function public.ikan_h_pvp_open(uuid), public.ikan_h_today(), public.ikan_h_rank(int), public.ikan_h_step(int), public.ikan_h_season(), public.ikan_h_pvp(uuid), public.ikan_h_pvp_fish(uuid, jsonb), public.ikan_h_pvp_prize(uuid), public.ikan_h_pvp_view(uuid),
  public.ikan_h_pvp_close(public.ikan_pvp, public.ikan_pvp_fights, boolean), public.ikan_h_pvp_late(uuid, boolean), public.ikan_pvp_info(jsonb), public.ikan_pvp_find(jsonb), public.ikan_pvp_end(bigint, boolean) from public, anon, authenticated;
grant execute on function public.ikan_pvp_info(jsonb), public.ikan_pvp_find(jsonb), public.ikan_pvp_end(bigint, boolean) to authenticated;
