import type { Metadata } from 'next'
import Link from 'next/link'
import { notFound } from 'next/navigation'
import { ejercicioDelDia, SEMANAS } from '@/lib/contenido/ruta'
import { requireUser } from '@/lib/supabase/server'
import { FormularioDia } from './formulario'

export async function generateMetadata({ params }: { params: Promise<{ dia: string }> }): Promise<Metadata> {
  const { dia } = await params
  return { title: `Día ${dia}` }
}

export default async function DiaRuta({ params }: { params: Promise<{ dia: string }> }) {
  const { dia: diaTexto } = await params
  const ejercicio = /^\d{1,2}$/.test(diaTexto) ? ejercicioDelDia(Number(diaTexto)) : null
  if (!ejercicio) notFound()
  const { supabase } = await requireUser()
  const { data: hechos } = await supabase.from('route_progress').select('day, completed_on, answer')
  const propio = hechos?.find((h) => h.day === ejercicio.dia)

  return (
    <article className="space-y-5">
      <Link href="/mapa" className="text-niebla underline underline-offset-4 hover:text-luna">← Mapa</Link>
      <header>
        <p className="text-sm font-semibold text-vela">Día {ejercicio.dia} de 21 · Semana {ejercicio.semana}: {SEMANAS[ejercicio.semana]} · {ejercicio.minutos} min</p>
        <h1 className="mt-1 text-3xl">{ejercicio.titulo}</h1>
      </header>
      <div className="tarjeta space-y-3 text-lg">
        {ejercicio.texto.map((p) => <p key={p}>{p}</p>)}
      </div>
      {ejercicio.pista && <p className="rounded-2xl bg-aurora/10 p-4 text-aurora">{ejercicio.pista}</p>}
      <div className="tarjeta">
        <FormularioDia
          dia={ejercicio.dia}
          pregunta={ejercicio.pregunta}
          hechos={(hechos ?? []).map(({ day, completed_on }) => ({ day, completed_on }))}
          respuesta={propio?.answer ?? null}
        />
      </div>
    </article>
  )
}
