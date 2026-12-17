'use server'
import { requireUser } from '@/lib/supabase/server'
import { esquemaSos } from '@/lib/dominio/validacion'

export async function guardarSos(datos: { emotion: string | null; alternative_action: string | null; still_wants_to_write: string }) {
  const { supabase } = await requireUser()
  const v = esquemaSos.safeParse(datos)
  if (!v.success) return { ok: false }
  const { error } = await supabase.from('sos_sessions').insert(v.data)
  return { ok: !error }
}
