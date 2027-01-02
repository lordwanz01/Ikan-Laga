-- Phone notices (Web Push). Run after daily.sql. The database works out from each save what became ready while the player was away;
-- the edge function ikan-push (server/ikan-push.ts) only delivers. Its keys are made by itself on the first call and never leave the server.
create table public.ikan_push_keys (
  one boolean primary key default true check (one),
  token text not null default replace(gen_random_uuid()::text || gen_random_uuid()::text, '-', ''),
  pub text, priv text
);
insert into public.ikan_push_keys default values;
create table public.ikan_push_subs (
  endpoint text primary key check (endpoint ~ '^https://' and length(endpoint) < 1000),
  user_id uuid not null references public.ikan_players on delete cascade,
  p256dh text not null check (length(p256dh) between 40 and 200),
  auth text not null check (length(auth) between 10 and 100),
  at timestamptz not null default now()
);
create index ikan_push_subs_user on public.ikan_push_subs (user_id);
create table public.ikan_push_log (
  user_id uuid not null references public.ikan_players on delete cascade,
  ref text not null,
  at timestamptz not null default now(),
  primary key (user_id, ref)
);
alter table public.ikan_push_keys enable row level security;
alter table public.ikan_push_subs enable row level security;
alter table public.ikan_push_log enable row level security;
revoke all on public.ikan_push_keys, public.ikan_push_subs, public.ikan_push_log from public, anon, authenticated;

create function public.ikan_push_on(p_sub jsonb default null) returns jsonb language plpgsql security definer set search_path = '' as $$
declare p public.ikan_players := public.ikan_h_me();
begin
  if p_sub is null then return jsonb_build_object('key', (select pub from public.ikan_push_keys)); end if;
  if coalesce(p_sub ->> 'endpoint', '') !~ '^https://[a-z0-9.-]+\.(googleapis\.com|push\.apple\.com|mozilla\.com|windows\.com)/' or coalesce(jsonb_typeof(p_sub -> 'keys'), '') <> 'object' then
    return jsonb_build_object('error', 'Telefon ini tidak menyokong notifikasi.');
  end if;
  insert into public.ikan_push_subs (endpoint, user_id, p256dh, auth) values (p_sub ->> 'endpoint', p.user_id, p_sub -> 'keys' ->> 'p256dh', p_sub -> 'keys' ->> 'auth')
    on conflict (endpoint) do update set user_id = excluded.user_id, p256dh = excluded.p256dh, auth = excluded.auth, at = now();
  delete from public.ikan_push_subs where user_id = p.user_id and endpoint not in (select endpoint from public.ikan_push_subs where user_id = p.user_id order by at desc limit 3);
  return jsonb_build_object('ok', true);
end $$;
create function public.ikan_push_off(p_endpoint text) returns jsonb language plpgsql security definer set search_path = '' as $$
declare p public.ikan_players := public.ikan_h_me();
begin
  delete from public.ikan_push_subs where user_id = p.user_id and endpoint = p_endpoint;
  return jsonb_build_object('ok', true);
end $$;

