import type { Metadata } from 'next'
import Link from 'next/link'
import { requireUser } from '@/lib/supabase/server'
import { RecursosAyuda } from '@/components/recursos-ayuda'
import { borrarRazon } from './actions'
import { FormularioBorrarCuenta, FormularioPerfil, FormularioRazon } from './formularios'

export const metadata: Metadata = { title: 'Tú' }

export default async function Ajustes() {
  const { supabase, profile } = await requireUser()
  const { data: razones } = await supabase.from('reasons').select('id, body').order('created_at')

  return (
    <div className="space-y-6">
      <h1 className="text-3xl">Tu espacio</h1>

      <section className="tarjeta space-y-4" aria-labelledby="razones-titulo">
        <h2 id="razones-titulo" className="text-xl">Mis razones para el contacto cero</h2>
        <p className="ayuda-texto">Aparecen en el SOS, cuando más las necesitas. Escríbelas en un momento de calma.</p>
        {razones && razones.length > 0 && (
          <ul className="space-y-2">
            {razones.map((r) => (
              <li key={r.id} className="flex items-start justify-between gap-3 rounded-2xl bg-white/5 p-4">
                <span>«{r.body}»</span>
                <form action={borrarRazon}>
                  <input type="hidden" name="id" value={r.id} />
                  <button type="submit" className="min-h-11 px-2 text-sm text-niebla underline underline-offset-4 hover:text-luna">
                    Quitar<span className="sr-only"> esta razón</span>
                  </button>
                </form>
              </li>
            ))}
          </ul>
        )}
        <FormularioRazon />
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
