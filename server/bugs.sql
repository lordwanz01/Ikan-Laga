-- Bug reports from players, read by the owner. Run after ikan.sql. Guests may send too, since the trouble may be the login itself.
create table public.ikan_bugs (
  id bigint generated always as identity primary key,
  user_id uuid references public.ikan_players on delete set null,
  kind text not null,
  body text not null,
  info text not null default '',
  answer text,
  done boolean not null default false,
  at timestamptz not null default now()
);
create index ikan_bugs_user on public.ikan_bugs (user_id, at desc);
create index ikan_bugs_open on public.ikan_bugs (at desc) where not done;
alter table public.ikan_bugs enable row level security;
revoke all on public.ikan_bugs from public, anon, authenticated;

create function public.ikan_bug(p_kind text, p_body text, p_info text) returns jsonb language plpgsql security definer set search_path = '' as $$
declare u uuid; b text := btrim(regexp_replace(coalesce(p_body, ''), '\s+', ' ', 'g')); k text := left(btrim(coalesce(p_kind, '')), 40);
begin
  if auth.uid() is not null and not coalesce((auth.jwt() ->> 'is_anonymous')::boolean, false) then
    select user_id into u from public.ikan_players where user_id = auth.uid();
  end if;
  if char_length(b) < 5 then return jsonb_build_object('error', 'Tulis sikit lagi apa yang berlaku.'); end if;
  if char_length(b) > 300 then return jsonb_build_object('error', 'Terlalu panjang.'); end if;
  if u is not null and (select count(*) from public.ikan_bugs where user_id = u and at > now() - interval '1 day') >= 5 then
    return jsonb_build_object('error', 'Cukup dulu untuk hari ini. Terima kasih!');
  end if;
  -- One shared limit for guests, so nobody can fill the table.
  if u is null and (select count(*) from public.ikan_bugs where user_id is null and at > now() - interval '1 hour') >= 30 then
    return jsonb_build_object('error', 'Terlalu banyak laporan sekarang. Cuba sebentar lagi.');
  end if;
  insert into public.ikan_bugs (user_id, kind, body, info) values (u, k, b, left(coalesce(p_info, ''), 600));
  return jsonb_build_object('ok', true);
end $$;

-- What I sent, with the owner's answers.
create function public.ikan_bug_mine() returns jsonb language plpgsql security definer set search_path = '' as $$
declare p public.ikan_players := public.ikan_h_me();
begin
  return jsonb_build_object('rows', (select coalesce(jsonb_agg(jsonb_build_object('id', id, 'kind', kind, 'body', body, 'answer', answer, 'done', done,
    'at', (extract(epoch from at) * 1000)::bigint) order by at desc), '[]') from (select * from public.ikan_bugs where user_id = p.user_id order by at desc limit 5) q));
end $$;

create function public.ikan_bug_owner(p_action text, p_args jsonb default '{}') returns jsonb language plpgsql security definer set search_path = '' as $$
declare p public.ikan_players := public.ikan_h_me(); a text := left(btrim(coalesce(p_args ->> 'text', '')), 200);
begin
  if not public.ikan_h_admin(p.user_id) then raise exception using errcode = 'P0001', message = 'Bukan owner.'; end if;
  if p_action = 'done' then update public.ikan_bugs set done = true, answer = coalesce(nullif(a, ''), answer) where id = (p_args ->> 'id')::bigint; end if;
  return jsonb_build_object('n', (select count(*) from public.ikan_bugs where not done), 'rows', (select coalesce(jsonb_agg(jsonb_build_object(
    'id', q.id, 'kind', q.kind, 'body', q.body, 'info', q.info, 'name', w.name, 'tag', w.tag, 'at', (extract(epoch from q.at) * 1000)::bigint) order by q.at desc), '[]')
    from (select * from public.ikan_bugs where not done order by at desc limit 60) q left join public.ikan_players w using (user_id)));
end $$;

revoke execute on function public.ikan_bug(text, text, text), public.ikan_bug_mine(), public.ikan_bug_owner(text, jsonb) from public, anon, authenticated;
grant execute on function public.ikan_bug(text, text, text) to anon, authenticated;
grant execute on function public.ikan_bug_mine(), public.ikan_bug_owner(text, jsonb) to authenticated;
