-- Pesta Memancing (v11/pesta.js, v11/pancing.js): when it is open, and the heaviest fish of each player. Run after pvp.sql.
create table public.ikan_kail_cfg (one boolean primary key default true check (one), opens timestamptz, closes timestamptz);
insert into public.ikan_kail_cfg default values;
create table public.ikan_kail (
  user_id uuid primary key references public.ikan_players on delete cascade,
  fish smallint not null, g numeric(5,2) not null, cm numeric(4,1) not null,
  trial boolean not null default false, -- the owner trying it out while it is closed
  at timestamptz not null default now()
);
create index ikan_kail_g on public.ikan_kail (g desc, at);
alter table public.ikan_kail_cfg enable row level security;
alter table public.ikan_kail enable row level security;
revoke all on public.ikan_kail_cfg, public.ikan_kail from public, anon, authenticated;

create function public.ikan_h_kail_on() returns boolean language sql stable set search_path = '' as $$
  select coalesce(opens <= now() and now() < closes, false) from public.ikan_kail_cfg $$;

create function public.ikan_kail_info() returns jsonb language plpgsql security definer set search_path = '' as $$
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

-- A catch that may count: a new heaviest one, or a Legendary or Mythic for everybody to hear. Weights are held within what the game can make.
create function public.ikan_kail_catch(p_fish int, p_g numeric, p_cm numeric) returns jsonb language plpgsql security definer set search_path = '' as $$
declare p public.ikan_players := public.ikan_h_me(); live boolean := public.ikan_h_kail_on(); v numeric; r int;
  lo numeric[] := array[1.6,1.6,1.5,1.7,1.8,1.8,2,2,1.8,1.8,2,2,2.2,2.2,2.4,2.4,2,2.2,2.4,2.6,2.6,2.8,2.8,3.2];
  hi numeric[] := array[4.8,4.6,4.6,5,5.4,5.4,6,6,5,5.2,5.8,5.8,6.4,6.4,7,7,5.6,6.2,6.8,7.4,7.4,8.2,8.2,10.5];
begin
  if not live and (not public.ikan_h_admin(p.user_id) or (select now() >= closes from public.ikan_kail_cfg)) then return '{"closed":true}'; end if;
  if p.banned or p_fish is null or p_fish not between 0 and 23 or p_g is null or p_cm is null or p_cm not between 3 and 13 then return '{}'; end if;
  if p_g < lo[p_fish + 1] - .01 or p_g > hi[p_fish + 1] + .01 then return '{}'; end if;
  v := round(p_g, 2); r := case when p_fish = 23 then 4 when p_fish in (21, 22) then 3 else 0 end;
  insert into public.ikan_kail as k (user_id, fish, g, cm, trial) values (p.user_id, p_fish, v, round(p_cm, 1), not live)
    on conflict (user_id) do update set fish = excluded.fish, g = excluded.g, cm = excluded.cm, trial = excluded.trial, at = now() where excluded.g > k.g or k.trial <> excluded.trial;
  if live and r > 0 then
    perform 1 from public.ikan_players where user_id = p.user_id for update;
    if (select count(*) from public.ikan_feed where user_id = p.user_id and kind = 'find' and rank in (3, 4) and at > now() - interval '1 hour') < 8 then
      insert into public.ikan_feed (kind, user_id, fish, rank, how) values ('find', p.user_id, 130 + p_fish, r, 'pancing'); end if;
  end if;
  return jsonb_build_object('n', (select count(*) + 1 from public.ikan_kail k join public.ikan_players q using (user_id), (select g, at from public.ikan_kail where user_id = p.user_id) m
    where not q.banned and k.trial = not live and (k.g > m.g or (k.g = m.g and k.at < m.at))));
end $$;

revoke execute on function public.ikan_h_kail_on(), public.ikan_kail_info(), public.ikan_kail_catch(int, numeric, numeric) from public, anon, authenticated;
grant execute on function public.ikan_kail_info(), public.ikan_kail_catch(int, numeric, numeric) to authenticated;

-- To open for two weeks:   delete from ikan_kail; update ikan_kail_cfg set opens = now(), closes = '2027-01-14 23:59+08';
-- To close at once:        update ikan_kail_cfg set closes = now();
