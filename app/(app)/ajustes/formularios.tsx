'use client'
import { useActionState, useMemo, useState } from 'react'
import { PAISES } from '@/lib/contenido/lugares'
import { BotonEnviar } from '@/components/boton-enviar'
import { Aviso } from '@/components/aviso'
import { actualizarPerfil, agregarRazonForm, borrarCuenta, type EstadoForm } from './actions'

export function FormularioPerfil({ alias, pais: paisInicial, ciudad }: { alias: string; pais: string; ciudad: string }) {
  const [estado, accion] = useActionState<EstadoForm, FormData>(actualizarPerfil, {})
  const [pais, setPais] = useState(paisInicial)
  const ciudades = useMemo(() => PAISES.find((p) => p.codigo === pais)?.ciudades ?? [], [pais])
  return (
    <form action={accion} className="space-y-4">
      <div>
        <label htmlFor="alias" className="etiqueta">Alias</label>
        <input id="alias" name="alias" defaultValue={alias} required minLength={2} maxLength={24} className="campo" autoComplete="off" />
      </div>
      <div>
        <label htmlFor="country_code" className="etiqueta">País</label>
        <select id="country_code" name="country_code" value={pais} onChange={(e) => setPais(e.target.value)} className="campo">
          {PAISES.map((p) => <option key={p.codigo} value={p.codigo}>{p.nombre}</option>)}
        </select>
      </div>
      <div>
        <label htmlFor="city" className="etiqueta">Ciudad aproximada</label>
        <select id="city" name="city" defaultValue={pais === paisInicial ? ciudad : ''} key={pais} className="campo">
          <option value="">Prefiero no decirla</option>
          {ciudades.map((c) => <option key={c.nombre} value={c.nombre}>{c.nombre} o alrededores</option>)}
        </select>
      </div>
      <Aviso>{estado.error}</Aviso>
      <Aviso tipo="ok">{estado.ok}</Aviso>
      <BotonEnviar variante="suave">Guardar cambios</BotonEnviar>
    </form>
  )
}

export function FormularioRazon() {
  const [estado, accion] = useActionState<EstadoForm, FormData>(agregarRazonForm, {})
  return (
    <form action={accion} className="space-y-3">
      <label htmlFor="nueva-razon" className="etiqueta">Añadir una razón</label>
      <textarea id="nueva-razon" name="body" rows={2} maxLength={500} required className="campo" placeholder="Porque cada vez que hablamos, vuelvo a empezar de cero…" />
      <Aviso>{estado.error}</Aviso>
      <BotonEnviar variante="suave">Guardar razón</BotonEnviar>
    </form>
  )
}

export function FormularioBorrarCuenta() {
  const [estado, accion] = useActionState<EstadoForm, FormData>(borrarCuenta, {})
  return (
    <form action={accion} className="space-y-3">
      <label htmlFor="confirmacion" className="etiqueta">Escribe BORRAR para confirmar</label>
      <input id="confirmacion" name="confirmacion" required autoComplete="off" className="campo" />
      <Aviso>{estado.error}</Aviso>
      <BotonEnviar variante="suave" pendiente="Borrando…" className="border-brasa/60 text-vela">
        Borrar mi cuenta y todo mi contenido
      </BotonEnviar>
    </form>
  )
}
