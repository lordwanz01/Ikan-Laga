-- Support ("Sokong"): what was paid, the five numbered fish, and the wall of names. Run after ikan.sql.
-- A row in ikan_support may only ever come from a confirmed payment (ikan_h_paid) or from the owner's test, which is marked and never touches the real numbers.

create table public.ikan_support (
  id bigint generated always as identity primary key,
  user_id uuid references public.ikan_players on delete set null,
  sen int not null check (sen > 0),
  coins int not null,
  picks int not null,
  ref text unique,          -- the payment company's number, so one payment never counts twice
  test boolean not null default false,
  at timestamptz not null default now()
);
create index ikan_support_user on public.ikan_support (user_id);

-- Each kind of numbered fish and how many will ever exist. A promise to the players: "total" is never raised.
create table public.ikan_series (fish smallint primary key, total smallint not null, place smallint not null);
insert into public.ikan_series values (114, 20, 1), (17, 20, 2), (31, 20, 3), (94, 20, 4), (95, 20, 5);

create table public.ikan_numbered (
  fish smallint not null references public.ikan_series,
  no smallint not null check (no > 0),
  user_id uuid references public.ikan_players on delete set null,
  test boolean not null default false,
  at timestamptz not null default now(),
  primary key (fish, no, test),
  unique (user_id, fish)
);

create table public.ikan_wall (user_id uuid primary key references public.ikan_players on delete cascade, words text not null);
alter table public.ikan_cfg add column pay boolean not null default false;

alter table public.ikan_support enable row level security;
alter table public.ikan_series enable row level security;
alter table public.ikan_numbered enable row level security;
alter table public.ikan_wall enable row level security;
revoke all on public.ikan_support, public.ikan_series, public.ikan_numbered, public.ikan_wall from public, anon, authenticated;

-- 1 Penyokong (RM2), 2 gold name (RM5), 3 gold border (RM10), 4 diamond border (RM20), by everything given so far.
create function public.ikan_h_level(u uuid) returns int language sql stable set search_path = '' as $$
  select case when s >= 2000 then 4 when s >= 1000 then 3 when s >= 500 then 2 when s >= 200 then 1 else 0 end
  from (select coalesce(sum(sen), 0) s from public.ikan_support where user_id = u) q $$;

create or replace function public.ikan_h_row(f public.ikan_feed, p public.ikan_players) returns jsonb language sql stable set search_path = '' as $$
  select jsonb_strip_nulls(jsonb_build_object('id', f.id, 'kind', f.kind, 'name', p.name, 'tag', p.tag, 'body', f.body, 'fish', f.fish,
    'rank', f.rank, 'how', f.how, 'at', (extract(epoch from f.at) * 1000)::bigint,
    'owner', case when public.ikan_h_admin(p.user_id) then true end,
    'sup', case when p.user_id is not null then nullif(public.ikan_h_level(p.user_id), 0) end)) $$;

-- Only four amounts exist. Coins and picks are fixed here, not by the browser.
create function public.ikan_h_paid(u uuid, p_sen int, p_ref text, p_test boolean) returns boolean language plpgsql set search_path = '' as $$
declare c int; k int; n bigint;
begin
  select q.c, q.k into c, k from (values (200, 200, 0), (500, 500, 1), (1000, 1200, 2), (2000, 3000, 4)) q(sen, c, k) where q.sen = p_sen;
  if c is null then return false; end if;
  insert into public.ikan_support (user_id, sen, coins, picks, ref, test) values (u, p_sen, c, k, p_ref, p_test) on conflict (ref) do nothing returning id into n;
  if n is null then return false; end if;
  if not p_test then insert into public.ikan_feed (kind, user_id, fish, rank, how) values ('find', u, 0, 0, 'sokong'); end if;
  return true;
end $$;

-- Everything the support screen shows. Anyone may look; "mine" is there for a signed-in player.
create function public.ikan_support_info() returns jsonb language plpgsql stable security definer set search_path = '' as $$
declare u uuid := auth.uid(); m jsonb;
begin
  if exists (select 1 from public.ikan_players where user_id = u) then
    select jsonb_build_object('total', coalesce(sum(sen), 0), 'level', public.ikan_h_level(u),
      'picks', coalesce(sum(picks), 0) - (select count(*) from public.ikan_numbered where user_id = u),
      'got', (select coalesce(jsonb_agg(jsonb_build_object('fish', fish, 'no', no) order by at), '[]') from public.ikan_numbered where user_id = u),
      'pays', coalesce(jsonb_agg(jsonb_build_object('id', id, 'coins', coins) order by id), '[]'),
      'words', (select words from public.ikan_wall where user_id = u)) into m
    from public.ikan_support where user_id = u;
  end if;
  return jsonb_build_object('pay', (select pay from public.ikan_cfg), 'mine', m,
    'stock', (select jsonb_agg(jsonb_build_object('fish', s.fish, 'total', s.total,
      'left', s.total - (select count(*) from public.ikan_numbered n where n.fish = s.fish and (not n.test or n.user_id = u))) order by s.place) from public.ikan_series s),
    'count', (select count(distinct user_id) from public.ikan_support where not test or user_id = u),
    'wall', (select coalesce(jsonb_agg(jsonb_build_object('n', n, 'name', p.name, 'tag', p.tag, 'level', public.ikan_h_level(p.user_id), 'words', w.words) order by n desc), '[]')
      from (select user_id, row_number() over (order by min(id)) n from public.ikan_support where (not test or user_id = u) and user_id is not null group by user_id order by 2 desc limit 60) q
      join public.ikan_players p using (user_id) left join public.ikan_wall w using (user_id) where not p.banned));
