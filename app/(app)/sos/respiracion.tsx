'use client'
import { useEffect, useState } from 'react'

// 4 s inhalar · 2 s sostener · 6 s soltar. Exhalar más largo que inhalar ayuda a calmar el cuerpo.
const FASES = [
  { texto: 'Inhala', segundos: 4 },
  { texto: 'Sostén', segundos: 2 },
  { texto: 'Suelta despacio', segundos: 6 },
] as const
const CICLO = FASES.reduce((a, f) => a + f.segundos, 0)
export const CICLOS_RESPIRACION = 4

function faseEn(segundoDelCiclo: number) {
  let acumulado = 0
  for (const f of FASES) {
    acumulado += f.segundos
    if (segundoDelCiclo < acumulado) return f
  }
  return FASES[0]
}

export function Respiracion({ onTerminar }: { onTerminar: () => void }) {
  const [segundo, setSegundo] = useState(0)
  const total = CICLO * CICLOS_RESPIRACION

  useEffect(() => {
    if (segundo >= total) return
    const t = setTimeout(() => setSegundo((s) => s + 1), 1000)
    return () => clearTimeout(t)
  }, [segundo, total])

  const enCiclo = segundo % CICLO
  const fase = faseEn(enCiclo)
  const terminado = segundo >= total

  return (
    <div className="flex flex-col items-center">
      <div className="relative my-6 flex h-64 w-64 items-center justify-center" aria-hidden="true">
        <div className="absolute inset-0 rounded-full bg-aurora/10" />
        <div
          className="absolute inset-4 rounded-full bg-gradient-to-br from-aurora/70 to-calma/60 shadow-[0_0_60px_rgb(157_188_255/0.5)]"
          style={{ animation: terminado ? 'none' : `respirar ${CICLO}s ease-in-out infinite`, transform: 'scale(0.6)' }}
        />
      </div>
      <p className="font-display text-3xl" aria-live="polite">
        {terminado ? 'Muy bien.' : fase.texto}
      </p>
      <p className="ayuda-texto mt-2">
        {terminado ? 'Tu cuerpo ya está un poco más tranquilo.' : `Respiración ${Math.min(CICLOS_RESPIRACION, Math.floor(segundo / CICLO) + 1)} de ${CICLOS_RESPIRACION}`}
      </p>
      <button type="button" onClick={onTerminar} className={`${terminado ? 'boton' : 'boton-suave'} mt-8 w-full`}>
        {terminado ? 'Seguir' : 'Ya estoy algo mejor, seguir'}
      </button>
    </div>
  )
}
