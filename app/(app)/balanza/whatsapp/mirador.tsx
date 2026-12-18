'use client'
import { useState } from 'react'
import { analizar, parsearChat, participantes, textoMinutos, type Analisis, type Mensaje } from '@/lib/dominio/whatsapp'

type Paso = 'aviso' | 'archivo' | 'quien' | 'resultado'

/** Lee el archivo exportado. Si es un .zip (iPhone), busca el .txt dentro. Todo ocurre en este dispositivo. */
async function leerArchivo(archivo: File): Promise<string> {
  if (archivo.name.toLowerCase().endsWith('.zip')) {
    const { unzipSync, strFromU8 } = await import('fflate')
    const datos = unzipSync(new Uint8Array(await archivo.arrayBuffer()), { filter: (f) => f.name.toLowerCase().endsWith('.txt') })
    const txt = Object.values(datos)[0]
    if (!txt) throw new Error('No encuentro la conversación dentro del .zip')
    return strFromU8(txt)
  }
  return archivo.text()
}

function Fila({ etiqueta, yo, otra, ayuda }: { etiqueta: string; yo: string | number; otra: string | number; ayuda?: string }) {
  return (
    <tr className="border-t border-white/10 align-top">
      <th scope="row" className="py-3 pr-2 text-left font-normal">
        {etiqueta}
        {ayuda && <span className="ayuda-texto block">{ayuda}</span>}
      </th>
      <td className="py-3 text-center font-display text-xl tabular-nums">{yo}</td>
      <td className="py-3 text-center font-display text-xl tabular-nums">{otra}</td>
    </tr>
  )
}

