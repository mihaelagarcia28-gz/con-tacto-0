'use client'
import { useSyncExternalStore } from 'react'

const nada = () => () => {}

/** true solo en el navegador. Sirve para mostrar fechas en la zona horaria de la usuaria sin errores de hidratación. */
export function useEsCliente() {
  return useSyncExternalStore(nada, () => true, () => false)
}

/** Fecha de hoy (AAAA-MM-DD) en la zona horaria de la usuaria. */
export function hoyLocal(d = new Date()) {
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`
}

export const FORMATOS = {
  corta: { day: 'numeric', month: 'short' },
  dia: { day: 'numeric', month: 'long', year: 'numeric' },
  conHora: { weekday: 'short', day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' },
  larga: { weekday: 'long', day: 'numeric', month: 'long', hour: '2-digit', minute: '2-digit' },
} satisfies Record<string, Intl.DateTimeFormatOptions>

export function formatear(iso: string | number | Date, formato: keyof typeof FORMATOS) {
  return new Intl.DateTimeFormat('es-ES', FORMATOS[formato]).format(new Date(iso))
}

/** Muestra una fecha en la hora local de la usuaria (el servidor no la conoce). */
export function Fecha({ iso, formato = 'dia' }: { iso: string; formato?: keyof typeof FORMATOS }) {
  const cliente = useEsCliente()
  return <time dateTime={iso}>{cliente ? formatear(iso, formato) : '\u00a0'}</time>
}
