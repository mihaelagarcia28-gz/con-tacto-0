'use server'
import { revalidatePath } from 'next/cache'
import { requireUser } from '@/lib/supabase/server'

/** Planta una flor. 'brote' si se dejó a medias: también cuenta. */
export async function plantarFlor(kind: 'respira' | 'sos', completa: boolean) {
  const { supabase } = await requireUser()
  const { error } = await supabase.from('garden_flowers').insert({ kind, stage: completa ? 'flor' : 'brote' })
  revalidatePath('/mapa')
  return { ok: !error }
}
