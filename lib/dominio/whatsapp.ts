/**
 * Análisis de una conversación exportada de WhatsApp.
 * Se ejecuta SOLO en el navegador de la usuaria: el texto nunca se envía ni se guarda.
 * Solo se calculan números (quién escribe, cuándo, cuánto tarda en responder),
 * nunca se interpreta el contenido.
 */
export type Mensaje = { fecha: Date; autor: string }

// Android: «17/12/26, 21:05 - Nombre: texto»  ·  iOS: «[17/12/26, 21:05:33] Nombre: texto»
const LINEA =
  /^\[?(\d{1,2})[/.-](\d{1,2})[/.-](\d{2,4}),?\s+(\d{1,2}):(\d{2})(?::(\d{2}))?\s*([ap]\.?\s?m\.?)?\]?\s*(?:-\s+)?([^:]{1,60}?):\s/i
const INVISIBLES = /[\u200e\u200f\u202a-\u202e\u2066-\u2069\ufeff]/g

export function parsearChat(texto: string): Mensaje[] {
  const mensajes: Mensaje[] = []
  for (const bruta of texto.split(/\r?\n/)) {
    const linea = bruta.replace(INVISIBLES, '').replace(/\u202f|\u00a0/g, ' ')
    const m = linea.match(LINEA)
    if (!m) continue // línea de continuación o aviso del sistema
    const [, d, mes, a, h, min, s, ampm, autor] = m
    let anio = Number(a)
    if (anio < 100) anio += 2000
    let hora = Number(h)
    if (ampm) {
      const pm = /p/i.test(ampm)
      if (pm && hora < 12) hora += 12
      if (!pm && hora === 12) hora = 0
    }
    const fecha = new Date(anio, Number(mes) - 1, Number(d), hora, Number(min), Number(s ?? 0))
    if (Number.isNaN(fecha.getTime())) continue
    mensajes.push({ fecha, autor: autor!.trim() })
  }
  return mensajes.sort((x, y) => x.fecha.getTime() - y.fecha.getTime())
}

/** Las dos personas que más escriben (el chat de una pareja tiene dos). */
export function participantes(mensajes: readonly Mensaje[]): string[] {
  const n = new Map<string, number>()
  for (const m of mensajes) n.set(m.autor, (n.get(m.autor) ?? 0) + 1)
  return [...n.entries()].sort((a, b) => b[1] - a[1]).slice(0, 2).map(([a]) => a)
}

export type MetricasPersona = {
  mensajes: number
  /** Conversaciones que empezó (primer mensaje tras 8 h o más de silencio). */
  inicios: number
  /** Mediana de minutos que tardaba en responder. */
  respuestaMediana: number | null
  /** Intentos de conversación que no recibieron respuesta en 24 h. */
  sinRespuesta: number
  /** Mensajes entre las 00:00 y las 06:00. */
  deMadrugada: number
}

export type Analisis = {
  desde: Date
  hasta: Date
  dias: number
  yo: MetricasPersona
  otra: MetricasPersona
}

const HORA = 3_600_000
const SILENCIO_INICIO = 8 * HORA
const SIN_RESPUESTA = 24 * HORA

function mediana(xs: number[]) {
  if (!xs.length) return null
  const o = [...xs].sort((a, b) => a - b)
  const mid = Math.floor(o.length / 2)
  return o.length % 2 ? o[mid]! : (o[mid - 1]! + o[mid]!) / 2
}

export function analizar(todos: readonly Mensaje[], yo: string, otra: string): Analisis | null {
  const mensajes = todos.filter((m) => m.autor === yo || m.autor === otra)
  if (mensajes.length < 2) return null

  const base = (): MetricasPersona & { tiempos: number[] } => ({
    mensajes: 0, inicios: 0, respuestaMediana: null, sinRespuesta: 0, deMadrugada: 0, tiempos: [],
  })
  const p = { [yo]: base(), [otra]: base() } as Record<string, ReturnType<typeof base>>

  // Índice del siguiente mensaje de la otra persona, para cada mensaje.
  const siguienteDeLaOtra: number[] = new Array(mensajes.length).fill(-1)
  const ultimoDe = new Map<string, number>()
  for (let i = mensajes.length - 1; i >= 0; i--) {
    const autor = mensajes[i]!.autor
    const otraPersona = autor === yo ? otra : yo
    siguienteDeLaOtra[i] = ultimoDe.get(otraPersona) ?? -1
    ultimoDe.set(autor, i)
  }

  mensajes.forEach((m, i) => {
    const q = p[m.autor]!
    q.mensajes++
    const h = m.fecha.getHours()
    if (h < 6) q.deMadrugada++
    const prev = mensajes[i - 1]
    if (!prev || m.fecha.getTime() - prev.fecha.getTime() >= SILENCIO_INICIO) q.inicios++
    // Respuesta: cambia el autor respecto al mensaje anterior
    if (prev && prev.autor !== m.autor) {
      const espera = m.fecha.getTime() - prev.fecha.getTime()
      if (espera < SILENCIO_INICIO) q.tiempos.push(espera / 60_000)
    }
    // Un intento empieza cuando cambia el autor o tras 8 h de silencio. Queda sin respuesta
    // si la otra persona no escribe en las 24 h siguientes (o nunca).
    const empiezaIntento = !prev || prev.autor !== m.autor || m.fecha.getTime() - prev.fecha.getTime() >= SILENCIO_INICIO
    if (empiezaIntento) {
      const j = siguienteDeLaOtra[i]!
      if (j === -1 || mensajes[j]!.fecha.getTime() - m.fecha.getTime() > SIN_RESPUESTA) q.sinRespuesta++
    }
  })

  const limpiar = (q: ReturnType<typeof base>): MetricasPersona => {
    const { tiempos, ...resto } = q
    const med = mediana(tiempos)
    return { ...resto, respuestaMediana: med === null ? null : Math.round(med) }
  }
  const desde = mensajes[0]!.fecha
  const hasta = mensajes.at(-1)!.fecha
  return {
    desde,
    hasta,
    dias: Math.max(1, Math.round((hasta.getTime() - desde.getTime()) / (24 * HORA))),
    yo: limpiar(p[yo]!),
    otra: limpiar(p[otra]!),
  }
}

export function textoMinutos(min: number | null) {
  if (min === null) return '—'
  if (min < 1) return 'menos de 1 min'
  if (min < 60) return `${Math.round(min)} min`
  const h = min / 60
  return h < 10 ? `${h.toFixed(1).replace('.', ',')} h` : `${Math.round(h)} h`
}
