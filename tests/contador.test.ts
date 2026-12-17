import { describe, expect, it } from 'vitest'
import { diasCompletos, estadoContador, textoDias } from '@/lib/dominio/contador'

describe('diasCompletos', () => {
  it('cuenta periodos completos de 24 h', () => {
    expect(diasCompletos('2026-12-01T10:00:00Z', '2026-12-04T09:59:00Z')).toBe(2)
    expect(diasCompletos('2026-12-01T10:00:00Z', '2026-12-04T10:00:00Z')).toBe(3)
  })
  it('nunca es negativo', () => {
    expect(diasCompletos('2026-12-10T00:00:00Z', '2026-12-01T00:00:00Z')).toBe(0)
  })
})

describe('estadoContador', () => {
  it('día 0: sin hito, camino al de 3 días', () => {
    const e = estadoContador(0)
    expect(e.hitoActual).toBeNull()
    expect(e.siguiente.dias).toBe(3)
    expect(e.progreso).toBe(0)
  })
  it('justo en un hito lo marca como alcanzado', () => {
    const e = estadoContador(7)
    expect(e.hitoActual?.dias).toBe(7)
    expect(e.siguiente.dias).toBe(14)
    expect(e.progreso).toBe(0)
  })
  it('progreso entre hitos', () => {
    expect(estadoContador(10).progreso).toBeCloseTo(3 / 7)
  })
  it('después de 90 días sigue de 30 en 30', () => {
    expect(estadoContador(90).siguiente.dias).toBe(120)
    expect(estadoContador(100).siguiente.dias).toBe(120)
    expect(estadoContador(120).siguiente.dias).toBe(150)
    expect(estadoContador(105).progreso).toBeCloseTo(0.5)
  })
})

it('textoDias usa singular y plural', () => {
  expect(textoDias(1)).toBe('1 día')
  expect(textoDias(5)).toBe('5 días')
})
