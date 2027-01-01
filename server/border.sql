-- Profile borders and what a player shows in the talk (v11/border.js). One small row for each player: the border he wears, the fish inside it, and a mask of what he hides
-- (1 rank, 2 supporter, 4 Raja Lubuk, 8 the bar of light, 16 the owner's living picture). Borders that were paid for, or won against others, are checked here; the ones earned in the save are the save's own word, like the save itself.
create table public.ikan_look (user_id uuid primary key references public.ikan_players on delete cascade, border text not null default 'kayu', fish smallint not null default 0 check (fish between 0 and 999), hide smallint not null default 0 check (hide between 0 and 31));
alter table public.ikan_look enable row level security;
revoke all on public.ikan_look from public, anon, authenticated;
create function public.ikan_h_borders(u uuid) returns text[] language sql stable set search_path = '' as $$
  select case when public.ikan_h_admin(u) then array['gangsa', 'perak', 'emas', 'berlian', 'raja', 'arena', 'tauke'] else (array['gangsa', 'perak', 'emas', 'berlian'])[1:public.ikan_h_level(u)]
    || case when exists (select 1 from public.ikan_numbered where user_id = u and fish = 129) then array['raja'] else '{}' end
    || case when exists (select 1 from public.ikan_pvp where user_id = u and best >= 5) then array['arena'] else '{}' end end $$;
-- Reads my row; what is given is changed first.
create function public.ikan_look(p_border text default null, p_fish int default null, p_hide int default null) returns jsonb language plpgsql security definer set search_path = '' as $$
declare p public.ikan_players := public.ikan_h_me(); own text[] := public.ikan_h_borders(p.user_id); l public.ikan_look;
begin
  if p_border is not null and p_border <> all (own || array['kayu', 'buluh', 'padi', 'akuarium', 'teratai', 'karang', 'mutiara', 'naga', 'joran']) then return jsonb_build_object('error', 'Border ini belum dibuka.'); end if;
  if p_fish not between 0 and 999 or p_hide not between 0 and 31 then return jsonb_build_object('error', 'Tidak sah.'); end if;
  if p_border is not null or p_fish is not null or p_hide is not null then
    insert into public.ikan_look (user_id, border, fish, hide) values (p.user_id, coalesce(p_border, 'kayu'), coalesce(p_fish, 0), coalesce(p_hide, 0))
      on conflict (user_id) do update set border = coalesce(p_border, ikan_look.border), fish = coalesce(p_fish, ikan_look.fish), hide = coalesce(p_hide, ikan_look.hide);
  end if;
  select * into l from public.ikan_look where user_id = p.user_id;
  return jsonb_build_object('border', l.border, 'fish', l.fish, 'hide', coalesce(l.hide, 0), 'own', to_jsonb(own), 'r', (select public.ikan_h_rank(points) from public.ikan_pvp where user_id = p.user_id),
    'king', (select no from public.ikan_numbered where user_id = p.user_id and fish = 129 and not test), 'sup', public.ikan_h_level(p.user_id));
end $$;
revoke execute on function public.ikan_h_borders(uuid) from public, anon, authenticated;
revoke execute on function public.ikan_look(text, int, int) from public, anon;
grant execute on function public.ikan_look(text, int, int) to authenticated;
-- Talk lines carry the face: b border, l fish, h hidden marks.
create or replace function public.ikan_h_row(f public.ikan_feed, p public.ikan_players) returns jsonb language sql stable set search_path = '' as $$
  select jsonb_strip_nulls(jsonb_build_object('id', f.id, 'kind', f.kind, 'name', p.name, 'tag', p.tag, 'body', f.body, 'fish', f.fish,
    'rank', f.rank, 'how', f.how, 'at', (extract(epoch from f.at) * 1000)::bigint,
    'owner', case when public.ikan_h_admin(p.user_id) then true end,
    'r', (select nullif(public.ikan_h_rank(v.points), 0) from public.ikan_pvp v where v.user_id = p.user_id),
    'king', (select n.no from public.ikan_numbered n where n.user_id = p.user_id and n.fish = 129 and not n.test),
    'sup', case when p.user_id is not null then nullif(public.ikan_h_level(p.user_id), 0) end))
  || coalesce((select jsonb_build_object('b', k.border, 'l', k.fish, 'h', k.hide) from public.ikan_look k where f.kind = 'chat' and k.user_id = p.user_id), '{}') $$;
