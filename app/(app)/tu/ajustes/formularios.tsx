'use client'
import { useActionState, useMemo, useState } from 'react'
import { PAISES } from '@/lib/contenido/lugares'
import { BotonEnviar } from '@/components/boton-enviar'
import { Aviso } from '@/components/aviso'
import { actualizarPerfil, agregarNota, agregarPlan, agregarRazonForm, borrarCuenta, type EstadoForm } from './actions'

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

export function FormularioPlan() {
  const [estado, accion] = useActionState<EstadoForm, FormData>(agregarPlan, {})
  return (
    <form key={estado.ok ?? ''} action={accion} className="space-y-3">
      <div>
        <label htmlFor="plan-si" className="etiqueta">Si…</label>
        <input id="plan-si" name="situation" required maxLength={300} className="campo" placeholder="Si me despierto pensando en ella" />
      </div>
      <div>
        <label htmlFor="plan-entonces" className="etiqueta">…entonces yo…</label>
        <input id="plan-entonces" name="plan" required maxLength={300} className="campo" placeholder="me levanto, me ducho y salgo a por café" />
      </div>
      <Aviso>{estado.error}</Aviso>
      <Aviso tipo="ok">{estado.ok}</Aviso>
      <BotonEnviar variante="suave">Guardar plan</BotonEnviar>
    </form>
  )
}

export function FormularioNota() {
  const [estado, accion] = useActionState<EstadoForm, FormData>(agregarNota, {})
  return (
    <form key={estado.ok ?? ''} action={accion} className="space-y-3">
      <label htmlFor="nota" className="etiqueta">Escríbete ahora, en calma</label>
      <textarea id="nota" name="body" rows={4} maxLength={2000} required className="campo" placeholder="Sé que ahora tienes muchas ganas. Acuérdate de cómo te sentiste la última vez que…" />
      <Aviso>{estado.error}</Aviso>
      <Aviso tipo="ok">{estado.ok}</Aviso>
      <BotonEnviar variante="suave">Guardar carta</BotonEnviar>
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
