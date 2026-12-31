-- A dated edition among the numbered fish (run after match.sql). `opens`: before it only the owner sees the fish.
-- `cost`: how many choices it takes (1 = RM5 of support).
-- `until`: after it nobody can take one, however many are left; null = open until all are taken. Promises to the players: never raise `total`.
alter table public.ikan_series add column opens timestamptz, add column until timestamptz, add column cost smallint not null default 1;
insert into public.ikan_series (fish, total, place, opens, until, cost) values (129, 27, 0, '2099-01-01', null, 1);
-- To open it: update public.ikan_series set opens = now() where fish = 129;

-- Choices already used.
create function public.ikan_h_used(u uuid, p_real boolean) returns int language sql stable set search_path = '' as $$
  select coalesce(sum(s.cost), 0)::int from public.ikan_numbered n join public.ikan_series s using (fish) where n.user_id = u and not (p_real and n.test) $$;
revoke execute on function public.ikan_h_used(uuid, boolean) from public, anon, authenticated;

create or replace function public.ikan_support_info() returns jsonb language plpgsql stable security definer set search_path = '' as $$
declare u uuid := auth.uid(); m jsonb;
begin
  if exists (select 1 from public.ikan_players where user_id = u) then
    select jsonb_build_object('total', coalesce(sum(sen), 0), 'level', public.ikan_h_level(u), 'code', (select public.ikan_h_code(tag) from public.ikan_players where user_id = u),
      'picks', coalesce(sum(picks), 0) - public.ikan_h_used(u, false),
      'got', (select coalesce(jsonb_agg(jsonb_build_object('fish', fish, 'no', no) order by at), '[]') from public.ikan_numbered where user_id = u),
      'pays', coalesce(jsonb_agg(jsonb_build_object('id', id, 'coins', coins) order by id), '[]'),
      'words', (select words from public.ikan_wall where user_id = u)) into m
    from public.ikan_support where user_id = u;
  end if;
  return jsonb_build_object('pay', (select pay or exists (select 1 from public.ikan_players where user_id = u and tag = any (pay_tags)) from public.ikan_cfg), 'mine', m,
    'stock', (select jsonb_agg(jsonb_strip_nulls(jsonb_build_object('fish', s.fish, 'total', s.total, 'until', s.until, 'cost', s.cost,
      'left', case when s.until <= now() then 0 else s.total - (select count(*) from public.ikan_numbered n where n.fish = s.fish and (not n.test or n.user_id = u)) end)) order by s.place) from public.ikan_series s
      where s.opens is null or s.opens <= now() or public.ikan_h_admin(u)),
    'count', (select count(distinct user_id) from public.ikan_support where not test or user_id = u),
    'wall', (select coalesce(jsonb_agg(jsonb_build_object('n', n, 'name', p.name, 'tag', p.tag, 'level', public.ikan_h_level(p.user_id), 'words', w.words) order by n desc), '[]')
      from (select user_id, row_number() over (order by min(id)) n from public.ikan_support where (not test or user_id = u) and user_id is not null group by user_id order by 2 desc limit 60) q
      join public.ikan_players p using (user_id) left join public.ikan_wall w using (user_id) where not p.banned));
end $$;

create or replace function public.ikan_support_pick(p_fish int) returns jsonb language plpgsql security definer set search_path = '' as $$
declare p public.ikan_players := public.ikan_h_me(); t int; v int; tst boolean; s public.ikan_series;
begin
  perform 1 from public.ikan_players where user_id = p.user_id for update;
  select * into s from public.ikan_series where fish = p_fish for update; t := s.total;
  if t is null or (s.opens > now() and not public.ikan_h_admin(p.user_id)) then return jsonb_build_object('error', 'Ikan itu tiada dalam siri ini.'); end if;
  if s.until <= now() then return jsonb_build_object('error', 'Edisi ini sudah ditutup. Pilih yang lain.'); end if;
  if exists (select 1 from public.ikan_numbered where user_id = p.user_id and fish = p_fish) then return jsonb_build_object('error', 'Awak dah ada ikan ini. Pilih yang lain.'); end if;
  if public.ikan_h_used(p.user_id, false) + s.cost > (select coalesce(sum(picks), 0) from public.ikan_support where user_id = p.user_id) then
    return jsonb_build_object('error', case when s.cost > 1 then 'Ikan ini perlu ' || s.cost || ' pilihan.' else 'Tiada pilihan lagi.' end); end if;
  tst := public.ikan_h_used(p.user_id, true) + s.cost > (select coalesce(sum(picks), 0) from public.ikan_support where user_id = p.user_id and not test);
  select min(g) into v from generate_series(1, t) g where not exists (select 1 from public.ikan_numbered where fish = p_fish and no = g and test = tst);
  if v is null then return jsonb_build_object('error', 'Alamak, ikan itu baru sahaja habis. Pilih yang lain.'); end if;
  insert into public.ikan_numbered (fish, no, user_id, test) values (p_fish, v, p.user_id, tst);
  if not tst then insert into public.ikan_feed (kind, user_id, fish, rank, how, body) values ('find', p.user_id, p_fish, 3, 'nombor', lpad(v::text, 2, '0') || '/' || t); end if;
  return jsonb_build_object('fish', p_fish, 'no', v, 'total', t);
end $$;

-- 31 Dec 2026, the owner's decision: closes at midnight after 1 January.
-- update public.ikan_series set until = '2027-01-02 00:00+08' where fish = 129;
