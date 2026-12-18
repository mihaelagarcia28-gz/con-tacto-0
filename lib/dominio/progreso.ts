import { diasCompletos } from './contador'

type Racha = { started_at: string; ended_at: string | null }

/** Días elegidos: la suma de todas las rachas. Nunca baja con una recaída. */
export function diasElegidos(rachas: readonly Racha[], ahora: Date = new Date()): number {
  return rachas.reduce((total, r) => total + diasCompletos(r.started_at, r.ended_at ?? ahora), 0)
}

export type Lugar = {
  clave: 'faro' | 'jardin' | 'buzon' | 'balanza' | 'mirador' | 'puerto'
  nombre: string
  que: string
  /** Días de progreso necesarios para abrirlo. */
  umbral: number
  href?: string
  proximamente?: boolean
}

/** Lugares del mapa. El SOS (faro) nunca se bloquea. */
export const LUGARES: readonly Lugar[] = [
  { clave: 'faro', nombre: 'El faro', que: 'SOS de 10 minutos', umbral: 0, href: '/sos' },
  { clave: 'jardin', nombre: 'Tu jardín', que: 'Respira y planta una flor', umbral: 0, href: '/respirar' },
  { clave: 'buzon', nombre: 'El buzón', que: 'Cartas que nunca se envían', umbral: 0, href: '/cartas' },
  { clave: 'balanza', nombre: 'La balanza', que: 'Ver la relación con claridad', umbral: 7, href: '/balanza' },
  { clave: 'mirador', nombre: 'El mirador', que: 'Tus conversaciones, en números', umbral: 14, href: '/balanza/whatsapp' },
  { clave: 'puerto', nombre: 'El puerto', que: 'Cartas que viajan', umbral: 21, proximamente: true },
] as const

/**
 * Progreso del camino. En ruptura: días elegidos. En pareja: días registrados en el calendario.
 * Las dos cifras solo suben.
 */
export function progresoCamino(modo: 'ruptura' | 'pareja', datos: { diasElegidos: number; diasRegistrados: number }) {
  return modo === 'ruptura' ? Math.max(datos.diasElegidos, datos.diasRegistrados) : datos.diasRegistrados
}

export function estadoLugar(lugar: Lugar, progreso: number) {
  const abierto = progreso >= lugar.umbral
  return { abierto, faltan: abierto ? 0 : lugar.umbral - progreso }
}
