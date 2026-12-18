'use client'
import { useActionState, useState } from 'react'
import { BotonEnviar } from '@/components/boton-enviar'
import { Aviso } from '@/components/aviso'
import { hoyLocal, useEsCliente } from '@/lib/cliente/fechas'
import { ANIMOS, RELACION } from '@/lib/contenido/registro'
import { guardarRegistro, type EstadoRegistro } from './actions'

type Registro = { day: string; mood: number | null; urge: number | null; relation: string | null }

export function PreguntaDiaria({ modo, recientes }: { modo: 'ruptura' | 'pareja'; recientes: Registro[] }) {
  const cliente = useEsCliente()
  const [estado, accion] = useActionState<EstadoRegistro, FormData>(guardarRegistro, {})
  const [editando, setEditando] = useState(false)
  const [ganas, setGanas] = useState(5)
  if (!cliente) return <div className="tarjeta h-40" aria-hidden="true" />

  const hoy = hoyLocal()
  const deHoy = recientes.find((r) => r.day === hoy)

  if (deHoy && !editando) {
    const animo = ANIMOS.find((a) => a.valor === deHoy.mood)?.texto
    const rel = RELACION.find((r) => r.valor === deHoy.relation)?.texto
    return (
      <section className="tarjeta flex items-center justify-between gap-4" aria-label="Tu registro de hoy">
        <p>
          <span className="block text-sm text-niebla">Hoy te has escuchado</span>
          <span className="font-semibold">
            {[animo, rel, deHoy.urge !== null ? `ganas ${deHoy.urge}/10` : null].filter(Boolean).join(' · ')}
          </span>
        </p>
        <button type="button" onClick={() => setEditando(true)} className="min-h-11 px-2 text-sm text-niebla underline underline-offset-4 hover:text-luna">
          Cambiar
        </button>
      </section>
    )
  }

  return (
    <section className="tarjeta" aria-labelledby="pregunta-hoy">
      <h2 id="pregunta-hoy" className="text-xl">¿Cómo estás hoy?</h2>
      <form action={async (f) => { await accion(f); setEditando(false) }} className="mt-4 space-y-5">
        <input type="hidden" name="day" value={hoy} />
        <fieldset>
          <legend className="etiqueta">{modo === 'pareja' ? '¿Cómo te sientes?' : 'Me siento…'}</legend>
          <div className="grid grid-cols-5 gap-1.5">
            {ANIMOS.map((a) => (
              <label key={a.valor} className="cursor-pointer">
                <input type="radio" name="mood" value={a.valor} defaultChecked={deHoy?.mood === a.valor} className="peer sr-only" required={modo === 'ruptura'} />
                <span className={`flex min-h-12 items-center justify-center rounded-2xl border border-white/15 px-1 text-center text-xs font-semibold leading-tight transition peer-checked:border-transparent peer-checked:text-noche-950 peer-focus-visible:outline peer-focus-visible:outline-3 peer-focus-visible:outline-vela animo-${a.valor}`}>
                  {a.texto}
                </span>
              </label>
            ))}
          </div>
        </fieldset>

        {modo === 'ruptura' ? (
          <div>
            <label htmlFor="urge-hoy" className="etiqueta">Ganas de escribirle: <span className="text-vela">{ganas}</span> / 10</label>
            <input
              id="urge-hoy" name="urge" type="range" min={0} max={10} value={ganas}
              onChange={(e) => setGanas(Number(e.target.value))}
              aria-valuetext={`${ganas} de 10`} className="h-11 w-full accent-vela"
            />
          </div>
        ) : (
          <fieldset>
            <legend className="etiqueta">¿Qué tal con tu pareja?</legend>
            <div className="grid grid-cols-2 gap-1.5">
              {RELACION.map((r) => (
                <label key={r.valor} className="cursor-pointer">
                  <input type="radio" name="relation" value={r.valor} defaultChecked={deHoy?.relation === r.valor} className="peer sr-only" required />
                  <span className={`flex min-h-12 items-center justify-center rounded-2xl border border-white/15 text-sm font-semibold transition peer-checked:border-transparent peer-checked:text-noche-950 peer-focus-visible:outline peer-focus-visible:outline-3 peer-focus-visible:outline-vela rel-${r.valor}`}>
                    {r.texto}
                  </span>
                </label>
              ))}
            </div>
          </fieldset>
        )}
        <Aviso>{estado.error}</Aviso>
        <BotonEnviar className="w-full">Guardar</BotonEnviar>
      </form>
    </section>
  )
}
