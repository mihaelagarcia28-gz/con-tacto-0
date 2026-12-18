'use client'
import { useState } from 'react'
import { contrapesos, inclinacion, lectura, platos } from '@/lib/dominio/balanza'
import type { BalanceMoment } from '@/lib/supabase/types'

const COLOR = { recibido: '#9dbcff', dado: '#ffd8a8' } as const

/** Balanza dibujada: el plato que más pesa baja. Bloques: azul = lo hizo la otra persona, ámbar = lo hice yo. */
function Dibujo({ momentos }: { momentos: BalanceMoment[] }) {
  const p = platos(momentos)
  const giro = -inclinacion(p) * 12 // grados: positivo = baja la derecha (resta)
  const bloques = (effect: 'suma' | 'resta') =>
    momentos.filter((m) => m.effect === effect).flatMap((m) => Array.from({ length: m.weight }, () => m.direction))
  const plato = (effect: 'suma' | 'resta', cx: number, dy: number) => {
    const bs = bloques(effect)
    return (
      <g transform={`translate(${cx} ${120 + dy})`}>
        <path d="M-50 0 L0 -80 L50 0" fill="none" stroke="#4a5a94" strokeWidth="1.5" />
        <path d="M-52 0 Q0 26 52 0 Z" fill="#1d2a5c" stroke="#9dbcff" strokeOpacity="0.5" />
        {bs.slice(0, 24).map((dir, i) => {
          const fila = Math.floor(i / 6)
          const col = i % 6
          return <rect key={i} x={-39 + col * 13} y={-12 - fila * 12} width="11" height="10" rx="3" fill={COLOR[dir]} stroke="#0c1330" strokeWidth="1.5" />
        })}
        {bs.length > 24 && <text y="-62" textAnchor="middle" fontSize="11" fill="#b3bddf">+{bs.length - 24}</text>}
        <text y="26" textAnchor="middle" fontSize="13" fontWeight="600" fill="#eef1ff">{effect === 'suma' ? 'Sumó' : 'Restó'} · {effect === 'suma' ? p.suma : p.resta}</text>
      </g>
    )
  }
  const rad = (giro * Math.PI) / 180
  const dy = Math.sin(rad) * 90
  return (
    <svg viewBox="0 0 300 170" className="h-auto w-full" role="img" aria-label={`Balanza: suma ${p.suma}, resta ${p.resta}.`}>
      <rect x="146" y="30" width="8" height="120" rx="3" fill="#2c3d7a" />
      <path d="M110 158 h80 l-10 -10 h-60 z" fill="#2c3d7a" />
      <g style={{ transition: 'transform 900ms cubic-bezier(.3,1.3,.5,1)' }} transform={`rotate(${giro} 150 40)`}>
        <rect x="55" y="36" width="190" height="7" rx="3.5" fill="#9dbcff" />
      </g>
      <circle cx="150" cy="40" r="7" fill="#ffd8a8" />
      {plato('suma', 60, -dy)}
      {plato('resta', 240, dy)}
    </svg>
  )
}

export function FiguraBalanza({ momentos, laOtra }: { momentos: BalanceMoment[]; laOtra: string }) {
  const [noHayMas, setNoHayMas] = useState(false)
  const p = platos(momentos)
  const c = contrapesos(momentos, { noHayMasBuenos: noHayMas })

  return (
    <div className="space-y-5">
      <Dibujo momentos={momentos} />
      <p className="flex flex-wrap justify-center gap-x-5 gap-y-1 text-sm text-niebla">
        <span className="inline-flex items-center gap-2"><i className="inline-block h-3 w-3 rounded" style={{ background: COLOR.recibido }} />Lo hizo {laOtra}</span>
        <span className="inline-flex items-center gap-2"><i className="inline-block h-3 w-3 rounded" style={{ background: COLOR.dado }} />Lo hice yo</span>
      </p>

      <table className="w-full text-sm">
        <caption className="sr-only">Pesos por quién lo hizo y cómo pesó</caption>
        <thead><tr className="text-niebla"><th className="text-left font-normal"></th><th scope="col" className="font-semibold">Sumó</th><th scope="col" className="font-semibold">Restó</th></tr></thead>
        <tbody>
          <tr className="border-t border-white/10"><th scope="row" className="py-2 text-left font-normal">Lo hizo {laOtra}</th><td className="text-center tabular-nums">{p.recibidoSuma}</td><td className="text-center tabular-nums">{p.recibidoResta}</td></tr>
          <tr className="border-t border-white/10"><th scope="row" className="py-2 text-left font-normal">Lo hice yo</th><td className="text-center tabular-nums">{p.dadoSuma}</td><td className="text-center tabular-nums">{p.dadoResta}</td></tr>
        </tbody>
      </table>

      {c.avisos.length > 0 && (
        <ul className="space-y-2" aria-label="Contrapesos de objetividad">
          {c.avisos.map((a) => (
            <li key={a.clave} className="rounded-2xl border border-vela/30 bg-vela/10 p-3 text-sm">
              <strong className="text-vela">{a.titulo}.</strong> {a.texto}
            </li>
          ))}
        </ul>
      )}

      <div className="rounded-3xl bg-white/5 p-4" aria-live="polite">
        {momentos.length < 4 ? (
          <p className="text-niebla">Añade al menos 4 momentos para ver qué dice la balanza.</p>
        ) : !c.resultadoVisible ? (
          <div className="space-y-3">
            <p>
              Tienes {c.nResta} {c.nResta === 1 ? 'momento que restó' : 'momentos que restaron'} y {c.nSuma} que {c.nSuma === 1 ? 'sumó' : 'sumaron'}.
              Antes de mirar el resultado, intenta recordar <strong>{c.faltanBuenos} {c.faltanBuenos === 1 ? 'momento bueno más' : 'momentos buenos más'}</strong>.
              La memoria tras una ruptura se queda con un lado: completar el otro hace el resultado más justo.
            </p>
            <button type="button" onClick={() => setNoHayMas(true)} className="min-h-11 text-sm text-niebla underline underline-offset-4 hover:text-luna">
              De verdad no encuentro más momentos buenos
            </button>
          </div>
        ) : (
          <div className="space-y-2">
            {noHayMas && c.faltanBuenos > 0 && <p className="text-sm text-niebla">Has indicado que no encuentras más momentos buenos. Eso también es un dato.</p>}
            <p className="font-display text-xl">{lectura(p)}</p>
            <p className="ayuda-texto">
              La balanza no decide por ti ni dice quién tenía razón: te enseña lo que has puesto en ella. Como orientación, los estudios de
              John Gottman observaron que las parejas estables tienen unas 5 interacciones positivas por cada negativa cuando discuten
              (no son momentos recordados, así que tómalo como referencia, no como regla).
            </p>
          </div>
        )}
      </div>
    </div>
  )
}
