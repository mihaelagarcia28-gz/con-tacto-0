import 'server-only'
import { diasCompletos } from '@/lib/dominio/contador'
import { diasElegidos, progresoCamino } from '@/lib/dominio/progreso'
import type { requireUser } from '@/lib/supabase/server'

type Sesion = Awaited<ReturnType<typeof requireUser>>

/** Cifras del camino. Ninguna baja con una recaída, salvo la racha actual. */
export async function cargarProgreso({ supabase, profile }: Pick<Sesion, 'supabase' | 'profile'>) {
  const [{ data: rachas }, { count: registrados }] = await Promise.all([
    supabase.from('streaks').select('started_at, ended_at').order('started_at', { ascending: false }),
    supabase.from('daily_checkins').select('day', { count: 'exact', head: true }),
  ])
  const lista = rachas ?? []
  const actual = lista.find((r) => !r.ended_at) ?? null
  const elegidos = diasElegidos(lista)
  const diasRegistrados = registrados ?? 0
  return {
    rachas: lista,
    rachaActual: actual ? diasCompletos(actual.started_at) : null,
    inicioRachaActual: actual?.started_at ?? null,
    diasElegidos: elegidos,
    diasRegistrados,
    progreso: progresoCamino(profile.relationship_mode, { diasElegidos: elegidos, diasRegistrados }),
  }
}
