'use client'
import { useRouter } from 'next/navigation'
import { useTransition } from 'react'
import { plantarFlor } from '@/lib/acciones/jardin'
import { Respiracion } from '../sos/respiracion'

export function RespirarYPlantar() {
  const router = useRouter()
  const [pendiente, iniciar] = useTransition()
  return (
    <div aria-busy={pendiente}>
      <Respiracion
        ciclos={5}
        textoSeguir="Plantarla en mi jardín"
        onTerminar={(completa) =>
          iniciar(async () => {
            await plantarFlor('respira', completa)
            router.push(`/mapa?flor=${completa ? 'respira' : 'brote'}#jardin`)
          })
        }
      />
    </div>
  )
}
