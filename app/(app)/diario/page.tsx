import type { Metadata } from 'next'
import Link from 'next/link'
import { requireUser } from '@/lib/supabase/server'
import { borrarEntrada } from './actions'
import { FormularioDiario } from './formulario'
import { GraficaGanas } from './grafica'
import { Fecha } from '@/lib/cliente/fechas'

export const metadata: Metadata = { title: 'Diario' }


export default async function Diario() {
  const { supabase } = await requireUser()
  const { data: entradas } = await supabase
    .from('journal_entries')
    .select('*')
    .order('created_at', { ascending: false })
    .limit(60)

  const lista = entradas ?? []
  const puntos = [...lista].reverse().map((e) => ({ fecha: e.created_at, urge: e.urge, emotion: e.emotion }))
  const media = (xs: number[]) => (xs.length ? xs.reduce((a, b) => a + b, 0) / xs.length : null)
  const ultimas = media(lista.slice(0, 7).map((e) => e.urge))
  const anteriores = media(lista.slice(7, 14).map((e) => e.urge))

  return (
    <div className="space-y-6">
      <Link href="/tu" className="text-niebla underline underline-offset-4 hover:text-luna">← Tú</Link>
      <h1 className="text-3xl">Diario</h1>

      <section className="tarjeta" aria-labelledby="nueva-entrada">
        <h2 id="nueva-entrada" className="mb-4 text-xl">¿Cómo estás?</h2>
        <FormularioDiario />
      </section>

      <section className="tarjeta" aria-labelledby="evolucion">
        <h2 id="evolucion" className="text-xl">Tus ganas de escribirle</h2>
        {ultimas !== null && anteriores !== null && (
          <p className="ayuda-texto mt-1">
            Media de tus últimas 7 entradas: <strong className="text-luna">{ultimas.toFixed(1)}</strong> (antes: {anteriores.toFixed(1)}).
            {ultimas < anteriores ? ' Están bajando. Lo estás notando.' : ' Los altibajos son normales: no es una línea recta.'}
          </p>
        )}
        <div className="mt-4"><GraficaGanas puntos={puntos} /></div>
      </section>

      {lista.length > 0 && (
        <section aria-labelledby="entradas" className="space-y-3">
          <h2 id="entradas" className="text-xl">Entradas</h2>
          <ul className="space-y-3">
            {lista.map((e) => (
              <li key={e.id} className="tarjeta">
                <div className="flex items-baseline justify-between gap-3">
                  <p className="text-sm text-niebla"><Fecha iso={e.created_at} formato="conHora" /></p>
                  <p className="font-semibold text-vela">{e.urge}/10</p>
                </div>
                {(e.emotion || e.trigger) && (
                  <p className="mt-1 text-sm">{[e.emotion, e.trigger].filter(Boolean).join(' · ')}</p>
                )}
                {e.note && <p className="mt-2 whitespace-pre-wrap">{e.note}</p>}
                <form action={borrarEntrada} className="mt-2 text-right">
                  <input type="hidden" name="id" value={e.id} />
                  <button type="submit" className="min-h-11 px-2 text-sm text-niebla underline underline-offset-4 hover:text-luna">
                    Borrar<span className="sr-only"> esta entrada</span>
                  </button>
                </form>
              </li>
            ))}
          </ul>
        </section>
      )}
    </div>
  )
}
