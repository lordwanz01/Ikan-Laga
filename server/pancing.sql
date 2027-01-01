-- Pesta Memancing (v11/pesta.js, v11/pancing.js): when it is open, and the heaviest fish of each player. Run after pvp.sql.
create table public.ikan_kail_cfg (one boolean primary key default true check (one), opens timestamptz, closes timestamptz);
insert into public.ikan_kail_cfg default values;
create table public.ikan_kail (
  user_id uuid primary key references public.ikan_players on delete cascade,
  fish smallint not null, g numeric(5,2) not null, cm numeric(4,1) not null,
  trial boolean not null default false, -- the owner trying it out while it is closed
  at timestamptz not null default now()
);
-- The fish by their number in kailFish: rank (0 Common to 5 Mythic), lightest and heaviest. Written by work/kail/jana.py.
create table public.ikan_kail_fish (i smallint primary key, rank smallint not null, lo numeric not null, hi numeric not null);
-- FISH
insert into public.ikan_kail_fish (i, rank, lo, hi) values (0,0,1,2.4), (1,0,1,2.4), (2,0,1,2.4), (3,0,1,2.4), (4,1,2.5,3.9), (5,1,2.5,3.9), (6,1,2.5,3.9), (7,1,2.5,3.9), (8,1,2.5,3.9), (9,2,4,5.9), (10,2,4,5.9), (11,2,4,5.9), (12,2,4,5.9), (13,2,4,5.9), (14,2,4,5.9), (15,2,4,5.9), (16,2,4,5.9), (17,2,4,5.9), (18,0,1,2.4), (19,0,1,2.4), (20,0,1,2.4), (21,0,1,2.4), (22,1,2.5,3.9), (23,1,2.5,3.9), (24,1,2.5,3.9), (25,1,2.5,3.9), (26,2,4,5.9), (27,2,4,5.9), (28,2,4,5.9), (29,2,4,5.9), (30,2,4,5.9), (31,2,4,5.9), (32,2,4,5.9), (33,2,4,5.9), (34,3,6,8.9), (35,3,6,8.9), (36,3,6,8.9), (37,3,6,8.9), (38,3,6,8.9), (39,3,6,8.9), (40,3,6,8.9), (41,3,6,8.9), (42,0,1,2.4), (43,0,1,2.4), (44,0,1,2.4), (45,0,1,2.4), (46,1,2.5,3.9), (47,1,2.5,3.9), (48,1,2.5,3.9), (49,1,2.5,3.9), (50,2,4,5.9), (51,2,4,5.9), (52,2,4,5.9), (53,2,4,5.9), (54,2,4,5.9), (55,2,4,5.9), (56,2,4,5.9), (57,2,4,5.9), (58,3,6,8.9), (59,3,6,8.9), (60,3,6,8.9), (61,3,6,8.9), (62,3,6,8.9), (63,3,6,8.9), (64,3,6,8.9), (65,3,6,8.9), (66,4,9,12.9), (67,4,9,12.9), (68,4,9,12.9), (69,4,9,12.9), (70,4,9,12.9), (71,4,9,12.9), (72,4,9,12.9), (73,4,9,12.9), (74,4,9,12.9), (75,5,13,20), (76,5,13,20), (77,5,13,20), (78,5,13,20), (79,5,13,20);
-- END FISH
create index ikan_kail_g on public.ikan_kail (g desc, at);
alter table public.ikan_kail_cfg enable row level security;
alter table public.ikan_kail enable row level security;
alter table public.ikan_kail_fish enable row level security;
revoke all on public.ikan_kail_cfg, public.ikan_kail, public.ikan_kail_fish from public, anon, authenticated;

create function public.ikan_h_kail_on() returns boolean language sql stable set search_path = '' as $$
  select coalesce(opens <= now() and now() < closes, false) from public.ikan_kail_cfg $$;

-- Games left open since before the list of fish was final ask for ikan_kail_info and hear that it is closed, until they are loaded again.
create function public.ikan_kail_info() returns jsonb language sql stable set search_path = '' as $$ select '{"open":false}'::jsonb $$;

