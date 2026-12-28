-- Payment notices from SociaBuzz. Run after support.sql. The edge function server/ikan-pay.ts receives a notice and hands it to ikan_pay_notice.
-- A notice counts only with the secret token, of which just a fingerprint is kept. Nothing about the payer is kept but the name and message.

alter table public.ikan_cfg add column pay_hash bytea, add column pay_seen timestamptz,
  add column pay_tags bigint[] not null default '{}'; -- players who may pay while it is closed, for trying it out
create table public.ikan_inbox (
  ref text primary key,
  sen int,                   -- null when it was not paid in ringgit
  paid text not null,        -- as it was sent, for the owner to read
  name text, message text,
  user_id uuid references public.ikan_players on delete set null,
  done boolean not null default false,
  at timestamptz not null default now(),
  raw jsonb                  -- the notice without the payer's email
);
create index ikan_inbox_user on public.ikan_inbox (user_id);
alter table public.ikan_inbox enable row level security;
revoke all on public.ikan_inbox from public, anon, authenticated;

-- IKAN-1003 and a letter that catches a mistyped or swapped digit.
create function public.ikan_h_code(t bigint) returns text language sql immutable set search_path = '' as $$
  select 'IKAN-' || t || substr('ABCDEFGHJKLMNPQRSTUVWXZ', (t % 23)::int + 1, 1) $$;

-- Any amount becomes the four known ones, largest first: RM7 is RM5 and RM2, RM50 is 20, 20 and 10.
create function public.ikan_h_credit(u uuid, p_sen int, p_ref text) returns int language plpgsql set search_path = '' as $$
declare r int := least(p_sen, 100000); s int; i int := 0;
begin
  foreach s in array array[2000, 1000, 500, 200] loop
    while r >= s loop
      i := i + 1; r := r - s; perform public.ikan_h_paid(u, s, p_ref || '#' || i, false);
    end loop;
  end loop;
  return i;
end $$;

-- SociaBuzz sends the same "id" for every payment to one page, so p_ref is made from the whole notice (server/ikan-pay.ts).
-- The same notice within ten minutes is a repeat; later it may be a second equal payment and waits for the owner. Nothing is dropped silently.
create function public.ikan_pay_notice(p_token text, p_ref text, p_sen int, p_paid text, p_name text, p_message text, p_raw jsonb) returns text language plpgsql security definer set search_path = '' as $$
declare u uuid; m text[]; k text := 'sociabuzz:' || p_ref; t timestamptz;
  tst boolean := coalesce(p_message, '') ~* 'test notif' or (p_name = 'Test' and p_message = 'This is just a test');
begin
  if not exists (select 1 from public.ikan_cfg where pay_hash = sha256(convert_to(coalesce(p_token, ''), 'UTF8'))) then return 'denied'; end if;
  update public.ikan_cfg set pay_seen = now() where one;
  if tst then return 'test'; end if;
  if coalesce(p_ref, '') = '' then return 'empty'; end if;
  perform pg_advisory_xact_lock(hashtext(k));
  select max(at) into t from public.ikan_inbox where ref = k or ref like k || '@%';
  if t > now() - interval '10 minutes' then return 'again'; end if;
  if t is not null then k := k || '@' || extract(epoch from now())::bigint; end if;
  m := regexp_match(upper(coalesce(p_message, '')), 'IKAN[^0-9A-Z]*([0-9]{4,12})[^0-9A-Z]*([A-Z])');
  if t is null and p_sen >= 200 and m is not null and public.ikan_h_code(m[1]::bigint) = 'IKAN-' || m[1] || m[2] then select user_id into u from public.ikan_players where tag = m[1]::bigint; end if;
  insert into public.ikan_inbox (ref, sen, paid, name, message, user_id, done, raw) values (k, p_sen, left(p_paid, 40), left(p_name, 60), left(p_message, 250), u, u is not null, p_raw);
  if u is null then return 'waiting'; end if;
  perform public.ikan_h_credit(u, p_sen, k);
  return 'given';
end $$;

