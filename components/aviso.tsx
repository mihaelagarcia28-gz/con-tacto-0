export function Aviso({ tipo = 'error', children }: { tipo?: 'error' | 'ok'; children: React.ReactNode }) {
  if (!children) return null
  return (
    <p
      role={tipo === 'error' ? 'alert' : 'status'}
      className={`rounded-2xl px-4 py-3 text-sm ${
        tipo === 'error' ? 'bg-brasa/15 text-vela' : 'bg-calma/15 text-calma'
      }`}
    >
      {children}
    </p>
  )
}
