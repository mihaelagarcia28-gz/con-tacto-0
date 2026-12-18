/**
 * Dondiego de noche: una flor que se abre al anochecer. Dibujo propio (SVG).
 * apertura: 0 = brote cerrado · 1 = flor abierta.
 */
const COLORES = {
  respira: { petalo: '#b9a8ff', centro: '#ffd8a8' },
  sos: { petalo: '#ffd8a8', centro: '#fff3e0' },
  ruta: { petalo: '#9fe7d6', centro: '#ffd8a8' },
  mision: { petalo: '#ff9fc0', centro: '#ffe9a8' },
} as const

export type TipoFlor = keyof typeof COLORES

export function Flor({
  apertura = 1,
  tipo = 'respira',
  className = '',
  titulo,
}: {
  apertura?: number
  tipo?: TipoFlor
  className?: string
  titulo?: string
}) {
  const a = Math.min(1, Math.max(0, apertura))
  const { petalo, centro } = COLORES[tipo]
  const tallo = 30 + a * 22 // el tallo crece
  const cabezaY = 100 - tallo
  const petalos = 5
  return (
    <svg viewBox="0 0 100 110" className={className} role={titulo ? 'img' : undefined} aria-label={titulo} aria-hidden={titulo ? undefined : true}>
      {/* brillo */}
      <circle cx="50" cy={cabezaY} r={10 + a * 22} fill={petalo} opacity={0.12 + a * 0.12} />
      {/* tallo y hojas */}
      <path d={`M50 104 C ${48 - a * 4} ${100 - tallo / 2}, ${52 + a * 4} ${cabezaY + 12}, 50 ${cabezaY + 4}`} stroke="#6fcf9a" strokeWidth="3" fill="none" strokeLinecap="round" />
      <path d={`M50 ${96 - tallo * 0.3} q -${10 + a * 6} -4 -${14 + a * 8} -${10 + a * 4} q ${10 + a * 4} -1 ${14 + a * 8} ${10 + a * 4}`} fill="#4fa97a" opacity={0.5 + a * 0.5} />
      <path d={`M50 ${100 - tallo * 0.55} q ${8 + a * 6} -3 ${12 + a * 8} -${8 + a * 4} q -${8 + a * 4} 0 -${12 + a * 8} ${8 + a * 4}`} fill="#4fa97a" opacity={a} />
      {/* pétalos: de brote (juntos, pequeños) a flor (abiertos) */}
      <g transform={`translate(50 ${cabezaY})`}>
        {Array.from({ length: petalos }, (_, i) => {
          const giro = (360 / petalos) * i
          const apert = a < 0.15 ? 0 : (a - 0.15) / 0.85
          const largo = 8 + apert * 14
          const ancho = 4 + apert * 7
          const recogido = (1 - apert) * (giro > 180 ? giro - 360 : giro) * 0.9
          return (
            <ellipse
              key={i}
              cx="0"
              cy={-largo / 1.6}
              rx={ancho}
              ry={largo}
              fill={petalo}
              opacity={0.85}
              transform={`rotate(${giro - recogido})`}
              style={{ transition: 'all 900ms ease-out' }}
            />
          )
        })}
        <circle r={2 + a * 4} fill={centro} />
      </g>
    </svg>
  )
}