create or replace function public.ikan_support_info() returns jsonb language plpgsql stable security definer set search_path = '' as $$
declare u uuid := auth.uid(); m jsonb;
begin
  if exists (select 1 from public.ikan_players where user_id = u) then
    select jsonb_build_object('total', coalesce(sum(sen), 0), 'level', public.ikan_h_level(u), 'code', (select public.ikan_h_code(tag) from public.ikan_players where user_id = u),
      'picks', coalesce(sum(picks), 0) - (select count(*) from public.ikan_numbered where user_id = u),
      'got', (select coalesce(jsonb_agg(jsonb_build_object('fish', fish, 'no', no) order by at), '[]') from public.ikan_numbered where user_id = u),
      'pays', coalesce(jsonb_agg(jsonb_build_object('id', id, 'coins', coins) order by id), '[]'),
      'words', (select words from public.ikan_wall where user_id = u)) into m
    from public.ikan_support where user_id = u;
  end if;
  return jsonb_build_object('pay', (select pay or exists (select 1 from public.ikan_players where user_id = u and tag = any (pay_tags)) from public.ikan_cfg), 'mine', m,
    'stock', (select jsonb_agg(jsonb_build_object('fish', s.fish, 'total', s.total,
      'left', s.total - (select count(*) from public.ikan_numbered n where n.fish = s.fish and (not n.test or n.user_id = u))) order by s.place) from public.ikan_series s),
    'count', (select count(distinct user_id) from public.ikan_support where not test or user_id = u),
    'wall', (select coalesce(jsonb_agg(jsonb_build_object('n', n, 'name', p.name, 'tag', p.tag, 'level', public.ikan_h_level(p.user_id), 'words', w.words) order by n desc), '[]')
      from (select user_id, row_number() over (order by min(id)) n from public.ikan_support where (not test or user_id = u) and user_id is not null group by user_id order by 2 desc limit 60) q
      join public.ikan_players p using (user_id) left join public.ikan_wall w using (user_id) where not p.banned));
end $$;

create function public.ikan_pay_owner(p_action text, p_args jsonb default '{}') returns jsonb language plpgsql security definer set search_path = '' as $$
declare u uuid := auth.uid(); t uuid; b public.ikan_inbox; k text := btrim(coalesce(p_args ->> 'token', ''));
begin
  if u is null or not public.ikan_h_admin(u) then return jsonb_build_object('error', 'Tidak dibenarkan.'); end if;
  if p_action = 'token' then
    if char_length(k) < 8 then return jsonb_build_object('error', 'Token terlalu pendek.'); end if;
    update public.ikan_cfg set pay_hash = sha256(convert_to(k, 'UTF8')), pay_seen = null where one;
  elsif p_action = 'open' then
    if (p_args ->> 'on')::boolean and (select pay_seen is null from public.ikan_cfg) then return jsonb_build_object('error', 'Uji sambungan SociaBuzz dahulu.'); end if;
    update public.ikan_cfg set pay = (p_args ->> 'on')::boolean where one;
  elsif p_action in ('match', 'drop') then
    select * into b from public.ikan_inbox where ref = p_args ->> 'ref' and not done for update;
    if not found then return jsonb_build_object('error', 'Bayaran itu sudah selesai.'); end if;
    if p_action = 'match' then
      select user_id into t from public.ikan_players where tag = (p_args ->> 'tag')::bigint;
      if t is null then return jsonb_build_object('error', 'Pemain tidak dijumpai.'); end if;
      if coalesce(b.sen, 0) < 200 then return jsonb_build_object('error', 'Jumlah kurang RM2 atau bukan ringgit.'); end if;
      perform public.ikan_h_credit(t, b.sen, b.ref);
    end if;
    update public.ikan_inbox set done = true, user_id = t where ref = b.ref;
  elsif p_action <> 'info' then return jsonb_build_object('error', 'Arahan tidak dikenali.');
  end if;
  return (select jsonb_build_object('pay', pay, 'token', pay_hash is not null, 'seen', (extract(epoch from pay_seen) * 1000)::bigint,
    'sum', (select coalesce(sum(sen), 0) from public.ikan_support where not test),
    'inbox', (select coalesce(jsonb_agg(jsonb_build_object('ref', ref, 'paid', paid, 'name', name, 'message', message, 'at', (extract(epoch from at) * 1000)::bigint) order by at desc), '[]') from public.ikan_inbox where not done)) from public.ikan_cfg);
end $$;

revoke execute on function public.ikan_h_code(bigint), public.ikan_h_credit(uuid, int, text), public.ikan_pay_notice(text, text, int, text, text, text, jsonb),
  public.ikan_pay_owner(text, jsonb) from public, anon, authenticated;
grant execute on function public.ikan_pay_notice(text, text, int, text, text, text, jsonb) to service_role;
grant execute on function public.ikan_pay_owner(text, jsonb) to authenticated;