export function Mirador({ laOtra }: { laOtra: string }) {
  const [paso, setPaso] = useState<Paso>('aviso')
  const [error, setError] = useState<string | null>(null)
  const [mensajes, setMensajes] = useState<Mensaje[]>([])
  const [personas, setPersonas] = useState<string[]>([])
  const [analisis, setAnalisis] = useState<Analisis | null>(null)

  async function alElegir(e: React.ChangeEvent<HTMLInputElement>) {
    setError(null)
    const archivo = e.target.files?.[0]
    e.target.value = '' // no se conserva el archivo en el formulario
    if (!archivo) return
    if (archivo.size > 50 * 1024 * 1024) return setError('El archivo es demasiado grande. Exporta la conversación «sin archivos».')
    try {
      const ms = parsearChat(await leerArchivo(archivo))
      const ps = participantes(ms)
      if (ms.length < 10 || ps.length < 2) return setError('No he podido leer la conversación. ¿Es un chat exportado de WhatsApp entre dos personas?')
      setMensajes(ms)
      setPersonas(ps)
      setPaso('quien')
    } catch {
      setError('No he podido abrir el archivo. Prueba a exportarlo de nuevo, «sin archivos».')
    }
  }

  function elegirYo(yo: string) {
    const otra = personas.find((p) => p !== yo)!
    setAnalisis(analizar(mensajes, yo, otra))
    setMensajes([]) // solo nos quedamos con los números
    setPaso('resultado')
  }

  function olvidar() {
    setAnalisis(null)
    setMensajes([])
    setPersonas([])
    setPaso('aviso')
  }

  return (
    <div className="space-y-5">
      <div className="rounded-2xl border border-calma/30 bg-calma/10 p-4 text-sm text-calma">
        <strong>Nada sale de tu móvil.</strong> La conversación se lee aquí, en tu dispositivo: no se envía a ningún servidor ni se guarda.
        Solo se cuentan números (quién escribe, cuándo y cuánto se tarda en responder); nadie lee el contenido. Al cerrar esta pantalla se olvida.
      </div>

      {paso === 'aviso' && (
        <div className="tarjeta space-y-4">
          <h2 className="text-xl">Antes de empezar</h2>
          <p>Abrir una conversación antigua puede remover mucho. Hazlo en un momento tranquilo, no en un momento de ganas de escribirle.</p>
          <p className="text-niebla">
            Los números no dicen quién tenía razón: describen cómo os comunicabais. Úsalos como un dato más, junto a tu balanza.
          </p>
          <button type="button" onClick={() => setPaso('archivo')} className="boton w-full">Estoy en un buen momento, seguir</button>
          <a href="/mapa" className="boton-suave w-full">Mejor otro día</a>
        </div>
      )}

      {paso === 'archivo' && (
        <div className="tarjeta space-y-4">
          <h2 className="text-xl">Exporta la conversación</h2>
          <ol className="list-decimal space-y-1 pl-5 text-niebla">
            <li>Abre el chat en WhatsApp.</li>
            <li>Toca el nombre del contacto (iPhone) o los tres puntos → «Más» (Android).</li>
            <li>Elige «Exportar chat» y después «Sin archivos».</li>
            <li>Guárdalo en tu móvil y elígelo aquí.</li>
          </ol>
          <label className="boton w-full cursor-pointer">
            Elegir el archivo (.txt o .zip)
            <input type="file" accept=".txt,.zip,text/plain,application/zip" onChange={alElegir} className="sr-only" />
          </label>
          {error && <p role="alert" className="rounded-2xl bg-brasa/15 p-3 text-sm text-vela">{error}</p>}
          <p className="ayuda-texto">
            En esa conversación también hay mensajes de otra persona. Por eso no guardamos nada: solo los ves tú, ahora.
          </p>
        </div>
      )}

      {paso === 'quien' && (
        <div className="tarjeta space-y-4">
          <h2 className="text-xl">¿Quién eres tú en la conversación?</h2>
          <div className="grid gap-2">
            {personas.map((p) => (
              <button key={p} type="button" onClick={() => elegirYo(p)} className="boton-suave w-full">{p}</button>
            ))}
          </div>
        </div>
      )}

      {paso === 'resultado' && analisis && (
        <div className="tarjeta space-y-4">
          <h2 className="text-xl">Vuestras conversaciones, en números</h2>
          <p className="ayuda-texto">
            Del {analisis.desde.toLocaleDateString('es-ES')} al {analisis.hasta.toLocaleDateString('es-ES')} ({analisis.dias} días).
          </p>
          <table className="w-full text-sm">
            <caption className="sr-only">Comparación entre tú y {laOtra}</caption>
            <thead>
              <tr className="text-niebla">
                <th></th>
                <th scope="col" className="pb-2 font-semibold text-vela">Yo</th>
                <th scope="col" className="pb-2 font-semibold text-aurora">{laOtra.charAt(0).toUpperCase() + laOtra.slice(1)}</th>
              </tr>
            </thead>
            <tbody>
              <Fila etiqueta="Mensajes" yo={analisis.yo.mensajes} otra={analisis.otra.mensajes} />
              <Fila etiqueta="Conversaciones que empezó" ayuda="Primer mensaje tras 8 horas o más de silencio" yo={analisis.yo.inicios} otra={analisis.otra.inicios} />
              <Fila etiqueta="Tiempo habitual de respuesta" ayuda="Mediana" yo={textoMinutos(analisis.yo.respuestaMediana)} otra={textoMinutos(analisis.otra.respuestaMediana)} />
              <Fila etiqueta="Veces sin respuesta en 24 h" yo={analisis.yo.sinRespuesta} otra={analisis.otra.sinRespuesta} />
              <Fila etiqueta="Mensajes de madrugada" ayuda="Entre las 00:00 y las 06:00" yo={analisis.yo.deMadrugada} otra={analisis.otra.deMadrugada} />
            </tbody>
          </table>
          <div className="rounded-2xl bg-white/5 p-4 text-sm">
            <p className="font-semibold">Para mirarlo con calma</p>
            <ul className="mt-2 list-disc space-y-1 pl-5 text-niebla">
              <li>¿Hay mucha diferencia en quién empezaba las conversaciones? ¿Cómo te sentías con eso?</li>
              <li>¿Los tiempos de respuesta eran parecidos o una esperaba mucho más que la otra?</li>
              <li>Los números no cuentan llamadas, encuentros en persona ni el contexto (trabajo, horarios). Tenlo en cuenta.</li>
            </ul>
          </div>
          <button type="button" onClick={olvidar} className="boton-suave w-full">Olvidar estos números</button>
        </div>
      )}
    </div>
  )
}
