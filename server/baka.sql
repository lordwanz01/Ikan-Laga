-- Buku Baka: fish that are only born from one secret pair. Run after pancing.sql. The pairs themselves are NOT in this public repository;
-- they are rows of ikan_baka, filled by hand. a <= b and child are designs (0-based, as in the game). ha/hb: 'rank:where:tail' of each parent, all that a player is told.
create table if not exists public.ikan_baka (child int primary key, a int not null, b int not null, pct numeric not null, clue text not null, ha text not null, hb text not null, check (a <= b));
-- tries: how often this player paired the right two. due: young of this kind that may still grow up. test: made before the book was open.
create table if not exists public.ikan_baka_luck (user_id uuid not null references public.ikan_players on delete cascade, child int not null, tries int not null default 0, due int not null default 0,
  found timestamptz, at timestamptz not null default now(), test boolean not null default false, primary key (user_id, child, test));
-- easy: both parents are shown from the start. shape: outline and main colours of a parent, all a player sees of one that is still unknown (rows by hand as well).
alter table public.ikan_baka add column if not exists easy boolean not null default false;
create table if not exists public.ikan_baka_shape (look int primary key, pts text not null, cols text not null);
-- Parents a player has met: paired once with anything, and right for at least one fish of the book.
create table if not exists public.ikan_baka_known (user_id uuid not null references public.ikan_players on delete cascade, look int not null, test boolean not null default false, primary key (user_id, look, test));
create table if not exists public.ikan_baka_cfg (one boolean primary key default true check (one), open boolean not null default false);
insert into public.ikan_baka_cfg default values on conflict do nothing;
create index if not exists ikan_baka_luck_first on public.ikan_baka_luck (child, found) where found is not null;
alter table public.ikan_baka enable row level security;
alter table public.ikan_baka_luck enable row level security;
alter table public.ikan_baka_cfg enable row level security;
alter table public.ikan_baka_shape enable row level security;
alter table public.ikan_baka_known enable row level security;
revoke all on public.ikan_baka, public.ikan_baka_luck, public.ikan_baka_cfg, public.ikan_baka_shape, public.ikan_baka_known from anon, authenticated;

-- Each failed pairing of the right two adds a tenth, up to three times the first chance.
create or replace function public.ikan_h_baka_pct(p numeric, tries int) returns numeric language sql immutable set search_path = '' as
$$ select round(p * (1 + least(greatest(tries, 0), 20) * 0.1), 2) $$;

-- book: the clues and what this player knows. try {a,b}: five draws for a pair. grown {c}: such a young is full grown.
create or replace function public.ikan_baka(p_action text, p_args jsonb default '{}') returns jsonb language plpgsql security definer set search_path = '' as $$
declare p public.ikan_players := public.ikan_h_me(); boss boolean := public.ikan_h_admin(p.user_id); live boolean := (select open from public.ikan_baka_cfg);
  x int; y int; c int; r record; young int[] := array[null, null, null, null, null]::int[]; best numeric; hit boolean := false; roll numeric; first boolean; sure int; half int[];
