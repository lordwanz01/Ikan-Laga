-- Run after edisi.sql. `king`: the number of the player's Raja Lubuk (fish 129), for the badge and the frame in the talk.
create or replace function public.ikan_h_row(f public.ikan_feed, p public.ikan_players) returns jsonb language sql stable set search_path = '' as $$
  select jsonb_strip_nulls(jsonb_build_object('id', f.id, 'kind', f.kind, 'name', p.name, 'tag', p.tag, 'body', f.body, 'fish', f.fish,
    'rank', f.rank, 'how', f.how, 'at', (extract(epoch from f.at) * 1000)::bigint,
    'owner', case when public.ikan_h_admin(p.user_id) then true end,
    'r', (select nullif(public.ikan_h_rank(v.points), 0) from public.ikan_pvp v where v.user_id = p.user_id),
    'king', (select n.no from public.ikan_numbered n where n.user_id = p.user_id and n.fish = 129 and not n.test),
    'sup', case when p.user_id is not null then nullif(public.ikan_h_level(p.user_id), 0) end)) $$;
