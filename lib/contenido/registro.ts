export const ANIMOS = [
  { valor: 1, texto: 'Muy mal' },
  { valor: 2, texto: 'Mal' },
  { valor: 3, texto: 'Regular' },
  { valor: 4, texto: 'Bien' },
  { valor: 5, texto: 'Muy bien' },
] as const

export const RELACION = [
  { valor: 'bueno', texto: 'Buen día' },
  { valor: 'regular', texto: 'Regular' },
  { valor: 'malo', texto: 'Día malo' },
  { valor: 'sin_contacto', texto: 'Sin contacto' },
] as const

/** Etiqueta de «la otra persona» según el modo. */
export function laOtra(modo: 'ruptura' | 'pareja') {
  return modo === 'pareja' ? 'tu pareja' : 'esa persona'
}
