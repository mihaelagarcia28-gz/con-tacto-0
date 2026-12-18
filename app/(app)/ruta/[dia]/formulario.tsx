'use client'
import { useActionState } from 'react'
import { BotonEnviar } from '@/components/boton-enviar'
import { Aviso } from '@/components/aviso'
import { hoyLocal, useEsCliente } from '@/lib/cliente/fechas'
import { estadoRuta, type DiaCompletado } from '@/lib/dominio/ruta'
import { completarDia, type EstadoRuta } from './actions'

export function FormularioDia({
  dia,
  pregunta,
  hechos,
  respuesta,
}: {
  dia: number
  pregunta: string
  hechos: DiaCompletado[]
  respuesta: string | null
}) {
  const cliente = useEsCliente()
  const [estado, accion] = useActionState<EstadoRuta, FormData>(completarDia, {})
  if (!cliente) return null

  const hoy = hoyLocal()
  const ruta = estadoRuta(hechos, hoy)
  const hecho = ruta.completados.includes(dia)
  const disponible = hecho || (ruta.siguiente === dia && ruta.disponibleHoy)

  if (!disponible) {
    return (
      <p className="rounded-2xl bg-white/5 p-4 text-niebla">
        {ruta.siguiente === dia ? 'Este día se abre mañana. Un paso al día es suficiente.' : 'Este día todavía no está abierto: la ruta se recorre en orden.'}
      </p>
    )
  }

  return (
    <form action={accion} className="space-y-4">
      <input type="hidden" name="dia" value={dia} />
      <input type="hidden" name="hoy" value={hoy} />
      <label htmlFor="answer" className="etiqueta">{pregunta}</label>
      <textarea id="answer" name="answer" rows={6} maxLength={3000} defaultValue={respuesta ?? ''} className="campo" placeholder="Escribe lo que te salga. Es solo para ti." />
      <p className="ayuda-texto">Escribir es opcional: también puedes solo leerlo y pensarlo.</p>
      <Aviso>{estado.error}</Aviso>
      <Aviso tipo="ok">{estado.ok}</Aviso>
      <BotonEnviar className="w-full">{hecho ? 'Guardar cambios' : 'Hecho: encender la estrella'}</BotonEnviar>
    </form>
  )
}
