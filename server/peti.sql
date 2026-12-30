-- The locked chest of the rice field and its fish, Pusaka Hitam. Run after profil.sql.
-- The server counts the chests of each player and gives out the running number, so no two are alike and nobody picks his own. One for each player.
create table public.ikan_peti (
  user_id uuid primary key references public.ikan_players on delete cascade,
  opened int not null default 0,
  last_at timestamptz,
  no bigint unique,          -- the running number, once the fish was found
  no_at timestamptz
);
alter table public.ikan_peti enable row level security;
revoke all on public.ikan_peti from public, anon, authenticated;

create function public.ikan_peti_info() returns jsonb language sql stable security definer set search_path = '' as $$
  select jsonb_build_object('n', coalesce(max(opened), 0), 'no', max(no), 'all', (select count(*) from public.ikan_peti where no is not null)) from public.ikan_peti where user_id = auth.uid() $$;

-- 3 in 100 for each chest, and for sure at the 20th. A chest needs three keys, so two within two minutes are not real.
create function public.ikan_peti_open() returns jsonb language plpgsql security definer set search_path = '' as $$
declare p public.ikan_players := public.ikan_h_me(); r public.ikan_peti; won boolean := false;
begin
  if p.banned then return jsonb_build_object('error', 'Akaun ini tidak boleh membuka peti.'); end if;
  insert into public.ikan_peti (user_id) values (p.user_id) on conflict do nothing;
  select * into r from public.ikan_peti where user_id = p.user_id for update;
  if r.last_at > now() - interval '2 minutes' then return jsonb_build_object('error', 'Peti baru sahaja dibuka. Cuba sekejap lagi.'); end if;
  r.opened := r.opened + 1;
  if r.no is null and (r.opened >= 20 or random() < .03) then
    perform pg_advisory_xact_lock(hashtext('ikan_peti_no'));
    select coalesce(max(no), 0) + 1 into r.no from public.ikan_peti;
    won := true;
    insert into public.ikan_feed (kind, user_id, body, fish, rank, how) values ('find', p.user_id, r.no::text, 125, 3, 'siri');
  end if;
  update public.ikan_peti set opened = r.opened, last_at = now(), no = r.no, no_at = case when won then now() else no_at end where user_id = p.user_id;
  return jsonb_build_object('n', r.opened, 'no', r.no, 'won', won, 'all', (select count(*) from public.ikan_peti where no is not null));
end $$;

-- The player's card shows the number too.
alter function public.ikan_profile(bigint) rename to ikan_h_profile;
revoke execute on function public.ikan_h_profile(bigint) from public, anon, authenticated;
create function public.ikan_profile(p_tag bigint) returns jsonb language sql stable security definer set search_path = '' as $$
  select q.d || jsonb_strip_nulls(jsonb_build_object('siri', case when not q.d ? 'error' then (select t.no from public.ikan_peti t join public.ikan_players p using (user_id) where p.tag = p_tag) end))
  from (select public.ikan_h_profile(p_tag) d) q $$;

revoke execute on function public.ikan_peti_info(), public.ikan_peti_open(), public.ikan_profile(bigint) from public, anon, authenticated;
grant execute on function public.ikan_peti_info(), public.ikan_peti_open(), public.ikan_profile(bigint) to authenticated;
