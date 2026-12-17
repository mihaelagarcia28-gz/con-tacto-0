import type { Metadata } from 'next'
import { PaginaLegal } from '@/components/pagina-legal'
import { RecursosAyuda } from '@/components/recursos-ayuda'

export const metadata: Metadata = { title: 'Aviso legal' }

export default function AvisoLegal() {
  return (
    <PaginaLegal titulo="Aviso legal">
      <p className="rounded-2xl bg-vela/10 p-4 text-vela">Borrador: completa los datos de la titular antes del lanzamiento.</p>
      <h2>Titular</h2>
      <p>[Nombre o razón social, NIF, domicilio, correo de contacto].</p>
      <h2>Con tacto 0 no sustituye a la terapia</h2>
      <p>
        Con tacto 0 es una herramienta de apoyo emocional basada en psicología con evidencia. <strong>No es un servicio sanitario, no hace diagnósticos y
        no sustituye la atención de profesionales de la psicología o la medicina.</strong> Si lo estás pasando muy mal, te animamos a pedir ayuda profesional.
      </p>
      <p>No prometemos que una relación se recupere. Nuestro objetivo es tu bienestar.</p>
      <h2>Uso</h2>
      <p>Solo para personas mayores de 18 años.</p>
      <RecursosAyuda />
    </PaginaLegal>
  )
}