-- What one player should hear now: [{ref, kind}]. The save comes from a phone, so anything odd in it means nothing to tell.
-- The numbers are those of grow.js (pace, HUNGRY) and breed.js (EGG + FRY).
create function public.ikan_h_push(u uuid) returns jsonb language plpgsql stable set search_path = '' as $$
declare d jsonb; id text; r jsonb; g jsonb; total numeric; belly numeric; need numeric; fed numeric; at0 numeric; n numeric := extract(epoch from now()) * 1000; due numeric; res jsonb := '[]'; t date := (now() at time zone 'Asia/Kuala_Lumpur')::date;
begin
  select data into d from public.ikan_saves where user_id = u;
  if d is null then return res; end if;
  for id in select jsonb_array_elements_text(d -> 'owned') limit 200 loop
    r := d -> 'records' -> id; g := r -> 'grow';
    continue when g is null or jsonb_typeof(g) <> 'object';
    if (g ->> 'fast')::boolean is true then total := 30; belly := 1.6; else total := 180; belly := .55; end if;
    at0 := (g ->> 'at')::numeric; need := (100 - least((g ->> 'size')::numeric, (g ->> 'hue')::numeric)) * total / 100; fed := greatest(0, ((r ->> 'food')::numeric - 10) / belly);
    due := at0 + least(need, fed) * 60000;
    if n >= due and n - due < 86400000 then
      if fed >= need then res := res || jsonb_build_object('kind', 'grown', 'ref', 'g' || id);
      else res := res || jsonb_build_object('kind', 'hungry', 'ref', 'h' || id || '-' || floor(at0 / 1000)); end if;
    end if;
  end loop;
  if jsonb_typeof(d -> 'brood') = 'object' then
    due := (d -> 'brood' ->> 'at')::numeric + 300000;
    if n >= due and n - due < 86400000 then res := res || jsonb_build_object('kind', 'brood', 'ref', 'b' || floor((d -> 'brood' ->> 'at')::numeric / 1000)); end if;
  end if;
  if extract(hour from now() at time zone 'Asia/Kuala_Lumpur') between 12 and 20 and not exists (select 1 from public.ikan_daily where user_id = u and day = t) then
    res := res || jsonb_build_object('kind', 'daily', 'ref', 'd' || t);
  end if;
  return res;
exception when others then return '[]';
end $$;

-- Everything to send now, marked as sent. Away for three minutes; at most four notices in a day, one hungry notice in six hours;
-- between 23:00 and 08:00 only to somebody who was here in the last two hours.
create function public.ikan_push_due() returns jsonb language plpgsql set search_path = '' as $$
declare res jsonb := '[]'; p record; w jsonb; k text; m int; body text; hr int := extract(hour from now() at time zone 'Asia/Kuala_Lumpur');
begin
  for p in select x.user_id from public.ikan_players x where not x.banned and x.seen_at < now() - interval '3 minutes' and x.seen_at > now() - interval '7 days'
    and (hr between 8 and 22 or x.seen_at > now() - interval '2 hours') and exists (select 1 from public.ikan_push_subs s where s.user_id = x.user_id)
    and (select count(distinct l.at) from public.ikan_push_log l where l.user_id = x.user_id and l.at > now() - interval '1 day') < 4
  loop
    select coalesce(jsonb_agg(e), '[]') into w from jsonb_array_elements(public.ikan_h_push(p.user_id)) e where not exists (select 1 from public.ikan_push_log l where l.user_id = p.user_id and l.ref = e ->> 'ref')
      and not (e ->> 'kind' = 'hungry' and exists (select 1 from public.ikan_push_log l where l.user_id = p.user_id and l.ref like 'h%' and l.at > now() - interval '6 hours'));
    -- The best news first; the rest of the same kind goes in one line, other kinds wait for the next round.
    select e ->> 'kind', count(*) into k, m from jsonb_array_elements(w) e group by 1 order by array_position(array['grown', 'brood', 'hungry', 'daily'], e ->> 'kind') limit 1;
    continue when k is null;
    insert into public.ikan_push_log (user_id, ref) select p.user_id, e ->> 'ref' from jsonb_array_elements(w) e where e ->> 'kind' = k on conflict do nothing;
    body := case k when 'grown' then case when m > 1 then m || ' ikan awak dah dewasa! Jom tengok warna penuh mereka.' else 'Ikan awak dah dewasa! Jom tengok dia ikan apa.' end
      when 'brood' then 'Anak ikan awak dah menetas!' when 'hungry' then 'Anak ikan lapar dan berhenti membesar. Bagi dia makan!' else 'Hadiah harian awak dah sedia.' end;
    res := res || (select jsonb_agg(jsonb_build_object('endpoint', s.endpoint, 'p256dh', s.p256dh, 'auth', s.auth, 'body', body, 'tag', k)) from public.ikan_push_subs s where s.user_id = p.user_id);
  end loop;
  delete from public.ikan_push_log where at < now() - interval '10 days';
  return res;
end $$;

