'use client'
import { useFormStatus } from 'react-dom'

export function BotonEnviar({
  children,
  pendiente = 'Guardando…',
  variante = 'principal',
  className = '',
}: {
  children: React.ReactNode
  pendiente?: string
  variante?: 'principal' | 'suave'
  className?: string
}) {
  const { pending } = useFormStatus()
  return (
    <button
      type="submit"
      disabled={pending}
      aria-disabled={pending}
      className={`${variante === 'principal' ? 'boton' : 'boton-suave'} ${className}`}
    >
      {pending ? pendiente : children}
    </button>
  )
}
