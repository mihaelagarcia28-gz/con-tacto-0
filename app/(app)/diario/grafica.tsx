'use client'
import { useEffect, useId, useRef, useState } from 'react'
import { formatear, useEsCliente } from '@/lib/cliente/fechas'

export type Punto = { fecha: string; urge: number; emotion: string | null }

// Color de la serie validado contra la superficie oscura (#0c1330): banda de luminosidad y contraste ≥ 3:1.
const COLOR_SERIE = '#6f97ee'
const ALTO = 200
const M = { arriba: 16, derecha: 16, abajo: 28, izquierda: 32 }


/** Ganas de escribirle (0–10) a lo largo del tiempo. Una serie: sin leyenda; tabla accesible debajo. */
export function GraficaGanas({ puntos }: { puntos: Punto[] }) {
  const [activo, setActivo] = useState<number | null>(null)
  const idTabla = useId()
  const cliente = useEsCliente()
  // La gráfica se dibuja al ancho real del contenedor: así el texto mide lo mismo en móvil y en ordenador.
  const caja = useRef<HTMLDivElement>(null)
  const [ANCHO, setAncho] = useState(340)
  useEffect(() => {
    const el = caja.current
    if (!el) return
    const ro = new ResizeObserver(([e]) => e && setAncho(Math.max(240, Math.round(e.contentRect.width))))
    ro.observe(el)
    return () => ro.disconnect()
  }, [cliente])

  // Las fechas dependen de la zona horaria de la usuaria: la gráfica se dibuja en el navegador.
  if (!cliente) return <div className="h-[200px] w-full" aria-hidden="true" />

  if (puntos.length < 2) {
    return <p className="ayuda-texto">Cuando tengas al menos dos entradas, aquí verás cómo cambian tus ganas con el tiempo.</p>
  }

  const t = puntos.map((p) => new Date(p.fecha).getTime())
  const t0 = Math.min(...t)
  const t1 = Math.max(...t)
  const anchoUtil = ANCHO - M.izquierda - M.derecha
  const altoUtil = ALTO - M.arriba - M.abajo
  const x = (ms: number) => M.izquierda + (t1 === t0 ? anchoUtil / 2 : ((ms - t0) / (t1 - t0)) * anchoUtil)
  const y = (v: number) => M.arriba + (1 - v / 10) * altoUtil
  const coords = puntos.map((p, i) => ({ ...p, cx: x(t[i]!), cy: y(p.urge) }))
  const d = coords.map((c, i) => `${i ? 'L' : 'M'}${c.cx.toFixed(1)},${c.cy.toFixed(1)}`).join(' ')
  const sel = activo !== null ? coords[activo] : null

  function alMover(e: React.PointerEvent<SVGSVGElement>) {
    const r = e.currentTarget.getBoundingClientRect()
    const px = ((e.clientX - r.left) / r.width) * ANCHO
    let mejor = 0
    coords.forEach((c, i) => { if (Math.abs(c.cx - px) < Math.abs(coords[mejor]!.cx - px)) mejor = i })
    setActivo(mejor)
  }

  function alTeclado(e: React.KeyboardEvent<SVGSVGElement>) {
    if (e.key === 'ArrowRight' || e.key === 'ArrowLeft') {
      e.preventDefault()
      const paso = e.key === 'ArrowRight' ? 1 : -1
      setActivo((a) => Math.min(coords.length - 1, Math.max(0, (a ?? (paso > 0 ? -1 : coords.length)) + paso)))
    }
  }

  return (
    <div>
      <div ref={caja} className="relative">
        <svg
          viewBox={`0 0 ${ANCHO} ${ALTO}`}
          width={ANCHO}
          height={ALTO}
          className="block touch-none select-none"
          role="img"
          aria-label={`Gráfica de tus ganas de escribirle, de 0 a 10, en ${puntos.length} entradas. Usa las flechas para recorrer los puntos. Los datos también están en la tabla de abajo.`}
          aria-describedby={idTabla}
          tabIndex={0}
          onPointerMove={alMover}
          onPointerDown={alMover}
          onPointerLeave={() => setActivo(null)}
          onKeyDown={alTeclado}
          onBlur={() => setActivo(null)}
        >
          {[0, 5, 10].map((v) => (
            <g key={v}>
              <line x1={M.izquierda} x2={ANCHO - M.derecha} y1={y(v)} y2={y(v)} stroke="#ffffff" strokeOpacity={v === 0 ? 0.25 : 0.08} />
              <text x={M.izquierda - 8} y={y(v)} dy="0.35em" textAnchor="end" fontSize="13" fill="#b3bddf">{v}</text>
            </g>
          ))}
          <text x={M.izquierda} y={ALTO - 6} fontSize="13" fill="#b3bddf">{formatear(t0, 'corta')}</text>
          <text x={ANCHO - M.derecha} y={ALTO - 6} fontSize="13" fill="#b3bddf" textAnchor="end">{formatear(t1, 'corta')}</text>

          <path d={d} fill="none" stroke={COLOR_SERIE} strokeWidth={2} strokeLinejoin="round" strokeLinecap="round" />
          {sel && <line x1={sel.cx} x2={sel.cx} y1={M.arriba} y2={ALTO - M.abajo} stroke="#eef1ff" strokeOpacity={0.35} />}
          {coords.map((c, i) => (
            <circle
              key={i} cx={c.cx} cy={c.cy} r={activo === i ? 6 : 4}
              fill={COLOR_SERIE} stroke="#0c1330" strokeWidth={2}
            />
          ))}
        </svg>
        {sel && (
          <div
            className="pointer-events-none absolute top-0 z-10 -translate-x-1/2 rounded-xl border border-white/15 bg-noche-950 px-3 py-2 text-sm shadow-lg"
            style={{ left: `${Math.min(85, Math.max(15, (sel.cx / ANCHO) * 100))}%` }}
            aria-live="polite"
          >
            <span className="flex items-center gap-2">
              <span className="inline-block h-0.5 w-3" style={{ background: COLOR_SERIE }} aria-hidden="true" />
              <strong className="text-base text-luna">{sel.urge} / 10</strong>
              {sel.emotion && <span className="text-niebla">· {sel.emotion}</span>}
            </span>
            <span className="block text-niebla">{formatear(sel.fecha, 'larga')}</span>
          </div>
        )}
      </div>

      <details className="mt-3">
        <summary className="cursor-pointer text-sm text-niebla">Ver los datos en una tabla</summary>
        <table id={idTabla} className="mt-2 w-full text-left text-sm">
          <caption className="sr-only">Ganas de escribirle por fecha</caption>
          <thead>
            <tr className="text-niebla"><th scope="col" className="py-1">Fecha</th><th scope="col">Ganas</th><th scope="col">Emoción</th></tr>
          </thead>
          <tbody>
            {puntos.map((p, i) => (
              <tr key={i} className="border-t border-white/10">
                <td className="py-1">{formatear(p.fecha, 'larga')}</td>
                <td className="tabular-nums">{p.urge}</td>
                <td>{p.emotion ?? '—'}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </details>
    </div>
  )
}
