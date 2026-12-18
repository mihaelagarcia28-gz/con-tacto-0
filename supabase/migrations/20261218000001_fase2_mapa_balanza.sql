-- =====================================================================
-- Con tacto 0 · Fase 2: mapa, ruta de 21 días, jardín, misiones, planes,
-- registro diario (calendario), balanza y modo pareja/ruptura.
-- =====================================================================

-- Modo de la usuaria: en ruptura (por defecto) o en pareja.
alter table public.profiles
  add column relationship_mode text not null default 'ruptura'
  check (relationship_mode in ('ruptura', 'pareja'));
grant update (relationship_mode) on public.profiles to authenticated;

-- ---------------------------------------------------------------------
-- Registro diario: un día = una fila. Alimenta el calendario de colores.
-- ---------------------------------------------------------------------
create table public.daily_checkins (
  user_id     uuid not null default auth.uid() references auth.users (id) on delete cascade,
  day         date not null,
  mood        smallint check (mood between 1 and 5),          -- cómo me siento (1 muy mal · 5 muy bien)
  urge        smallint check (urge between 0 and 10),         -- ganas de escribirle (modo ruptura)
  relation    text check (relation in ('bueno', 'regular', 'malo', 'sin_contacto')),  -- modo pareja
  note        text check (char_length(note) <= 500),
  updated_at  timestamptz not null default now(),
  primary key (user_id, day),
  check (day <= current_date + 1)
);

-- ---------------------------------------------------------------------
-- Ruta de 21 días. Solo se completa a través de complete_route_day().
-- ---------------------------------------------------------------------
create table public.route_progress (
  user_id       uuid not null default auth.uid() references auth.users (id) on delete cascade,
  day           smallint not null check (day between 1 and 21),
  completed_on  date not null,
  answer        text check (char_length(answer) <= 3000),
  created_at    timestamptz not null default now(),
  primary key (user_id, day)
);

-- ---------------------------------------------------------------------
-- Jardín: una flor por respiración, SOS, día de ruta o misión.
-- 'brote' si se dejó a medias (sin castigo: también se queda).
-- ---------------------------------------------------------------------
create table public.garden_flowers (
  id          uuid primary key default gen_random_uuid(),
  user_id     uuid not null default auth.uid() references auth.users (id) on delete cascade,
  kind        text not null check (kind in ('respira', 'sos', 'ruta', 'mision')),
  stage       text not null default 'flor' check (stage in ('brote', 'flor')),
  created_at  timestamptz not null default now()
);
create index garden_user_idx on public.garden_flowers (user_id, created_at);

-- Misiones de «obstáculos por adelantado» (silenciar el chat, archivarlo…)
create table public.missions (
  user_id  uuid not null default auth.uid() references auth.users (id) on delete cascade,
  key      text not null check (key ~ '^[a-z_]{2,40}$'),
  done_at  timestamptz not null default now(),
  primary key (user_id, key)
);

-- Planes «si pasa esto, haré esto otro» (intenciones de implementación)
create table public.if_then_plans (
  id          uuid primary key default gen_random_uuid(),
  user_id     uuid not null default auth.uid() references auth.users (id) on delete cascade,
  situation   text not null check (char_length(btrim(situation)) between 1 and 300),
  plan        text not null check (char_length(btrim(plan)) between 1 and 300),
  relapse_id  uuid references public.relapses (id) on delete set null,
  created_at  timestamptz not null default now()
);
create index plans_user_idx on public.if_then_plans (user_id, created_at desc);

-- Carta de mi yo en calma a mi yo de esa noche (se muestra en el SOS)
create table public.notes_to_self (
  id          uuid primary key default gen_random_uuid(),
  user_id     uuid not null default auth.uid() references auth.users (id) on delete cascade,
  body        text not null check (char_length(btrim(body)) between 1 and 2000),
  created_at  timestamptz not null default now()
);

-- ---------------------------------------------------------------------
-- Balanza: momentos concretos, en las dos direcciones.
-- direction: 'recibido' = lo que esa persona hizo hacia mí · 'dado' = lo que hice yo
-- effect:    'suma' = me/le hizo bien · 'resta' = me/le hizo daño
-- written_*: cómo estaba la usuaria al escribirlo (contrapeso de objetividad)
-- ---------------------------------------------------------------------
create table public.balance_moments (
  id             uuid primary key default gen_random_uuid(),
  user_id        uuid not null default auth.uid() references auth.users (id) on delete cascade,
  body           text not null check (char_length(btrim(body)) between 1 and 500),
  direction      text not null check (direction in ('recibido', 'dado')),
  effect         text not null check (effect in ('suma', 'resta')),
  weight         smallint not null default 2 check (weight between 1 and 3),
  happened_on    date,
  written_mood   smallint check (written_mood between 1 and 5),
  written_urge   smallint check (written_urge between 0 and 10),
  has_judgement  boolean not null default false,
  created_at     timestamptz not null default now()
);
create index balance_user_idx on public.balance_moments (user_id, created_at);

