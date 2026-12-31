-- How far new visitors get, as plain counts by day. No name, account, address or device is kept.
create table public.ikan_steps (day date not null, src text not null, step text not null, n int not null default 0, primary key (day, src, step));
alter table public.ikan_steps enable row level security;
revoke all on public.ikan_steps from public, anon, authenticated;
create function public.ikan_step(p_step text, p_src text) returns void language plpgsql security definer set search_path = '' as $$
begin
  if p_step is null or p_step not in ('buka', 'main', 'ikan', 'makan', 'laga', 'habis', 'keluar', 'pindah', 'login', 'google', 'masuk', 'balik') or p_src is null or p_src not in ('app', 'web', 'ikon') then return; end if;
  insert into public.ikan_steps as s (day, src, step, n) values ((now() at time zone 'Asia/Kuala_Lumpur')::date, p_src, p_step, 1)
    on conflict (day, src, step) do update set n = s.n + 1 where s.n < 200000;
end $$;
create function public.ikan_funnel() returns jsonb language plpgsql security definer set search_path = '' as $$
declare p public.ikan_players := public.ikan_h_me();
begin
  if not public.ikan_h_admin(p.user_id) then return jsonb_build_object('error', 'Tidak dibenarkan.'); end if;
  return (select coalesce(jsonb_agg(jsonb_build_object('day', day, 'src', src, 'step', step, 'n', n)), '[]') from public.ikan_steps where day > (now() at time zone 'Asia/Kuala_Lumpur')::date - 7);
end $$;
revoke execute on function public.ikan_step(text, text), public.ikan_funnel() from public, anon, authenticated;
grant execute on function public.ikan_step(text, text) to anon, authenticated;
grant execute on function public.ikan_funnel() to authenticated;
