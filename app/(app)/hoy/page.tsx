import type { Metadata } from 'next'
import Link from 'next/link'
import { AnilloProgreso } from '@/components/anillo-progreso'
import { HITOS } from '@/lib/contenido/hitos'
import { diasCompletos, estadoContador, textoDias } from '@/lib/dominio/contador'
import { requireUser } from '@/lib/supabase/server'
import { FormularioEmpezar } from './formulario-empezar'
import { Fecha } from '@/lib/cliente/fechas'

export const metadata: Metadata = { title: 'Hoy' }

export default async function Hoy({ searchParams }: { searchParams: Promise<{ recaida?: string }> }) {
  const { supabase, profile } = await requireUser()
  const { recaida } = await searchParams

  const { data: rachas } = await supabase
    .from('streaks')
    .select('*')
    .order('started_at', { ascending: false })
    .limit(20)

  const actual = rachas?.find((r) => !r.ended_at) ?? null
  const anteriores = (rachas ?? []).filter((r) => r.ended_at)

  if (!actual) {
    return (
      <div className="space-y-6">
        <h1 className="text-3xl">Hola, {profile.alias}</h1>
        <div className="tarjeta"><FormularioEmpezar /></div>
      </div>
    )
  }

  const dias = diasCompletos(actual.started_at)
  const estado = estadoContador(dias)
  const faltan = estado.siguiente.dias - dias
  const mejor = Math.max(dias, ...anteriores.map((r) => diasCompletos(r.started_at, r.ended_at!)))

  return (
    <div className="space-y-6">
      <header>
        <p className="text-niebla">Hola, {profile.alias}</p>
        <h1 className="text-3xl">Tu contacto cero</h1>
      </header>

      {recaida && (
        <p role="status" className="rounded-2xl bg-calma/15 px-4 py-3 text-calma">
          Gracias por contarlo. Tu racha anterior está guardada como un logro, y hoy empiezas otra vez desde un lugar con más información.
        </p>
      )}

      <section className="tarjeta pt-8" aria-labelledby="contador">
        <h2 id="contador" className="sr-only">Contador</h2>
        <AnilloProgreso
          progreso={estado.progreso}
          etiqueta={`${textoDias(dias)} sin contacto. Faltan ${textoDias(faltan)} para el hito de ${estado.siguiente.titulo}.`}
        >
          <span className="font-display text-6xl font-semibold leading-none">{dias}</span>
          <span className="mt-2 text-niebla">{dias === 1 ? 'día' : 'días'} sin contacto</span>
        </AnilloProgreso>
        <p className="mt-6 text-center text-niebla">
          {dias === 0 ? 'Hoy empieza. Con llegar al final del día es suficiente.' : <>Faltan <strong className="text-luna">{textoDias(faltan)}</strong> para «{estado.siguiente.titulo}».</>}
        </p>

        {estado.hitoActual && (
          <div className="mt-6 rounded-2xl border border-vela/30 bg-vela/10 p-4">
            <p className="font-display text-lg text-vela">{estado.hitoActual.titulo}</p>
            <p className="mt-1">{estado.hitoActual.mensaje}</p>
          </div>
        )}

        <ol className="mt-6 flex flex-wrap justify-center gap-2" aria-label="Hitos">
          {HITOS.map((h) => {
            const logrado = dias >= h.dias
            return (
              <li
                key={h.dias}
                className={`rounded-full px-3 py-1 text-sm font-semibold ${logrado ? 'bg-calma text-noche-950' : 'border border-white/15 text-niebla'}`}
              >
                {h.dias}
                <span className="sr-only"> días{logrado ? ', conseguido' : ', pendiente'}</span>
              </li>
            )
          })}
        </ol>
      </section>

      <div className="grid gap-3 sm:grid-cols-2">
        <Link href="/sos" className="boton bg-vela">Tengo ganas de escribirle</Link>
        <Link href="/diario" className="boton-suave">¿Cómo estás hoy?</Link>
      </div>

      {anteriores.length > 0 && (
        <section className="tarjeta" aria-labelledby="logros">
          <h2 id="logros" className="text-xl">Tus rachas anteriores</h2>
          <p className="ayuda-texto mt-1">Cada una cuenta. Lo que sostuviste no se borra. Tu mejor racha: {textoDias(mejor)}.</p>
          <ul className="mt-4 space-y-2">
            {anteriores.map((r) => (
              <li key={r.id} className="flex items-center justify-between rounded-2xl bg-white/5 px-4 py-3">
                <span><Fecha iso={r.started_at} formato="corta" /> – <Fecha iso={r.ended_at!} formato="corta" /></span>
                <span className="font-semibold text-calma">{textoDias(diasCompletos(r.started_at, r.ended_at!))}</span>
              </li>
            ))}
          </ul>
        </section>
      )}

      <div className="text-center">
        <Link href="/hoy/recaida" className="inline-flex min-h-12 items-center px-4 text-niebla underline underline-offset-4 hover:text-luna">
          He tenido una recaída
        </Link>
      </div>
    </div>
  )
}
