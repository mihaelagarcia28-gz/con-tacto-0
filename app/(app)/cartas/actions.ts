'use server'
import { redirect } from 'next/navigation'
import { revalidatePath } from 'next/cache'
import { requireUser } from '@/lib/supabase/server'
import { esquemaCarta, primerError } from '@/lib/dominio/validacion'

export type EstadoForm = { error?: string; ok?: string }

export async function guardarCarta(_: EstadoForm, form: FormData): Promise<EstadoForm> {
  const { supabase } = await requireUser()
  const v = esquemaCarta.safeParse({ body: form.get('body') })
  if (!v.success) return { error: primerError(v.error) }

  const id = form.get('id')
  if (typeof id === 'string' && id) {
    const { error } = await supabase
      .from('private_letters')
      .update({ body: v.data.body, updated_at: new Date().toISOString() })
      .eq('id', id)
    if (error) return { error: 'No se ha podido guardar.' }
    revalidatePath('/cartas')
    return { ok: 'Guardada.' }
  }

  const { data, error } = await supabase.from('private_letters').insert(v.data).select('id').single()
  if (error) return { error: 'No se ha podido guardar.' }
  revalidatePath('/cartas')
  redirect(`/cartas/${data.id}?guardada=1`)
}

/** Quemar: borrado real en la base de datos, sin papelera ni copia. */
export async function quemarCarta(id: string) {
  const { supabase } = await requireUser()
  const { error } = await supabase.from('private_letters').delete().eq('id', id)
  // Sin revalidatePath aquí: si no, esta misma página se recargaría a mitad de la animación.
  // Al terminar, el cliente navega a /cartas, que es dinámica y ya no la muestra.
  return { ok: !error }
}
