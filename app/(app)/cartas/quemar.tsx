'use client'
import { useRouter } from 'next/navigation'
import { useRef, useState } from 'react'
import { quemarCarta } from './actions'

const BRASAS = Array.from({ length: 18 }, (_, i) => ({
  izquierda: 5 + ((i * 37) % 90),
  retraso: (i % 6) * 0.15,
  deriva: ((i % 5) - 2) * 18,
}))

/** Quema la carta con una animación y la borra de verdad. */
export function QuemarCarta({ id, children }: { id: string; children: React.ReactNode }) {
  const router = useRouter()
  const dialogo = useRef<HTMLDialogElement>(null)
  const [ardiendo, setArdiendo] = useState(false)
  const [error, setError] = useState(false)

  async function quemar() {
    dialogo.current?.close()
    setArdiendo(true)
    const reducido = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    const [res] = await Promise.all([quemarCarta(id), new Promise((r) => setTimeout(r, reducido ? 200 : 2600))])
    if (!res.ok) {
      setArdiendo(false)
      setError(true)
      return
    }
    router.push('/cartas?quemada=1')
  }

  return (
    <div>
      <div className="relative">
        <div style={ardiendo ? { animation: 'arder 2.4s ease-in forwards' } : undefined}>{children}</div>
        {ardiendo && (
          <div className="pointer-events-none absolute inset-0 overflow-hidden" aria-hidden="true">
            {BRASAS.map((b, i) => (
              <span
                key={i}
                className="absolute bottom-4 h-2 w-2 rounded-full bg-brasa shadow-[0_0_12px_#ff9f7a]"
                style={{
                  left: `${b.izquierda}%`,
                  animation: `ceniza 1.8s ease-out ${b.retraso}s forwards`,
                  opacity: 0,
                  ['--deriva' as string]: `${b.deriva}px`,
                }}
              />
            ))}
          </div>
        )}
      </div>

      <p className="sr-only" aria-live="assertive">{ardiendo ? 'Quemando la carta…' : ''}</p>
      {error && <p role="alert" className="mt-3 text-vela">No se ha podido quemar. Inténtalo de nuevo.</p>}

      {!ardiendo && (
        <button type="button" onClick={() => dialogo.current?.showModal()} className="boton-suave mt-4 w-full border-brasa/50">
          Quemar esta carta
        </button>
      )}

      <dialog
        ref={dialogo}
        aria-labelledby="quemar-titulo"
        className="m-auto max-w-sm rounded-3xl border border-white/15 bg-noche-900 p-6 text-luna backdrop:bg-noche-950/80"
      >
        <h2 id="quemar-titulo" className="text-2xl">¿Quemar la carta?</h2>
        <p className="mt-3 text-niebla">Se borrará de verdad. No queda copia ni papelera: nadie podrá recuperarla, tampoco tú.</p>
        <div className="mt-6 grid gap-2">
          <button type="button" onClick={quemar} className="boton bg-brasa">Sí, quemarla</button>
          <button type="button" onClick={() => dialogo.current?.close()} className="boton-suave">Mejor la guardo</button>
        </div>
      </dialog>
    </div>
  )
}
