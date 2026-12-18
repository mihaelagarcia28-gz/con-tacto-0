import type { Metadata } from 'next'
import Link from 'next/link'
import { Fecha } from '@/lib/cliente/fechas'
import { laOtra as etiquetaOtra } from '@/lib/contenido/registro'
import { estadoLugar, LUGARES } from '@/lib/dominio/progreso'
import { cargarProgreso } from '@/lib/datos/progreso'
import { haceDias } from '@/lib/dominio/fechas'
import { requireUser } from '@/lib/supabase/server'
import { borrarMomento } from './actions'
import { FiguraBalanza } from './figura'
import { FormularioMomento } from './formulario'

export const metadata: Metadata = { title: 'Balanza' }

export default async function Balanza() {
  const sesion = await requireUser()
  const { supabase, profile } = sesion
  const modo = profile.relationship_mode
  const laOtra = etiquetaOtra(modo)
  const progreso = await cargarProgreso(sesion)
  const lugar = estadoLugar(LUGARES.find((l) => l.clave === 'balanza')!, progreso.progreso)
  const mirador = estadoLugar(LUGARES.find((l) => l.clave === 'mirador')!, progreso.progreso)

  if (!lugar.abierto) {
    return (
      <div className="space-y-6">
        <h1 className="text-3xl">La balanza</h1>
        <div className="tarjeta space-y-3">
          <p className="text-lg">🔒 Se abre {modo === 'pareja' ? 'tras 7 días registrados' : 'con 7 días elegidos'}. Te faltan {lugar.faltan}.</p>
          <p className="text-niebla">
            Los primeros días son para sostener. Mirar la relación con calma llega mejor cuando el primer golpe ha pasado un poco.
            Mientras tanto, el camino de 21 días y el SOS están abiertos.
          </p>
          <Link href="/mapa" className="boton-suave">Volver al mapa</Link>
        </div>
      </div>
    )
  }

  const hace90 = haceDias(90).slice(0, 10)
  const [{ data: momentos }, { data: registros }] = await Promise.all([
    supabase.from('balance_moments').select('*').order('created_at', { ascending: false }),
    supabase.from('daily_checkins').select('day, mood, relation').gte('day', hace90),
  ])
  const lista = momentos ?? []
  const regs = registros ?? []
  const cuenta = (f: (r: (typeof regs)[number]) => boolean) => regs.filter(f).length

  return (
    <div className="space-y-6">
      <header>
        <h1 className="text-3xl">La balanza</h1>
        <p className="mt-2 text-niebla">
          Momentos concretos de la relación, en las dos direcciones: lo que hizo {laOtra} y lo que hiciste tú. No busca culpables ni te da la razón:
          te enseña el cuadro completo.
        </p>
      </header>

      <section className="tarjeta" aria-label="Balanza"><FiguraBalanza momentos={lista} laOtra={laOtra} /></section>

      <section className="tarjeta" aria-labelledby="nuevo-momento">
        <h2 id="nuevo-momento" className="mb-4 text-xl">Añadir un momento</h2>
        <FormularioMomento laOtra={laOtra} />
      </section>

      <section className="tarjeta" aria-labelledby="datos-externos">
        <h2 id="datos-externos" className="text-xl">Datos que no dependen de cómo te sientes hoy</h2>
        {regs.length === 0 ? (
          <p className="ayuda-texto mt-2">Cuando respondas a la pregunta diaria del mapa, aquí verás un resumen de tus últimos 90 días.</p>
        ) : modo === 'pareja' ? (
          <p className="mt-2">
            En tus últimos {regs.length} días registrados: <strong>{cuenta((r) => r.relation === 'bueno')}</strong> buenos,{' '}
            <strong>{cuenta((r) => r.relation === 'regular')}</strong> regulares, <strong>{cuenta((r) => r.relation === 'malo')}</strong> malos y{' '}
            <strong>{cuenta((r) => r.relation === 'sin_contacto')}</strong> sin contacto.
          </p>
        ) : (
          <p className="mt-2">
            En tus últimos {regs.length} días registrados te sentiste bien o muy bien <strong>{cuenta((r) => (r.mood ?? 0) >= 4)}</strong> días y mal o muy mal{' '}
            <strong>{cuenta((r) => (r.mood ?? 9) <= 2)}</strong>. Lo ves día a día en <Link href="/tu" className="underline underline-offset-4">tu calendario</Link>.
          </p>
        )}
        <div className="mt-4 rounded-2xl bg-white/5 p-4">
          <p className="font-semibold">Tus conversaciones, en números</p>
          {mirador.abierto ? (
            <>
              <p className="ayuda-texto mt-1">Quién empezaba, cuánto se tardaba en responder… Se analiza solo en tu móvil y no se guarda.</p>
              <Link href="/balanza/whatsapp" className="boton-suave mt-3 w-full">Abrir el mirador</Link>
            </>
          ) : (
            <p className="ayuda-texto mt-1">🔒 Se abre {modo === 'pareja' ? 'tras' : 'con'} 14 días. Te faltan {mirador.faltan}.</p>
          )}
        </div>
      </section>

      {lista.length > 0 && (
        <section aria-labelledby="momentos" className="space-y-3">
          <h2 id="momentos" className="text-xl">Tus momentos</h2>
          <ul className="space-y-2">
            {lista.map((m) => (
              <li key={m.id} className="tarjeta p-4">
                <div className="flex flex-wrap items-center gap-2 text-xs font-semibold">
                  <span className={`rounded-full px-2 py-0.5 text-noche-950 ${m.direction === 'recibido' ? 'bg-aurora' : 'bg-vela'}`}>{m.direction === 'recibido' ? `Lo hizo ${laOtra}` : 'Lo hice yo'}</span>
                  <span className={`rounded-full px-2 py-0.5 ${m.effect === 'suma' ? 'bg-calma/20 text-calma' : 'bg-brasa/20 text-brasa'}`}>{m.effect === 'suma' ? 'Sumó' : 'Restó'} · {['pequeño', 'importante', 'muy grande'][m.weight - 1]}</span>
                  {m.has_judgement && <span className="rounded-full bg-vela/15 px-2 py-0.5 text-vela">Revisar: suena a juicio</span>}
                  {((m.written_mood !== null && m.written_mood <= 2) || (m.written_urge !== null && m.written_urge >= 7)) && (
                    <span className="rounded-full bg-white/10 px-2 py-0.5 text-niebla">Escrito en un día difícil</span>
                  )}
                </div>
                <p className="mt-2">{m.body}</p>
                <div className="mt-1 flex items-center justify-between text-sm text-niebla">
                  <span>{m.happened_on ? <Fecha iso={m.happened_on + 'T12:00:00'} /> : 'Sin fecha'}</span>
                  <form action={borrarMomento}>
                    <input type="hidden" name="id" value={m.id} />
                    <button type="submit" className="min-h-11 px-2 underline underline-offset-4 hover:text-luna">Quitar<span className="sr-only"> este momento</span></button>
                  </form>
                </div>
              </li>
            ))}
          </ul>
        </section>
      )}

      <p className="rounded-2xl bg-white/5 p-4 text-sm text-niebla">
        Si en la relación hubo miedo, control, amenazas o violencia, la balanza no es la herramienta: no hay nada que equilibrar. Llama al{' '}
        <a href="tel:016" className="font-semibold text-vela underline">016</a> (gratis, no deja rastro en la factura) o al{' '}
        <a href="tel:112" className="font-semibold text-vela underline">112</a> si estás en peligro.
      </p>
    </div>
  )
}
