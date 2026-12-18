import { describe, expect, it } from 'vitest'
import { diasElegidos, estadoLugar, LUGARES, progresoCamino } from '@/lib/dominio/progreso'
import { estadoRuta } from '@/lib/dominio/ruta'
import { consecuencias, mediaTras } from '@/lib/dominio/consecuencias'
import { RUTA } from '@/lib/contenido/ruta'

const ahora = new Date('2026-12-18T12:00:00Z')

describe('días elegidos', () => {
  it('suma todas las rachas: una recaída no los borra', () => {
    const rachas = [
      { started_at: '2026-11-01T12:00:00Z', ended_at: '2026-11-11T12:00:00Z' }, // 10
      { started_at: '2026-11-11T12:00:00Z', ended_at: '2026-11-16T12:00:00Z' }, // 5
      { started_at: '2026-12-15T12:00:00Z', ended_at: null }, // 3
    ]
    expect(diasElegidos(rachas, ahora)).toBe(18)
  })
  it('sin rachas, cero', () => expect(diasElegidos([], ahora)).toBe(0))
})

describe('lugares del mapa', () => {
  it('el faro (SOS) nunca está cerrado', () => {
    const faro = LUGARES.find((l) => l.clave === 'faro')!
    expect(estadoLugar(faro, 0).abierto).toBe(true)
  })
  it('la balanza se abre a los 7 días y dice cuánto falta', () => {
    const balanza = LUGARES.find((l) => l.clave === 'balanza')!
    expect(estadoLugar(balanza, 4)).toEqual({ abierto: false, faltan: 3 })
    expect(estadoLugar(balanza, 7).abierto).toBe(true)
  })
  it('en pareja el camino avanza con los días registrados', () => {
    expect(progresoCamino('pareja', { diasElegidos: 30, diasRegistrados: 5 })).toBe(5)
    expect(progresoCamino('ruptura', { diasElegidos: 30, diasRegistrados: 5 })).toBe(30)
  })
})

describe('ruta de 21 días', () => {
  it('tiene 21 ejercicios numerados del 1 al 21', () => {
    expect(RUTA.map((e) => e.dia)).toEqual(Array.from({ length: 21 }, (_, i) => i + 1))
  })
  it('empieza por el día 1', () => {
    expect(estadoRuta([], '2026-12-18')).toEqual({ completados: [], siguiente: 1, disponibleHoy: true })
  })
  it('solo se abre un día nuevo por fecha', () => {
    const hechos = [{ day: 1, completed_on: '2026-12-17' }, { day: 2, completed_on: '2026-12-18' }]
    expect(estadoRuta(hechos, '2026-12-18')).toMatchObject({ siguiente: 3, disponibleHoy: false })
    expect(estadoRuta(hechos, '2026-12-19')).toMatchObject({ siguiente: 3, disponibleHoy: true })
  })
  it('después del 21 no hay siguiente', () => {
    expect(estadoRuta([{ day: 21, completed_on: '2026-12-01' }], '2026-12-18').siguiente).toBeNull()
  })
})

describe('consecuencias reales', () => {
  const registros = [
    { fecha: '2026-12-02T20:00:00Z', urge: 8 },
    { fecha: '2026-12-03T20:00:00Z', urge: 9 },
    { fecha: '2026-12-11T20:00:00Z', urge: 4 },
    { fecha: '2026-12-12T20:00:00Z', urge: 3 },
    { fecha: '2026-12-20T20:00:00Z', urge: 1 },
  ]
  it('media de las ganas en los 3 días siguientes a cada evento', () => {
    expect(mediaTras(['2026-12-01T22:00:00Z'], registros)).toEqual({ media: 8.5, registros: 2, eventos: 1 })
  })
  it('compara recaídas con SOS superados', () => {
    const c = consecuencias(['2026-12-01T22:00:00Z'], ['2026-12-10T22:00:00Z'], registros)
    expect(c.trasRecaida?.media).toBe(8.5)
    expect(c.trasSos?.media).toBe(3.5)
  })
  it('sin datos en la ventana devuelve null', () => {
    expect(mediaTras(['2026-12-25T00:00:00Z'], registros)).toBeNull()
  })
})
