-- Ikan Laga online: accounts, cloud saves, global chat and announcements.
-- It shares a Supabase project with FRUIT MY and only ever touches objects whose names start with ikan_.
-- The browser reads and writes nothing directly; it calls the functions at the end, which check everything.

create table public.ikan_players (
  user_id uuid primary key references auth.users on delete cascade,
  tag bigint generated always as identity (start 1001) unique,
  name text not null check (char_length(name) between 2 and 18),
  created_at timestamptz not null default now(),
  seen_at timestamptz not null default now(),
  named_at timestamptz,
  muted_until timestamptz,
  banned boolean not null default false
);
create unique index ikan_players_name on public.ikan_players (lower(name));
create index ikan_players_seen on public.ikan_players (seen_at);

create table public.ikan_saves (
  user_id uuid primary key references public.ikan_players on delete cascade,
  data jsonb not null,
  rev bigint not null default 1,
  updated_at timestamptz not null default now(),
  old jsonb,              -- what it was a day ago, for repairs
  old_at timestamptz
);

-- One list for everything the public feed shows: chat, finds and notices from the owner.
create table public.ikan_feed (
  id bigint generated always as identity primary key,
  kind text not null check (kind in ('chat', 'find', 'news')),
  user_id uuid references public.ikan_players on delete cascade,
  body text,
  fish smallint,
  rank smallint,
  how text,
  at timestamptz not null default now(),
  hidden boolean not null default false
);
create index ikan_feed_user on public.ikan_feed (user_id, at desc);
create index ikan_feed_at on public.ikan_feed (at);

create table public.ikan_reports (
  feed_id bigint references public.ikan_feed on delete cascade,
  by_user uuid references public.ikan_players on delete cascade,
  at timestamptz not null default now(),
  primary key (feed_id, by_user)
);
create index ikan_reports_by on public.ikan_reports (by_user);

create table public.ikan_admins (user_id uuid primary key references auth.users on delete cascade);
create table public.ikan_words (word text primary key, whole_word boolean not null);
create table public.ikan_cfg (one boolean primary key default true check (one), open boolean not null default true);
insert into public.ikan_cfg default values;

alter table public.ikan_players enable row level security;
alter table public.ikan_saves enable row level security;
alter table public.ikan_feed enable row level security;
alter table public.ikan_reports enable row level security;
alter table public.ikan_admins enable row level security;
alter table public.ikan_words enable row level security;
alter table public.ikan_cfg enable row level security;
revoke all on public.ikan_players, public.ikan_saves, public.ikan_feed, public.ikan_reports, public.ikan_admins, public.ikan_words, public.ikan_cfg from public, anon, authenticated;

-- ---------------------------------------------------------------- helpers, not callable from outside
create function public.ikan_h_admin(u uuid) returns boolean language sql stable set search_path = '' as
$$ select exists (select 1 from public.ikan_admins where user_id = u) $$;

create function public.ikan_h_bad(p text) returns boolean language sql stable set search_path = '' as $$
  with n as (select translate(lower(p), '0134578@$', 'oieastbas') t)
  select exists (select 1 from public.ikan_words b, n
    where (not b.whole_word and regexp_replace(n.t, '[^a-z]', '', 'g') like '%' || b.word || '%')
       or (b.whole_word and b.word = any (regexp_split_to_array(n.t, '[^a-z]+')))) $$;

-- The signed-in Google player. Guests and strangers stop here.
create function public.ikan_h_me() returns public.ikan_players language plpgsql set search_path = '' as $$
declare u uuid := auth.uid(); p public.ikan_players;
begin
  if u is null or coalesce((auth.jwt() ->> 'is_anonymous')::boolean, false) then
    raise exception using errcode = 'P0001', message = 'Masuk dengan Google dahulu.';
  end if;
  if not (select open from public.ikan_cfg) and not public.ikan_h_admin(u) then
    raise exception using errcode = 'P0001', message = 'Server sedang ditutup sekejap.';
  end if;
  select * into p from public.ikan_players where user_id = u;
  if not found then
    insert into public.ikan_players (user_id, name)
    values (u, 'Pemain ' || substr(replace(gen_random_uuid()::text, '-', ''), 1, 8)) on conflict do nothing;
    select * into p from public.ikan_players where user_id = u;
  end if;
  return p;
end $$;

create function public.ikan_h_row(f public.ikan_feed, p public.ikan_players) returns jsonb language sql stable set search_path = '' as $$
  select jsonb_strip_nulls(jsonb_build_object('id', f.id, 'kind', f.kind, 'name', p.name, 'tag', p.tag, 'body', f.body, 'fish', f.fish,
    'rank', f.rank, 'how', f.how, 'at', (extract(epoch from f.at) * 1000)::bigint,
    'owner', case when public.ikan_h_admin(p.user_id) then true end)) $$;

