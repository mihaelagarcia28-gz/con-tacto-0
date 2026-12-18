import type { Metadata } from 'next'
import Link from 'next/link'
import { consecuencias, type Registro } from '@/lib/dominio/consecuencias'
import { haceDias } from '@/lib/dominio/fechas'
import { requireUser } from '@/lib/supabase/server'
import { Calendario } from './calendario'

export const metadata: Metadata = { title: 'Tú' }

const fmt = (n: number) => n.toLocaleString('es-ES', { maximumFractionDigits: 1 })

export default async function Tu() {
  const { supabase, profile } = await requireUser()
  const modo = profile.relationship_mode
  const hace1Anio = haceDias(366)
  const [{ data: registros }, { data: recaidas }, { data: sos }, { data: diario }] = await Promise.all([
    supabase.from('daily_checkins').select('day, mood, urge, relation, note').gte('day', hace1Anio.slice(0, 10)),
    supabase.from('relapses').select('occurred_at').gte('occurred_at', hace1Anio),
    supabase.from('sos_sessions').select('created_at').eq('still_wants_to_write', 'no').gte('created_at', hace1Anio),
    supabase.from('journal_entries').select('created_at, urge').gte('created_at', hace1Anio),
  ])

  const ganas: Registro[] = [
    ...(registros ?? []).filter((r) => r.urge !== null).map((r) => ({ fecha: r.day + 'T20:00:00', urge: r.urge! })),
    ...(diario ?? []).map((d) => ({ fecha: d.created_at, urge: d.urge })),
  ]
  const c = consecuencias((recaidas ?? []).map((r) => r.occurred_at), (sos ?? []).map((s) => s.created_at), ganas)

  return (
    <div className="space-y-6">
      <h1 className="text-3xl">Tú</h1>

      <section className="tarjeta" aria-labelledby="calendario">
        <h2 id="calendario" className="text-xl">{modo === 'pareja' ? 'Tu relación, día a día' : 'Cómo te has sentido'}</h2>
        <p className="ayuda-texto mb-4 mt-1">Se rellena con la pregunta diaria del mapa. Toca un día para verlo.</p>
        <Calendario modo={modo} registros={registros ?? []} recaidas={(recaidas ?? []).map((r) => r.occurred_at)} />
      </section>

      {modo === 'ruptura' && (
        <section className="tarjeta" aria-labelledby="datos">
          <h2 id="datos" className="text-xl">Lo que dicen tus datos</h2>
          <p className="ayuda-texto mt-1">No son castigos ni puntos: son tus propias ganas de escribirle en los 3 días siguientes a cada momento.</p>
          {c.trasRecaida || c.trasSos ? (
            <div className="mt-4 grid grid-cols-2 gap-3">
              <div className="rounded-2xl bg-brasa/10 p-4">
                <p className="font-display text-3xl text-brasa">{c.trasRecaida ? fmt(c.trasRecaida.media) : '—'}</p>
                <p className="text-sm">de media después de tener contacto</p>
                {c.trasRecaida && <p className="ayuda-texto mt-1">{c.trasRecaida.eventos} {c.trasRecaida.eventos === 1 ? 'vez' : 'veces'}</p>}
              </div>
              <div className="rounded-2xl bg-calma/10 p-4">
                <p className="font-display text-3xl text-calma">{c.trasSos ? fmt(c.trasSos.media) : '—'}</p>
                <p className="text-sm">de media después de un SOS en el que las ganas pasaron</p>
                {c.trasSos && <p className="ayuda-texto mt-1">{c.trasSos.eventos} {c.trasSos.eventos === 1 ? 'vez' : 'veces'}</p>}
              </div>
              {c.trasRecaida && c.trasSos && (
                <p className="col-span-2">
                  {c.trasRecaida.media > c.trasSos.media
                    ? 'Después de escribirle, tus ganas suelen subir. Después de sostener el impulso, bajan. Lo dicen tus datos, no nosotras.'
                    : 'Por ahora tus datos no muestran una diferencia clara. Sigue registrando: con más días se verá mejor.'}
                </p>
              )}
            </div>
          ) : (
            <p className="mt-3 rounded-2xl border border-dashed border-white/15 p-4 text-niebla">
              Cuando registres tus ganas unos días, aquí verás qué pasa con ellas después de un SOS y después de tener contacto.
            </p>
          )}
        </section>
      )}

      <nav aria-label="Más" className="grid gap-3">
        {[
          ['/tu/kit', 'Mi kit para los malos momentos', 'Tus razones, tus planes «si… entonces…» y tu carta a tu yo de esa noche'],
          ['/diario', 'Diario y gráfica', 'Notas más largas y la evolución de tus ganas'],
          ['/tu/ajustes', 'Ajustes', 'Perfil, modo pareja o ruptura, privacidad y borrar la cuenta'],
          ['/ayuda', 'Ayuda urgente', '112 · 024 · 016'],
        ].map(([href, t, d]) => (
          <Link key={href} href={href!} className="tarjeta block p-4 transition hover:border-aurora/50">
            <span className="block font-display text-lg">{t}</span>
            <span className="ayuda-texto">{d}</span>
          </Link>
        ))}
      </nav>
    </div>
  )
}
