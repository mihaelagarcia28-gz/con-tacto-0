import type { Metadata } from 'next'
import Link from 'next/link'
import { notFound } from 'next/navigation'
import { requireUser } from '@/lib/supabase/server'
import { EditorCarta } from '../editor'
import { QuemarCarta } from '../quemar'

export const metadata: Metadata = { title: 'Carta' }

export default async function Carta({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>
  searchParams: Promise<{ guardada?: string }>
}) {
  const { id } = await params
  const { guardada } = await searchParams
  if (!/^[0-9a-f-]{36}$/i.test(id)) notFound()
  const { supabase } = await requireUser()
  const { data: carta } = await supabase.from('private_letters').select('*').eq('id', id).maybeSingle()
  if (!carta) notFound()

  return (
    <div className="space-y-5">
      <Link href="/cartas" className="text-niebla underline underline-offset-4 hover:text-luna">← Cartas</Link>
      <h1 className="text-3xl">Tu carta</h1>
      {guardada && <p role="status" className="rounded-2xl bg-calma/15 px-4 py-3 text-calma">Carta guardada. Solo tú puedes verla.</p>}
      <QuemarCarta id={carta.id}>
        <EditorCarta id={carta.id} inicial={carta.body} />
      </QuemarCarta>
    </div>
  )
}
