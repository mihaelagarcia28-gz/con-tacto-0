export function supabaseEnv() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL
  // Clave pública del proyecto: la nueva «publishable key» o, en proyectos antiguos, la «anon key».
  const anonKey = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY ?? process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY
  if (!url || !anonKey) {
    throw new Error(
      'Faltan NEXT_PUBLIC_SUPABASE_URL o NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY. Copia .env.example como .env.local y rellénalo.',
    )
  }
  return { url, anonKey }
}

export function siteUrl() {
  return (process.env.NEXT_PUBLIC_SITE_URL ?? 'http://localhost:3000').replace(/\/$/, '')
}
