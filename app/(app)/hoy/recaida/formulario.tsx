'use client'
import { useActionState } from 'react'
import { BotonEnviar } from '@/components/boton-enviar'
import { Aviso } from '@/components/aviso'
import { DESENCADENANTES, EMOCIONES } from '@/lib/contenido/emociones'
import { registrarRecaida, type EstadoForm } from '../actions'

export function FormularioRecaida() {
  const [estado, accion] = useActionState<EstadoForm, FormData>(registrarRecaida, {})
  return (
    <form action={accion} className="space-y-6">
      <div>
        <label htmlFor="what_happened" className="etiqueta">¿Qué pasó?</label>
        <textarea id="what_happened" name="what_happened" rows={3} maxLength={2000} className="campo" placeholder="Le escribí, le llamé, miré su perfil…" />
      </div>
      <fieldset>
        <legend className="etiqueta">¿Qué lo desencadenó?</legend>
        <div className="flex flex-wrap gap-2">
          {DESENCADENANTES.map((d) => (
            <label key={d} className="cursor-pointer">
              <input type="radio" name="trigger" value={d} className="peer sr-only" />
              <span className="inline-flex min-h-11 items-center rounded-full border border-white/15 px-4 text-sm transition peer-checked:border-aurora peer-checked:bg-aurora peer-checked:text-noche-950 peer-focus-visible:outline peer-focus-visible:outline-3 peer-focus-visible:outline-vela">
                {d}
              </span>
            </label>
          ))}
        </div>
      </fieldset>
      <div>
        <label htmlFor="feeling" className="etiqueta">¿Cómo te sientes ahora?</label>
        <select id="feeling" name="feeling" className="campo" defaultValue="">
          <option value="">Prefiero no decirlo</option>
          {EMOCIONES.map((e) => <option key={e} value={e}>{e}</option>)}
        </select>
      </div>
      <Aviso>{estado.error}</Aviso>
      <BotonEnviar className="w-full">Guardar y empezar de nuevo</BotonEnviar>
      <p className="ayuda-texto text-center">Tu racha anterior quedará guardada en «Tus rachas anteriores».</p>
    </form>
  )
}
