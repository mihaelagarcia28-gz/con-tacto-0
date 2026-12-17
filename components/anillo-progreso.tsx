/** Anillo de progreso hacia el siguiente hito. SVG puro, sin JavaScript. */
export function AnilloProgreso({
  progreso,
  children,
  etiqueta,
}: {
  progreso: number
  children: React.ReactNode
  etiqueta: string
}) {
  const r = 88
  const c = 2 * Math.PI * r
  const p = Math.min(1, Math.max(0, progreso))
  return (
    <div className="relative mx-auto aspect-square w-full max-w-64" role="img" aria-label={etiqueta}>
      <svg viewBox="0 0 200 200" className="h-full w-full -rotate-90" aria-hidden="true">
        <defs>
          <linearGradient id="anillo-grad" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#9dbcff" />
            <stop offset="100%" stopColor="#9fe7d6" />
          </linearGradient>
          <filter id="anillo-brillo" x="-20%" y="-20%" width="140%" height="140%">
            <feGaussianBlur stdDeviation="3" />
          </filter>
        </defs>
        <circle cx="100" cy="100" r={r} fill="none" stroke="#1d2a5c" strokeWidth="12" />
        <circle
          cx="100" cy="100" r={r} fill="none" stroke="url(#anillo-grad)" strokeWidth="12"
          strokeLinecap="round" strokeDasharray={c} strokeDashoffset={c * (1 - p)}
          filter="url(#anillo-brillo)" opacity="0.5"
        />
        <circle
          cx="100" cy="100" r={r} fill="none" stroke="url(#anillo-grad)" strokeWidth="12"
          strokeLinecap="round" strokeDasharray={c} strokeDashoffset={c * (1 - p)}
          className="transition-[stroke-dashoffset] duration-1000"
        />
      </svg>
      <div className="absolute inset-0 flex flex-col items-center justify-center text-center" aria-hidden="true">
        {children}
      </div>
    </div>
  )
}
