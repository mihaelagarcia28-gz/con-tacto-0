import type { Metadata } from 'next'
import { PaginaLegal } from '@/components/pagina-legal'
import { RecursosAyuda } from '@/components/recursos-ayuda'

export const metadata: Metadata = { title: 'Ayuda urgente' }

export default function Ayuda() {
  return (
    <PaginaLegal titulo="Ayuda urgente">
      <p className="text-lg text-luna">Si estás en peligro o piensas en hacerte daño, no tienes que pasar por esto sola. Llama ahora.</p>
      <RecursosAyuda titulo="Teléfonos de ayuda" />
    </PaginaLegal>
  )
}
