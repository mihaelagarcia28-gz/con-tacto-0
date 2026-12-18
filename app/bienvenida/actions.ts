'use server'
import { redirect } from 'next/navigation'
import { createClient } from '@/lib/supabase/server'
import { esquemaInicioRacha, esquemaPerfil, primerError } from '@/lib/dominio/validacion'

export type EstadoBienvenida = { error?: string }

export async function crearPerfil(_: EstadoBienvenida, form: FormData): Promise<EstadoBienvenida> {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) redirect('/entrar')

  if (form.get('mayor') !== 'on') return { error: 'Con tacto 0 es solo para mayores de 18 años.' }
  if (form.get('consentimiento') !== 'on') {
    return { error: 'Necesitamos tu consentimiento para guardar lo que escribes sobre cómo te sientes.' }
  }

  const perfil = esquemaPerfil.safeParse({
    alias: form.get('alias'),
    country_code: form.get('country_code'),
    city: form.get('city'),
  })
  if (!perfil.success) return { error: primerError(perfil.error) }

  const inicio = esquemaInicioRacha.safeParse(form.get('inicio'))
  if (!inicio.success) return { error: primerError(inicio.error) }

  const ahora = new Date().toISOString()
  const { error } = await supabase.from('profiles').insert({
    id: user.id,
    ...perfil.data,
    adult_confirmed_at: ahora,
    health_consent_at: ahora,
  })
  if (error && error.code !== '23505') return { error: 'No hemos podido guardar tu perfil. Inténtalo de nuevo.' }

  const { error: errorRacha } = await supabase.rpc('start_streak', { p_started_at: inicio.data })
  if (errorRacha) return { error: 'Tu perfil está listo, pero no pudimos iniciar el contador. Inténtalo de nuevo.' }

  redirect('/mapa')
}
