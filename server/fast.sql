-- The feed stays quick however long the talk gets, and a notice from the owner is never pushed out by a busy chat.
create index if not exists ikan_feed_hidden on public.ikan_feed (id) where hidden;
create index if not exists ikan_feed_news on public.ikan_feed (id) where kind = 'news';

create or replace function public.ikan_news(p_after bigint default 0) returns jsonb language plpgsql security definer set search_path = '' as $$
declare u uuid := auth.uid(); l jsonb; g jsonb;
begin
  if not (select open from public.ikan_cfg) and not public.ikan_h_admin(u) then return jsonb_build_object('closed', true); end if;
  if u is not null then update public.ikan_players set seen_at = now() where user_id = u and seen_at < now() - interval '45 seconds'; end if;
  select jsonb_agg(public.ikan_h_row(f, p) order by f.id) into l
    from (select * from (select * from public.ikan_feed where id > p_after and not hidden order by id desc limit 40) a
          union
          select * from (select * from public.ikan_feed where kind = 'news' and id > p_after and not hidden and at > now() - interval '1 day' order by id desc limit 3) b) f
    left join public.ikan_players p using (user_id);
  -- Messages taken down lately, so open chats drop them too.
  select jsonb_agg(id) into g from (select id from public.ikan_feed where hidden order by id desc limit 40) h;
  return jsonb_build_object('list', coalesce(l, '[]'), 'gone', coalesce(g, '[]'),
    'online', (select count(*) from public.ikan_players where seen_at > now() - interval '2 minutes'));
end $$;
