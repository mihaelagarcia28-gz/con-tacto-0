import type { Metadata } from 'next'
import Link from 'next/link'
import { requireUser } from '@/lib/supabase/server'
import { borrarNota, borrarPlan, borrarRazon } from '../ajustes/actions'
import { FormularioNota, FormularioPlan, FormularioRazon } from '../ajustes/formularios'

export const metadata: Metadata = { title: 'Mi kit' }

function BotonQuitar({ accion, id, que }: { accion: (f: FormData) => Promise<void>; id: string; que: string }) {
  return (
    <form action={accion}>
      <input type="hidden" name="id" value={id} />
      <button type="submit" className="min-h-11 px-2 text-sm text-niebla underline underline-offset-4 hover:text-luna">
        Quitar<span className="sr-only"> {que}</span>
      </button>
    </form>
  )
}

export default async function Kit() {
  const { supabase } = await requireUser()
  const [{ data: razones }, { data: planes }, { data: notas }] = await Promise.all([
    supabase.from('reasons').select('id, body').order('created_at'),
    supabase.from('if_then_plans').select('id, situation, plan').order('created_at', { ascending: false }),
    supabase.from('notes_to_self').select('id, body').order('created_at', { ascending: false }),
  ])

  return (
    <div className="space-y-6">
      <Link href="/tu" className="text-niebla underline underline-offset-4 hover:text-luna">← Tú</Link>
      <header>
        <h1 className="text-3xl">Mi kit para los malos momentos</h1>
        <p className="mt-2 text-niebla">Lo que escribes aquí en calma te espera en el SOS cuando más lo necesitas.</p>
      </header>

      <section className="tarjeta space-y-4" aria-labelledby="razones-titulo">
        <h2 id="razones-titulo" className="text-xl">Mis razones para el contacto cero</h2>
        {razones && razones.length > 0 && (
          <ul className="space-y-2">
            {razones.map((r) => (
              <li key={r.id} className="flex items-start justify-between gap-3 rounded-2xl bg-white/5 p-4">
                <span>«{r.body}»</span>
                <BotonQuitar accion={borrarRazon} id={r.id} que="esta razón" />
              </li>
            ))}
          </ul>
        )}
        <FormularioRazon />
      </section>

      <section className="tarjeta space-y-4" aria-labelledby="planes-titulo">
        <h2 id="planes-titulo" className="text-xl">Mis planes «si… entonces…»</h2>
        <p className="ayuda-texto">Decidir antes qué harás en una situación concreta funciona mucho mejor que proponérselo en el momento.</p>
        {planes && planes.length > 0 && (
          <ul className="space-y-2">
            {planes.map((p) => (
              <li key={p.id} className="flex items-start justify-between gap-3 rounded-2xl bg-white/5 p-4">
                <span><span className="text-niebla">{p.situation}</span> → <strong>{p.plan}</strong></span>
                <BotonQuitar accion={borrarPlan} id={p.id} que="este plan" />
              </li>
            ))}
          </ul>
        )}
        <FormularioPlan />
      </section>

      <section className="tarjeta space-y-4" aria-labelledby="carta-titulo">
        <h2 id="carta-titulo" className="text-xl">Carta a mi yo de esa noche</h2>
        <p className="ayuda-texto">Lo que te gustaría oír en un mal momento, escrito por ti misma. La más reciente aparece en el SOS.</p>
        {notas && notas.length > 0 && (
          <ul className="space-y-2">
            {notas.map((n) => (
              <li key={n.id} className="flex items-start justify-between gap-3 rounded-2xl bg-white/5 p-4">
                <span className="whitespace-pre-wrap font-display">{n.body}</span>
                <BotonQuitar accion={borrarNota} id={n.id} que="esta carta" />
              </li>
            ))}
          </ul>
        )}
        <FormularioNota />
      </section>
    </div>
  )
}
