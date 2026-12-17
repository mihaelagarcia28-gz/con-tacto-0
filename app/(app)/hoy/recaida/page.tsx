import type { Metadata } from 'next'
import Link from 'next/link'
import { diasCompletos, textoDias } from '@/lib/dominio/contador'
import { requireUser } from '@/lib/supabase/server'
import { FormularioRecaida } from './formulario'

export const metadata: Metadata = { title: 'Recaída' }

export default async function Recaida() {
  const { supabase } = await requireUser()
  const { data: actual } = await supabase.from('streaks').select('started_at').is('ended_at', null).maybeSingle()
  const dias = actual ? diasCompletos(actual.started_at) : 0

  return (
    <div className="space-y-6">
      <Link href="/hoy" className="text-niebla underline underline-offset-4 hover:text-luna">← Volver</Link>
      <h1 className="text-3xl">Has tenido una recaída. Y estás aquí.</h1>
      <p className="text-niebla">
        Recaer es muy frecuente cuando se rompe un vínculo: el cerebro echa de menos una costumbre que le daba alivio. No borra lo que has hecho.
      </p>
      {dias > 0 && (
        <div className="rounded-2xl border border-calma/30 bg-calma/10 p-4">
          <p className="text-calma">
            Has sostenido <strong>{textoDias(dias)}</strong> de contacto cero. Eso se queda contigo como un logro.
          </p>
        </div>
      )}
      <div className="tarjeta">
        <p className="mb-5">Si te apetece, cuéntanos qué pasó. Te ayudará a ver patrones; nadie más lo leerá.</p>
        <FormularioRecaida />
      </div>
    </div>
  )
}
