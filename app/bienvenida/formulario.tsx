'use client'
import Link from 'next/link'
import { hoyLocal, useEsCliente } from '@/lib/cliente/fechas'
import { useActionState, useMemo, useState } from 'react'
import { PAISES } from '@/lib/contenido/lugares'
import { BotonEnviar } from '@/components/boton-enviar'
import { Aviso } from '@/components/aviso'
import { crearPerfil, type EstadoBienvenida } from './actions'

export function FormularioBienvenida() {
  const [estado, accion] = useActionState<EstadoBienvenida, FormData>(crearPerfil, {})
  const [pais, setPais] = useState('ES')
  const cliente = useEsCliente()
  const [elegida, setFecha] = useState<string | null>(null)
  const fecha = elegida ?? (cliente ? hoyLocal() : '')
  const ciudades = useMemo(() => PAISES.find((p) => p.codigo === pais)?.ciudades ?? [], [pais])
  // La fecha elegida se interpreta a medianoche en la zona horaria de la usuaria.
  const inicioIso = useMemo(() => (fecha ? new Date(`${fecha}T00:00:00`).toISOString() : ''), [fecha])

  return (
    <form action={accion} className="space-y-7">
      <div>
        <label htmlFor="alias" className="etiqueta">¿Cómo quieres que te llamemos?</label>
        <input id="alias" name="alias" required minLength={2} maxLength={24} className="campo" placeholder="Por ejemplo: Luna" autoComplete="off" />
        <p className="ayuda-texto mt-2">Un alias, no tu nombre real. Puedes cambiarlo cuando quieras.</p>
      </div>

      <fieldset className="space-y-4">
        <legend className="etiqueta">¿Desde dónde nos escribes?</legend>
        <p className="ayuda-texto -mt-1">
          Solo el país y, si quieres, una ciudad aproximada. Más adelante servirá para que tus cartas viajen lejos.
        </p>
        <div>
          <label htmlFor="country_code" className="sr-only">País</label>
          <select id="country_code" name="country_code" value={pais} onChange={(e) => setPais(e.target.value)} className="campo">
            {PAISES.map((p) => <option key={p.codigo} value={p.codigo}>{p.nombre}</option>)}
          </select>
        </div>
        <div>
          <label htmlFor="city" className="sr-only">Ciudad (opcional)</label>
          <select id="city" name="city" defaultValue="" key={pais} className="campo">
            <option value="">Prefiero no decir la ciudad</option>
            {ciudades.map((c) => <option key={c.nombre} value={c.nombre}>{c.nombre} o alrededores</option>)}
          </select>
        </div>
      </fieldset>

      <div>
        <label htmlFor="fecha" className="etiqueta">¿Cuándo fue el último contacto?</label>
        <input id="fecha" type="date" value={fecha} max={cliente ? hoyLocal() : undefined} onChange={(e) => setFecha(e.target.value)} required className="campo" />
        <input type="hidden" name="inicio" value={inicioIso} />
        <p className="ayuda-texto mt-2">Si empiezas hoy, deja la fecha de hoy. Tu contador empieza desde ahí.</p>
      </div>

      <div className="space-y-4 rounded-3xl bg-white/5 p-5">
        <label className="flex items-start gap-3">
          <input type="checkbox" name="mayor" required className="mt-1 h-5 w-5 shrink-0 accent-aurora" />
          <span>Declaro que tengo <strong>18 años o más</strong>.</span>
        </label>
        <label className="flex items-start gap-3">
          <input type="checkbox" name="consentimiento" required className="mt-1 h-5 w-5 shrink-0 accent-aurora" />
          <span>
            Doy mi consentimiento explícito para que se guarde lo que escribo sobre cómo me siento (son datos sensibles) con
            el único fin de mostrármelo a mí. He leído la{' '}
            <Link href="/privacidad" target="_blank" className="text-aurora underline underline-offset-4">política de privacidad</Link>.
          </span>
        </label>
        <p className="ayuda-texto">
          Con tacto 0 es un apoyo, no sustituye a la terapia ni a la atención profesional.
        </p>
      </div>

      <Aviso>{estado.error}</Aviso>
      <BotonEnviar pendiente="Preparando tu espacio…" className="w-full">Empezar mi contador</BotonEnviar>
    </form>
  )
}