-- ---------------------------------------------------------------- functions for the game
-- Who am I, and what is saved. Called once when the game opens.
create function public.ikan_hello() returns jsonb language plpgsql security definer set search_path = '' as $$
declare p public.ikan_players := public.ikan_h_me(); s public.ikan_saves;
begin
  update public.ikan_players set seen_at = now() where user_id = p.user_id;
  select * into s from public.ikan_saves where user_id = p.user_id;
  return jsonb_build_object('name', p.name, 'tag', p.tag, 'named', p.named_at is not null, 'admin', public.ikan_h_admin(p.user_id),
    'banned', p.banned, 'rev', coalesce(s.rev, 0), 'data', s.data, 'at', (extract(epoch from s.updated_at) * 1000)::bigint);
end $$;

-- Keep a save. p_rev is the version this phone last saw; if another phone saved since, nothing is written and that save comes back.
create function public.ikan_save(p_data jsonb, p_rev bigint) returns jsonb language plpgsql security definer set search_path = '' as $$
declare p public.ikan_players := public.ikan_h_me(); s public.ikan_saves; r bigint;
begin
  if jsonb_typeof(p_data) is distinct from 'object' or jsonb_typeof(p_data -> 'owned') is distinct from 'array'
     or jsonb_typeof(p_data -> 'coins') is distinct from 'number' or octet_length(p_data::text) > 400000 then
    raise exception using errcode = 'P0001', message = 'Simpanan tidak sah.';
  end if;
  select * into s from public.ikan_saves where user_id = p.user_id for update;
  if not found then
    insert into public.ikan_saves (user_id, data) values (p.user_id, p_data) on conflict do nothing returning rev into r;
    if r is null then select * into s from public.ikan_saves where user_id = p.user_id; end if;
  elsif s.rev = p_rev then
    update public.ikan_saves set data = p_data, rev = s.rev + 1, updated_at = now(),
      old = case when old_at is null or old_at < now() - interval '1 day' then s.data else old end,
      old_at = case when old_at is null or old_at < now() - interval '1 day' then now() else old_at end
    where user_id = p.user_id returning rev into r;
  end if;
  if r is null then
    return jsonb_build_object('conflict', true, 'rev', s.rev, 'data', s.data, 'at', (extract(epoch from s.updated_at) * 1000)::bigint);
  end if;
  update public.ikan_players set seen_at = now() where user_id = p.user_id;
  return jsonb_build_object('rev', r);
end $$;

create function public.ikan_rename(p_name text) returns jsonb language plpgsql security definer set search_path = '' as $$
declare p public.ikan_players := public.ikan_h_me(); n text := btrim(regexp_replace(regexp_replace(coalesce(p_name, ''), '[[:cntrl:]]', ' ', 'g'), '\s+', ' ', 'g'));
begin
  if n = p.name then return jsonb_build_object('name', n); end if;
  if char_length(n) not between 2 and 18 then return jsonb_build_object('error', 'Nama mesti 2 hingga 18 huruf.'); end if;
  if n !~ '^[[:alnum:]][[:alnum:] ._-]*$' then return jsonb_build_object('error', 'Guna huruf dan nombor sahaja.'); end if;
  if public.ikan_h_bad(n) or (not public.ikan_h_admin(p.user_id) and lower(n) ~ '(owner|admin|moderator|ikan ?laga)') then
    return jsonb_build_object('error', 'Nama itu tidak dibenarkan.'); end if;
  if p.named_at > now() - interval '1 minute' then return jsonb_build_object('error', 'Tunggu seminit sebelum tukar nama lagi.'); end if;
  begin
    update public.ikan_players set name = n, named_at = now() where user_id = p.user_id;
  exception when unique_violation then return jsonb_build_object('error', 'Nama itu sudah dipakai orang lain.'); end;
  return jsonb_build_object('name', n);
end $$;

