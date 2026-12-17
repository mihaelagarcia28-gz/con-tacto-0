import type { Metadata } from 'next'
import Link from 'next/link'
import { EditorCarta } from '../editor'

export const metadata: Metadata = { title: 'Nueva carta' }

export default function NuevaCarta() {
  return (
    <div className="space-y-5">
      <Link href="/cartas" className="text-niebla underline underline-offset-4 hover:text-luna">← Cartas</Link>
      <h1 className="text-3xl">Una carta que no se envía</h1>
      <p className="text-niebla">
        Nadie la leerá. Puedes ser injusta, contradictoria o repetirte. Si no sabes por dónde empezar: «Lo que más me dolió fue…»,
        «Lo que nunca te dije…», «Lo que necesito ahora es…».
      </p>
      <EditorCarta />
    </div>
  )
}