begin
  if p.banned or not (live or boss) then return '{"open":false}'; end if;
  if p_action = 'book' then
    return jsonb_build_object('open', true, 'trial', not live, 'list', (select coalesce(jsonb_agg(jsonb_strip_nulls(jsonb_build_object('c', k.child, 'clue', k.clue, 'ha', k.ha, 'hb', k.hb,
        'pct', public.ikan_h_baka_pct(k.pct, l.tries), 'tries', l.tries, 'found', case when l.found is not null then true end,
        'a', case when o.a then k.a end, 'b', case when o.b then k.b end, 'easy', case when k.easy then true end,
        'sa', case when not o.a then sa.pts || '.' || sa.cols end, 'sb', case when not o.b then sb.pts || '.' || sb.cols end,
        'uji', case when boss and not live then jsonb_build_array(k.a, k.b) end, 'who', f.name, 'n', f.n)) order by k.child), '[]')
      from public.ikan_baka k left join public.ikan_baka_luck l on l.child = k.child and l.user_id = p.user_id and l.test = not live
      cross join lateral (select k.easy or coalesce(l.tries, 0) > 0 or l.found is not null or exists (select 1 from public.ikan_baka_known w where w.user_id = p.user_id and w.look = k.a and w.test = not live) as a,
        k.easy or coalesce(l.tries, 0) > 0 or l.found is not null or exists (select 1 from public.ikan_baka_known w where w.user_id = p.user_id and w.look = k.b and w.test = not live) as b) o
      left join public.ikan_baka_shape sa on sa.look = k.a left join public.ikan_baka_shape sb on sb.look = k.b
      left join lateral (select (array_agg(q.name order by z.found))[1] as name, nullif(count(*), 0) as n from public.ikan_baka_luck z join public.ikan_players q using (user_id)
        where z.child = k.child and z.found is not null and z.test = not live) f on true));
  end if;
  perform 1 from public.ikan_players where user_id = p.user_id for update;
  if p_action = 'try' then
    x := least((p_args ->> 'a')::int, (p_args ->> 'b')::int); y := greatest((p_args ->> 'a')::int, (p_args ->> 'b')::int); sure := case when boss then (p_args ->> 'sure')::int end;
    -- One brood takes five minutes in the game, so nobody can run through all pairs from outside it. child -1 keeps the clock.
    if not boss and exists (select 1 from public.ikan_baka_luck where user_id = p.user_id and child = -1 and at > now() - interval '200 seconds') then return '{"young":[]}'; end if;
    insert into public.ikan_baka_luck (user_id, child, test) values (p.user_id, -1, not live) on conflict (user_id, child, test) do update set at = now();
    with q as (insert into public.ikan_baka_known (user_id, look, test) select distinct p.user_id, v, not live from unnest(array[x, y]) v
        where exists (select 1 from public.ikan_baka k where not k.easy and v in (k.a, k.b)) on conflict do nothing returning look)
      select array_agg(look) into half from q;
    for r in select k.child, k.pct, coalesce(l.tries, 0) as tries from public.ikan_baka k left join public.ikan_baka_luck l on l.child = k.child and l.user_id = p.user_id and l.test = not live where k.a = x and k.b = y order by k.child loop
      hit := true; best := greatest(coalesce(best, 0), public.ikan_h_baka_pct(r.pct, r.tries + 1)); c := 0;
      for i in 1 .. 5 loop
        roll := random() * 100;
        if young[i] is null and roll < public.ikan_h_baka_pct(r.pct, r.tries) or i = 1 and sure is not distinct from r.child then young[i] := r.child; c := c + 1; end if;
      end loop;
      insert into public.ikan_baka_luck (user_id, child, tries, due, test) values (p.user_id, r.child, 1, c, not live)
        on conflict (user_id, child, test) do update set tries = ikan_baka_luck.tries + 1, due = least(ikan_baka_luck.due + excluded.due, 50), at = now();
    end loop;
    return jsonb_strip_nulls(jsonb_build_object('right', case when hit then true end, 'pct', best, 'half', to_jsonb(half))) || jsonb_build_object('young', to_jsonb(young));
  end if;
  if p_action = 'grown' then
    c := (p_args ->> 'c')::int;
    update public.ikan_baka_luck set due = due - 1, found = coalesce(ikan_baka_luck.found, now()) where user_id = p.user_id and child = c and child >= 0 and due > 0 and test = not live;
    if not found then return '{"ok":false}'; end if;
    first := not exists (select 1 from public.ikan_baka_luck where ikan_baka_luck.child = c and ikan_baka_luck.found is not null and test = not live and user_id <> p.user_id);
    return jsonb_build_object('ok', true, 'first', first);
  end if;
  return '{}';
end $$;
revoke all on function public.ikan_baka(text, jsonb), public.ikan_h_baka_pct(numeric, int) from public, anon, authenticated;
grant execute on function public.ikan_baka(text, jsonb) to authenticated;
