'use server'
import { redirect } from 'next/navigation'
import { revalidatePath } from 'next/cache'
import { requireUser } from '@/lib/supabase/server'
import { esquemaPerfil, esquemaRazon, primerError } from '@/lib/dominio/validacion'

export type EstadoForm = { error?: string; ok?: string }

export async function agregarRazon(body: string) {
  const { supabase } = await requireUser()
  const v = esquemaRazon.safeParse({ body })
  if (!v.success) return { error: primerError(v.error) }
  const { data, error } = await supabase.from('reasons').insert(v.data).select('id, body').single()
  if (error) return { error: 'No se ha podido guardar.' }
  revalidatePath('/ajustes')
  return { razon: data }
}

export async function agregarRazonForm(_: EstadoForm, form: FormData): Promise<EstadoForm> {
  const r = await agregarRazon(String(form.get('body') ?? ''))
  return r.error ? { error: r.error } : { ok: 'Guardada.' }
}

export async function borrarRazon(form: FormData) {
  const { supabase } = await requireUser()
  await supabase.from('reasons').delete().eq('id', String(form.get('id')))
  revalidatePath('/ajustes')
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