create function public.ikan_kail_now() returns jsonb language plpgsql security definer set search_path = '' as $$
declare p public.ikan_players := public.ikan_h_me(); c public.ikan_kail_cfg; live boolean := public.ikan_h_kail_on(); testing boolean; done boolean;
begin
  select * into c from public.ikan_kail_cfg; done := coalesce(now() >= c.closes, false); testing := not live and not done and public.ikan_h_admin(p.user_id);
  if not (live or done or testing) then return '{"open":false}'; end if;
  return (with b as (select row_number() over (order by k.g desc, k.at) n, k.*, q.name, q.tag from public.ikan_kail k join public.ikan_players q using (user_id) where not q.banned and k.trial = testing)
    select jsonb_build_object('open', live, 'over', done, 'trial', testing, 'left', case when live then ceil(extract(epoch from c.closes - now())) end,
      'count', (select count(*) from b),
      'mine', (select jsonb_build_object('n', n, 'fish', fish, 'g', g) from b where user_id = p.user_id),
      'board', (select coalesce(jsonb_agg(jsonb_build_object('n', n, 'name', name, 'tag', tag, 'fish', fish, 'g', g, 'me', user_id = p.user_id) order by n), '[]') from b where n <= 10)));
end $$;

-- A catch that may count: a new heaviest one, or a Legendary or Mythic for everybody to hear, or the first Epic of its kind for the chat. Weights are held within what the game can make.
create function public.ikan_kail_catch(p_fish int, p_g numeric, p_cm numeric) returns jsonb language plpgsql security definer set search_path = '' as $$
declare p public.ikan_players := public.ikan_h_me(); live boolean := public.ikan_h_kail_on(); v numeric; r int; f public.ikan_kail_fish;
begin
  if not live and (not public.ikan_h_admin(p.user_id) or (select now() >= closes from public.ikan_kail_cfg)) then return '{"closed":true}'; end if;
  if p.banned or p_fish is null or p_g is null or p_cm is null or p_cm not between 3 and 13 then return '{}'; end if;
  select * into f from public.ikan_kail_fish where i = p_fish;
  if not found or p_g < f.lo - .01 or p_g > f.hi + .01 then return '{}'; end if;
  v := round(p_g, 2); r := case when f.rank > 2 then f.rank - 1 else 0 end; -- as the feed counts: 2 Epic, 3 Legendary, 4 Mythic
  insert into public.ikan_kail as k (user_id, fish, g, cm, trial) values (p.user_id, p_fish, v, round(p_cm, 1), not live)
    on conflict (user_id) do update set fish = excluded.fish, g = excluded.g, cm = excluded.cm, trial = excluded.trial, at = now() where excluded.g > k.g or k.trial <> excluded.trial;
  if live and r > 0 then
    perform 1 from public.ikan_players where user_id = p.user_id for update;
    -- An Epic is told once for each kind, and only in the chat (the banner is for Legendary and Mythic, `big` in online.js).
    if not (r = 2 and exists (select 1 from public.ikan_feed where user_id = p.user_id and how = 'pancing' and fish = 130 + p_fish))
       and (select count(*) from public.ikan_feed where user_id = p.user_id and kind = 'find' and (rank in (3, 4)) = (r > 2) and at > now() - interval '1 hour') < (case when r > 2 then 8 else 6 end) then
      insert into public.ikan_feed (kind, user_id, fish, rank, how) values ('find', p.user_id, 130 + p_fish, r, 'pancing'); end if;
  end if;
  return jsonb_build_object('n', (select count(*) + 1 from public.ikan_kail k join public.ikan_players q using (user_id), (select g, at from public.ikan_kail where user_id = p.user_id) m
    where not q.banned and k.trial = not live and (k.g > m.g or (k.g = m.g and k.at < m.at))));
end $$;

revoke execute on function public.ikan_h_kail_on(), public.ikan_kail_info(), public.ikan_kail_now(), public.ikan_kail_catch(int, numeric, numeric) from public, anon, authenticated;
grant execute on function public.ikan_kail_info(), public.ikan_kail_now(), public.ikan_kail_catch(int, numeric, numeric) to authenticated;

-- To open for two weeks:   delete from ikan_kail; update ikan_kail_cfg set opens = now(), closes = '2027-01-14 23:59+08';
-- To close at once:        update ikan_kail_cfg set closes = now();

