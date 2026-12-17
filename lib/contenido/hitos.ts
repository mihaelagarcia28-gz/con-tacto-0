export type Hito = { dias: number; titulo: string; mensaje: string }

export const HITOS: readonly Hito[] = [
  {
    dias: 3,
    titulo: '3 días',
    mensaje:
      'Los primeros días son los más intensos: tu cuerpo echa de menos una costumbre. Que duela no significa que lo estés haciendo mal.',
  },
  {
    dias: 7,
    titulo: 'Una semana',
    mensaje:
      'Siete días eligiéndote. Las ganas de escribirle suben y bajan como olas: ya has visto que ninguna dura para siempre.',
  },
  {
    dias: 14,
    titulo: 'Dos semanas',
    mensaje:
      'Cada vez que no respondes al impulso, ese impulso pierde un poco de fuerza. Lo estás entrenando, aunque no lo notes.',
  },
  {
    dias: 21,
    titulo: '21 días',
    mensaje:
      'Tres semanas. Puede que empieces a tener ratos en los que no piensas en esa persona. Son tuyos: disfrútalos sin culpa.',
  },
  {
    dias: 30,
    titulo: 'Un mes',
    mensaje:
      'Un mes de contacto cero. Tu mente ha tenido espacio para empezar a ordenar lo que pasó. Mira cuánto has sostenido.',
  },
  {
    dias: 60,
    titulo: 'Dos meses',
    mensaje:
      'Dos meses. Si hoy duele, suele doler distinto: menos urgente, más tuyo. Eso también es avanzar.',
  },
  {
    dias: 90,
    titulo: 'Tres meses',
    mensaje:
      'Noventa días. Has construido una distancia que te protege. Ya no se trata solo de no escribir: se trata de tu vida.',
  },
] as const
