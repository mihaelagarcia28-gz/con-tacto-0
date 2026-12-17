'use client'
import { useActionState, useState } from 'react'
import { BotonEnviar } from '@/components/boton-enviar'
import { Aviso } from '@/components/aviso'
import { guardarCarta, type EstadoForm } from './actions'

export function EditorCarta({ id, inicial = '' }: { id?: string; inicial?: string }) {
  const [estado, accion] = useActionState<EstadoForm, FormData>(guardarCarta, {})
  const [texto, setTexto] = useState(inicial)
  return (
    <form action={accion} className="space-y-4">
      {id && <input type="hidden" name="id" value={id} />}
      <label htmlFor="body" className="sr-only">Tu carta</label>
      <textarea
        id="body" name="body" value={texto} onChange={(e) => setTexto(e.target.value)}
        rows={14} maxLength={10000} required
        className="campo min-h-80 bg-[#f6f1e7] font-display text-lg leading-8 text-noche-950 placeholder:text-noche-700/70"
        placeholder="Querido/a…  Escribe todo lo que necesites decir. Esta carta no llegará nunca a esa persona."
      />
      <p className="ayuda-texto text-right" aria-live="polite">{texto.length.toLocaleString('es-ES')} / 10.000</p>
      <Aviso>{estado.error}</Aviso>
      <Aviso tipo="ok">{estado.ok}</Aviso>
      <BotonEnviar className="w-full">Guardar carta</BotonEnviar>
    </form>
  )
}
