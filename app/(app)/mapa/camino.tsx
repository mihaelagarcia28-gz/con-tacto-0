'use client'
import { hoyLocal, useEsCliente } from '@/lib/cliente/fechas'
import { RUTA, SEMANAS } from '@/lib/contenido/ruta'
import { estadoRuta, type DiaCompletado } from '@/lib/dominio/ruta'

const ANCHO = 340
const FILA = 96
const MARGEN = 30

/** Posición de la estrella del día n: tres filas (una por semana) que serpentean. */
function posicion(n: number) {
  const fila = Math.floor((n - 1) / 7)
  const col = (n - 1) % 7
  const paso = (ANCHO - MARGEN * 2) / 6
  const x = fila % 2 === 0 ? MARGEN + col * paso : ANCHO - MARGEN - col * paso
  const y = 40 + fila * FILA + Math.sin((col / 6) * Math.PI) * 14
  return { x, y }
}

function estrella(cx: number, cy: number, r: number) {
  const pts = Array.from({ length: 10 }, (_, i) => {
    const ang = (Math.PI / 5) * i - Math.PI / 2
    const rad = i % 2 ? r * 0.45 : r
    return `${(cx + Math.cos(ang) * rad).toFixed(1)},${(cy + Math.sin(ang) * rad).toFixed(1)}`
  })
  return pts.join(' ')
}

export function Camino({ hechos }: { hechos: DiaCompletado[] }) {
  const cliente = useEsCliente()
  const alto = 40 + 2 * FILA + 50
  if (!cliente) return <div style={{ aspectRatio: `${ANCHO}/${alto}` }} aria-hidden="true" />

  const estado = estadoRuta(hechos, hoyLocal())
  const pos = RUTA.map((e) => posicion(e.dia))
  const d = pos.map((p, i) => (i === 0 ? `M${p.x},${p.y}` : `L${p.x},${p.y}`)).join(' ')
  const ultimoHecho = Math.max(0, ...estado.completados)
  const dHecho = pos.slice(0, ultimoHecho).map((p, i) => (i === 0 ? `M${p.x},${p.y}` : `L${p.x},${p.y}`)).join(' ')

  return (
    <div>
      <svg viewBox={`0 0 ${ANCHO} ${alto}`} className="h-auto w-full" role="group" aria-label="Ruta de 21 días">
        {[1, 2, 3].map((s, i) => (
          <text key={s} x={i % 2 === 0 ? 4 : ANCHO - 4} y={16 + i * FILA} fontSize="11" fill="#b3bddf" textAnchor={i % 2 === 0 ? 'start' : 'end'}>
            Semana {s} · {SEMANAS[s as 1 | 2 | 3]}
          </text>
        ))}
        <path d={d} fill="none" stroke="#2c3d7a" strokeWidth="3" strokeDasharray="2 7" strokeLinecap="round" />
        {dHecho && <path d={dHecho} fill="none" stroke="#ffd8a8" strokeWidth="3" strokeLinecap="round" opacity="0.7" />}
        {RUTA.map((e, i) => {
          const { x, y } = pos[i]!
          const hecho = estado.completados.includes(e.dia)
          const esSiguiente = estado.siguiente === e.dia
          const abierto = hecho || (esSiguiente && estado.disponibleHoy)
          const etiqueta = `Día ${e.dia}: ${e.titulo}. ${hecho ? 'Hecho.' : esSiguiente ? (estado.disponibleHoy ? 'Disponible hoy.' : 'Se abre mañana.') : 'Todavía cerrado.'}`
          const dibujo = (
            <g>
              {esSiguiente && estado.disponibleHoy && (
                <circle cx={x} cy={y} r="17" fill="#9dbcff" opacity="0.35" style={{ animation: 'latir 2.4s ease-in-out infinite', transformBox: 'fill-box', transformOrigin: 'center' }} />
              )}
              <polygon
                points={estrella(x, y, hecho ? 12 : esSiguiente ? 12 : 8)}
                fill={hecho ? '#ffd8a8' : esSiguiente && estado.disponibleHoy ? '#9dbcff' : 'transparent'}
                stroke={hecho ? '#ffd8a8' : esSiguiente ? '#9dbcff' : '#4a5a94'}
                strokeWidth="1.5"
              />
              <text x={x} y={y + 26} fontSize="10" fill={hecho || esSiguiente ? '#eef1ff' : '#8a93b8'} textAnchor="middle">{e.dia}</text>
              {/* zona de toque amplia (≥ 44 px) */}
              <rect x={x - 22} y={y - 22} width="44" height="52" fill="transparent" />
            </g>
          )
          return abierto ? (
            <a key={e.dia} href={`/ruta/${e.dia}`} aria-label={etiqueta}>{dibujo}</a>
          ) : (
            <g key={e.dia} role="img" aria-label={etiqueta}>{dibujo}</g>
          )
        })}
      </svg>
      <p className="ayuda-texto mt-2 text-center">
        {estado.siguiente === null
          ? 'Has terminado la ruta. Puedes volver a cualquier día.'
          : estado.disponibleHoy
            ? `Hoy toca el día ${estado.siguiente}: «${RUTA[estado.siguiente - 1]!.titulo}».`
            : `Mañana se abre el día ${estado.siguiente}. Un paso al día es suficiente.`}
      </p>
    </div>
  )
}
