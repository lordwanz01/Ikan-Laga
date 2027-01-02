-- Moyang Atuk, the giant of Joran Atuk (v11/moyang.js): one for each player with all 80 kinds, numbered in the order they finish.
-- Kept as kind 111 in ikan_kail_myth, so that the profile shows fish 130 + 111 = 241 with its number. Nobody can land 111: no weight fits lo > hi.
insert into public.ikan_kail_fish (i, rank, lo, hi) values (111, 9, 1, 0) on conflict (i) do nothing;
create or replace function public.ikan_kail_giant() returns jsonb language plpgsql security definer set search_path to '' as $$
declare p public.ikan_players := public.ikan_h_me(); num int; n int; m int;
begin
  if p.banned then return '{}'; end if;
  perform 1 from public.ikan_players where user_id = p.user_id for update;
  select no into num from public.ikan_kail_myth where user_id = p.user_id and fish = 111;
  if num is not null then return jsonb_build_object('no', num); end if;
  select count(*) into n from public.ikan_saves s, jsonb_object_keys(s.data -> 'pancing' -> 'fish') k where s.user_id = p.user_id and k ~ '^[0-9]{1,2}$' and k::int < 80;
  select count(*) into m from public.ikan_kail_myth y join public.ikan_kail_fish f on f.i = y.fish where y.user_id = p.user_id and f.rank = 5;
  if n < 80 or m < 5 then return jsonb_build_object('error', 'Album belum cukup 80 ikan di pelayan. Cuba lagi sekejap.'); end if;
  perform pg_advisory_xact_lock(770127, 111);
  insert into public.ikan_kail_myth (fish, no, user_id) select 111, coalesce(max(no), 0) + 1, p.user_id from public.ikan_kail_myth where fish = 111 returning no into num;
  insert into public.ikan_feed (kind, user_id, fish, rank, how, body) values ('find', p.user_id, 241, 4, 'pancing', num::text);
  return jsonb_build_object('no', num);
end $$;
revoke execute on function public.ikan_kail_giant() from public, anon, authenticated;
grant execute on function public.ikan_kail_giant() to authenticated;
