'use server'
import { revalidatePath } from 'next/cache'
import { requireUser } from '@/lib/supabase/server'
import { esquemaDiario, primerError } from '@/lib/dominio/validacion'

export type EstadoForm = { error?: string; ok?: string; n?: number }

export async function guardarEntrada(prev: EstadoForm, form: FormData): Promise<EstadoForm> {
  const { supabase } = await requireUser()
  const v = esquemaDiario.safeParse({
    urge: form.get('urge'),
    emotion: form.get('emotion'),
    trigger: form.get('trigger'),
    note: form.get('note'),
  })
  if (!v.success) return { error: primerError(v.error) }
  const { error } = await supabase.from('journal_entries').insert(v.data)
  if (error) return { error: 'No se ha podido guardar. Inténtalo de nuevo.' }
  revalidatePath('/diario')
  return { ok: 'Guardado. Gracias por escucharte.', n: (prev.n ?? 0) + 1 }
}

export async function borrarEntrada(form: FormData) {
  const { supabase } = await requireUser()
  await supabase.from('journal_entries').delete().eq('id', String(form.get('id')))
  revalidatePath('/diario')
}