-- What is new since p_after. Anyone may read, also without an account. 0 gives the latest 40.
create function public.ikan_news(p_after bigint default 0) returns jsonb language plpgsql security definer set search_path = '' as $$
declare u uuid := auth.uid(); l jsonb; g jsonb;
begin
  if not (select open from public.ikan_cfg) and not public.ikan_h_admin(u) then return jsonb_build_object('closed', true); end if;
  if u is not null then update public.ikan_players set seen_at = now() where user_id = u and seen_at < now() - interval '45 seconds'; end if;
  select jsonb_agg(public.ikan_h_row(f, p) order by f.id) into l
    from (select * from public.ikan_feed where id > p_after and not hidden order by id desc limit 40) f
    left join public.ikan_players p using (user_id);
  -- Messages taken down lately, so open chats drop them too.
  select jsonb_agg(id) into g from (select id from public.ikan_feed where hidden order by id desc limit 40) h;
  return jsonb_build_object('list', coalesce(l, '[]'), 'gone', coalesce(g, '[]'),
    'online', (select count(*) from public.ikan_players where seen_at > now() - interval '2 minutes'));
end $$;

create function public.ikan_chat(p_body text) returns jsonb language plpgsql security definer set search_path = '' as $$
declare p public.ikan_players := public.ikan_h_me(); v bigint;
  b text := btrim(regexp_replace(regexp_replace(coalesce(p_body, ''), '[[:cntrl:]]', ' ', 'g'), '\s+', ' ', 'g'));
begin
  if p.banned then return jsonb_build_object('error', 'Akaun ini tidak boleh berbual.'); end if;
  if p.muted_until > now() then
    return jsonb_build_object('error', format('Awak disenyapkan %s minit lagi.', ceil(extract(epoch from p.muted_until - now()) / 60)::int)); end if;
  if char_length(b) < 1 then return jsonb_build_object('error', 'Tulis mesej dahulu.'); end if;
  if char_length(b) > 160 then return jsonb_build_object('error', 'Mesej terlalu panjang.'); end if;
  if b ~* '(https?://|www\.|\.(com|net|org|my|io|gg|xyz|ly|me)(/|\s|$))' then return jsonb_build_object('error', 'Pautan tidak dibenarkan.'); end if;
  if public.ikan_h_bad(b) then return jsonb_build_object('error', 'Mesej itu tidak dibenarkan.'); end if;
  perform 1 from public.ikan_players where user_id = p.user_id for update;
  if exists (select 1 from public.ikan_feed where user_id = p.user_id and kind = 'chat' and at > now() - interval '3 seconds')
     or (select count(*) from public.ikan_feed where user_id = p.user_id and kind = 'chat' and at > now() - interval '1 minute') >= 10 then
    return jsonb_build_object('error', 'Perlahan sikit. Tunggu sekejap.'); end if;
  if exists (select 1 from public.ikan_feed where user_id = p.user_id and kind = 'chat' and lower(body) = lower(b) and at > now() - interval '30 seconds') then
    return jsonb_build_object('error', 'Mesej itu baru sahaja dihantar.'); end if;
  insert into public.ikan_feed (kind, user_id, body) values ('chat', p.user_id, b) returning id into v;
  update public.ikan_players set seen_at = now() where user_id = p.user_id;
  -- Old lines go now and then.
  if v % 50 = 0 then delete from public.ikan_feed where at < now() - interval '7 days'; end if;
  return jsonb_build_object('id', v);
end $$;

-- The text is made by the game from these numbers, so nothing can be written here.
-- Adds quieter lines to the shared talk: Epic finds, raised fish, rivals beaten and newcomers. Legendary (3) and Mythic (4) keep their own allowance.
create function public.ikan_find(p_fish int, p_rank int, p_how text) returns jsonb language plpgsql security definer set search_path = '' as $$
declare p public.ikan_players := public.ikan_h_me(); big boolean := p_rank in (3, 4);
begin
  if p.banned or p_fish is null or p_fish not between 0 and 999 or p_rank is null or p_how is null then return '{}'; end if;
  if not ((p_how in ('liar', 'biak', 'beli') and p_rank in (2, 3, 4)) or (p_how = 'besar' and p_rank = 1)
     or (p_how = 'laga' and p_rank = 0 and p_fish <= 9) or (p_how = 'baru' and p_rank = 0 and p_fish = 0 and p.created_at > now() - interval '1 day')) then return '{}'; end if;
  perform 1 from public.ikan_players where user_id = p.user_id for update;
  if p_how = 'baru' and exists (select 1 from public.ikan_feed where user_id = p.user_id and how = 'baru') then return '{}'; end if;
  if (select count(*) from public.ikan_feed where user_id = p.user_id and kind = 'find' and (rank in (3, 4)) = big and at > now() - interval '1 hour') >= (case when big then 8 else 6 end) then return '{}'; end if;
  insert into public.ikan_feed (kind, user_id, fish, rank, how) values ('find', p.user_id, p_fish, p_rank, p_how);
  return '{"ok":true}';
end $$;