-- 1 January 2027: every Mythic caught has a number of its own kind (No. 1 is the first player who landed it), once for each player and kind. Told with its number, once.
create table if not exists public.ikan_kail_myth (fish smallint not null references public.ikan_kail_fish (i), no int not null check (no > 0), user_id uuid references public.ikan_players on delete set null, at timestamptz not null default now(), primary key (fish, no), unique (user_id, fish));
alter table public.ikan_kail_myth enable row level security;
revoke all on public.ikan_kail_myth from public, anon, authenticated;
create or replace function public.ikan_kail_catch(p_fish integer, p_g numeric, p_cm numeric) returns jsonb language plpgsql security definer set search_path = '' as $$
declare p public.ikan_players := public.ikan_h_me(); live boolean := public.ikan_h_kail_on(); v numeric; r int; f public.ikan_kail_fish; num int; fresh boolean := false;
begin
  if not live and (not public.ikan_h_admin(p.user_id) or (select now() >= closes from public.ikan_kail_cfg)) then return '{"closed":true}'; end if;
  if p.banned or p_fish is null or p_g is null or p_cm is null or p_cm not between 3 and 13 then return '{}'; end if;
  select * into f from public.ikan_kail_fish where i = p_fish;
  if not found or p_g < f.lo - .01 or p_g > f.hi + .01 then return '{}'; end if;
  v := round(p_g, 2); r := case when f.rank > 2 then f.rank - 1 else 0 end; -- as the feed counts: 2 Epic, 3 Legendary, 4 Mythic
  insert into public.ikan_kail as k (user_id, fish, g, cm, trial) values (p.user_id, p_fish, v, round(p_cm, 1), not live)
    on conflict (user_id) do update set fish = excluded.fish, g = excluded.g, cm = excluded.cm, trial = excluded.trial, at = now() where excluded.g > k.g or k.trial <> excluded.trial;
  if live and r > 0 then
    perform 1 from public.ikan_players where user_id = p.user_id for update;
    if r = 4 then
      select no into num from public.ikan_kail_myth where user_id = p.user_id and fish = p_fish;
      if num is null then
        perform pg_advisory_xact_lock(770127, p_fish);
        insert into public.ikan_kail_myth (fish, no, user_id) select p_fish, coalesce(max(no), 0) + 1, p.user_id from public.ikan_kail_myth where fish = p_fish returning no into num;
        fresh := true;
      end if;
    end if;
    -- An Epic is told once for each kind, and only in the chat (the banner is for Legendary and Mythic, `big` in online.js). A Mythic is told when it gets its number.
    if not (r = 2 and exists (select 1 from public.ikan_feed where user_id = p.user_id and how = 'pancing' and fish = 130 + p_fish)) and (r <> 4 or fresh)
       and (r = 4 or (select count(*) from public.ikan_feed where user_id = p.user_id and kind = 'find' and (rank in (3, 4)) = (r > 2) and at > now() - interval '1 hour') < (case when r > 2 then 8 else 6 end)) then
      insert into public.ikan_feed (kind, user_id, fish, rank, how, body) values ('find', p.user_id, 130 + p_fish, r, 'pancing', num::text); end if;
  end if;
  return jsonb_strip_nulls(jsonb_build_object('no', num, 'n', (select count(*) + 1 from public.ikan_kail k join public.ikan_players q using (user_id), (select g, at from public.ikan_kail where user_id = p.user_id) m
    where not q.banned and k.trial = not live and (k.g > m.g or (k.g = m.g and k.at < m.at)))));
end $$;
-- The Mythic numbers stand among the numbered fish on a player's card.
do $do$ declare d text := pg_get_functiondef('public.ikan_h_profile(bigint)'::regprocedure); a text := '(select jsonb_agg(jsonb_build_array(n.fish, n.no, s.total) order by n.at) from public.ikan_numbered n join public.ikan_series s using (fish) where n.user_id = p.user_id)';
begin if position('ikan_kail_myth' in d) = 0 then if position(a in d) = 0 then raise exception 'profile changed'; end if;
  execute replace(d, a, '(select jsonb_agg(z.j order by z.at) from (select jsonb_build_array(n.fish, n.no, s.total) j, n.at from public.ikan_numbered n join public.ikan_series s using (fish) where n.user_id = p.user_id union all select jsonb_build_array(130 + y.fish, y.no, null), y.at from public.ikan_kail_myth y where y.user_id = p.user_id) z)'); end if; end $do$;
