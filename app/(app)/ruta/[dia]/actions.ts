'use server'
import { redirect } from 'next/navigation'
import { revalidatePath } from 'next/cache'
import { z } from 'zod'
import { requireUser } from '@/lib/supabase/server'

export type EstadoRuta = { error?: string; ok?: string }

const esquema = z.object({
  dia: z.coerce.number().int().min(1).max(21),
  hoy: z.iso.date(),
  answer: z.string().trim().max(3000),
})

export async function completarDia(_: EstadoRuta, form: FormData): Promise<EstadoRuta> {
  const { supabase } = await requireUser()
  const v = esquema.safeParse({ dia: form.get('dia'), hoy: form.get('hoy'), answer: form.get('answer') ?? '' })
  if (!v.success) return { error: 'Revisa tu respuesta (máximo 3.000 caracteres).' }
  const { data: previo } = await supabase.from('route_progress').select('day').eq('day', v.data.dia).maybeSingle()

  const { error } = await supabase.rpc('complete_route_day', {
    p_day: v.data.dia,
    p_local_date: v.data.hoy,
    p_answer: v.data.answer || null,
  })
  if (error) {
    if (error.message.includes('Mañana')) return { error: 'Este día se abre mañana. Un paso al día es suficiente.' }
    if (error.message.includes('abierto')) return { error: 'Este día todavía no está abierto.' }
    return { error: 'No se ha podido guardar. Inténtalo de nuevo.' }
  }
  revalidatePath('/mapa')
  if (previo) return { ok: 'Respuesta actualizada.' }
  redirect('/mapa?flor=ruta')
}
