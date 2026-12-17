'use client'
import { useEffect, useState } from 'react'

const DIEZ_MINUTOS = 10 * 60

export function Temporizador({ onTerminar }: { onTerminar: () => void }) {
  const [restante, setRestante] = useState(DIEZ_MINUTOS)

  useEffect(() => {
    const fin = Date.now() + DIEZ_MINUTOS * 1000
    const t = setInterval(() => {
      const r = Math.max(0, Math.round((fin - Date.now()) / 1000))
      setRestante(r)
      if (r === 0) clearInterval(t)
    }, 1000)
    return () => clearInterval(t)
  }, [])

  const mm = String(Math.floor(restante / 60)).padStart(2, '0')
  const ss = String(restante % 60).padStart(2, '0')
  const progreso = 1 - restante / DIEZ_MINUTOS
  const minutosRestantes = Math.ceil(restante / 60)

  return (
    <div className="text-center">
      <p className="font-display text-6xl tabular-nums" aria-hidden="true">{mm}:{ss}</p>
      <p className="sr-only" aria-live="polite">
        {restante === 0 ? 'Han pasado los 10 minutos.' : `Quedan unos ${minutosRestantes} minutos.`}
      </p>
      <div className="mx-auto mt-4 h-2 max-w-xs overflow-hidden rounded-full bg-noche-700" aria-hidden="true">
        <div className="h-full bg-aurora transition-[width] duration-1000" style={{ width: `${progreso * 100}%` }} />
      </div>
      <p className="mt-6 text-niebla">
        Las ganas son como una ola: suben, llegan a un punto alto y bajan. Si esperas, casi siempre pierden fuerza.
        Mientras tanto, puedes seguir al siguiente paso.
      </p>
      <button type="button" onClick={onTerminar} className={`${restante === 0 ? 'boton' : 'boton-suave'} mt-8 w-full`}>
        {restante === 0 ? 'Han pasado 10 minutos. Seguir' : 'Seguir mientras corre el tiempo'}
      </button>
    </div>
  )
}
