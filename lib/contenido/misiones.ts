/**
 * Misiones: obstáculos por adelantado. No castigan después: dificultan el impulso antes.
 * Cada misión cumplida planta una flor especial en el jardín.
 */
export type Mision = { clave: string; titulo: string; detalle: string; soloRuptura?: boolean }

export const MISIONES: readonly Mision[] = [
  { clave: 'silenciar_chat', titulo: 'Silenciar su chat', detalle: 'Así un mensaje suyo no te pilla por sorpresa en mitad del día.', soloRuptura: true },
  { clave: 'archivar_chat', titulo: 'Archivar la conversación', detalle: 'Fuera de la vista, menos tentación de releer.', soloRuptura: true },
  { clave: 'redes', titulo: 'Silenciar o dejar de seguir en redes', detalle: 'No tienes que bloquear a nadie: solo dejar de ver sus publicaciones.', soloRuptura: true },
  { clave: 'fotos', titulo: 'Guardar las fotos en una carpeta aparte', detalle: 'No hace falta borrarlas. Solo sacarlas de tu galería diaria.', soloRuptura: true },
  { clave: 'renombrar_contacto', titulo: 'Renombrar su contacto', detalle: 'Por ejemplo: «Antes de escribir, abre Con tacto 0».', soloRuptura: true },
  { clave: 'avisar_amiga', titulo: 'Avisar a alguien de confianza', detalle: 'Cuéntale que estás en contacto cero y pregúntale si puedes llamarla en un mal momento.' },
  { clave: 'razones', titulo: 'Escribir tus razones', detalle: 'Las verás en el SOS cuando más las necesites.' },
  { clave: 'nota_a_mi_yo', titulo: 'Escribir a tu yo de esa noche', detalle: 'Lo que querrías oír en un mal momento, escrito ahora, en calma.' },
] as const

export function misionesParaModo(modo: 'ruptura' | 'pareja') {
  return MISIONES.filter((m) => modo === 'ruptura' || !m.soloRuptura)
}
