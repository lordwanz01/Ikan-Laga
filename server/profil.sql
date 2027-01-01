-- A player's card, opened by tapping a name in the talk. Run after support.sql and pvp.sql.
-- It shows only what is meant to be seen: name, rank, support level and full-grown fish. A youngster is told only by its number and size ('fry'; the page shows its rarity, never its design), and coins, email and nicknames never leave the save.
-- Fish come from the player's own save, so numbers are checked here and the numbered fish only from ikan_numbered.
create or replace function public.ikan_profile(p_tag bigint) returns jsonb language plpgsql stable security definer set search_path = '' as $$
declare u uuid := auth.uid(); p public.ikan_players; d jsonb;
begin
  if u is null or not exists (select 1 from public.ikan_players where user_id = u and not banned) then return jsonb_build_object('error', 'Masuk dengan Google dahulu.'); end if;
  if not (select open from public.ikan_cfg) and not public.ikan_h_admin(u) then return jsonb_build_object('error', 'Server sedang ditutup sekejap.'); end if;
  select * into p from public.ikan_players where tag = p_tag and (not banned or user_id = u);
  if not found then return jsonb_build_object('error', 'Pemain ini tidak dijumpai.'); end if;
  select data into d from public.ikan_saves where user_id = p.user_id;
  -- Fish the owner opened only to try never show on the card (live: migration ikan_laga_profile_hide_tried).
  if jsonb_typeof(d -> 'tried') = 'array' and jsonb_typeof(d -> 'owned') = 'array' then
    d := jsonb_set(d, '{owned}', (select coalesce(jsonb_agg(e.o order by e.i), '[]') from jsonb_array_elements(d -> 'owned') with ordinality e(o, i) where not (d -> 'tried') @> e.o));
  end if;
  return jsonb_strip_nulls(jsonb_build_object('name', p.name, 'tag', p.tag, 'days', greatest(1, (now()::date - p.created_at::date) + 1),
    'owner', case when public.ikan_h_admin(p.user_id) then true end, 'sup', nullif(public.ikan_h_level(p.user_id), 0),
    'words', (select words from public.ikan_wall where user_id = p.user_id),
    'pvp', (select jsonb_build_object('rank', public.ikan_h_rank(points), 'points', points, 'wins', wins, 'losses', losses) from public.ikan_pvp where user_id = p.user_id),
    'nos', (select jsonb_agg(jsonb_build_array(n.fish, n.no, s.total) order by n.at) from public.ikan_numbered n join public.ikan_series s using (fish) where n.user_id = p.user_id),
    'fish', (select coalesce(jsonb_agg(jsonb_build_array(q.look, q.power, q.main) order by q.i), '[]') from (
      select i, case when r ->> 'look' ~ '^\d{1,3}$' then (r ->> 'look')::int when o ~ '^\d{1,3}$' then o::int end look,
        case when r ->> 'hpG' ~ '^\d{1,3}(\.\d+)?$' and r ->> 'atkG' ~ '^\d{1,3}(\.\d+)?$' then least(100, round(((r ->> 'hpG')::numeric + (r ->> 'atkG')::numeric) / 2))::int end power,
        o = d ->> 'fish' main
      from (select e.o, e.i, d -> 'records' -> e.o r from jsonb_array_elements_text(case when jsonb_typeof(d -> 'owned') = 'array' then d -> 'owned' else '[]' end) with ordinality e(o, i) where e.i <= 300) z
      where r is null or not r ? 'grow' or r -> 'grow' = 'null') q where q.look is not null),
    'fry', (select jsonb_agg(jsonb_build_array(q.look, q.size) order by q.i) from (
      select e.i, case when r ->> 'look' ~ '^\d{1,3}$' then (r ->> 'look')::int end look, case when r -> 'grow' ->> 'size' ~ '^\d{1,3}(\.\d+)?$' then least(99, floor((r -> 'grow' ->> 'size')::numeric))::int else 0 end size
      from jsonb_array_elements_text(case when jsonb_typeof(d -> 'owned') = 'array' then d -> 'owned' else '[]' end) with ordinality e(o, i) cross join lateral (select d -> 'records' -> e.o r) z
      where e.i <= 300 and jsonb_typeof(r -> 'grow') = 'object') q where q.look is not null)));
end $$;
revoke execute on function public.ikan_profile(bigint) from public, anon, authenticated;
grant execute on function public.ikan_profile(bigint) to authenticated;
