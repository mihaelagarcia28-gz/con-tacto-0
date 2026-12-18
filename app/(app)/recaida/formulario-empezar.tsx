'use client'
import { useActionState, useMemo, useState } from 'react'
import { BotonEnviar } from '@/components/boton-enviar'
import { Aviso } from '@/components/aviso'
import { hoyLocal, useEsCliente } from '@/lib/cliente/fechas'
import { empezarRacha, type EstadoForm } from './actions'

export function FormularioEmpezar() {
  const [estado, accion] = useActionState<EstadoForm, FormData>(empezarRacha, {})
  const cliente = useEsCliente()
  const [elegida, setFecha] = useState<string | null>(null)
  const fecha = elegida ?? (cliente ? hoyLocal() : '')
  const inicioIso = useMemo(() => (fecha ? new Date(`${fecha}T00:00:00`).toISOString() : ''), [fecha])
  return (
    <form action={accion} className="space-y-4">
      <label htmlFor="fecha" className="etiqueta">¿Cuándo fue el último contacto?</label>
      <input id="fecha" type="date" value={fecha} max={cliente ? hoyLocal() : undefined} onChange={(e) => setFecha(e.target.value)} className="campo" required />
      <input type="hidden" name="inicio" value={inicioIso} />
      <Aviso>{estado.error}</Aviso>
      <BotonEnviar className="w-full">Empezar mi contador</BotonEnviar>
    </form>
  )
}
