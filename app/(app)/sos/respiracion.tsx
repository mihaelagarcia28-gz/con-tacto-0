'use client'
import { useEffect, useState } from 'react'
import { Flor, type TipoFlor } from '@/components/flor'

// 4 s inhalar · 2 s sostener · 6 s soltar. Exhalar más largo que inhalar ayuda a calmar el cuerpo.
const FASES = [
  { texto: 'Inhala', segundos: 4 },
  { texto: 'Sostén', segundos: 2 },
  { texto: 'Suelta despacio', segundos: 6 },
] as const
const CICLO = FASES.reduce((a, f) => a + f.segundos, 0)

function faseEn(segundoDelCiclo: number) {
  let acumulado = 0
  for (const f of FASES) {
    acumulado += f.segundos
    if (segundoDelCiclo < acumulado) return f
  }
  return FASES[0]
}

/**
 * Respiración guiada con una flor que crece: cada respiración la abre un poco más.
 * onTerminar(completa): completa = se hicieron todas las respiraciones.
 */
export function Respiracion({
  onTerminar,
  ciclos = 4,
  tipo = 'respira',
  textoSeguir = 'Seguir',
}: {
  onTerminar: (completa: boolean) => void
  ciclos?: number
  tipo?: TipoFlor
  textoSeguir?: string
}) {
  const [segundo, setSegundo] = useState(0)
  const total = CICLO * ciclos

  useEffect(() => {
    if (segundo >= total) return
    const t = setTimeout(() => setSegundo((s) => s + 1), 1000)
    return () => clearTimeout(t)
  }, [segundo, total])

  const fase = faseEn(segundo % CICLO)
  const terminado = segundo >= total
  const hechas = Math.min(ciclos, Math.floor(segundo / CICLO))
  // La flor se abre con el progreso y «respira»: crece un poco al inhalar.
  const pulso = terminado ? 0 : fase.texto === 'Inhala' ? 0.06 : fase.texto === 'Sostén' ? 0.06 : -0.02
  const apertura = Math.min(1, segundo / total + pulso)

  return (
    <div className="flex flex-col items-center">
      <div className="relative my-4 h-64 w-64">
        <div
          className="absolute inset-6 rounded-full bg-aurora/10"
          style={{ animation: terminado ? 'none' : `respirar ${CICLO}s ease-in-out infinite`, transform: 'scale(0.6)' }}
          aria-hidden="true"
        />
        <Flor apertura={apertura} tipo={tipo} className="relative h-full w-full" />
      </div>
      <p className="font-display text-3xl" aria-live="polite">{terminado ? 'Tu flor se ha abierto.' : fase.texto}</p>
      <p className="ayuda-texto mt-2">
        {terminado ? 'Tu cuerpo ya está un poco más tranquilo.' : `Respiración ${Math.min(ciclos, hechas + 1)} de ${ciclos} · cada una abre tu flor un poco más`}
      </p>
      <button type="button" onClick={() => onTerminar(terminado)} className={`${terminado ? 'boton' : 'boton-suave'} mt-8 w-full`}>
        {terminado ? textoSeguir : 'Ya estoy algo mejor, seguir'}
      </button>
    </div>
  )
}
