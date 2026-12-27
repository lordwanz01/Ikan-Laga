-- Takes Ikan Laga out of the shared project again. FRUIT MY is not touched. All Ikan Laga saves are lost.
do $$ declare f record; begin
  for f in select p.oid::regprocedure s from pg_proc p where pronamespace = 'public'::regnamespace and proname like 'ikan\_%' loop execute 'drop function ' || f.s || ' cascade'; end loop;
end $$;
drop table if exists public.ikan_reports, public.ikan_feed, public.ikan_saves, public.ikan_players, public.ikan_admins, public.ikan_words, public.ikan_cfg;
