import { RECURSOS_AYUDA } from '@/lib/contenido/recursos'

export function RecursosAyuda({ titulo = 'Si necesitas ayuda ahora' }: { titulo?: string }) {
  return (
    <section aria-labelledby="recursos-titulo" className="tarjeta">
      <h2 id="recursos-titulo" className="text-lg">{titulo}</h2>
      <p className="ayuda-texto mt-1">Teléfonos gratuitos en España, disponibles las 24 horas.</p>
      <ul className="mt-4 space-y-3">
        {RECURSOS_AYUDA.map((r) => (
          <li key={r.telefono}>
            <a
              href={`tel:${r.telefono}`}
              className="flex items-start gap-4 rounded-2xl bg-white/5 p-3 transition hover:bg-white/10"
            >
              <span className="min-w-16 rounded-xl bg-vela px-3 py-2 text-center font-display text-xl font-semibold text-noche-950">
                {r.telefono}
              </span>
              <span>
                <span className="block font-semibold">{r.nombre}</span>
                <span className="ayuda-texto block">{r.detalle}</span>
              </span>
            </a>
          </li>
        ))}
      </ul>
    </section>
  )
}
