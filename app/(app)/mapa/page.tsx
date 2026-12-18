import type { Metadata } from 'next'
import Link from 'next/link'
import { AnilloProgreso } from '@/components/anillo-progreso'
import { Flor } from '@/components/flor'
import { IconoLugar } from '@/components/icono-lugar'
import { misionesParaModo } from '@/lib/contenido/misiones'
import { estadoContador, textoDias } from '@/lib/dominio/contador'
import { estadoLugar, LUGARES } from '@/lib/dominio/progreso'
import { cargarProgreso } from '@/lib/datos/progreso'
import { requireUser } from '@/lib/supabase/server'
import { Camino } from './camino'
import { Misiones } from './misiones'
import { PreguntaDiaria } from './pregunta-diaria'

export const metadata: Metadata = { title: 'Mapa' }

export default async function Mapa({ searchParams }: { searchParams: Promise<{ recaida?: string; flor?: string }> }) {
  const sesion = await requireUser()
  const { supabase, profile } = sesion
  const { recaida, flor } = await searchParams
  const modo = profile.relationship_mode

  const [progreso, { data: ruta }, { data: flores }, { data: misiones }, { data: recientes }, { count: nRazones }, { count: nNotas }] =
    await Promise.all([
      cargarProgreso(sesion),
      supabase.from('route_progress').select('day, completed_on'),
      supabase.from('garden_flowers').select('id, kind, stage, created_at').order('created_at', { ascending: false }).limit(40),
      supabase.from('missions').select('key'),
      supabase.from('daily_checkins').select('day, mood, urge, relation').order('day', { ascending: false }).limit(3),
      supabase.from('reasons').select('id', { count: 'exact', head: true }),
      supabase.from('notes_to_self').select('id', { count: 'exact', head: true }),
    ])

  const { count: totalFlores } = await supabase.from('garden_flowers').select('id', { count: 'exact', head: true })
  const contador = progreso.rachaActual !== null ? estadoContador(progreso.rachaActual) : null

  return (
    <div className="space-y-6">
      <header>
        <p className="text-niebla">Hola, {profile.alias}</p>
        <h1 className="text-3xl">Tu mapa</h1>
      </header>

      {recaida && (
        <p role="status" className="rounded-2xl bg-calma/15 px-4 py-3 text-calma">
          Gracias por contarlo. Tus {textoDias(progreso.diasElegidos)} elegidos siguen contigo, y tu plan ya está en el SOS.
        </p>
      )}
      {flor && (
        <p role="status" className="rounded-2xl bg-aurora/15 px-4 py-3 text-aurora">
          {flor === 'brote' ? 'Has plantado un brote. También cuenta: está en tu jardín.' : 'Has plantado una flor nueva en tu jardín.'}
        </p>
      )}

      <PreguntaDiaria modo={modo} recientes={recientes ?? []} />

      {modo === 'ruptura' && contador ? (
        <section className="tarjeta" aria-labelledby="contador">
          <h2 id="contador" className="sr-only">Contador</h2>
          <div className="grid grid-cols-[1fr_auto] items-center gap-4">
            <div className="max-w-40">
              <AnilloProgreso
                progreso={contador.progreso}
                etiqueta={`${textoDias(contador.dias)} sin contacto. Próximo hito: ${contador.siguiente.titulo}.`}
              >
                <span className="font-display text-4xl font-semibold leading-none">{contador.dias}</span>
                <span className="mt-1 text-xs text-niebla">sin contacto</span>
              </AnilloProgreso>
            </div>
            <div className="text-right">
              <p className="font-display text-4xl text-vela">{progreso.diasElegidos}</p>
              <p className="text-sm text-niebla">días elegidos<br />en total</p>
            </div>
          </div>
          {contador.hitoActual && (
            <p className="mt-4 rounded-2xl border border-vela/30 bg-vela/10 p-3 text-sm">
              <strong className="font-display text-vela">{contador.hitoActual.titulo}.</strong> {contador.hitoActual.mensaje}
            </p>
          )}
          <p className="ayuda-texto mt-3">
            Los días elegidos nunca bajan: una recaída no borra lo que has sostenido.{' '}
            <Link href="/recaida" className="underline underline-offset-4 hover:text-luna">He tenido una recaída</Link>
          </p>
        </section>
      ) : (
        <section className="tarjeta">
          <p className="font-display text-4xl text-vela">{progreso.diasRegistrados}</p>
          <p className="text-niebla">{modo === 'pareja' ? 'días mirando tu relación con calma' : 'días registrados'}</p>
        </section>
      )}

      <section className="tarjeta" aria-labelledby="camino">
        <h2 id="camino" className="text-xl">Tu camino de 21 días</h2>
        <p className="ayuda-texto mt-1">Una estrella al día, de 2 a 5 minutos. Cada estrella planta una flor.</p>
        <div className="mt-3"><Camino hechos={ruta ?? []} /></div>
      </section>

      <section aria-labelledby="lugares" className="space-y-3">
        <h2 id="lugares" className="text-xl">Lugares</h2>
        <ul className="grid grid-cols-2 gap-3">
          {LUGARES.map((l) => {
            const e = estadoLugar(l, progreso.progreso)
            const contenido = (
              <>
                <IconoLugar clave={l.clave} className={`h-9 w-9 ${e.abierto ? 'text-vela' : 'text-niebla/60'}`} />
                <span className="mt-2 block font-display text-lg leading-tight">{l.nombre}</span>
                <span className="ayuda-texto block">{l.que}</span>
                {!e.abierto && (
                  <span className="mt-2 block text-xs font-semibold text-aurora">
                    🔒 Se abre {modo === 'pareja' ? 'tras' : 'con'} {l.umbral} días{modo === 'pareja' ? ' registrados' : ' elegidos'} · faltan {e.faltan}
                  </span>
                )}
                {e.abierto && l.proximamente && <span className="mt-2 block text-xs font-semibold text-calma">Abierto · llega muy pronto</span>}
              </>
            )
            return (
              <li key={l.clave}>
                {e.abierto && l.href && !l.proximamente ? (
                  <Link href={l.href} className="tarjeta block h-full p-4 transition hover:border-aurora/50">{contenido}</Link>
                ) : (
                  <div className="tarjeta h-full p-4 opacity-80">{contenido}</div>
                )}
              </li>
            )
          })}
        </ul>
      </section>

      <section id="jardin" className="tarjeta scroll-mt-6" aria-labelledby="jardin-titulo">
        <div className="flex items-baseline justify-between gap-3">
          <h2 id="jardin-titulo" className="text-xl">Tu jardín</h2>
          <p className="text-sm text-niebla">{totalFlores ?? 0} {totalFlores === 1 ? 'planta' : 'plantas'}</p>
        </div>
        <p className="ayuda-texto mt-1">Cada respiración, SOS, estrella de la ruta y misión planta algo. Lo que dejaste a medias se queda como brote.</p>
        {flores && flores.length > 0 ? (
          <ul className="mt-4 grid grid-cols-6 gap-1 rounded-2xl bg-gradient-to-b from-transparent to-[#0f2a2a]/60 p-2" aria-label="Plantas de tu jardín">
            {flores.map((f) => (
              <li key={f.id}>
                <Flor apertura={f.stage === 'flor' ? 1 : 0.1} tipo={f.kind} className="h-12 w-full" titulo={`${f.stage === 'flor' ? 'Flor' : 'Brote'} de ${{ respira: 'respiración', sos: 'SOS', ruta: 'la ruta', mision: 'una misión' }[f.kind]}`} />
              </li>
            ))}
          </ul>
        ) : (
          <p className="mt-4 rounded-2xl border border-dashed border-white/15 p-4 text-niebla">Tu jardín está esperando su primera flor.</p>
        )}
        <Link href="/respirar" className="boton-suave mt-4 w-full">Respirar y plantar una flor</Link>
      </section>

      <section className="tarjeta" aria-labelledby="misiones">
        <h2 id="misiones" className="text-xl">Misiones</h2>
        <p className="ayuda-texto mt-1">Pequeños obstáculos por adelantado: ponen distancia entre el impulso y el mensaje.</p>
        <div className="mt-4">
          <Misiones
            misiones={misionesParaModo(modo)}
            hechas={(misiones ?? []).map((m) => m.key)}
            automaticas={{ razones: (nRazones ?? 0) > 0, nota_a_mi_yo: (nNotas ?? 0) > 0 }}
          />
        </div>
      </section>
    </div>
  )
}
