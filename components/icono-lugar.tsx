import type { Lugar } from '@/lib/dominio/progreso'

const TRAZOS: Record<Lugar['clave'], string> = {
  faro: 'M10 21h8M11 21l1.2-11h3.6L17 21M11.5 10h5l-.5-3h-4zM14 4v3M6 6l3 1.5M22 6l-3 1.5M5 11h3M20 11h3',
  jardin: 'M14 22v-8M14 14c-3 0-5-2-5-5 3 0 5 2 5 5zm0 0c3 0 5-2 5-5-3 0-5 2-5 5zM14 9a2.5 2.5 0 1 0 0-5 2.5 2.5 0 0 0 0 5zM9 19c2 0 4 1 5 3M19 19c-2 0-4 1-5 3',
  buzon: 'M5 12a4 4 0 0 1 8 0v8H5zM13 12h8a2 2 0 0 1 2 2v6H13M9 20v3M18 8V4h3v2h-3',
  balanza: 'M14 4v18M8 22h12M5 8h18M14 6l0 2M5 8l-3 7h6zM23 8l-3 7h6z',
  mirador: 'M7 14a4 4 0 1 0 0 8 4 4 0 0 0 0-8zM21 14a4 4 0 1 0 0 8 4 4 0 0 0 0-8zM11 18h6M7 14l2-8h3l1 6M21 14l-2-8h-3l-1 6',
  puerto: 'M4 20c2 1.5 4 1.5 6 0s4-1.5 6 0 4 1.5 6 0M6 17l2-5h12l2 5M14 12V4l6 6h-6',
}

export function IconoLugar({ clave, className = '' }: { clave: Lugar['clave']; className?: string }) {
  return (
    <svg viewBox="0 0 28 26" className={className} fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d={TRAZOS[clave]} />
    </svg>
  )
}
