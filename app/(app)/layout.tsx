import { NavInferior } from '@/components/nav-inferior'
import { requireUser } from '@/lib/supabase/server'

export default async function LayoutApp({ children }: { children: React.ReactNode }) {
  await requireUser()
  return (
    <>
      <main id="contenido" className="mx-auto max-w-xl px-5 pb-32 pt-6">{children}</main>
      <NavInferior />
    </>
  )
}
