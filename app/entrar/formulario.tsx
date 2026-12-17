'use client'
import { useActionState } from 'react'
import { enviarEnlace, verificarCodigo, type EstadoEntrar } from './actions'
import { BotonEnviar } from '@/components/boton-enviar'
import { Aviso } from '@/components/aviso'

export function FormularioEntrar() {
  const [estadoCorreo, accionCorreo] = useActionState<EstadoEntrar, FormData>(enviarEnlace, { paso: 'correo' })
  const [estadoCodigo, accionCodigo] = useActionState<EstadoEntrar, FormData>(verificarCodigo, { paso: 'codigo' })

  if (estadoCorreo.paso === 'codigo') {
    return (
      <div className="space-y-6">
        <Aviso tipo="ok">
          Te hemos enviado un correo a <strong>{estadoCorreo.email}</strong>. Pulsa el enlace o escribe aquí el código que aparece.
        </Aviso>
        <form action={accionCodigo} className="space-y-4">
          <input type="hidden" name="email" value={estadoCorreo.email} />
          <div>
            <label htmlFor="codigo" className="etiqueta">Código del correo</label>
            <input
              id="codigo" name="codigo" inputMode="numeric" autoComplete="one-time-code"
              pattern="\d{6,8}" required className="campo text-center text-2xl tracking-[0.4em]"
            />
          </div>
          <Aviso>{estadoCodigo.error}</Aviso>
          <BotonEnviar pendiente="Comprobando…" className="w-full">Entrar</BotonEnviar>
        </form>
        <p className="ayuda-texto">¿No llega? Mira en «Spam» o «Promociones». Puede tardar un par de minutos.</p>
      </div>
    )
  }

  return (
    <form action={accionCorreo} className="space-y-4">
      <div>
        <label htmlFor="email" className="etiqueta">Tu correo</label>
        <input
          id="email" name="email" type="email" autoComplete="email" required
          defaultValue={estadoCorreo.email} className="campo" placeholder="nombre@correo.com"
        />
        <p className="ayuda-texto mt-2">Sin contraseñas: te enviamos un enlace para entrar. Nadie más verá tu correo.</p>
      </div>
      <Aviso>{estadoCorreo.error}</Aviso>
      <BotonEnviar pendiente="Enviando…" className="w-full">Enviarme el enlace</BotonEnviar>
    </form>
  )
}
