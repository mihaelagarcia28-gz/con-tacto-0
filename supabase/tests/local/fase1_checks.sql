-- Comprobaciones de la fase 1 (RLS, recaídas, rol protegido, borrado de cuenta).
-- Se ejecuta con scripts/check-sql.sh sobre un Postgres local con el shim de Supabase.
\set ON_ERROR_STOP 1
\pset tuples_only on
\o /dev/null
begin;
insert into auth.users (id, email) values
  ('00000000-0000-0000-0000-00000000000a', 'a@test'),
  ('00000000-0000-0000-0000-00000000000b', 'b@test');

create function pg_temp.como(uid text) returns void language sql as
  $$ select set_config('request.jwt.claim.sub', uid, true); $$;

set local role authenticated;

-- Usuaria A crea su perfil, una racha y una entrada de diario
select pg_temp.como('00000000-0000-0000-0000-00000000000a');
insert into public.profiles (id, alias, country_code, adult_confirmed_at, health_consent_at)
  values ('00000000-0000-0000-0000-00000000000a', 'Luna', 'ES', now(), now());
select public.start_streak(now() - interval '10 days');
insert into public.journal_entries (urge, emotion) values (7, 'tristeza');
insert into public.private_letters (body) values ('Carta que nunca enviaré');

-- A no puede cambiarse el rol
do $$ begin
  begin
    update public.profiles set role = 'moderadora';
    raise exception 'FALLO: pudo cambiarse el rol';
  exception when insufficient_privilege then null;
  end;
end $$;

-- A no puede crear un perfil a nombre de B
do $$ begin
  begin
    insert into public.profiles (id, alias, adult_confirmed_at, health_consent_at)
      values ('00000000-0000-0000-0000-00000000000b', 'Falsa', now(), now());
    raise exception 'FALLO: creó un perfil ajeno';
  exception when insufficient_privilege then null;
  end;
end $$;

-- Recaída: cierra la racha de 10 días y abre otra
select public.register_relapse('Le escribí', 'Vi una foto', 'nostalgia');
do $$
declare d int; abiertas int; cerradas int;
begin
  select streak_days into d from public.relapses;
  assert d = 10, format('FALLO: la racha anterior debería tener 10 días y tiene %s', d);
  select count(*) filter (where ended_at is null), count(*) filter (where ended_at is not null)
    into abiertas, cerradas from public.streaks;
  assert abiertas = 1 and cerradas = 1, 'FALLO: rachas mal cerradas/abiertas';
end $$;

-- Usuaria B no ve nada de A
select pg_temp.como('00000000-0000-0000-0000-00000000000b');
do $$ begin
  assert (select count(*) from public.profiles) = 0, 'FALLO: B ve el perfil de A';
  assert (select count(*) from public.journal_entries) = 0, 'FALLO: B ve el diario de A';
  assert (select count(*) from public.private_letters) = 0, 'FALLO: B ve cartas de A';
  assert (select count(*) from public.streaks) = 0, 'FALLO: B ve rachas de A';
end $$;
delete from public.private_letters;  -- no borra nada de A (RLS)

-- A quema su carta (borrado real) y borra su cuenta
select pg_temp.como('00000000-0000-0000-0000-00000000000a');
do $$ begin
  assert (select count(*) from public.private_letters) = 1, 'FALLO: B borró la carta de A';
end $$;
delete from public.private_letters;
select public.delete_my_account();

reset role;
do $$ begin
  assert (select count(*) from public.journal_entries) = 0, 'FALLO: quedó diario tras borrar la cuenta';
  assert (select count(*) from public.streaks) = 0, 'FALLO: quedaron rachas tras borrar la cuenta';
  assert (select count(*) from auth.users) = 1, 'FALLO: no se borró el usuario';
end $$;

\o
\echo 'fase1_checks: TODO OK'
rollback;
