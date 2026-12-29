-- Coins for everybody who already played when the gift was made. Run after daily.sql. ikan_daily_info carries them to the game,
-- and the save adds each once (user.gifts holds the numbers it added). New gift: insert into public.ikan_gifts (coins, note) values (300, '...');
create table public.ikan_gifts (
  id bigint generated always as identity primary key,
  coins int not null check (coins between 1 and 5000),
  note text not null check (char_length(note) <= 120),
  at timestamptz not null default now()
);
alter table public.ikan_gifts enable row level security;
revoke all on public.ikan_gifts from public, anon, authenticated;

create or replace function public.ikan_daily_info() returns jsonb language plpgsql security definer set search_path = '' as $$
declare p public.ikan_players := public.ikan_h_me();
begin
  return public.ikan_h_daily(p.user_id) || jsonb_build_object('gifts', (select coalesce(jsonb_agg(jsonb_build_object('id', id, 'coins', coins, 'note', note) order by id), '[]')
    from public.ikan_gifts where at > p.created_at));
end $$;
