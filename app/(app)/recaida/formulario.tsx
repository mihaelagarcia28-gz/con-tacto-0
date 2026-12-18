'use client'
import { useActionState, useState } from 'react'
import { BotonEnviar } from '@/components/boton-enviar'
import { Aviso } from '@/components/aviso'
import { DESENCADENANTES, EMOCIONES } from '@/lib/contenido/emociones'
import { registrarRecaida, type EstadoForm } from './actions'

export function FormularioRecaida() {
  const [estado, accion] = useActionState<EstadoForm, FormData>(registrarRecaida, {})
  const [situacion, setSituacion] = useState('')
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
              <input type="radio" name="trigger" value={d} className="peer sr-only" onChange={() => setSituacion((s) => s || `Si ${d.charAt(0).toLowerCase()}${d.slice(1)}`)} />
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
      <fieldset className="space-y-3 rounded-3xl border border-aurora/30 bg-aurora/5 p-4">
        <legend className="px-2 font-display text-lg text-aurora">Tu plan para la próxima vez</legend>
        <p className="ayuda-texto">Un plan concreto «si pasa esto, haré esto otro» ayuda mucho más que proponérselo. Aparecerá en el SOS.</p>
        <div>
          <label htmlFor="situation" className="etiqueta">Si…</label>
          <input id="situation" name="situation" value={situacion} onChange={(e) => setSituacion(e.target.value)} maxLength={300} className="campo" placeholder="Si es domingo por la noche y veo una foto suya" />
        </div>
        <div>
          <label htmlFor="plan" className="etiqueta">…entonces yo…</label>
          <input id="plan" name="plan" maxLength={300} className="campo" placeholder="cierro la app y llamo a mi hermana" />
        </div>
      </fieldset>
      <Aviso>{estado.error}</Aviso>
      <BotonEnviar className="w-full">Guardar y seguir</BotonEnviar>
      <p className="ayuda-texto text-center">Tu racha queda guardada como logro y tus días elegidos no bajan.</p>
    </form>
  )
}
