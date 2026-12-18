import type { Metadata } from 'next'
import Link from 'next/link'
import { laOtra } from '@/lib/contenido/registro'
import { estadoLugar, LUGARES } from '@/lib/dominio/progreso'
import { cargarProgreso } from '@/lib/datos/progreso'
import { requireUser } from '@/lib/supabase/server'
import { Mirador } from './mirador'

export const metadata: Metadata = { title: 'El mirador' }

export default async function PaginaMirador() {
  const sesion = await requireUser()
  const progreso = await cargarProgreso(sesion)
  const lugar = estadoLugar(LUGARES.find((l) => l.clave === 'mirador')!, progreso.progreso)

  return (
    <div className="space-y-6">
      <Link href="/balanza" className="text-niebla underline underline-offset-4 hover:text-luna">← Balanza</Link>
      <h1 className="text-3xl">El mirador</h1>
      {lugar.abierto ? (
        <Mirador laOtra={laOtra(sesion.profile.relationship_mode)} />
      ) : (
        <div className="tarjeta"><p>🔒 Se abre con 14 días. Te faltan {lugar.faltan}.</p></div>
      )}
    </div>
  )
}
