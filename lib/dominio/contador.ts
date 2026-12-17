import { HITOS, type Hito } from '@/lib/contenido/hitos'

const DIA_MS = 24 * 60 * 60 * 1000

/** Días completos (periodos de 24 h) entre dos fechas. Nunca negativo. */
export function diasCompletos(desde: Date | string, hasta: Date | string = new Date()): number {
  const ms = new Date(hasta).getTime() - new Date(desde).getTime()
  return Math.max(0, Math.floor(ms / DIA_MS))
}

export type EstadoContador = {
  dias: number
  /** Último hito alcanzado (o null si aún no ha llegado al primero). */
  hitoActual: Hito | null
  /** Siguiente hito; tras el último, avanza de 30 en 30 días. */
  siguiente: { dias: number; titulo: string }
  /** 0–1: progreso desde el hito anterior hasta el siguiente. */
  progreso: number
}

export function estadoContador(dias: number): EstadoContador {
  const alcanzados = HITOS.filter((h) => h.dias <= dias)
  const hitoActual = alcanzados.at(-1) ?? null
  const proximo = HITOS.find((h) => h.dias > dias)

  let siguiente: { dias: number; titulo: string }
  if (proximo) {
    siguiente = { dias: proximo.dias, titulo: proximo.titulo }
  } else {
    const ultimo = HITOS.at(-1)!.dias
    const objetivo = ultimo + Math.ceil((dias + 1 - ultimo) / 30) * 30
    siguiente = { dias: objetivo, titulo: `${objetivo} días` }
  }

  const base = proximo ? (hitoActual?.dias ?? 0) : siguiente.dias - 30
  const progreso = Math.min(1, Math.max(0, (dias - base) / (siguiente.dias - base)))
  return { dias, hitoActual, siguiente, progreso }
}

export function textoDias(n: number) {
  return n === 1 ? '1 día' : `${n} días`
}
