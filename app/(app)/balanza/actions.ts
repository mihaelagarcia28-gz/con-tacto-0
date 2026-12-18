'use server'
import { revalidatePath } from 'next/cache'
import { z } from 'zod'
import { requireUser } from '@/lib/supabase/server'
import { detectarJuicios } from '@/lib/dominio/juicios'

export type EstadoMomento = { error?: string; n?: number }

const esquema = z.object({
  body: z.string().trim().min(1, 'Escribe qué pasó').max(500, 'Máximo 500 caracteres'),
  direction: z.enum(['recibido', 'dado'], { message: 'Elige quién lo hizo' }),
  effect: z.enum(['suma', 'resta'], { message: 'Elige si sumó o restó' }),
  weight: z.coerce.number().int().min(1).max(3),
  happened_on: z.union([z.iso.date(), z.literal('')]).transform((v) => v || null),
  hoy: z.iso.date(),
})

export async function anadirMomento(prev: EstadoMomento, form: FormData): Promise<EstadoMomento> {
  const { supabase } = await requireUser()
  const v = esquema.safeParse(Object.fromEntries(form))
  if (!v.success) return { error: v.error.issues[0]?.message ?? 'Revisa los datos', n: prev.n }
  const { hoy, ...datos } = v.data

  // Contrapeso: guardamos cómo estaba al escribirlo (registro del día, si lo hay).
  const { data: registro } = await supabase.from('daily_checkins').select('mood, urge').eq('day', hoy).maybeSingle()

  const { error } = await supabase.from('balance_moments').insert({
    ...datos,
    has_judgement: detectarJuicios(datos.body).length > 0,
    written_mood: registro?.mood ?? null,
    written_urge: registro?.urge ?? null,
  })
  if (error) return { error: 'No se ha podido guardar.', n: prev.n }
  revalidatePath('/balanza')
  return { n: (prev.n ?? 0) + 1 }
}

export async function borrarMomento(form: FormData) {
  const { supabase } = await requireUser()
  await supabase.from('balance_moments').delete().eq('id', String(form.get('id')))
  revalidatePath('/balanza')
}
