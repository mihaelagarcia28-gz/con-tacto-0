import { createServerClient } from '@supabase/ssr'
import { NextResponse, type NextRequest } from 'next/server'
import type { Database } from './types'
import { supabaseEnv } from './env'

const RUTAS_PUBLICAS = ['/', '/entrar', '/auth', '/privacidad', '/aviso-legal', '/ayuda']

function esPublica(pathname: string) {
  return RUTAS_PUBLICAS.some((r) => pathname === r || (r !== '/' && pathname.startsWith(r + '/')))
}

/** Refresca la sesión en cada petición y manda a /entrar a quien no la tiene. */
export async function updateSession(request: NextRequest) {
  let response = NextResponse.next({ request })
  const { url, anonKey } = supabaseEnv()
  const supabase = createServerClient<Database>(url, anonKey, {
    cookies: {
      getAll: () => request.cookies.getAll(),
      setAll: (toSet) => {
        toSet.forEach(({ name, value }) => request.cookies.set(name, value))
        response = NextResponse.next({ request })
        toSet.forEach(({ name, value, options }) => response.cookies.set(name, value, options))
      },
    },
  })

  const { data: { user } } = await supabase.auth.getUser()

  if (!user && !esPublica(request.nextUrl.pathname)) {
    const destino = request.nextUrl.clone()
    destino.pathname = '/entrar'
    destino.search = ''
    return NextResponse.redirect(destino)
  }
  return response
}
