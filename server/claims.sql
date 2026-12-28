-- "Dah bayar tapi hadiah tak masuk?": a player tells the owner about a payment that came without a good code. Run after pay.sql.
-- A claim gives nothing by itself; the owner matches it to a payment that really came in.
create table public.ikan_claims (
  id bigint generated always as identity primary key,
  user_id uuid not null references public.ikan_players on delete cascade,
  sen int not null check (sen between 200 and 100000),
  name text not null,
  done boolean not null default false,
  at timestamptz not null default now()
);
create index ikan_claims_user on public.ikan_claims (user_id, at desc);
alter table public.ikan_claims enable row level security;
revoke all on public.ikan_claims from public, anon, authenticated;

create function public.ikan_support_claim(p_sen int, p_name text) returns jsonb language plpgsql security definer set search_path = '' as $$
declare p public.ikan_players := public.ikan_h_me(); b text := btrim(regexp_replace(regexp_replace(coalesce(p_name, ''), '[[:cntrl:]]', ' ', 'g'), '\s+', ' ', 'g'));
begin
  if p.banned then return jsonb_build_object('error', 'Akaun ini tidak boleh menghantar laporan.'); end if;
  if p_sen is null or p_sen not between 200 and 100000 then return jsonb_build_object('error', 'Jumlah tidak sah.'); end if;
  if char_length(b) not between 1 and 60 then return jsonb_build_object('error', 'Tulis nama yang dipakai di SociaBuzz.'); end if;
  perform 1 from public.ikan_players where user_id = p.user_id for update;
  if exists (select 1 from public.ikan_claims where user_id = p.user_id and not done) then return jsonb_build_object('error', 'Laporan awak sedang disemak.'); end if;
  if (select count(*) from public.ikan_claims where user_id = p.user_id and at > now() - interval '1 day') >= 3 then return jsonb_build_object('error', 'Cukup dulu untuk hari ini. Cuba esok.'); end if;
  insert into public.ikan_claims (user_id, sen, name) values (p.user_id, p_sen, b);
  return '{"ok":true}';
end $$;

-- The payment panel keeps its body from pay.sql under a new name; this adds the claims to it.
alter function public.ikan_pay_owner(text, jsonb) rename to ikan_h_pay_owner;
revoke execute on function public.ikan_h_pay_owner(text, jsonb) from public, anon, authenticated;
create function public.ikan_pay_owner(p_action text, p_args jsonb default '{}') returns jsonb language plpgsql security definer set search_path = '' as $$
declare u uuid := auth.uid(); r jsonb; c public.ikan_claims;
begin
  if u is null or not public.ikan_h_admin(u) then return jsonb_build_object('error', 'Tidak dibenarkan.'); end if;
  if p_action in ('give', 'deny') then
    select * into c from public.ikan_claims where id = (p_args ->> 'claim')::bigint and not done for update;
    if not found then return jsonb_build_object('error', 'Laporan itu sudah selesai.'); end if;
    if p_action = 'give' then
      r := public.ikan_h_pay_owner('match', jsonb_build_object('ref', p_args ->> 'ref', 'tag', (select tag from public.ikan_players where user_id = c.user_id)));
      if r ? 'error' then return r; end if;
    end if;
    update public.ikan_claims set done = true where id = c.id;
    r := public.ikan_h_pay_owner('info', '{}');
  else
    r := public.ikan_h_pay_owner(p_action, p_args);
  end if;
  if r ? 'error' then return r; end if;
  return r || jsonb_build_object('claims', (select coalesce(jsonb_agg(jsonb_build_object('id', q.id, 'sen', q.sen, 'said', q.name, 'player', p.name, 'code', public.ikan_h_code(p.tag),
      'at', (extract(epoch from q.at) * 1000)::bigint,
      'fits', (select coalesce(jsonb_agg(jsonb_build_object('ref', i.ref, 'paid', i.paid, 'name', i.name, 'message', i.message, 'at', (extract(epoch from i.at) * 1000)::bigint) order by i.at desc), '[]')
        from public.ikan_inbox i where not i.done and i.sen = q.sen)) order by q.at), '[]')
    from public.ikan_claims q join public.ikan_players p using (user_id) where not q.done));
end $$;

revoke execute on function public.ikan_support_claim(int, text), public.ikan_pay_owner(text, jsonb) from public, anon, authenticated;
grant execute on function public.ikan_support_claim(int, text), public.ikan_pay_owner(text, jsonb) to authenticated;
