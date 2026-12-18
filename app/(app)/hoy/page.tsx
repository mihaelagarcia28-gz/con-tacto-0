import { redirect } from 'next/navigation'

// La pantalla «Hoy» ahora vive en el mapa.
export default function Hoy() {
  redirect('/mapa')
}