-- For the edge function only.
create function public.ikan_push_config(p_pub text default null, p_priv text default null) returns jsonb language plpgsql security definer set search_path = '' as $$
begin
  if p_pub is not null and p_priv is not null then update public.ikan_push_keys set pub = p_pub, priv = p_priv where pub is null; end if;
  return (select jsonb_build_object('token', token, 'pub', pub, 'priv', priv) from public.ikan_push_keys);
end $$;
create function public.ikan_push_gone(p_endpoints text[]) returns void language sql security definer set search_path = '' as $$
  delete from public.ikan_push_subs where endpoint = any (p_endpoints) $$;
-- Called by pg_cron every two minutes; it wakes the function only when there is something to send.
create function public.ikan_push_tick() returns int language plpgsql security definer set search_path = '' as $$
declare l jsonb;
begin
  l := public.ikan_push_due(); if jsonb_array_length(l) = 0 then return 0; end if;
  perform net.http_post(url := 'https://mlpqzcunxegueugcydkx.supabase.co/functions/v1/ikan-push',
    headers := jsonb_build_object('content-type', 'application/json', 'x-ikan-token', (select token from public.ikan_push_keys)), body := jsonb_build_object('list', l), timeout_milliseconds := 20000);
  return jsonb_array_length(l);
end $$;

revoke execute on function public.ikan_push_on(jsonb), public.ikan_push_off(text), public.ikan_h_push(uuid), public.ikan_push_due(), public.ikan_push_config(text, text), public.ikan_push_gone(text[]), public.ikan_push_tick() from public, anon, authenticated;
grant execute on function public.ikan_push_on(jsonb), public.ikan_push_off(text) to authenticated;
grant execute on function public.ikan_push_config(text, text), public.ikan_push_gone(text[]) to service_role;

-- On the live server: select cron.schedule('ikan-push', '*/2 * * * *', 'select public.ikan_push_tick()');

-- News for the phones, one at a time: told between 12:00 and 21:00 to those who have not been in the game since it came out.
create table public.ikan_push_news (ref text primary key check (ref ~ '^n'), body text not null, at timestamptz not null default now(), until timestamptz not null);
alter table public.ikan_push_news enable row level security;
revoke all on public.ikan_push_news from public, anon, authenticated;
do $do$ declare d text := pg_get_functiondef('public.ikan_h_push(uuid)'::regprocedure); e text := pg_get_functiondef('public.ikan_push_due()'::regprocedure); begin
  if position('  return res;
exception' in d) = 0 or position('''hungry'', ''daily''], e' in e) = 0 or position('else ''Hadiah harian' in e) = 0 then raise exception 'not found'; end if;
  execute replace(d, '  return res;
exception', '  if extract(hour from now() at time zone ''Asia/Kuala_Lumpur'') between 12 and 20 then
    res := res || coalesce((select jsonb_agg(jsonb_build_object(''kind'', ''news'', ''ref'', w.ref)) from public.ikan_push_news w where now() < w.until and w.at > (select seen_at from public.ikan_players where user_id = u)), ''[]'');
  end if;
  return res;
exception');
  execute replace(replace(e, '''hungry'', ''daily''], e', '''hungry'', ''news'', ''daily''], e'), 'else ''Hadiah harian', 'when ''news'' then (select w.body from public.ikan_push_news w where now() < w.until order by w.at desc limit 1) else ''Hadiah harian');
end $do$;

-- 2 January 2027: home-bred young take 20 minutes (grow.js pace, grow.bred); announcements until ten at night.
do $$ declare d text := pg_get_functiondef('public.ikan_h_push(uuid)'::regprocedure); begin
  if d not like '%bred%' then
    d := replace(d, 'belly := 1.6; else total', 'belly := 1.6; elsif (r ->> ''gen'')::numeric > 1 and r ->> ''wild'' is null then total := 20; belly := 2.94; /* bred */ else total');
    d := replace(d, 'between 12 and 20 then' || chr(10) || '    res := res || coalesce', 'between 12 and 21 then' || chr(10) || '    res := res || coalesce');
    execute d;
  end if; end $$;
