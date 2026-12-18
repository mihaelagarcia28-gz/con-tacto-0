import { describe, expect, it } from 'vitest'
import { analizar, parsearChat, participantes, textoMinutos } from '@/lib/dominio/whatsapp'

const android = `17/11/26, 09:00 - Los mensajes y las llamadas están cifrados de extremo a extremo.
17/11/26, 09:00 - Ana: Buenos días
17/11/26, 09:30 - Bea: Hola!
qué tal has dormido
17/11/26, 09:40 - Ana: Bien, ¿y tú?
18/11/26, 02:15 - Ana: ¿Estás despierta?
18/11/26, 02:16 - Ana: Necesito hablar
19/11/26, 20:00 - Bea: Perdona, no vi esto
19/11/26, 20:05 - Ana: Vale`

const ios = `[17/11/26, 9:00:00] Ana: Buenos días
\u200e[17/11/26, 9:10:12] Bea: Hola
[17/11/26, 21:05:33 p. m.] Ana: Buenas noches`

describe('parsear exportaciones de WhatsApp', () => {
  it('lee el formato de Android y salta avisos y líneas de continuación', () => {
    const ms = parsearChat(android)
    expect(ms).toHaveLength(7)
    expect(ms[0]).toMatchObject({ autor: 'Ana' })
    expect(ms[0]!.fecha.getFullYear()).toBe(2026)
  })
  it('lee el formato de iPhone con caracteres invisibles y a. m./p. m.', () => {
    const ms = parsearChat(ios)
    expect(ms.map((m) => m.autor)).toEqual(['Ana', 'Bea', 'Ana'])
    expect(ms[2]!.fecha.getHours()).toBe(21)
  })
  it('encuentra a las dos personas', () => {
    expect(participantes(parsearChat(android)).sort()).toEqual(['Ana', 'Bea'])
  })
})

describe('métricas objetivas', () => {
  const a = analizar(parsearChat(android), 'Ana', 'Bea')!
  it('cuenta mensajes por persona', () => {
    expect(a.yo.mensajes).toBe(5)
    expect(a.otra.mensajes).toBe(2)
  })
  it('cuenta quién empezaba las conversaciones', () => {
    expect(a.yo.inicios).toBe(2) // el 17 a las 9:00 y el 18 a las 2:15
    expect(a.otra.inicios).toBe(1) // 19 a las 20:00 tras más de 8 h
  })
  it('calcula la mediana de respuesta', () => {
    expect(a.otra.respuestaMediana).toBe(30)
    expect(a.yo.respuestaMediana).toBe(8) // 10 y 5 min → 7,5 redondeado
  })
  it('detecta mensajes sin respuesta en 24 h y de madrugada', () => {
    // «Bien, ¿y tú?» (Bea tarda 2 días), el intento de madrugada (41 h) y el último «Vale»
    expect(a.yo.sinRespuesta).toBe(3)
    expect(a.otra.sinRespuesta).toBe(0)
    expect(a.yo.deMadrugada).toBe(2)
  })
  it('formatea tiempos de forma legible', () => {
    expect(textoMinutos(30)).toBe('30 min')
    expect(textoMinutos(90)).toBe('1,5 h')
    expect(textoMinutos(null)).toBe('—')
  })
})

describe('varios intentos sin respuesta seguidos', () => {
  it('cuenta cada intento por separado', () => {
    const chat = `01/06/26, 09:00 - Yo: Hola
01/06/26, 21:00 - Yo: ¿Todo bien?
02/06/26, 10:00 - Yo: ¿Hablamos?
04/06/26, 12:00 - Ex: Perdona, estaba liada`
    const a = analizar(parsearChat(chat), 'Yo', 'Ex')!
    expect(a.yo.sinRespuesta).toBe(3)
  })
})
