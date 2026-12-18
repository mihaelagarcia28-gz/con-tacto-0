-- Comprobaciones de la fase 2: aislamiento entre usuarias, orden de la ruta y planes tras recaída.
\set ON_ERROR_STOP 1
\pset tuples_only on
\o /dev/null
begin;
insert into auth.users (id, email) values
  ('00000000-0000-0000-0000-0000000000c1', 'c@test'),
  ('00000000-0000-0000-0000-0000000000d1', 'd@test');
create function pg_temp.como(uid text) returns void language sql as
  $$ select set_config('request.jwt.claim.sub', uid, true); $$;
set local role authenticated;

select pg_temp.como('00000000-0000-0000-0000-0000000000c1');
insert into public.profiles (id, alias, adult_confirmed_at, health_consent_at)
  values ('00000000-0000-0000-0000-0000000000c1', 'Carla', now(), now());
update public.profiles set relationship_mode = 'pareja';
insert into public.daily_checkins (day, mood, urge) values (current_date, 3, 6);
insert into public.balance_moments (body, direction, effect) values ('Me cuidó cuando estuve enferma', 'recibido', 'suma');
insert into public.garden_flowers (kind, stage) values ('respira', 'brote');
insert into public.missions (key) values ('silenciar_chat');
insert into public.notes_to_self (body) values ('Esta noche pasará');
select public.start_streak(now() - interval '3 days');

-- Ruta: no se puede saltar al día 2
do $$ begin
  begin
    perform public.complete_route_day(2::smallint, current_date, null);
    raise exception 'FALLO: saltó al día 2';
  exception when raise_exception then
    if sqlerrm like 'FALLO%' then raise; end if;
  end;
end $$;
select public.complete_route_day(1::smallint, current_date - 1, 'Mi respuesta');
select public.complete_route_day(2::smallint, current_date, null);
-- No dos días nuevos en la misma fecha
do $$ begin
  begin
    perform public.complete_route_day(3::smallint, current_date, null);
    raise exception 'FALLO: abrió dos días el mismo día';
  exception when raise_exception then
    if sqlerrm like 'FALLO%' then raise; end if;
  end;
end $$;
-- No se puede escribir directamente en la ruta
do $$ begin
  begin
    insert into public.route_progress (day, completed_on) values (5, current_date);
    raise exception 'FALLO: insertó directamente en la ruta';
  exception when insufficient_privilege then null;
  end;
end $$;
do $$ begin
  assert (select count(*) from public.garden_flowers where kind = 'ruta') = 2, 'FALLO: cada día de ruta debe plantar una flor';
  assert (select relationship_mode from public.profiles) = 'pareja', 'FALLO: modo pareja';
end $$;

-- Recaída con plan
select public.register_relapse_with_plan('Le escribí', 'Una fecha especial', 'tristeza',
  'Si es su cumpleaños', 'Paso el día con mi hermana');
do $$ begin
  assert (select count(*) from public.if_then_plans where relapse_id is not null) = 1, 'FALLO: plan no guardado';
end $$;

-- D no ve nada de C
select pg_temp.como('00000000-0000-0000-0000-0000000000d1');
do $$
declare t text; n int;
begin
  foreach t in array array['daily_checkins','route_progress','garden_flowers','missions','if_then_plans','notes_to_self','balance_moments']
  loop
    execute format('select count(*) from public.%I', t) into n;
    assert n = 0, format('FALLO: D ve %s filas de C en %s', n, t);
  end loop;
end $$;

-- Borrar la cuenta de C se lleva todo
select pg_temp.como('00000000-0000-0000-0000-0000000000c1');
select public.delete_my_account();
reset role;
do $$
declare t text; n int;
begin
  foreach t in array array['daily_checkins','route_progress','garden_flowers','missions','if_then_plans','notes_to_self','balance_moments']
  loop
    execute format('select count(*) from public.%I', t) into n;
    assert n = 0, format('FALLO: quedaron %s filas en %s tras borrar la cuenta', n, t);
  end loop;
end $$;
\o
\echo 'fase2_checks: TODO OK'
rollback;
