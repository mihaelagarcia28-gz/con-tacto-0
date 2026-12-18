'use server'
import { redirect } from 'next/navigation'
import { revalidatePath } from 'next/cache'
import { z } from 'zod'
import { requireUser } from '@/lib/supabase/server'
import { esquemaInicioRacha, esquemaRecaida, primerError } from '@/lib/dominio/validacion'

export type EstadoForm = { error?: string }

export async function empezarRacha(_: EstadoForm, form: FormData): Promise<EstadoForm> {
  const { supabase } = await requireUser()
  const inicio = esquemaInicioRacha.safeParse(form.get('inicio'))
  if (!inicio.success) return { error: primerError(inicio.error) }
  const { error } = await supabase.rpc('start_streak', { p_started_at: inicio.data })
  if (error) return { error: 'No hemos podido iniciar el contador. Inténtalo de nuevo.' }
  revalidatePath('/mapa')
  redirect('/mapa')
}

const esquemaPlan = z.object({
  situation: z.string().trim().max(300).transform((v) => v || null),
  plan: z.string().trim().max(300).transform((v) => v || null),
})

export async function registrarRecaida(_: EstadoForm, form: FormData): Promise<EstadoForm> {
  const { supabase } = await requireUser()
  const datos = esquemaRecaida.safeParse({
    what_happened: form.get('what_happened'),
    trigger: form.get('trigger'),
    feeling: form.get('feeling'),
  })
  if (!datos.success) return { error: primerError(datos.error) }
  const plan = esquemaPlan.safeParse({ situation: form.get('situation') ?? '', plan: form.get('plan') ?? '' })
  if (!plan.success) return { error: 'El plan puede tener como mucho 300 caracteres.' }
  if (!!plan.data.situation !== !!plan.data.plan) return { error: 'Completa las dos partes del plan, o deja las dos vacías.' }

  const { error } = await supabase.rpc('register_relapse_with_plan', {
    p_what_happened: datos.data.what_happened,
    p_trigger: datos.data.trigger,
    p_feeling: datos.data.feeling,
    p_situation: plan.data.situation,
    p_plan: plan.data.plan,
  })
  if (error) return { error: 'No hemos podido guardarlo. Inténtalo de nuevo.' }
  revalidatePath('/mapa')
  redirect('/mapa?recaida=1')
}
