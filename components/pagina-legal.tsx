import Link from 'next/link'
import { Logo } from './logo'

export function PaginaLegal({ titulo, children }: { titulo: string; children: React.ReactNode }) {
  return (
    <main id="contenido" className="mx-auto max-w-2xl px-6 py-8 pb-20">
      <Link href="/" aria-label="Inicio"><Logo /></Link>
      <h1 className="mt-10 text-3xl">{titulo}</h1>
      <div className="mt-6 space-y-4 text-niebla [&_h2]:mt-8 [&_h2]:text-xl [&_li]:ml-5 [&_li]:list-disc [&_strong]:text-luna">
        {children}
      </div>
    </main>
  )
}
