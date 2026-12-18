import type { Metadata } from 'next'
import { requireUser } from '@/lib/supabase/server'
import { GuiaSos } from './guia'

export const metadata: Metadata = { title: 'SOS' }

export default async function Sos() {
  const { supabase } = await requireUser()
  const [{ data: razones }, { data: planes }, { data: notas }] = await Promise.all([
    supabase.from('reasons').select('id, body').order('created_at'),
    supabase.from('if_then_plans').select('id, situation, plan').order('created_at', { ascending: false }).limit(3),
    supabase.from('notes_to_self').select('id, body').order('created_at', { ascending: false }).limit(1),
  ])
  return <GuiaSos razones={razones ?? []} planes={planes ?? []} nota={notas?.[0]?.body ?? null} />
}
