import type { Metadata } from 'next'
import Link from 'next/link'
import { RespirarYPlantar } from './respirar'

export const metadata: Metadata = { title: 'Respirar' }

export default function Respirar() {
  return (
    <div className="space-y-6">
      <Link href="/mapa" className="text-niebla underline underline-offset-4 hover:text-luna">← Mapa</Link>
      <h1 className="text-3xl">Respira y planta una flor</h1>
      <p className="text-niebla">
        Un minuto para ti. Con cada respiración tu flor se abre un poco. Si lo dejas antes, también se queda en tu jardín, como brote.
      </p>
      <div className="tarjeta"><RespirarYPlantar /></div>
    </div>
  )
}
