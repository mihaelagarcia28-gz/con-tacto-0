'use client'
import { useState } from 'react'
import { hoyLocal, useEsCliente } from '@/lib/cliente/fechas'
import { ANIMOS, RELACION } from '@/lib/contenido/registro'

type Registro = { day: string; mood: number | null; urge: number | null; relation: string | null; note: string | null }

const DIAS = ['L', 'M', 'X', 'J', 'V', 'S', 'D']
const fmtMes = new Intl.DateTimeFormat('es-ES', { month: 'long', year: 'numeric' })
const fmtDia = new Intl.DateTimeFormat('es-ES', { weekday: 'long', day: 'numeric', month: 'long' })

function ymd(d: Date) {
  return hoyLocal(d)
}

export function Calendario({ modo, registros, recaidas }: { modo: 'ruptura' | 'pareja'; registros: Registro[]; recaidas: string[] }) {
  const cliente = useEsCliente()
  const [desfase, setDesfase] = useState(0)
  const [elegido, setElegido] = useState<string | null>(null)
  if (!cliente) return <div className="aspect-square w-full" aria-hidden="true" />

  const porDia = new Map(registros.map((r) => [r.day, r]))
  const diasRecaida = new Set(recaidas.map((iso) => ymd(new Date(iso))))
  const hoy = hoyLocal()

  const base = new Date()
  const mes = new Date(base.getFullYear(), base.getMonth() + desfase, 1)
  const huecos = (mes.getDay() + 6) % 7
  const diasMes = new Date(mes.getFullYear(), mes.getMonth() + 1, 0).getDate()
  const celdas = [
    ...Array.from({ length: huecos }, () => null),
    ...Array.from({ length: diasMes }, (_, i) => ymd(new Date(mes.getFullYear(), mes.getMonth(), i + 1))),
  ]

  const clase = (r?: Registro) => {
    if (!r) return 'border border-dashed border-white/15 text-niebla'
    if (modo === 'pareja' && r.relation) return `cal-rel-${r.relation} text-noche-950`
    if (r.mood) return `cal-animo-${r.mood} text-noche-950`
    return 'bg-white/10'
  }
  const describir = (dia: string, r?: Registro) => {
    const partes = [fmtDia.format(new Date(dia + 'T12:00:00'))]
    if (r?.relation) partes.push(RELACION.find((x) => x.valor === r.relation)!.texto)
    if (r?.mood) partes.push(ANIMOS.find((x) => x.valor === r.mood)!.texto)
    if (r?.urge !== null && r?.urge !== undefined) partes.push(`ganas ${r.urge} de 10`)
    if (diasRecaida.has(dia)) partes.push('hubo contacto')
    if (!r) partes.push('sin registrar')
    return partes.join('. ')
  }
  const sel = elegido ? porDia.get(elegido) : undefined

  return (
    <div>
      <div className="mb-3 flex items-center justify-between">
        <button type="button" onClick={() => { setDesfase((d) => d - 1); setElegido(null) }} className="boton-suave min-h-11 px-4" aria-label="Mes anterior">←</button>
        <p className="font-display text-lg first-letter:uppercase" aria-live="polite">{fmtMes.format(mes)}</p>
        <button type="button" onClick={() => { setDesfase((d) => Math.min(0, d + 1)); setElegido(null) }} disabled={desfase === 0} className="boton-suave min-h-11 px-4" aria-label="Mes siguiente">→</button>
      </div>
      <div className="grid grid-cols-7 gap-1.5" role="grid" aria-label="Calendario">
        {DIAS.map((d) => <span key={d} className="text-center text-xs text-niebla" aria-hidden="true">{d}</span>)}
        {celdas.map((dia, i) => {
          if (!dia) return <span key={`h${i}`} />
          const r = porDia.get(dia)
          const futuro = dia > hoy
          return (
            <button
              key={dia}
              type="button"
              disabled={futuro}
              onClick={() => setElegido(dia === elegido ? null : dia)}
              aria-pressed={dia === elegido}
              aria-label={describir(dia, r)}
              className={`relative flex aspect-square items-center justify-center rounded-xl text-sm font-semibold transition disabled:opacity-30 ${clase(r)} ${dia === hoy ? 'ring-2 ring-luna' : ''} ${dia === elegido ? 'outline outline-3 outline-vela' : ''}`}
            >
              {Number(dia.slice(8))}
              {diasRecaida.has(dia) && <span className="absolute bottom-1 h-1.5 w-1.5 rounded-full bg-noche-950 ring-2 ring-luna" aria-hidden="true" />}
            </button>
          )
        })}
      </div>

      <ul className="mt-4 flex flex-wrap gap-x-4 gap-y-2 text-xs text-niebla" aria-label="Leyenda">
        {(modo === 'pareja' ? RELACION.map((r) => ({ c: `cal-rel-${r.valor}`, t: r.texto })) : ANIMOS.map((a) => ({ c: `cal-animo-${a.valor}`, t: a.texto }))).map((x) => (
          <li key={x.c} className="inline-flex items-center gap-1.5"><i className={`inline-block h-3 w-3 rounded ${x.c}`} />{x.t}</li>
        ))}
        <li className="inline-flex items-center gap-1.5"><i className="inline-block h-2 w-2 rounded-full bg-noche-950 ring-2 ring-luna" />Hubo contacto</li>
      </ul>

      {elegido && (
        <div className="mt-4 rounded-2xl bg-white/5 p-4" aria-live="polite">
          <p className="font-semibold first-letter:uppercase">{fmtDia.format(new Date(elegido + 'T12:00:00'))}</p>
          {sel ? (
            <p className="mt-1 text-niebla">{describir(elegido, sel).split('. ').slice(1).join(' · ')}</p>
          ) : (
            <p className="mt-1 text-niebla">Sin registrar{diasRecaida.has(elegido) ? ' · hubo contacto' : ''}.</p>
          )}
          {sel?.note && <p className="mt-2">{sel.note}</p>}
        </div>
      )}
    </div>
  )
}
