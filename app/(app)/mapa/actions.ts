'use server'
import { revalidatePath } from 'next/cache'
import { z } from 'zod'
import { requireUser } from '@/lib/supabase/server'
import { MISIONES } from '@/lib/contenido/misiones'

const esquemaRegistro = z.object({
  day: z.iso.date(),
  mood: z.coerce.number().int().min(1).max(5).nullable(),
  urge: z.coerce.number().int().min(0).max(10).nullable(),
  relation: z.enum(['bueno', 'regular', 'malo', 'sin_contacto']).nullable(),
  note: z.string().trim().max(500).nullable(),
})

export type EstadoRegistro = { error?: string; ok?: boolean }

const vacioANull = (v: FormDataEntryValue | null) => (v === null || v === '' ? null : String(v))

export async function guardarRegistro(_: EstadoRegistro, form: FormData): Promise<EstadoRegistro> {
  const { supabase, user } = await requireUser()
  const v = esquemaRegistro.safeParse({
    day: form.get('day'),
    mood: vacioANull(form.get('mood')),
    urge: vacioANull(form.get('urge')),
    relation: vacioANull(form.get('relation')),
    note: vacioANull(form.get('note')),
  })
  if (!v.success) return { error: 'Elige cómo te sientes hoy.' }
  if (v.data.mood === null && v.data.relation === null) return { error: 'Elige cómo te sientes hoy.' }
  const hoyServidor = new Date()
  const diff = Math.abs(new Date(v.data.day + 'T12:00:00Z').getTime() - hoyServidor.getTime())
  if (diff > 2 * 86_400_000) return { error: 'Revisa la fecha.' }

  const { error } = await supabase
    .from('daily_checkins')
    .upsert({ ...v.data, user_id: user.id, updated_at: new Date().toISOString() }, { onConflict: 'user_id,day' })
  if (error) return { error: 'No se ha podido guardar. Inténtalo de nuevo.' }
  revalidatePath('/mapa')
  revalidatePath('/tu')
  return { ok: true }
}

/** Marca o desmarca una misión. La primera vez planta una flor (que se queda aunque se desmarque). */
export async function alternarMision(clave: string, hecha: boolean) {
  const { supabase } = await requireUser()
  if (!MISIONES.some((m) => m.clave === clave)) return { ok: false }
  if (hecha) {
    const { error } = await supabase.from('missions').insert({ key: clave })
    if (!error) await supabase.from('garden_flowers').insert({ kind: 'mision', stage: 'flor' })
  } else {
    await supabase.from('missions').delete().eq('key', clave)
  }
  revalidatePath('/mapa')
  return { ok: true }
}