create function public.ikan_report(p_id bigint) returns jsonb language plpgsql security definer set search_path = '' as $$
declare p public.ikan_players := public.ikan_h_me();
begin
  if (select count(*) from public.ikan_reports where by_user = p.user_id and at > now() - interval '1 hour') >= 10 then
    return jsonb_build_object('error', 'Cukup dulu laporan untuk sejam ini.'); end if;
  insert into public.ikan_reports (feed_id, by_user)
    select id, p.user_id from public.ikan_feed where id = p_id and kind = 'chat' and user_id <> p.user_id on conflict do nothing;
  -- Four different players are enough to hide a line until the owner looks.
  update public.ikan_feed set hidden = true where id = p_id and not public.ikan_h_admin(user_id)
    and (select count(*) from public.ikan_reports where feed_id = p_id) >= 4;
  return '{"ok":true}';
end $$;

create function public.ikan_admin(p_action text, p_args jsonb default '{}') returns jsonb language plpgsql security definer set search_path = '' as $$
declare u uuid := auth.uid(); t uuid; m text;
begin
  if u is null or not public.ikan_h_admin(u) then return jsonb_build_object('error', 'Tidak dibenarkan.'); end if;
  if p_action in ('mute', 'ban', 'unban') then
    select user_id into t from public.ikan_players where tag = (p_args ->> 'tag')::bigint;
    if t is null or public.ikan_h_admin(t) then return jsonb_build_object('error', 'Pemain tidak dijumpai.'); end if;
  end if;
  case p_action
    when 'hide' then update public.ikan_feed set hidden = true where id = (p_args ->> 'id')::bigint;
    when 'show' then update public.ikan_feed set hidden = false where id = (p_args ->> 'id')::bigint; delete from public.ikan_reports where feed_id = (p_args ->> 'id')::bigint;
    when 'mute' then update public.ikan_players set muted_until = now() + make_interval(mins => least(10080, greatest(1, coalesce((p_args ->> 'mins')::int, 60)))) where user_id = t;
    when 'ban' then
      update public.ikan_players set banned = true where user_id = t;
      update public.ikan_feed set hidden = true where user_id = t;
    when 'unban' then update public.ikan_players set banned = false, muted_until = null where user_id = t;
    when 'clear' then update public.ikan_feed set hidden = true where kind = 'chat' and not hidden;
    when 'say' then
      m := left(btrim(coalesce(p_args ->> 'text', '')), 160);
      if m = '' then return jsonb_build_object('error', 'Tulis pengumuman dahulu.'); end if;
      insert into public.ikan_feed (kind, user_id, body) select 'news', user_id, m from public.ikan_players where user_id = u;
    when 'open' then update public.ikan_cfg set open = coalesce((p_args ->> 'on')::boolean, true);
    when 'info' then null;
    else return jsonb_build_object('error', 'Arahan tidak dikenali.');
  end case;
  return jsonb_build_object('ok', true, 'open', (select open from public.ikan_cfg), 'players', (select count(*) from public.ikan_players),
    'online', (select count(*) from public.ikan_players where seen_at > now() - interval '2 minutes'),
    'today', (select count(*) from public.ikan_players where seen_at > now() - interval '1 day'),
    'banned', (select coalesce(jsonb_agg(jsonb_build_object('tag', tag, 'name', name)), '[]') from public.ikan_players where banned),
    'reports', (select coalesce(jsonb_agg(x), '[]') from (select public.ikan_h_row(f, p) || jsonb_build_object('n', count(*), 'hidden', f.hidden) x
      from public.ikan_reports r join public.ikan_feed f on f.id = r.feed_id join public.ikan_players p on p.user_id = f.user_id
      group by f.id, p.user_id order by count(*) desc limit 20) q));
end $$;

revoke execute on function public.ikan_h_admin(uuid), public.ikan_h_bad(text), public.ikan_h_me(), public.ikan_h_row(public.ikan_feed, public.ikan_players),
  public.ikan_hello(), public.ikan_save(jsonb, bigint), public.ikan_rename(text), public.ikan_news(bigint), public.ikan_chat(text),
  public.ikan_find(int, int, text), public.ikan_report(bigint), public.ikan_admin(text, jsonb) from public, anon, authenticated;
grant execute on function public.ikan_news(bigint) to anon, authenticated;
grant execute on function public.ikan_hello(), public.ikan_save(jsonb, bigint), public.ikan_rename(text), public.ikan_chat(text),
  public.ikan_find(int, int, text), public.ikan_report(bigint), public.ikan_admin(text, jsonb) to authenticated;
