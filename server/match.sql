-- Matching a payment without a code by the email the payer gave SociaBuzz. Run after claims.sql.
-- Names are public on the SociaBuzz page, so a name alone proves nothing. Only a fingerprint of the email is kept, never the email.
alter table public.ikan_inbox add column mail text;
alter table public.ikan_claims add column mail text;

create function public.ikan_h_mail(p text) returns text language sql immutable set search_path = '' as $$
  select case when p ~ '^[^@\s]+@[^@\s]+\.[^@\s]+$' then encode(sha256(convert_to(lower(p), 'UTF8')), 'hex') end from (select btrim(p) p) q $$;

create or replace function public.ikan_pay_notice(p_token text, p_ref text, p_sen int, p_paid text, p_name text, p_message text, p_raw jsonb) returns text language plpgsql security definer set search_path = '' as $$
declare u uuid; m text[]; k text := 'sociabuzz:' || p_ref; t timestamptz; e text := nullif(p_raw ->> 'mail_print', '');
  tst boolean := coalesce(p_message, '') ~* 'test notif' or (p_name = 'Test' and p_message = 'This is just a test');
begin
  if not exists (select 1 from public.ikan_cfg where pay_hash = sha256(convert_to(coalesce(p_token, ''), 'UTF8'))) then return 'denied'; end if;
  update public.ikan_cfg set pay_seen = now() where one;
  if tst then return 'test'; end if;
  if coalesce(p_ref, '') = '' then return 'empty'; end if;
  perform pg_advisory_xact_lock(hashtext(k)), pg_advisory_xact_lock(hashtext('ikan_match'));
  select max(at) into t from public.ikan_inbox where ref = k or ref like k || '@%';
  if t > now() - interval '10 minutes' then return 'again'; end if;
  if t is not null then k := k || '@' || extract(epoch from now())::bigint; end if;
  m := regexp_match(upper(coalesce(p_message, '')), 'IKAN[^0-9A-Z]*([0-9]{4,12})[^0-9A-Z]*([A-Z])');
  if t is null and p_sen >= 200 then
    if m is not null and public.ikan_h_code(m[1]::bigint) = 'IKAN-' || m[1] || m[2] then select user_id into u from public.ikan_players where tag = m[1]::bigint; end if;
    -- No good code, but the player has already reported it with the same email.
    if u is null and e is not null then
      select user_id into u from public.ikan_claims where mail = e and not done order by at limit 1;
      update public.ikan_claims set done = true where user_id = u and mail = e and not done;
    end if;
  end if;
  insert into public.ikan_inbox (ref, sen, paid, name, message, user_id, done, raw, mail) values (k, p_sen, left(p_paid, 40), left(p_name, 60), left(p_message, 250), u, u is not null, p_raw - 'mail_print', e);
  if u is null then return 'waiting'; end if;
  perform public.ikan_h_credit(u, p_sen, k);
  return 'given';
end $$;

-- With the right email the reward comes at once, by what was really paid. Otherwise the owner looks at it. A new report replaces the open one.
drop function public.ikan_support_claim(int, text);
create function public.ikan_support_claim(p_sen int, p_name text, p_mail text default null) returns jsonb language plpgsql security definer set search_path = '' as $$
declare p public.ikan_players := public.ikan_h_me(); i public.ikan_inbox; e text := public.ikan_h_mail(p_mail); n int := 0;
  b text := btrim(regexp_replace(regexp_replace(coalesce(p_name, ''), '[[:cntrl:]]', ' ', 'g'), '\s+', ' ', 'g'));
begin
  if p.banned then return jsonb_build_object('error', 'Akaun ini tidak boleh menghantar laporan.'); end if;
  if p_sen is null or p_sen not between 200 and 100000 then return jsonb_build_object('error', 'Jumlah tidak sah.'); end if;
  if p_mail is not null and e is null then return jsonb_build_object('error', 'Email itu tak lengkap.'); end if;
  if char_length(b) not between 1 and 60 then return jsonb_build_object('error', 'Tulis nama yang dipakai di SociaBuzz.'); end if;
  perform 1 from public.ikan_players where user_id = p.user_id for update;
  if (select count(*) from public.ikan_claims where user_id = p.user_id and at > now() - interval '1 day') >= 4 then return jsonb_build_object('error', 'Cukup dulu untuk hari ini. Cuba esok.'); end if;
  perform pg_advisory_xact_lock(hashtext('ikan_match'));
  update public.ikan_claims set done = true where user_id = p.user_id and not done;
  if e is not null then
    for i in select * from public.ikan_inbox where mail = e and not done and sen >= 200 for update loop
      perform public.ikan_h_credit(p.user_id, i.sen, i.ref); update public.ikan_inbox set done = true, user_id = p.user_id where ref = i.ref; n := n + 1;
    end loop;
  end if;
  insert into public.ikan_claims (user_id, sen, name, mail, done) values (p.user_id, p_sen, b, e, n > 0);
  return jsonb_build_object('ok', true, 'given', n > 0);
end $$;

create or replace function public.ikan_pay_owner(p_action text, p_args jsonb default '{}') returns jsonb language plpgsql security definer set search_path = '' as $$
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
      'fits', (select coalesce(jsonb_agg(jsonb_build_object('ref', i.ref, 'paid', i.paid, 'name', i.name, 'message', i.message, 'at', (extract(epoch from i.at) * 1000)::bigint,
          'same', lower(btrim(coalesce(i.name, ''))) = lower(q.name), 'other_mail', i.mail is not null and q.mail is not null and i.mail <> q.mail) order by i.at desc), '[]')
        from public.ikan_inbox i where not i.done and i.sen = q.sen)) order by q.at), '[]')
    from public.ikan_claims q join public.ikan_players p using (user_id) where not q.done));
end $$;

revoke execute on function public.ikan_h_mail(text), public.ikan_support_claim(int, text, text) from public, anon, authenticated;
grant execute on function public.ikan_support_claim(int, text, text) to authenticated;
