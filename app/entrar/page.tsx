import type { Metadata } from 'next'
import Link from 'next/link'
import { Logo } from '@/components/logo'
import { FormularioEntrar } from './formulario'

export const metadata: Metadata = { title: 'Entrar' }

export default async function Entrar({ searchParams }: { searchParams: Promise<{ error?: string }> }) {
  const { error } = await searchParams
  return (
    <main id="contenido" className="mx-auto flex min-h-dvh max-w-md flex-col px-6 py-8">
      <Link href="/" aria-label="Volver al inicio"><Logo /></Link>
      <div className="mt-16">
        <h1 className="text-3xl">Entra o crea tu espacio</h1>
        <p className="mt-3 text-niebla">Es lo mismo: si es tu primera vez, tu espacio se crea al entrar.</p>
        {error && (
          <p role="alert" className="mt-6 rounded-2xl bg-brasa/15 px-4 py-3 text-sm text-vela">
            El enlace no ha funcionado (puede haber caducado). Pide uno nuevo.
          </p>
        )}
        <div className="mt-8"><FormularioEntrar /></div>
      </div>
    </main>
  )
}
