'use client'
import { useActionState, useState } from 'react'
import { BotonEnviar } from '@/components/boton-enviar'
import { Aviso } from '@/components/aviso'
import { DESENCADENANTES, EMOCIONES } from '@/lib/contenido/emociones'
import { guardarEntrada, type EstadoForm } from './actions'

const DESCRIPCION_GANAS = ['Nada', 'Casi nada', 'Muy pocas', 'Pocas', 'Algunas', 'Medias', 'Bastantes', 'Muchas', 'Muchísimas', 'Casi irresistibles', 'Irresistibles']

export function FormularioDiario() {
  const [estado, accion] = useActionState<EstadoForm, FormData>(guardarEntrada, {})
  const [ganas, setGanas] = useState(5)
  return (
    // key: tras guardar, el formulario se vacía
    <form key={estado.n ?? 0} action={accion} className="space-y-6">
      <div>
        <label htmlFor="urge" className="etiqueta">Ganas de escribirle ahora: <span className="text-vela">{ganas}</span> / 10</label>
        <input
          id="urge" name="urge" type="range" min={0} max={10} step={1} value={ganas}
          onChange={(e) => setGanas(Number(e.target.value))}
          aria-valuetext={`${ganas} de 10: ${DESCRIPCION_GANAS[ganas]}`}
          className="h-11 w-full accent-vela"
        />
        <div className="flex justify-between text-sm text-niebla" aria-hidden="true"><span>0 · ninguna</span><span>10 · muchísimas</span></div>
      </div>
      <div>
        <label htmlFor="emotion" className="etiqueta">¿Qué emoción predomina?</label>
        <select id="emotion" name="emotion" className="campo" defaultValue="">
          <option value="">Sin elegir</option>
          {EMOCIONES.map((e) => <option key={e} value={e}>{e}</option>)}
        </select>
      </div>
      <div>
        <label htmlFor="trigger" className="etiqueta">¿Qué lo ha despertado?</label>
        <select id="trigger" name="trigger" className="campo" defaultValue="">
          <option value="">Nada en concreto</option>
          {DESENCADENANTES.map((d) => <option key={d} value={d}>{d}</option>)}
        </select>
      </div>
      <div>
        <label htmlFor="note" className="etiqueta">Si quieres, escribe algo más</label>
        <textarea id="note" name="note" rows={4} maxLength={5000} className="campo" placeholder="Hoy me he dado cuenta de que…" />
      </div>
      <Aviso>{estado.error}</Aviso>
      <Aviso tipo="ok">{estado.ok}</Aviso>
      <BotonEnviar className="w-full">Guardar en mi diario</BotonEnviar>
    </form>
  )
}
