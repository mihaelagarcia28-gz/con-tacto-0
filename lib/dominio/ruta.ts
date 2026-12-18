export type DiaCompletado = { day: number; completed_on: string }

export type EstadoRuta = {
  completados: number[]
  /** Siguiente día por hacer (null si la ruta está terminada). */
  siguiente: number | null
  /** ¿Se puede hacer el siguiente hoy? Solo se abre un día nuevo por fecha. */
  disponibleHoy: boolean
}

/** hoy: fecha local de la usuaria en formato AAAA-MM-DD. */
export function estadoRuta(hechos: readonly DiaCompletado[], hoy: string): EstadoRuta {
  const orden = [...hechos].sort((a, b) => a.day - b.day)
  const completados = orden.map((d) => d.day)
  const ultimo = orden.at(-1)
  const siguiente = (ultimo?.day ?? 0) >= 21 ? null : (ultimo?.day ?? 0) + 1
  const disponibleHoy = siguiente !== null && (!ultimo || ultimo.completed_on < hoy)
  return { completados, siguiente, disponibleHoy }
}
