export type RecursoAyuda = { telefono: string; nombre: string; detalle: string }

/** Recursos de ayuda en España. Gratuitos y 24 h. */
export const RECURSOS_AYUDA: readonly RecursoAyuda[] = [
  { telefono: '112', nombre: 'Emergencias', detalle: 'Si tu vida o la de otra persona corre peligro ahora.' },
  {
    telefono: '024',
    nombre: 'Línea de atención a la conducta suicida',
    detalle: 'Si tienes pensamientos de hacerte daño o de no querer vivir. Te escuchan, sin juzgarte.',
  },
  {
    telefono: '016',
    nombre: 'Violencia de género',
    detalle: 'Información y asesoramiento. No deja rastro en la factura (borra la llamada del historial del móvil).',
  },
] as const
