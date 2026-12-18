import type { Metadata } from 'next'
import Link from 'next/link'
import { requireUser } from '@/lib/supabase/server'
import { RecursosAyuda } from '@/components/recursos-ayuda'
import { cambiarModo } from './actions'
import { FormularioBorrarCuenta, FormularioPerfil } from './formularios'

export const metadata: Metadata = { title: 'Ajustes' }

export default async function Ajustes() {
  const { profile } = await requireUser()

  return (
    <div className="space-y-6">
      <Link href="/tu" className="text-niebla underline underline-offset-4 hover:text-luna">← Tú</Link>
      <h1 className="text-3xl">Ajustes</h1>

      <section className="tarjeta space-y-4" aria-labelledby="modo-titulo">
        <h2 id="modo-titulo" className="text-xl">Tu situación</h2>
        <p className="ayuda-texto">Cambia las preguntas del día, el calendario y cómo avanza el camino. Puedes cambiarlo cuando quieras; no se borra nada.</p>
        <form action={cambiarModo} className="grid grid-cols-2 gap-2">
          {([['ruptura', 'Estoy en una ruptura'], ['pareja', 'Estoy en pareja']] as const).map(([valor, texto]) => (
            <button
              key={valor}
              type="submit"
              name="modo"
              value={valor}
              aria-pressed={profile.relationship_mode === valor}
              className={profile.relationship_mode === valor ? 'boton' : 'boton-suave'}
            >
              {texto}
            </button>
          ))}
        </form>
      </section>

      <section className="tarjeta space-y-4" aria-labelledby="perfil-titulo">
        <h2 id="perfil-titulo" className="text-xl">Perfil anónimo</h2>
        <FormularioPerfil alias={profile.alias} pais={profile.country_code ?? 'ES'} ciudad={profile.city ?? ''} />
      </section>

      <RecursosAyuda />

      <section className="tarjeta space-y-3" aria-labelledby="sesion-titulo">
        <h2 id="sesion-titulo" className="text-xl">Sesión y privacidad</h2>
        <p className="ayuda-texto">
          <Link href="/privacidad" className="underline underline-offset-4 hover:text-luna">Política de privacidad</Link>
          {' · '}
          <Link href="/aviso-legal" className="underline underline-offset-4 hover:text-luna">Aviso legal</Link>
        </p>
        <form action="/auth/salir" method="post">
          <button type="submit" className="boton-suave w-full">Cerrar sesión</button>
        </form>
      </section>

      <details className="tarjeta">
        <summary className="cursor-pointer font-semibold">Borrar mi cuenta</summary>
        <div className="mt-4 space-y-4">
          <p className="text-niebla">
            Se borrará todo, de verdad y sin vuelta atrás: tu perfil, tu contador, tus recaídas, tu diario, tus cartas y tus razones.
          </p>
          <FormularioBorrarCuenta />
        </div>
      </details>
    </div>
  )
}
