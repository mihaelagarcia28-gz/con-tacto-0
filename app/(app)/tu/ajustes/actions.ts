'use server'
import { redirect } from 'next/navigation'
import { revalidatePath } from 'next/cache'
import { requireUser } from '@/lib/supabase/server'
import { z } from 'zod'
import { esquemaPerfil, esquemaRazon, primerError } from '@/lib/dominio/validacion'

export type EstadoForm = { error?: string; ok?: string }

export async function agregarRazon(body: string) {
  const { supabase } = await requireUser()
  const v = esquemaRazon.safeParse({ body })
  if (!v.success) return { error: primerError(v.error) }
  const { data, error } = await supabase.from('reasons').insert(v.data).select('id, body').single()
  if (error) return { error: 'No se ha podido guardar.' }
  revalidatePath('/tu/kit')
  return { razon: data }
}

export async function agregarRazonForm(_: EstadoForm, form: FormData): Promise<EstadoForm> {
  const r = await agregarRazon(String(form.get('body') ?? ''))
  return r.error ? { error: r.error } : { ok: 'Guardada.' }
}

export async function borrarRazon(form: FormData) {
  const { supabase } = await requireUser()
  await supabase.from('reasons').delete().eq('id', String(form.get('id')))
  revalidatePath('/tu/kit')
}

export async function actualizarPerfil(_: EstadoForm, form: FormData): Promise<EstadoForm> {
  const { supabase, user } = await requireUser()
  const v = esquemaPerfil.safeParse({
    alias: form.get('alias'),
    country_code: form.get('country_code'),
    city: form.get('city'),
  })
  if (!v.success) return { error: primerError(v.error) }
  const { error } = await supabase.from('profiles').update(v.data).eq('id', user.id)
  if (error) return { error: 'No se ha podido guardar.' }
  revalidatePath('/', 'layout')
  return { ok: 'Guardado.' }
}

const esquemaPlan = z.object({
  situation: z.string().trim().min(1, 'Escribe la situación').max(300),
  plan: z.string().trim().min(1, 'Escribe qué harás').max(300),
})

export async function agregarPlan(_: EstadoForm, form: FormData): Promise<EstadoForm> {
  const { supabase } = await requireUser()
  const v = esquemaPlan.safeParse({ situation: form.get('situation'), plan: form.get('plan') })
  if (!v.success) return { error: primerError(v.error) }
  const { error } = await supabase.from('if_then_plans').insert(v.data)
  if (error) return { error: 'No se ha podido guardar.' }
  revalidatePath('/tu/kit')
  return { ok: 'Plan guardado. Lo verás al abrir el SOS.' }
}

export async function borrarPlan(form: FormData) {
  const { supabase } = await requireUser()
  await supabase.from('if_then_plans').delete().eq('id', String(form.get('id')))
  revalidatePath('/tu/kit')
}

export async function agregarNota(_: EstadoForm, form: FormData): Promise<EstadoForm> {
  const { supabase } = await requireUser()
  const body = z.string().trim().min(1, 'Escribe tu carta').max(2000).safeParse(form.get('body'))
  if (!body.success) return { error: primerError(body.error) }
  const { error } = await supabase.from('notes_to_self').insert({ body: body.data })
  if (error) return { error: 'No se ha podido guardar.' }
  revalidatePath('/tu/kit')
  return { ok: 'Guardada. Te esperará en el SOS.' }
}

export async function borrarNota(form: FormData) {
  const { supabase } = await requireUser()
  await supabase.from('notes_to_self').delete().eq('id', String(form.get('id')))
  revalidatePath('/tu/kit')
}

export async function cambiarModo(form: FormData) {
  const { supabase, user } = await requireUser()
  const modo = z.enum(['ruptura', 'pareja']).safeParse(form.get('modo'))
  if (!modo.success) return
  await supabase.from('profiles').update({ relationship_mode: modo.data }).eq('id', user.id)
  revalidatePath('/', 'layout')
}

export async function borrarCuenta(_: EstadoForm, form: FormData): Promise<EstadoForm> {
  const { supabase } = await requireUser()
  if (String(form.get('confirmacion')).trim().toUpperCase() !== 'BORRAR') {
    return { error: 'Escribe BORRAR para confirmar.' }
  }
  const { error } = await supabase.rpc('delete_my_account')
  if (error) return { error: 'No hemos podido borrar la cuenta. Inténtalo de nuevo o escríbenos.' }
  await supabase.auth.signOut()
  redirect('/?cuenta=borrada')
}
