/**
 * «Lo que dicen tus datos»: consecuencias reales, no castigos.
 * Compara las ganas de escribirle en los días siguientes a una recaída
 * con los días siguientes a un SOS en el que las ganas pasaron.
 */
export type Registro = { fecha: string; urge: number }
export type Comparacion = { media: number; registros: number; eventos: number }

const DIA = 86_400_000
const VENTANA_DIAS = 3

export function mediaTras(eventos: readonly string[], registros: readonly Registro[], dias = VENTANA_DIAS): Comparacion | null {
  const valores: number[] = []
  let conDatos = 0
  for (const e of eventos) {
    const t0 = new Date(e).getTime()
    const enVentana = registros.filter((r) => {
      const t = new Date(r.fecha).getTime()
      return t > t0 && t <= t0 + dias * DIA
    })
    if (enVentana.length) conDatos++
    valores.push(...enVentana.map((r) => r.urge))
  }
  if (!valores.length) return null
  const media = valores.reduce((a, b) => a + b, 0) / valores.length
  return { media: Math.round(media * 10) / 10, registros: valores.length, eventos: conDatos }
}

export type Consecuencias = { trasRecaida: Comparacion | null; trasSos: Comparacion | null }

export function consecuencias(
  recaidas: readonly string[],
  sosSuperados: readonly string[],
  registros: readonly Registro[],
): Consecuencias {
  return { trasRecaida: mediaTras(recaidas, registros), trasSos: mediaTras(sosSuperados, registros) }
}
