import type { Metadata } from 'next'
import Link from 'next/link'
import { requireUser } from '@/lib/supabase/server'
import { Fecha } from '@/lib/cliente/fechas'

export const metadata: Metadata = { title: 'Cartas' }


export default async function Cartas({ searchParams }: { searchParams: Promise<{ quemada?: string }> }) {
  const { supabase } = await requireUser()
  const { quemada } = await searchParams
  const { data: cartas } = await supabase
    .from('private_letters')
    .select('id, body, created_at')
    .order('created_at', { ascending: false })

  return (
    <div className="space-y-6">
      <h1 className="text-3xl">Cartas</h1>

      {quemada && (
        <p role="status" className="rounded-2xl bg-brasa/15 px-4 py-3 text-vela">
          La carta se ha quemado. Lo que escribiste ya ha cumplido su función: salir de ti.
        </p>
      )}

      <section className="tarjeta space-y-4" aria-labelledby="privadas">
        <h2 id="privadas" className="text-xl">Cartas que nunca se envían</h2>
        <p className="text-niebla">
          Escribir lo que sientes ayuda a ordenarlo, sin las consecuencias de enviarlo. Estas cartas son solo tuyas:
          puedes guardarlas o quemarlas.
        </p>
        <Link href="/cartas/nueva" className="boton w-full">Escribir una carta</Link>
        {cartas && cartas.length > 0 && (
          <ul className="space-y-2">
            {cartas.map((c) => (
              <li key={c.id}>
                <Link href={`/cartas/${c.id}`} className="block rounded-2xl bg-white/5 p-4 transition hover:bg-white/10">
                  <span className="block text-sm text-niebla"><Fecha iso={c.created_at} /></span>
                  <span className="mt-1 line-clamp-2 block font-display">{c.body}</span>
                </Link>
              </li>
            ))}
          </ul>
        )}
      </section>

      <section className="tarjeta" aria-labelledby="viajeras">
        <h2 id="viajeras" className="text-xl">Cartas que viajan</h2>
        <p className="mt-2 text-niebla">
          Muy pronto: tu carta viajará de forma anónima a otra mujer, en otra ciudad, que te contestará con lo que te habría hecho falta escuchar.
        </p>
      </section>
    </div>
  )
}
