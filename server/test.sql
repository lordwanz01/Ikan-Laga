-- Run on an empty local Postgres, never on the real server.
create role anon; create role authenticated; create role service_role; create schema auth; create table auth.users(id uuid primary key);
create function auth.uid() returns uuid language sql stable as $$ select nullif(current_setting('t.u',true),'')::uuid $$;
create function auth.jwt() returns jsonb language sql stable as $$ select jsonb_build_object('is_anonymous',current_setting('t.a',true)='1') $$;
grant usage on schema auth,public to anon,authenticated; grant execute on all functions in schema auth to anon,authenticated;
alter default privileges in schema public grant all on tables to anon,authenticated; alter default privileges in schema public grant execute on functions to anon,authenticated;
insert into auth.users select ('00000000-0000-0000-0000-00000000000'||n)::uuid from generate_series(1,7) n;
\i ikan.sql
insert into public.ikan_words values('babi',false),('sial',true); insert into public.ikan_admins values('00000000-0000-0000-0000-000000000001');
\set u '\'00000000-0000-0000-0000-00000000000'
\pset tuples_only on
\set ON_ERROR_STOP off
set role anon; set t.u=''; select 'anon news', ikan_news(0); select ikan_hello(); select * from ikan_players; select ikan_h_admin(null);
set role authenticated; set t.u='00000000-0000-0000-0000-000000000002'; set t.a='1'; select ikan_hello(); set t.a='';
select 'hello', ikan_hello()-'name'; select * from ikan_saves; update ikan_players set banned=false;
select 'save1', ikan_save('{"owned":[],"coins":5}',0); select 'save2', ikan_save('{"owned":[1],"coins":6}',1); select 'conflict', ikan_save('{"owned":[9],"coins":9}',1)-'at'; select ikan_save('[]',2); select ikan_save('{"owned":[1]}',2);
select 'name', ikan_rename('Ali'); select 'soon', ikan_rename('Abu'); select 'script', ikan_rename('<b>x');
select 'chat', ikan_chat('  hai   semua '); select 'fast', ikan_chat('lagi'); select 'link', ikan_chat('cuba abc.com'); select 'bad', ikan_chat('b@b1'); select 'empty', ikan_chat(' '); select 'long', ikan_chat(repeat('x',161));
select 'find', ikan_find(98,4,'liar'); select 'bad find', ikan_find(98,2,'liar'), ikan_find(9,4,'x');
set t.u='00000000-0000-0000-0000-000000000003'; select 'taken', ikan_rename('ali'); select 'owner', ikan_rename('Owner'); select 'admin?', ikan_admin('clear'); select 'other save', ikan_hello()->'data';
select 'own chat', ikan_chat('siapa ada?');
select 'report', ikan_report(1); set t.u='00000000-0000-0000-0000-000000000004'; select ikan_report(1); set t.u='00000000-0000-0000-0000-000000000005'; select ikan_report(1);
select 'three', jsonb_array_length(ikan_news(0)->'list'); set t.u='00000000-0000-0000-0000-000000000006'; select ikan_report(1); select 'four', ikan_news(0);
set t.u='00000000-0000-0000-0000-000000000001'; select 'me', ikan_hello()-'name'; select 'say', ikan_admin('say','{"text":"Selamat datang"}'); select 'show', ikan_admin('show','{"id":1}')->'ok';
select 'ban', ikan_admin('ban','{"tag":1002}')->'banned'; select 'close', ikan_admin('open','{"on":false}')->'open';
set t.u='00000000-0000-0000-0000-000000000003'; select 'closed', ikan_news(0); select ikan_chat('x'); set t.u='00000000-0000-0000-0000-000000000001'; select ikan_admin('open','{"on":true}')->'open';
set t.u='00000000-0000-0000-0000-000000000003'; select 'banned', ikan_chat('x'); select 'after', ikan_news(0);
reset role; \i undo.sql
select 'left', count(*) from pg_class where relname like 'ikan%'; select 'fn left', count(*) from pg_proc where proname like 'ikan%';
