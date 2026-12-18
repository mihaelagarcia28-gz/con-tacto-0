'use client'
import { useActionState, useState } from 'react'
import { BotonEnviar } from '@/components/boton-enviar'
import { Aviso } from '@/components/aviso'
import { hoyLocal, useEsCliente } from '@/lib/cliente/fechas'
import { detectarJuicios } from '@/lib/dominio/juicios'
import { anadirMomento, type EstadoMomento } from './actions'

function Opcion({ name, value, children, defaultChecked }: { name: string; value: string; children: React.ReactNode; defaultChecked?: boolean }) {
  return (
    <label className="cursor-pointer">
      <input type="radio" name={name} value={value} required defaultChecked={defaultChecked} className="peer sr-only" />
      <span className="flex min-h-12 items-center justify-center rounded-2xl border border-white/15 px-3 text-center text-sm font-semibold transition peer-checked:border-aurora peer-checked:bg-aurora peer-checked:text-noche-950 peer-focus-visible:outline peer-focus-visible:outline-3 peer-focus-visible:outline-vela">
        {children}
      </span>
    </label>
  )
}

export function FormularioMomento({ laOtra }: { laOtra: string }) {
  const cliente = useEsCliente()
  const [estado, accion] = useActionState<EstadoMomento, FormData>(anadirMomento, {})
  const [texto, setTexto] = useState('')
  const juicios = detectarJuicios(texto)

  return (
    <form key={estado.n ?? 0} action={async (f) => { await accion(f); setTexto('') }} className="space-y-5">
      <input type="hidden" name="hoy" value={cliente ? hoyLocal() : ''} />
      <div>
        <label htmlFor="body" className="etiqueta">¿Qué pasó? Solo los hechos</label>
        <textarea
          id="body" name="body" rows={3} maxLength={500} required value={texto}
          onChange={(e) => setTexto(e.target.value)} className="campo"
          placeholder="El día de mi cumpleaños vino a buscarme al trabajo con una tarta"
          aria-describedby="juicios"
        />
        <div id="juicios" aria-live="polite">
          {juicios.length > 0 && (
            <div className="mt-2 rounded-2xl border border-vela/40 bg-vela/10 p-3 text-sm">
              <p className="font-semibold text-vela">«{juicios[0]!.fragmento}» suena más a juicio que a hecho.</p>
              <p className="mt-1">{juicios[0]!.sugerencia} Puedes guardarlo igualmente: lo marcaremos para que lo revises.</p>
            </div>
          )}
        </div>
      </div>

      <fieldset>
        <legend className="etiqueta">¿Quién lo hizo?</legend>
        <div className="grid grid-cols-2 gap-2">
          <Opcion name="direction" value="recibido" defaultChecked>Lo hizo {laOtra}</Opcion>
          <Opcion name="direction" value="dado">Lo hice yo</Opcion>
        </div>
      </fieldset>

      <fieldset>
        <legend className="etiqueta">¿Cómo pesó en la relación?</legend>
        <div className="grid grid-cols-2 gap-2">
          <Opcion name="effect" value="suma">Sumó</Opcion>
          <Opcion name="effect" value="resta">Restó</Opcion>
        </div>
      </fieldset>

      <div className="grid grid-cols-2 gap-3">
        <div>
          <label htmlFor="weight" className="etiqueta">Peso</label>
          <select id="weight" name="weight" defaultValue="2" className="campo">
            <option value="1">Pequeño</option>
            <option value="2">Importante</option>
            <option value="3">Muy grande</option>
          </select>
        </div>
        <div>
          <label htmlFor="happened_on" className="etiqueta">¿Cuándo? <span className="font-normal text-niebla">(opcional)</span></label>
          <input id="happened_on" name="happened_on" type="date" max={cliente ? hoyLocal() : undefined} className="campo" />
        </div>
      </div>

      <Aviso>{estado.error}</Aviso>
      <BotonEnviar className="w-full">Poner en la balanza</BotonEnviar>
    </form>
  )
}
