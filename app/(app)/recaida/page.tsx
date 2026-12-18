import type { Metadata } from 'next'
import Link from 'next/link'
import { textoDias } from '@/lib/dominio/contador'
import { cargarProgreso } from '@/lib/datos/progreso'
import { requireUser } from '@/lib/supabase/server'
import { FormularioEmpezar } from './formulario-empezar'
import { FormularioRecaida } from './formulario'

export const metadata: Metadata = { title: 'Recaída' }

export default async function Recaida() {
  const sesion = await requireUser()
  const p = await cargarProgreso(sesion)

  if (p.rachaActual === null) {
    return (
      <div className="space-y-6">
        <h1 className="text-3xl">Empezar tu contador</h1>
        <div className="tarjeta"><FormularioEmpezar /></div>
      </div>
    )
  }

  return (
    <div className="space-y-6">
      <Link href="/mapa" className="text-niebla underline underline-offset-4 hover:text-luna">← Mapa</Link>
      <h1 className="text-3xl">Has tenido una recaída. Y estás aquí.</h1>
      <p className="text-niebla">
        Recaer es muy frecuente cuando se rompe un vínculo: el cerebro echa de menos una costumbre que le daba alivio. Lo que más ayuda ahora no es castigarte, sino aprender qué pasó.
      </p>
      <div className="rounded-2xl border border-calma/30 bg-calma/10 p-4 text-calma">
        {p.rachaActual > 0 && <p>Esta racha: <strong>{textoDias(p.rachaActual)}</strong>. Se queda guardada como logro.</p>}
        <p>Tus <strong>{textoDias(p.diasElegidos)} elegidos</strong> no se mueven de aquí.</p>
      </div>
      <div className="tarjeta">
        <p className="mb-5">Si te apetece, cuéntanos qué pasó. Nadie más lo leerá.</p>
        <FormularioRecaida />
      </div>
    </div>
  )
}
