import Link from 'next/link'
import { redirect } from 'next/navigation'
import { Logo } from '@/components/logo'
import { createClient } from '@/lib/supabase/server'

export default async function Inicio({ searchParams }: { searchParams: Promise<{ cuenta?: string }> }) {
  const { cuenta } = await searchParams
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (user) redirect('/hoy')

  return (
    <main id="contenido" className="mx-auto flex min-h-dvh max-w-xl flex-col px-6 py-8">
      <header><Logo /></header>

      {cuenta === 'borrada' && (
        <p role="status" className="mt-8 rounded-2xl bg-calma/15 px-4 py-3 text-calma">
          Tu cuenta y todo su contenido se han borrado. Te deseamos lo mejor.
        </p>
      )}

      <section className="mt-16 flex-1">
        <h1 className="text-4xl sm:text-5xl">Un lugar tranquilo para no escribirle.</h1>
        <p className="mt-6 text-lg text-niebla">
          Con tacto 0 te acompaña a sostener el contacto cero después de una ruptura: un día cada vez, sin culpa y a tu ritmo.
        </p>

        <ul className="mt-10 space-y-4">
          {[
            ['Un contador amable', 'Cuenta tus días y, si hay una recaída, guarda tu racha como lo que es: un logro.'],
            ['SOS de 10 minutos', 'Para el momento exacto en que quieres escribirle.'],
            ['Diario y cartas', 'Para ver cómo cambian tus ganas y decir lo que necesitas decir, sin enviarlo.'],
          ].map(([t, d]) => (
            <li key={t} className="tarjeta">
              <h2 className="text-lg">{t}</h2>
              <p className="ayuda-texto mt-1">{d}</p>
            </li>
          ))}
        </ul>

        <div className="mt-10 flex flex-col gap-3">
          <Link href="/entrar" className="boton">Empezar</Link>
          <p className="ayuda-texto text-center">Anónima: solo tu correo y un alias. Para mayores de 18 años.</p>
        </div>

        <p className="mt-10 text-sm text-niebla">
          No te prometemos que vuelva. Te ayudamos a estar bien sin que vuelva. Basado en psicología con evidencia;
          no sustituye a la terapia.
        </p>
      </section>

      <footer className="mt-12 flex flex-wrap gap-x-6 gap-y-2 text-sm text-niebla">
        <Link href="/privacidad" className="underline underline-offset-4 hover:text-luna">Privacidad</Link>
        <Link href="/aviso-legal" className="underline underline-offset-4 hover:text-luna">Aviso legal</Link>
        <Link href="/ayuda" className="underline underline-offset-4 hover:text-luna">Ayuda urgente</Link>
      </footer>
    </main>
  )
}
