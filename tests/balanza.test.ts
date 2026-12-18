import { describe, expect, it } from 'vitest'
import { contrapesos, inclinacion, lectura, platos } from '@/lib/dominio/balanza'
import { detectarJuicios } from '@/lib/dominio/juicios'

type M = Parameters<typeof platos>[0][number]
const m = (o: Partial<M>): M => ({
  direction: 'recibido', effect: 'suma', weight: 2, written_mood: null, written_urge: null, has_judgement: false, ...o,
})

describe('detector de juicios', () => {
  it('detecta generalizaciones', () => {
    expect(detectarJuicios('Nunca me escuchaba')).toHaveLength(1)
    expect(detectarJuicios('Siempre llegaba tarde')[0]?.fragmento.toLowerCase()).toBe('siempre')
  })
  it('detecta etiquetas', () => {
    expect(detectarJuicios('Es un narcisista')).toHaveLength(1)
    expect(detectarJuicios('era muy tóxica')).toHaveLength(1)
  })
  it('detecta lecturas de mente', () => {
    expect(detectarJuicios('no le importaba nada')).toHaveLength(1)
  })
  it('deja pasar los hechos', () => {
    expect(detectarJuicios('El 3 de mayo no vino a mi cumpleaños y no avisó')).toEqual([])
    expect(detectarJuicios('Me preparó la cena cuando estuve enferma')).toEqual([])
  })
})

describe('platos de la balanza', () => {
  it('suma los pesos por dirección y efecto', () => {
    const p = platos([
      m({ weight: 3 }),
      m({ effect: 'resta', weight: 2 }),
      m({ direction: 'dado', weight: 1 }),
      m({ direction: 'dado', effect: 'resta', weight: 1 }),
    ])
    expect(p).toEqual({ recibidoSuma: 3, recibidoResta: 2, dadoSuma: 1, dadoResta: 1, suma: 4, resta: 3 })
    expect(inclinacion(p)).toBeCloseTo(1 / 7)
  })
})

describe('contrapesos de objetividad (para que no siempre dé la razón)', () => {
  it('pide tantos momentos buenos como malos antes de enseñar el resultado', () => {
    const r = contrapesos([m({ effect: 'resta' }), m({ effect: 'resta' }), m({ effect: 'resta' }), m({})])
    expect(r.faltanBuenos).toBe(2)
    expect(r.resultadoVisible).toBe(false)
  })
  it('si la usuaria dice que no hay más buenos, lo enseña igualmente', () => {
    const r = contrapesos([m({ effect: 'resta' }), m({ effect: 'resta' }), m({ effect: 'resta' }), m({})], { noHayMasBuenos: true })
    expect(r.resultadoVisible).toBe(true)
  })
  it('avisa si falta su propia parte', () => {
    const r = contrapesos([m({}), m({ effect: 'resta' }), m({ effect: 'resta' })])
    expect(r.avisos.map((a) => a.clave)).toContain('direcciones')
  })
  it('avisa si lo negativo se escribió en días difíciles', () => {
    const r = contrapesos([
      m({ effect: 'resta', written_urge: 8 }),
      m({ effect: 'resta', written_mood: 1 }),
      m({ effect: 'resta', written_mood: 2 }),
      m({ direction: 'dado' }),
    ])
    expect(r.avisos.map((a) => a.clave)).toContain('en_caliente')
  })
  it('avisa de los juicios', () => {
    expect(contrapesos([m({ has_judgement: true })]).avisos[0]?.clave).toBe('juicios')
  })
})

describe('lectura sin veredicto', () => {
  it('no dice quién tiene razón: describe y pregunta', () => {
    const t = lectura(platos([m({ effect: 'resta', weight: 3 }), m({ weight: 1 })]))
    expect(t).toMatch(/\?$/)
    expect(t).not.toMatch(/razón|culpa/i)
  })
})
