'use client'
import Link from 'next/link'
import { usePathname } from 'next/navigation'

const ENLACES = [
  { href: '/hoy', texto: 'Hoy', icono: 'M12 3a9 9 0 1 0 9 9 7 7 0 0 1-9-9Z' },
  { href: '/diario', texto: 'Diario', icono: 'M6 4h11a2 2 0 0 1 2 2v14H8a2 2 0 0 1-2-2V4Zm0 14a2 2 0 0 1 2-2h11M10 8h6M10 11h4' },
  { href: '/sos', texto: 'SOS', icono: '' },
  { href: '/cartas', texto: 'Cartas', icono: 'M4 7l8 6 8-6M4 6h16v12H4z' },
  { href: '/ajustes', texto: 'Tú', icono: 'M12 12a4 4 0 1 0 0-8 4 4 0 0 0 0 8Zm-7 8a7 7 0 0 1 14 0' },
]

export function NavInferior() {
  const ruta = usePathname()
  return (
    <nav
      aria-label="Secciones"
      className="fixed inset-x-0 bottom-0 z-40 border-t border-white/10 bg-noche-950/90 pb-[env(safe-area-inset-bottom)] backdrop-blur-lg"
    >
      <ul className="mx-auto flex max-w-xl items-end justify-around px-2">
        {ENLACES.map((e) => {
          const activa = ruta === e.href || ruta.startsWith(e.href + '/')
          if (e.href === '/sos') {
            return (
              <li key={e.href} className="-mt-5">
                <Link
                  href="/sos"
                  aria-current={activa ? 'page' : undefined}
                  className="flex h-16 w-16 flex-col items-center justify-center rounded-full bg-vela font-display text-lg font-semibold text-noche-950 shadow-[0_0_30px_rgb(255_216_168/0.45)] transition hover:scale-105"
                >
                  SOS
                </Link>
              </li>
            )
          }
          return (
            <li key={e.href}>
              <Link
                href={e.href}
                aria-current={activa ? 'page' : undefined}
                className={`flex min-h-14 min-w-14 flex-col items-center justify-center gap-0.5 px-2 py-2 text-xs font-semibold transition ${
                  activa ? 'text-aurora' : 'text-niebla hover:text-luna'
                }`}
              >
                <svg viewBox="0 0 24 24" className="h-6 w-6" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                  <path d={e.icono} />
                </svg>
                {e.texto}
              </Link>
            </li>
          )
        })}
      </ul>
    </nav>
  )
}
