import type { Metadata } from 'next'
import { redirect } from 'next/navigation'
import { Logo } from '@/components/logo'
import { createClient } from '@/lib/supabase/server'
import { FormularioBienvenida } from './formulario'

export const metadata: Metadata = { title: 'Bienvenida' }

export default async function Bienvenida() {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) redirect('/entrar')
  const { data: perfil } = await supabase.from('profiles').select('id').eq('id', user.id).maybeSingle()
  if (perfil) redirect('/mapa')

  return (
    <main id="contenido" className="mx-auto max-w-md px-6 py-8 pb-16">
      <Logo />
      <h1 className="mt-12 text-3xl">Bienvenida. Estás en un lugar seguro.</h1>
      <p className="mt-3 text-niebla">Tres preguntas rápidas y empezamos.</p>
      <div className="mt-8"><FormularioBienvenida /></div>
    </main>
  )
}
