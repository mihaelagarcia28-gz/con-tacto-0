/** Fecha ISO de hace n días (para filtrar consultas en el servidor). */
export function haceDias(n: number, ahora: Date = new Date()) {
  return new Date(ahora.getTime() - n * 86_400_000).toISOString()
}
