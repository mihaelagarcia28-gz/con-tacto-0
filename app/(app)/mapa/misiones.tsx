'use client'
import Link from 'next/link'
import { useOptimistic, useTransition } from 'react'
import type { Mision } from '@/lib/contenido/misiones'
import { alternarMision } from './actions'

export function Misiones({ misiones, hechas: hechasIniciales, automaticas }: { misiones: Mision[]; hechas: string[]; automaticas: Record<string, boolean> }) {
  const [, iniciar] = useTransition()
  const [hechas, cambiar] = useOptimistic(hechasIniciales, (actual: string[], { clave, hecha }: { clave: string; hecha: boolean }) =>
    hecha ? [...actual, clave] : actual.filter((c) => c !== clave),
  )

  return (
    <ul className="space-y-2">
      {misiones.map((m) => {
        const auto = m.clave in automaticas
        const hecha = auto ? automaticas[m.clave]! : hechas.includes(m.clave)
        return (
          <li key={m.clave} className="flex items-start gap-3 rounded-2xl bg-white/5 p-3">
            {auto ? (
              <span aria-hidden="true" className={`mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-full border ${hecha ? 'border-calma bg-calma text-noche-950' : 'border-white/30'}`}>{hecha ? '✓' : ''}</span>
            ) : (
              <button
                type="button"
                aria-pressed={hecha}
                aria-label={`${m.titulo}: ${hecha ? 'hecha. Pulsa para desmarcar' : 'marcar como hecha'}`}
                onClick={() => iniciar(async () => { cambiar({ clave: m.clave, hecha: !hecha }); await alternarMision(m.clave, !hecha) })}
                className={`mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-full border transition ${hecha ? 'border-calma bg-calma text-noche-950' : 'border-white/30 hover:border-aurora'}`}
              >
                {hecha ? '✓' : ''}
              </button>
            )}
            <div className="min-w-0">
              <p className={`font-semibold ${hecha ? 'text-niebla line-through decoration-1' : ''}`}>
                {auto && !hecha ? <Link href="/tu/kit" className="underline underline-offset-4">{m.titulo}</Link> : m.titulo}
              </p>
              <p className="ayuda-texto">{m.detalle}</p>
            </div>
          </li>
        )
      })}
    </ul>
  )
}
