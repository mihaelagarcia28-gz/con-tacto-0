-- =====================================================================
-- Con tacto 0 · Fase 1: perfiles, contador, recaídas, SOS, diario, cartas privadas
-- Principio: cada usuaria solo puede ver y tocar sus propios datos (RLS).
-- =====================================================================

-- ---------------------------------------------------------------------
-- Perfiles (anónimos: alias, nunca nombre real ni foto)
-- ---------------------------------------------------------------------
create table public.profiles (
  id                  uuid primary key references auth.users (id) on delete cascade,
  alias               text not null check (char_length(btrim(alias)) between 2 and 24),
  country_code        char(2) check (country_code ~ '^[A-Z]{2}$'),
  city                text check (char_length(city) <= 60),
  adult_confirmed_at  timestamptz not null,           -- declaración +18
  health_consent_at   timestamptz not null,           -- consentimiento explícito (RGPD art. 9)
  role                text not null default 'usuaria' check (role in ('usuaria', 'moderadora')),
  created_at          timestamptz not null default now()
);
comment on table public.profiles is 'Perfil anónimo. Sin nombre real, sin foto, sin teléfono.';

alter table public.profiles enable row level security;

create policy "perfil: leer el propio" on public.profiles
  for select to authenticated using (id = (select auth.uid()));
create policy "perfil: crear el propio" on public.profiles
  for insert to authenticated with check (id = (select auth.uid()));
create policy "perfil: editar el propio" on public.profiles
  for update to authenticated using (id = (select auth.uid())) with check (id = (select auth.uid()));

-- Una usuaria nunca puede cambiarse el rol ni las fechas de consentimiento:
-- solo se le dan permisos sobre columnas concretas.
revoke insert, update on public.profiles from anon, authenticated;
grant insert (id, alias, country_code, city, adult_confirmed_at, health_consent_at)
  on public.profiles to authenticated;
grant update (alias, country_code, city) on public.profiles to authenticated;

-- ---------------------------------------------------------------------
-- Mis razones para el contacto cero (se muestran en el SOS)
-- ---------------------------------------------------------------------
create table public.reasons (
  id          uuid primary key default gen_random_uuid(),
  user_id     uuid not null default auth.uid() references auth.users (id) on delete cascade,
  body        text not null check (char_length(btrim(body)) between 1 and 500),
  created_at  timestamptz not null default now()
);
create index reasons_user_idx on public.reasons (user_id, created_at);

-- ---------------------------------------------------------------------
-- Rachas de contacto cero. La racha abierta (ended_at is null) es la actual.
-- Las rachas cerradas se muestran como logros, nunca como fracasos.
-- ---------------------------------------------------------------------
create table public.streaks (
  id          uuid primary key default gen_random_uuid(),
  user_id     uuid not null default auth.uid() references auth.users (id) on delete cascade,
  started_at  timestamptz not null default now(),
  ended_at    timestamptz,
  created_at  timestamptz not null default now(),
  check (ended_at is null or ended_at >= started_at),
  check (started_at <= now() + interval '1 day')
);
create unique index streaks_one_open_per_user on public.streaks (user_id) where ended_at is null;
create index streaks_user_idx on public.streaks (user_id, started_at desc);

-- ---------------------------------------------------------------------
-- Recaídas: qué pasó, qué lo desencadenó, cómo se sintió
-- ---------------------------------------------------------------------
create table public.relapses (
  id             uuid primary key default gen_random_uuid(),
  user_id        uuid not null default auth.uid() references auth.users (id) on delete cascade,
  streak_id      uuid references public.streaks (id) on delete set null,
  streak_days    integer not null default 0 check (streak_days >= 0),
  occurred_at    timestamptz not null default now(),
  what_happened  text check (char_length(what_happened) <= 2000),
  trigger        text check (char_length(trigger) <= 500),
  feeling        text check (char_length(feeling) <= 100),
  created_at     timestamptz not null default now()
);
create index relapses_user_idx on public.relapses (user_id, occurred_at desc);

-- ---------------------------------------------------------------------
-- Sesiones SOS
-- ---------------------------------------------------------------------
create table public.sos_sessions (
  id                    uuid primary key default gen_random_uuid(),
  user_id               uuid not null default auth.uid() references auth.users (id) on delete cascade,
  emotion               text check (char_length(emotion) <= 100),
  alternative_action    text check (char_length(alternative_action) <= 200),
  still_wants_to_write  text check (still_wants_to_write in ('si', 'no', 'no_se')),
  created_at            timestamptz not null default now()
);
create index sos_user_idx on public.sos_sessions (user_id, created_at desc);

-- ---------------------------------------------------------------------
-- Diario
-- ---------------------------------------------------------------------
create table public.journal_entries (
  id          uuid primary key default gen_random_uuid(),
  user_id     uuid not null default auth.uid() references auth.users (id) on delete cascade,
  urge        smallint not null check (urge between 0 and 10),   -- ganas de escribirle
  emotion     text check (char_length(emotion) <= 100),
  trigger     text check (char_length(trigger) <= 500),
  note        text check (char_length(note) <= 5000),
  created_at  timestamptz not null default now()
);
create index journal_user_idx on public.journal_entries (user_id, created_at desc);

