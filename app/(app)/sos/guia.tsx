'use client'
import Link from 'next/link'
import { useEffect, useRef, useState, useTransition } from 'react'
import { EMOCIONES } from '@/lib/contenido/emociones'
import { RecursosAyuda } from '@/components/recursos-ayuda'
import { agregarRazon } from '../tu/ajustes/actions'
import { Respiracion } from './respiracion'
import { Temporizador } from './temporizador'
import { guardarSos } from './actions'

const ALTERNATIVAS = [
  { texto: 'Escribirle una carta que nunca enviaré', enlace: '/cartas/nueva' },
  { texto: 'Escribir en mi diario cómo me siento', enlace: '/diario' },
  { texto: 'Hablar con una amiga o alguien de confianza' },
  { texto: 'Salir a caminar diez minutos' },
  { texto: 'Darme una ducha caliente o lavarme la cara con agua fría' },
  { texto: 'Poner una canción que me dé fuerza (no una «nuestra»)' },
  { texto: 'Beber un vaso de agua y comer algo' },
]

const PASOS = ['Parar', 'Respirar', 'Nombrar', 'Recordar', 'Esperar', 'Hacer otra cosa', 'Cerrar'] as const

type Respuesta = 'si' | 'no' | 'no_se'

export function GuiaSos({
  razones: iniciales,
  planes,
  nota,
}: {
  razones: { id: string; body: string }[]
  planes: { id: string; situation: string; plan: string }[]
  nota: string | null
}) {
  const [paso, setPaso] = useState(0)
  const [emocion, setEmocion] = useState<string | null>(null)
  const [alternativa, setAlternativa] = useState<string | null>(null)
  const [razones, setRazones] = useState(iniciales)
  const [nuevaRazon, setNuevaRazon] = useState('')
  const [respuesta, setRespuesta] = useState<Respuesta | null>(null)
  const [pendiente, iniciar] = useTransition()
  const titulo = useRef<HTMLHeadingElement>(null)

  // Al cambiar de paso, el foco va al título: así lectores de pantalla y teclado no se pierden.
  useEffect(() => { titulo.current?.focus() }, [paso, respuesta])

  const siguiente = () => setPaso((p) => Math.min(p + 1, PASOS.length - 1))

  function responder(r: Respuesta) {
    setRespuesta(r)
    iniciar(async () => {
      await guardarSos({ emotion: emocion, alternative_action: alternativa, still_wants_to_write: r })
    })
  }

  function guardarRazon() {
    const texto = nuevaRazon.trim()
    if (!texto) return
    iniciar(async () => {
      const r = await agregarRazon(texto)
      if (r.razon) {
        setRazones((rs) => [...rs, r.razon!])
        setNuevaRazon('')
      }
    })
  }

  return (
    <div className="space-y-6">
      <div>
        <p className="text-sm font-semibold text-vela">
          Paso {paso + 1} de {PASOS.length} · {PASOS[paso]}
        </p>
        <div className="mt-2 flex gap-1" aria-hidden="true">
          {PASOS.map((p, i) => (
            <span key={p} className={`h-1.5 flex-1 rounded-full ${i <= paso ? 'bg-vela' : 'bg-noche-700'}`} />
          ))}
        </div>
      </div>

      <section className="tarjeta min-h-96" aria-live="off">
        {paso === 0 && (
          <div className="space-y-5">
            <h1 ref={titulo} tabIndex={-1} className="text-3xl">Para un momento.</h1>
            <p className="text-lg">No tienes que hacer nada ahora mismo. No tienes que decidir nada en este instante.</p>
            <p className="text-niebla">
              Si tienes su conversación abierta, ciérrala. Deja el móvil boca abajo un momento o aléjalo de tu mano.
            </p>
            <p className="text-niebla">Vamos a pasar los próximos 10 minutos juntas.</p>
            {planes.length > 0 && (
              <div className="rounded-2xl border border-aurora/40 bg-aurora/10 p-4">
                <p className="text-sm font-semibold text-aurora">Tu plan para momentos así</p>
                <ul className="mt-2 space-y-2">
                  {planes.map((p) => (
                    <li key={p.id}>
                      <span className="text-niebla">{p.situation}</span> → <strong>{p.plan}</strong>
                    </li>
                  ))}
                </ul>
              </div>
            )}
            <button type="button" onClick={siguiente} className="boton w-full">Vale, estoy aquí</button>
          </div>
        )}

        {paso === 1 && (
          <div>
            <h1 ref={titulo} tabIndex={-1} className="text-3xl">Respira conmigo.</h1>
            <p className="mt-2 text-niebla">Sigue el ritmo. Con cada respiración, tu flor se abre un poco más.</p>
            <Respiracion tipo="sos" onTerminar={siguiente} />
          </div>
        )}

        {paso === 2 && (
          <div className="space-y-5">
            <h1 ref={titulo} tabIndex={-1} className="text-3xl">¿Qué sientes ahora mismo?</h1>
            <p className="text-niebla">Ponerle nombre a una emoción ayuda a que pierda intensidad. Elige la que más se acerque.</p>
            <div className="flex flex-wrap gap-2" role="radiogroup" aria-label="Emoción">
              {EMOCIONES.map((e) => (
                <button
                  key={e}
                  type="button"
                  role="radio"
                  aria-checked={emocion === e}
                  onClick={() => setEmocion(e)}
                  className={`min-h-11 rounded-full border px-4 text-sm font-semibold transition ${
                    emocion === e ? 'border-aurora bg-aurora text-noche-950' : 'border-white/15 hover:bg-white/10'
                  }`}
                >
                  {e}
                </button>
              ))}
            </div>
            {emocion && (
              <p className="rounded-2xl bg-white/5 p-4">
                Siento <strong>{emocion}</strong>. Es una emoción, no una orden. Puedo sentirla sin escribirle.
              </p>
            )}
            <button type="button" onClick={siguiente} className="boton w-full">{emocion ? 'Seguir' : 'No sé ponerle nombre, seguir'}</button>
          </div>
        )}

        {paso === 3 && (
          <div className="space-y-5">
            <h1 ref={titulo} tabIndex={-1} className="text-3xl">¿Por qué empezaste el contacto cero?</h1>
            {razones.length > 0 ? (
              <>
                <p className="text-niebla">Esto lo escribiste tú, en un momento de claridad:</p>
                <ul className="space-y-3">
                  {razones.map((r) => (
                    <li key={r.id} className="rounded-2xl border-l-4 border-vela bg-white/5 p-4 font-display text-lg">
                      «{r.body}»
                    </li>
                  ))}
                </ul>
              </>
            ) : (
              <p className="text-niebla">Aún no has guardado tus razones. Escribe una ahora: la próxima vez estará aquí esperándote.</p>
            )}
            {nota && (
              <div className="rounded-2xl bg-aurora/10 p-4">
                <p className="text-sm font-semibold text-aurora">Tu yo en calma te escribió:</p>
                <p className="mt-1 whitespace-pre-wrap font-display text-lg">{nota}</p>
              </div>
            )}
            <div>
              <label htmlFor="razon" className="etiqueta">{razones.length ? 'Añadir otra razón' : 'Una razón'}</label>
              <div className="flex gap-2">
                <input
                  id="razon" value={nuevaRazon} onChange={(e) => setNuevaRazon(e.target.value)} maxLength={500}
                  className="campo" placeholder="Porque merezco a alguien que…"
                />
                <button type="button" onClick={guardarRazon} disabled={pendiente || !nuevaRazon.trim()} className="boton-suave shrink-0">
                  Guardar
                </button>
              </div>
            </div>
            <button type="button" onClick={siguiente} className="boton w-full">Seguir</button>
          </div>
        )}

        {paso === 4 && (
          <div className="space-y-5">
            <h1 ref={titulo} tabIndex={-1} className="text-3xl">Retrasa la decisión 10 minutos.</h1>
            <p className="text-niebla">No te pido que no le escribas nunca. Solo que no lo hagas en los próximos 10 minutos.</p>
            <Temporizador onTerminar={siguiente} />
          </div>
        )}

        {paso === 5 && (
          <div className="space-y-5">
            <h1 ref={titulo} tabIndex={-1} className="text-3xl">Haz otra cosa con esta energía.</h1>
            <p className="text-niebla">Elige una. Pequeña está bien.</p>
            <div className="space-y-2" role="radiogroup" aria-label="Acción alternativa">
              {ALTERNATIVAS.map((a) => (
                <button
                  key={a.texto}
                  type="button"
                  role="radio"
                  aria-checked={alternativa === a.texto}
                  onClick={() => setAlternativa(a.texto)}
                  className={`flex min-h-12 w-full items-center rounded-2xl border px-4 py-3 text-left transition ${
                    alternativa === a.texto ? 'border-aurora bg-aurora/15' : 'border-white/15 hover:bg-white/5'
                  }`}
                >
                  {a.texto}
                </button>
              ))}
            </div>
            <button type="button" onClick={siguiente} className="boton w-full">Seguir</button>
          </div>
        )}

        {paso === 6 && !respuesta && (
          <div className="space-y-5">
            <h1 ref={titulo} tabIndex={-1} className="text-3xl">Lo has sostenido.</h1>
            <p className="text-lg">
              Has pasado por un momento difícil sin actuar en automático. Eso es exactamente lo que hace el contacto cero.
            </p>
            <p className="font-display text-2xl">¿Sigues queriendo escribirle?</p>
            <div className="grid gap-2">
              <button type="button" onClick={() => responder('no')} className="boton">No, ya ha pasado</button>
              <button type="button" onClick={() => responder('no_se')} className="boton-suave">No lo sé</button>
              <button type="button" onClick={() => responder('si')} className="boton-suave">Sí, todavía sí</button>
            </div>
          </div>
        )}

        {paso === 6 && respuesta && (
          <div className="space-y-5">
            {respuesta === 'no' && (
              <>
                <h1 ref={titulo} tabIndex={-1} className="text-3xl">Bien hecho.</h1>
                <p className="text-calma">Has plantado una flor en tu jardín.</p>
                <p className="text-lg">La ola ha pasado y tú sigues aquí. Recuerda este momento la próxima vez: ya sabes que puedes.</p>
                {alternativa && <p className="text-niebla">Ahora, si puedes: {alternativa.toLowerCase()}.</p>}
              </>
            )}
            {respuesta === 'no_se' && (
              <>
                <h1 ref={titulo} tabIndex={-1} className="text-3xl">No saberlo también está bien.</h1>
                <p className="text-calma">Has plantado una flor en tu jardín: parar a pensar ya es un logro.</p>
                <p className="text-lg">Las ganas a veces bajan despacio. Puedes repetir la respiración o escribir lo que le dirías en una carta que nunca se envía.</p>
              </>
            )}
            {respuesta === 'si' && (
              <>
                <h1 ref={titulo} tabIndex={-1} className="text-3xl">Gracias por ser sincera.</h1>
                <p className="text-lg">
                  Sigue siendo tu decisión, y nadie aquí te va a juzgar. Antes de hacerlo, prueba una de estas cosas: escríbelo
                  primero en una carta que no se envía, o habla con alguien de confianza.
                </p>
                <p className="text-calma">Aun así, has plantado una flor: has parado a pensar, y eso es lo que queremos que crezca.</p>
                <p className="text-niebla">Y si al final le escribes, vuelve. Tus días elegidos no se borran.</p>
              </>
            )}
            <div className="grid gap-2">
              <Link href="/cartas/nueva" className="boton">Escribir una carta que no se envía</Link>
              <button
                type="button"
                className="boton-suave"
                onClick={() => { setRespuesta(null); setEmocion(null); setAlternativa(null); setPaso(0) }}
              >
                Volver a empezar el SOS
              </button>
              <Link href="/mapa#jardin" className="boton-suave">Ver mi jardín</Link>
            </div>
          </div>
        )}
      </section>

      <details className="tarjeta">
        <summary className="cursor-pointer font-semibold">¿Te sientes en peligro o con ganas de hacerte daño?</summary>
        <div className="mt-4"><RecursosAyuda titulo="Llama ahora, no estás sola" /></div>
      </details>
    </div>
  )
}
