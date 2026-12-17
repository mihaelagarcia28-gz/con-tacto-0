import type { Metadata } from 'next'
import { requireUser } from '@/lib/supabase/server'
import { GuiaSos } from './guia'

export const metadata: Metadata = { title: 'SOS' }

export default async function Sos() {
  const { supabase } = await requireUser()
  const { data: razones } = await supabase.from('reasons').select('id, body').order('created_at')
  return <GuiaSos razones={razones ?? []} />
}