-- ---------------------------------------------------------------------
-- Cartas privadas (nunca se envían). «Quemar» = DELETE real, sin papelera.
-- ---------------------------------------------------------------------
create table public.private_letters (
  id          uuid primary key default gen_random_uuid(),
  user_id     uuid not null default auth.uid() references auth.users (id) on delete cascade,
  body        text not null check (char_length(btrim(body)) between 1 and 10000),
  created_at  timestamptz not null default now(),
  updated_at  timestamptz not null default now()
);
create index private_letters_user_idx on public.private_letters (user_id, created_at desc);

-- ---------------------------------------------------------------------
-- RLS común: solo la dueña lee, crea, edita y borra.
-- ---------------------------------------------------------------------
do $$
declare t text;
begin
  foreach t in array array['reasons', 'streaks', 'relapses', 'sos_sessions', 'journal_entries', 'private_letters']
  loop
    execute format('alter table public.%I enable row level security', t);
    execute format('create policy "solo la dueña: leer" on public.%I for select to authenticated using (user_id = (select auth.uid()))', t);
    execute format('create policy "solo la dueña: crear" on public.%I for insert to authenticated with check (user_id = (select auth.uid()))', t);
    execute format('create policy "solo la dueña: editar" on public.%I for update to authenticated using (user_id = (select auth.uid())) with check (user_id = (select auth.uid()))', t);
    execute format('create policy "solo la dueña: borrar" on public.%I for delete to authenticated using (user_id = (select auth.uid()))', t);
    execute format('revoke all on public.%I from anon', t);
  end loop;
end $$;

-- El historial de recaídas no se reescribe (solo se borra con la cuenta).
drop policy "solo la dueña: editar" on public.relapses;

-- ---------------------------------------------------------------------
-- Funciones
-- ---------------------------------------------------------------------

-- Empezar (o reajustar) la racha actual. Si ya hay una abierta, cambia su fecha de inicio.
create or replace function public.start_streak(p_started_at timestamptz default now())
returns public.streaks
language plpgsql
security invoker
set search_path = ''
as $$
declare r public.streaks;
begin
  if (select auth.uid()) is null then
    raise exception 'Necesitas iniciar sesión';
  end if;
  if p_started_at > now() then
    p_started_at := now();
  end if;

  update public.streaks set started_at = p_started_at
   where user_id = (select auth.uid()) and ended_at is null
  returning * into r;

  if not found then
    insert into public.streaks (user_id, started_at)
    values ((select auth.uid()), p_started_at)
    returning * into r;
  end if;
  return r;
end $$;

-- Registrar una recaída sin culpa: cierra la racha (que queda como logro),
-- guarda lo que pasó y abre una racha nueva desde ahora. Todo o nada.
create or replace function public.register_relapse(
  p_what_happened text default null,
  p_trigger text default null,
  p_feeling text default null
)
returns public.relapses
language plpgsql
security invoker
set search_path = ''
as $$
declare
  v_uid uuid := (select auth.uid());
  v_streak public.streaks;
  v_relapse public.relapses;
  v_days integer := 0;
begin
  if v_uid is null then
    raise exception 'Necesitas iniciar sesión';
  end if;

  update public.streaks set ended_at = now()
   where user_id = v_uid and ended_at is null
  returning * into v_streak;

  if found then
    v_days := floor(extract(epoch from (v_streak.ended_at - v_streak.started_at)) / 86400)::integer;
  end if;

  insert into public.relapses (user_id, streak_id, streak_days, what_happened, trigger, feeling)
  values (v_uid, v_streak.id, v_days,
          nullif(btrim(p_what_happened), ''), nullif(btrim(p_trigger), ''), nullif(btrim(p_feeling), ''))
  returning * into v_relapse;

  insert into public.streaks (user_id, started_at) values (v_uid, now());
  return v_relapse;
end $$;

-- Borrar la cuenta y TODO su contenido (RGPD, derecho de supresión).
-- Borra el usuario de auth; todas las tablas caen en cascada.
create or replace function public.delete_my_account()
returns void
language plpgsql
security definer
set search_path = ''
as $$
declare v_uid uuid := (select auth.uid());
begin
  if v_uid is null then
    raise exception 'Necesitas iniciar sesión';
  end if;
  delete from auth.users where id = v_uid;
end $$;

revoke execute on function public.start_streak(timestamptz) from public, anon;
revoke execute on function public.register_relapse(text, text, text) from public, anon;
revoke execute on function public.delete_my_account() from public, anon;
grant execute on function public.start_streak(timestamptz) to authenticated;
grant execute on function public.register_relapse(text, text, text) to authenticated;
grant execute on function public.delete_my_account() to authenticated;