end $$;

-- Take one numbered fish. The lowest free number goes out, one of each kind to a player.
create function public.ikan_support_pick(p_fish int) returns jsonb language plpgsql security definer set search_path = '' as $$
declare p public.ikan_players := public.ikan_h_me(); t int; v int; tst boolean;
begin
  perform 1 from public.ikan_players where user_id = p.user_id for update;
  select total into t from public.ikan_series where fish = p_fish for update;
  if t is null then return jsonb_build_object('error', 'Ikan itu tiada dalam siri ini.'); end if;
  if exists (select 1 from public.ikan_numbered where user_id = p.user_id and fish = p_fish) then return jsonb_build_object('error', 'Awak dah ada ikan ini. Pilih yang lain.'); end if;
  if (select count(*) from public.ikan_numbered where user_id = p.user_id) >= (select coalesce(sum(picks), 0) from public.ikan_support where user_id = p.user_id) then
    return jsonb_build_object('error', 'Tiada pilihan lagi.'); end if;
  -- Real picks are used first; whatever the owner's test added gives test numbers only.
  tst := (select count(*) from public.ikan_numbered where user_id = p.user_id and not test) >= (select coalesce(sum(picks), 0) from public.ikan_support where user_id = p.user_id and not test);
  select min(g) into v from generate_series(1, t) g where not exists (select 1 from public.ikan_numbered where fish = p_fish and no = g and test = tst);
  if v is null then return jsonb_build_object('error', 'Alamak, ikan itu baru sahaja habis. Pilih yang lain.'); end if;
  insert into public.ikan_numbered (fish, no, user_id, test) values (p_fish, v, p.user_id, tst);
  if not tst then insert into public.ikan_feed (kind, user_id, fish, rank, how, body) values ('find', p.user_id, p_fish, 3, 'nombor', lpad(v::text, 2, '0') || '/' || t); end if;
  return jsonb_build_object('fish', p_fish, 'no', v, 'total', t);
end $$;

create function public.ikan_support_words(p_text text) returns jsonb language plpgsql security definer set search_path = '' as $$
declare p public.ikan_players := public.ikan_h_me(); b text := btrim(regexp_replace(regexp_replace(coalesce(p_text, ''), '[[:cntrl:]]', ' ', 'g'), '\s+', ' ', 'g'));
begin
  if p.banned or p.muted_until > now() or public.ikan_h_level(p.user_id) = 0 then return jsonb_build_object('error', 'Untuk penyokong sahaja.'); end if;
  if char_length(b) not between 1 and 40 then return jsonb_build_object('error', 'Ucapan 1 hingga 40 huruf.'); end if;
  if public.ikan_h_bad(b) or b ~* '(https?://|www\.|\.(com|net|org|my|io|gg|xyz|ly|me)(/|\s|$))' then return jsonb_build_object('error', 'Ucapan itu tidak dibenarkan.'); end if;
  insert into public.ikan_wall values (p.user_id, b) on conflict (user_id) do update set words = b;
  return '{"ok":true}';
end $$;

-- For the owner: try an amount, clear the tries, or take words off the wall. It cannot create anything real.
create function public.ikan_support_owner(p_action text, p_args jsonb default '{}') returns jsonb language plpgsql security definer set search_path = '' as $$
declare u uuid := auth.uid();
begin
  if u is null or not public.ikan_h_admin(u) then return jsonb_build_object('error', 'Tidak dibenarkan.'); end if;
  if p_action = 'test' then
    if not public.ikan_h_paid(u, (p_args ->> 'sen')::int, null, true) then return jsonb_build_object('error', 'Jumlah tidak sah.'); end if;
  elsif p_action = 'reset' then
    delete from public.ikan_numbered where user_id = u and test;
    delete from public.ikan_support where user_id = u and test;
    if public.ikan_h_level(u) = 0 then delete from public.ikan_wall where user_id = u; end if;
  elsif p_action = 'words' then
    delete from public.ikan_wall where user_id = (select user_id from public.ikan_players where tag = (p_args ->> 'tag')::bigint);
  else return jsonb_build_object('error', 'Arahan tidak dikenali.');
  end if;
  return '{"ok":true}';
end $$;

revoke execute on function public.ikan_h_level(uuid), public.ikan_h_paid(uuid, int, text, boolean), public.ikan_h_row(public.ikan_feed, public.ikan_players),
  public.ikan_support_info(), public.ikan_support_pick(int), public.ikan_support_words(text), public.ikan_support_owner(text, jsonb) from public, anon, authenticated;
grant execute on function public.ikan_support_info() to anon, authenticated;
grant execute on function public.ikan_support_pick(int), public.ikan_support_words(text), public.ikan_support_owner(text, jsonb) to authenticated;
