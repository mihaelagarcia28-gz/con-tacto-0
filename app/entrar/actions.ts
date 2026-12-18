'use server'
import { redirect } from 'next/navigation'
import { z } from 'zod'
import { createClient } from '@/lib/supabase/server'
import { siteUrl } from '@/lib/supabase/env'

export type EstadoEntrar = { paso: 'correo' | 'codigo'; email?: string; error?: string; ok?: string }

const correo = z.string().trim().toLowerCase().email()

export async function enviarEnlace(_: EstadoEntrar, form: FormData): Promise<EstadoEntrar> {
  const email = correo.safeParse(form.get('email'))
  if (!email.success) return { paso: 'correo', error: 'Revisa el correo: parece que falta algo.' }

  const supabase = await createClient()
  const { error } = await supabase.auth.signInWithOtp({
    email: email.data,
    options: { emailRedirectTo: `${siteUrl()}/auth/confirm`, shouldCreateUser: true },
  })
  if (error) {
    return { paso: 'correo', email: email.data, error: 'No hemos podido enviar el correo. Espera un minuto y vuelve a intentarlo.' }
  }
  return { paso: 'codigo', email: email.data, ok: 'Te hemos enviado un correo.' }
}

export async function verificarCodigo(_: EstadoEntrar, form: FormData): Promise<EstadoEntrar> {
  const email = correo.safeParse(form.get('email'))
  const token = z.string().trim().regex(/^\d{6,8}$/).safeParse(form.get('codigo'))
  if (!email.success) return { paso: 'correo', error: 'Vuelve a escribir tu correo.' }
  if (!token.success) return { paso: 'codigo', email: email.data, error: 'El código son solo números (6 cifras).' }

  const supabase = await createClient()
  const { error } = await supabase.auth.verifyOtp({ email: email.data, token: token.data, type: 'email' })
  if (error) return { paso: 'codigo', email: email.data, error: 'Ese código no es válido o ha caducado. Pide uno nuevo.' }
  redirect('/mapa')
}
