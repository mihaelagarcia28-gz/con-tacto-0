import { describe, expect, it } from 'vitest'
import { esquemaInicioRacha, esquemaPerfil, esquemaDiario } from '@/lib/dominio/validacion'

describe('perfil', () => {
  it('acepta un alias y una ciudad de la lista', () => {
    expect(esquemaPerfil.safeParse({ alias: 'Luna', country_code: 'ES', city: 'Madrid' }).success).toBe(true)
  })
  it('acepta no decir la ciudad', () => {
    const r = esquemaPerfil.safeParse({ alias: 'Luna', country_code: 'ES', city: '' })
    expect(r.success && r.data.city).toBe(null)
  })
  it('rechaza una ciudad que no es del país', () => {
    expect(esquemaPerfil.safeParse({ alias: 'Luna', country_code: 'ES', city: 'Lima' }).success).toBe(false)
  })
  it('rechaza alias con símbolos que podrían ser datos de contacto', () => {
    expect(esquemaPerfil.safeParse({ alias: '@luna_insta', country_code: 'ES', city: '' }).success).toBe(false)
    expect(esquemaPerfil.safeParse({ alias: 'a@b.com', country_code: 'ES', city: '' }).success).toBe(false)
  })
})

describe('inicio de racha', () => {
  it('rechaza fechas futuras', () => {
    const manana = new Date(Date.now() + 86_400_000).toISOString()
    expect(esquemaInicioRacha.safeParse(manana).success).toBe(false)
  })
  it('acepta hace una semana', () => {
    expect(esquemaInicioRacha.safeParse(new Date(Date.now() - 7 * 86_400_000).toISOString()).success).toBe(true)
  })
})

describe('diario', () => {
  it('las ganas van de 0 a 10', () => {
    expect(esquemaDiario.safeParse({ urge: '11' }).success).toBe(false)
    expect(esquemaDiario.safeParse({ urge: '-1' }).success).toBe(false)
    expect(esquemaDiario.safeParse({ urge: '4', emotion: '', trigger: null }).success).toBe(true)
  })
})
