'use server'
import { redirect } from 'next/navigation'
import { revalidatePath } from 'next/cache'
import { requireUser } from '@/lib/supabase/server'
import { esquemaInicioRacha, esquemaRecaida, primerError } from '@/lib/dominio/validacion'

export type EstadoForm = { error?: string }

export async function empezarRacha(_: EstadoForm, form: FormData): Promise<EstadoForm> {
  const { supabase } = await requireUser()
  const inicio = esquemaInicioRacha.safeParse(form.get('inicio'))
  if (!inicio.success) return { error: primerError(inicio.error) }
  const { error } = await supabase.rpc('start_streak', { p_started_at: inicio.data })
  if (error) return { error: 'No hemos podido iniciar el contador. Inténtalo de nuevo.' }
  revalidatePath('/hoy')
  return {}
}

export async function registrarRecaida(_: EstadoForm, form: FormData): Promise<EstadoForm> {
  const { supabase } = await requireUser()
  const datos = esquemaRecaida.safeParse({
    what_happened: form.get('what_happened'),
    trigger: form.get('trigger'),
    feeling: form.get('feeling'),
  })
  if (!datos.success) return { error: primerError(datos.error) }

  const { error } = await supabase.rpc('register_relapse', {
    p_what_happened: datos.data.what_happened,
    p_trigger: datos.data.trigger,
    p_feeling: datos.data.feeling,
  })
  if (error) return { error: 'No hemos podido guardarlo. Inténtalo de nuevo.' }
  revalidatePath('/hoy')
  redirect('/hoy?recaida=1')
}
