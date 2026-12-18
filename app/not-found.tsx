import Link from 'next/link'

export default function NoEncontrada() {
  return (
    <main id="contenido" className="mx-auto flex min-h-dvh max-w-md flex-col items-center justify-center px-6 text-center">
      <h1 className="text-3xl">Esta página no existe</h1>
      <p className="mt-3 text-niebla">Puede que se haya borrado o que el enlace no esté bien.</p>
      <Link href="/mapa" className="boton mt-8">Volver a mi espacio</Link>
    </main>
  )
}