-- ---------------------------------------------------------------------
-- RLS: solo la dueña
-- ---------------------------------------------------------------------
do $$
declare t text;
begin
  foreach t in array array['daily_checkins', 'route_progress', 'garden_flowers', 'missions',
                           'if_then_plans', 'notes_to_self', 'balance_moments']
  loop
    execute format('alter table public.%I enable row level security', t);
    execute format('create policy "solo la dueña: leer" on public.%I for select to authenticated using (user_id = (select auth.uid()))', t);
    execute format('create policy "solo la dueña: crear" on public.%I for insert to authenticated with check (user_id = (select auth.uid()))', t);
    execute format('create policy "solo la dueña: editar" on public.%I for update to authenticated using (user_id = (select auth.uid())) with check (user_id = (select auth.uid()))', t);
    execute format('create policy "solo la dueña: borrar" on public.%I for delete to authenticated using (user_id = (select auth.uid()))', t);
    execute format('revoke all on public.%I from anon', t);
  end loop;
end $$;

-- La ruta no se escribe directamente: se respeta el orden y el desbloqueo diario.
revoke insert, update on public.route_progress from authenticated;
-- Las flores no se editan (solo se crean o se borran con la cuenta).
drop policy "solo la dueña: editar" on public.garden_flowers;

-- Completar el día N de la ruta.
-- p_local_date es la fecha local de la usuaria (el servidor no conoce su zona horaria);
-- se acepta solo si está a ±1 día de la fecha del servidor.
create or replace function public.complete_route_day(p_day smallint, p_local_date date, p_answer text default null)
returns public.route_progress
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_uid uuid := (select auth.uid());
  v_last public.route_progress;
  v_row public.route_progress;
begin
  if v_uid is null then raise exception 'Necesitas iniciar sesión'; end if;
  if p_local_date not between current_date - 1 and current_date + 1 then
    raise exception 'Fecha no válida';
  end if;

  -- Rehacer un día ya completado: solo se actualiza la respuesta.
  update public.route_progress set answer = coalesce(nullif(btrim(p_answer), ''), answer)
   where user_id = v_uid and day = p_day
  returning * into v_row;
  if found then return v_row; end if;

  select * into v_last from public.route_progress
   where user_id = v_uid order by day desc limit 1;

  if coalesce(v_last.day, 0) + 1 <> p_day then
    raise exception 'Este día todavía no está abierto';
  end if;
  if v_last.day is not null and v_last.completed_on >= p_local_date then
    raise exception 'Mañana se abre el siguiente día';
  end if;

  insert into public.route_progress (user_id, day, completed_on, answer)
  values (v_uid, p_day, p_local_date, nullif(btrim(p_answer), ''))
  returning * into v_row;

  insert into public.garden_flowers (user_id, kind, stage) values (v_uid, 'ruta', 'flor');
  return v_row;
end $$;

-- Registrar una recaída ahora también puede guardar un plan «si… entonces…».
create or replace function public.register_relapse_with_plan(
  p_what_happened text default null,
  p_trigger text default null,
  p_feeling text default null,
  p_situation text default null,
  p_plan text default null
)
returns public.relapses
language plpgsql
security invoker
set search_path = ''
as $$
declare v_relapse public.relapses;
begin
  v_relapse := public.register_relapse(p_what_happened, p_trigger, p_feeling);
  if nullif(btrim(p_situation), '') is not null and nullif(btrim(p_plan), '') is not null then
    insert into public.if_then_plans (user_id, situation, plan, relapse_id)
    values ((select auth.uid()), btrim(p_situation), btrim(p_plan), v_relapse.id);
  end if;
  return v_relapse;
end $$;

revoke execute on function public.complete_route_day(smallint, date, text) from public, anon;
revoke execute on function public.register_relapse_with_plan(text, text, text, text, text) from public, anon;
grant execute on function public.complete_route_day(smallint, date, text) to authenticated;
grant execute on function public.register_relapse_with_plan(text, text, text, text, text) to authenticated;
