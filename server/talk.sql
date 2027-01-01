-- What the shared talk tells (v256). No line for a match won or lost, or for raised Rare fish. Newcomers never push the talk away.
create or replace function public.ikan_news(p_after bigint default 0) returns jsonb language plpgsql security definer set search_path = '' as $$
declare u uuid := auth.uid(); l jsonb; g jsonb;
begin
  if not (select open from public.ikan_cfg) and not public.ikan_h_admin(u) then return jsonb_build_object('closed', true); end if;
  if u is not null then update public.ikan_players set seen_at = now() where user_id = u and seen_at < now() - interval '45 seconds'; end if;
  select jsonb_agg(public.ikan_h_row(f, p) order by f.id) into l
    from (select * from (select * from public.ikan_feed where id > p_after and not hidden and coalesce(how, '') not in ('laga', 'besar', 'baru') order by id desc limit 40) a
          union
          select * from (select * from public.ikan_feed where id > p_after and not hidden and how = 'baru' order by id desc limit 12) c
          union
          select * from (select * from public.ikan_feed where kind = 'news' and id > p_after and not hidden and at > now() - interval '1 day' order by id desc limit 3) b) f
    left join public.ikan_players p using (user_id);
  -- Messages taken down lately, so open chats drop them too.
  select jsonb_agg(id) into g from (select id from public.ikan_feed where hidden order by id desc limit 40) h;
  return jsonb_build_object('list', coalesce(l, '[]'), 'gone', coalesce(g, '[]'),
    'online', (select count(*) from public.ikan_players where seen_at > now() - interval '2 minutes'));
end $$;
create or replace function public.ikan_find(p_fish int, p_rank int, p_how text) returns jsonb language plpgsql security definer set search_path = '' as $$
declare p public.ikan_players := public.ikan_h_me(); big boolean := p_rank in (3, 4);
begin
  if p.banned or p_fish is null or p_fish not between 0 and 999 or p_rank is null or p_how is null then return '{}'; end if;
  if not ((p_how in ('liar', 'biak', 'beli') and p_rank in (2, 3, 4)) or (p_how = 'koleksi' and p_rank = 0 and p_fish in (25, 50, 100))
     or (p_how = 'baru' and p_rank = 0 and p_fish = 0 and p.created_at > now() - interval '1 day')) then return '{}'; end if;
  perform 1 from public.ikan_players where user_id = p.user_id for update;
  -- A home-bred Legendary is told once for each kind (as long as the feed remembers, a week): two Legendary parents give another one every few minutes.
  if (p_how in ('baru', 'koleksi') or p_how = 'biak' and big) and exists (select 1 from public.ikan_feed where user_id = p.user_id and how = p_how and fish = p_fish) then return '{}'; end if;
  -- A whole bucket of Epic youngsters goes into the tanks within seconds: one Epic line an hour for each player, and a bred kind only once.
  if p_rank = 2 and p_how in ('liar', 'biak') and exists (select 1 from public.ikan_feed where user_id = p.user_id and rank = 2 and how in ('liar', 'biak')
     and (at > now() - interval '1 hour' or p_how = 'biak' and how = 'biak' and fish = p_fish)) then return '{}'; end if;
  if (select count(*) from public.ikan_feed where user_id = p.user_id and kind = 'find' and (rank in (3, 4)) = big and at > now() - interval '1 hour') >= (case when big then 8 else 6 end) then return '{}'; end if;
  insert into public.ikan_feed (kind, user_id, fish, rank, how) values ('find', p.user_id, p_fish, p_rank, p_how);
  return '{"ok":true}';
end $$;
-- A new best rank is told from Perak (2) up.
do $do$ declare d text := pg_get_functiondef('public.ikan_h_pvp_close(public.ikan_pvp, public.ikan_pvp_fights, boolean)'::regprocedure); begin
  if position('if k >= 3 then insert into public.ikan_feed' in d) = 0 then raise exception 'not found'; end if;
  execute replace(d, 'if k >= 3 then insert into public.ikan_feed', 'if k >= 2 then insert into public.ikan_feed');
end $do$;
-- The best of last week, told once every Monday. Same order as the prizes.
create or replace function public.ikan_champion() returns void language plpgsql security definer set search_path = '' as $$
declare w date := date_trunc('week', public.ikan_h_today())::date - 7; r record;
begin
  if exists (select 1 from public.ikan_feed where how = 'juara' and body like w::text || '%') then return; end if;
  select x.user_id, x.points into r from public.ikan_pvp_week x join public.ikan_players p using (user_id)
    where x.week = w and x.fights >= 10 and x.points > 0 and not p.banned order by x.points desc, x.at limit 1;
  if found then insert into public.ikan_feed (kind, user_id, fish, rank, how, body) values ('find', r.user_id, 0, 3, 'juara', w::text || ' ' || r.points); end if;
end $$;
revoke execute on function public.ikan_champion() from public, anon, authenticated;
-- On the live server: select cron.schedule('ikan-champion', '1 16 * * 0', 'select public.ikan_champion()'); (Monday 00:01 in Malaysia)
