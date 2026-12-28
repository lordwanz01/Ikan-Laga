-- The five-day gift. The server's clock decides the day (Malaysian time), so a phone's date cannot. Run after ikan.sql.
-- A missed day loses nothing: the next gift simply waits. The fifth gift is the Legendary once in a lifetime of the account.
create table public.ikan_daily (
  id bigint generated always as identity primary key,
  user_id uuid not null references public.ikan_players on delete cascade,
  day date not null,
  step smallint not null check (step between 1 and 5),
  legend boolean not null default false,
  at timestamptz not null default now(),
  unique (user_id, day)
);
create unique index ikan_daily_legend on public.ikan_daily (user_id) where legend;
alter table public.ikan_daily enable row level security;
revoke all on public.ikan_daily from public, anon, authenticated;

-- next: the step that waits. rows: gifts of today and yesterday, which the save may still have to add (it remembers the last id it added).
create function public.ikan_h_daily(u uuid) returns jsonb language sql stable set search_path = '' as $$
  select jsonb_build_object('next', (count(id) % 5) + 1, 'legend', coalesce(bool_or(legend), false),
    'ready', not coalesce(bool_or(day >= t), false),
    'left', extract(epoch from (t + 1)::timestamp - (now() at time zone 'Asia/Kuala_Lumpur'))::int,
    'rows', coalesce(jsonb_agg(jsonb_build_object('id', id, 'step', step, 'legend', legend) order by id) filter (where day >= t - 1), '[]'))
  from (select (now() at time zone 'Asia/Kuala_Lumpur')::date t) d left join public.ikan_daily on user_id = u group by t $$;

create function public.ikan_daily_info() returns jsonb language plpgsql security definer set search_path = '' as $$
declare p public.ikan_players := public.ikan_h_me();
begin
  return public.ikan_h_daily(p.user_id);
end $$;

create function public.ikan_daily_take() returns jsonb language plpgsql security definer set search_path = '' as $$
declare p public.ikan_players := public.ikan_h_me(); n int; had boolean;
begin
  if p.banned then return jsonb_build_object('error', 'Akaun ini disekat.'); end if;
  perform 1 from public.ikan_players where user_id = p.user_id for update;
  select count(*), coalesce(bool_or(legend), false) into n, had from public.ikan_daily where user_id = p.user_id;
  insert into public.ikan_daily (user_id, day, step, legend)
    values (p.user_id, (now() at time zone 'Asia/Kuala_Lumpur')::date, n % 5 + 1, n % 5 = 4 and not had) on conflict (user_id, day) do nothing;
  return public.ikan_h_daily(p.user_id);
end $$;

revoke execute on function public.ikan_h_daily(uuid), public.ikan_daily_info(), public.ikan_daily_take() from public, anon, authenticated;
grant execute on function public.ikan_daily_info(), public.ikan_daily_take() to authenticated;
