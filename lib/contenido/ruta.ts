/**
 * Ruta de 21 días: un ejercicio corto al día (2–5 minutos).
 * Semana 1 sostener · Semana 2 entender · Semana 3 reconstruir.
 * Base: escritura expresiva (Pennebaker), autocompasión (Neff), surfear el impulso (Marlatt),
 * reevaluación (Langeslag), claridad del yo tras una ruptura (Slotter), activación conductual.
 */
export type Ejercicio = {
  dia: number
  semana: 1 | 2 | 3
  titulo: string
  minutos: number
  texto: string[]
  pregunta: string
  pista?: string
}

export const SEMANAS = { 1: 'Sostener', 2: 'Entender', 3: 'Reconstruir' } as const

export const RUTA: readonly Ejercicio[] = [
  {
    dia: 1, semana: 1, minutos: 3, titulo: 'Lo que te pasa tiene nombre',
    texto: [
      'Una ruptura activa en el cerebro sistemas parecidos a los del dolor físico y a los de dejar una costumbre que daba alivio. Por eso las ganas de escribirle pueden sentirse casi físicas.',
      'No es debilidad ni falta de voluntad: es un sistema de apego que se ha quedado sin su referencia. Con el tiempo y con distancia, se reajusta.',
    ],
    pregunta: '¿Qué echas más de menos ahora mismo: a la persona, la costumbre (los mensajes, los planes) o a la persona que eras con ella?',
  },
  {
    dia: 2, semana: 1, minutos: 2, titulo: 'Tu cuerpo primero',
    texto: [
      'Dormir poco, comer a deshoras y no moverse hace que todo duela más y que los impulsos sean más fuertes.',
      'No hace falta cambiarlo todo: basta con una cosa pequeña que hoy cuide a tu cuerpo.',
    ],
    pregunta: '¿Qué gesto pequeño vas a hacer hoy por tu cuerpo? (Acostarte media hora antes, salir a caminar, comer algo caliente…)',
  },
  {
    dia: 3, semana: 1, minutos: 4, titulo: 'Surfear la ola',
    texto: [
      'Un impulso es como una ola: sube, llega a un punto alto y baja. Si no lo alimentas, casi siempre pierde fuerza en minutos.',
      'La próxima vez que aparezcan las ganas, en lugar de pelearte con ellas, obsérvalas: dónde las notas en el cuerpo, cómo cambian, cuándo empiezan a bajar.',
    ],
    pregunta: 'Piensa en la última vez que tuviste muchas ganas de escribirle. ¿Dónde lo notabas en el cuerpo y cuánto tardó en bajar?',
  },
  {
    dia: 4, semana: 1, minutos: 5, titulo: 'Escribir para ordenar',
    texto: [
      'Escribir sobre lo que sientes durante unos minutos, sin corregir ni ordenar, ayuda a procesar experiencias difíciles. Está muy estudiado (James Pennebaker).',
      'Escribe sin parar durante 5 minutos sobre lo que sientes por esta ruptura. Nadie lo va a leer. Si te remueve mucho, para y respira.',
    ],
    pregunta: 'Escribe aquí, sin filtro, durante 5 minutos.',
  },
  {
    dia: 5, semana: 1, minutos: 3, titulo: 'Tu red',
    texto: [
      'Las personas que se apoyan en otras se recuperan mejor de una ruptura. No hace falta contarlo todo: a veces basta con un café o un mensaje.',
    ],
    pregunta: 'Escribe tres personas a las que podrías escribir o llamar en un mal momento. ¿A cuál le escribes hoy, aunque sea para hablar de otra cosa?',
    pista: 'Puedes añadir a una de ellas en la misión «Avisar a alguien de confianza».',
  },
  {
    dia: 6, semana: 1, minutos: 3, titulo: 'Háblate como a una amiga',
    texto: [
      'Tratarte con dureza no te hace avanzar más rápido. La autocompasión (Kristin Neff) ayuda a levantarse después de un mal día.',
      'Tres pasos: «Esto duele». «No soy la única: a mucha gente le pasa». «¿Qué necesito ahora?».',
    ],
    pregunta: 'Si una amiga estuviera pasando por lo mismo que tú, ¿qué le dirías? Ahora escríbetelo a ti.',
  },
  {
    dia: 7, semana: 1, minutos: 3, titulo: 'Lo que has sostenido',
    texto: [
      'Una semana de camino. Haya sido perfecta o no, has seguido aquí.',
      'Mirar qué te ha funcionado es más útil que repasar lo que no.',
    ],
    pregunta: '¿Qué te ha ayudado esta semana, aunque sea un poco?',
  },
  {
    dia: 8, semana: 2, minutos: 4, titulo: 'El refuerzo intermitente',
    texto: [
      'Cuando el cariño llega a veces sí y a veces no, el vínculo se vuelve más difícil de soltar. Es el mismo mecanismo que engancha a las máquinas tragaperras: la recompensa impredecible.',
      'Por eso una relación con muchos altibajos puede doler más al terminar que una estable.',
    ],
    pregunta: '¿Había momentos de mucho y momentos de nada? ¿Cómo te sentías mientras esperabas?',
  },
  {
    dia: 9, semana: 2, minutos: 4, titulo: 'Más allá de la idealización',
    texto: [
      'Tras una ruptura, la memoria tiende a quedarse con lo mejor. Estudios de Sandra Langeslag muestran que recordar de forma deliberada lo que no funcionaba reduce el enganche emocional.',
      'No se trata de odiar a nadie, sino de ver el cuadro completo.',
    ],
    pregunta: 'Escribe tres cosas concretas de la relación que no te hacían bien. Hechos, no etiquetas.',
    pista: 'Puedes llevarlas a tu balanza.',
  },
  {
    dia: 10, semana: 2, minutos: 3, titulo: 'También hubo cosas buenas',
    texto: [
      'Ver solo lo malo tampoco es objetivo, y suele volverse en contra: si algún día recuerdas lo bueno, puede pillarte por sorpresa.',
      'Puedes echar de menos algo y, a la vez, saber que no quieres volver.',
    ],
    pregunta: '¿Qué cosas buenas hubo? ¿Puedes tenerlas en otro lugar de tu vida?',
  },
  {
    dia: 11, semana: 2, minutos: 4, titulo: 'Mi parte, sin culpa',
    texto: [
      'En una relación participan dos personas. Mirar tu parte no es culparte: es lo que te da poder para hacerlo distinto la próxima vez.',
    ],
    pregunta: '¿Qué hiciste tú que no te gustaría repetir? ¿Qué harías distinto?',
  },
  {
    dia: 12, semana: 2, minutos: 4, titulo: 'Mis desencadenantes',
    texto: [
      'Las ganas no aparecen al azar: suelen llegar con ciertas horas, lugares, canciones o emociones.',
      'Conocerlos te deja preparar un plan antes de que lleguen.',
    ],
    pregunta: '¿Cuándo aparecen más las ganas? Escribe un plan: «Si pasa ___, haré ___».',
    pista: 'Guarda tu plan en «Tú → Mi kit». Aparecerá en el SOS.',
  },
  {
    dia: 13, semana: 2, minutos: 4, titulo: 'Una persigue, la otra se aleja',
    texto: [
      'Es uno de los patrones más frecuentes en pareja: cuanto más busca una, más se aleja la otra, y al revés. Ninguna es la mala: es un baile que se alimenta solo.',
    ],
    pregunta: '¿Qué papel solías tener tú: el de buscar o el de alejarte? ¿Cómo te sentías en ese papel?',
  },
  {
    dia: 14, semana: 2, minutos: 3, titulo: 'Lo que necesitaba',
    texto: [
      'Detrás de las ganas de escribirle suele haber una necesidad: compañía, reconocimiento, calma, sentirte importante.',
      'Esa necesidad es legítima. La pregunta es dónde más puede cubrirse.',
    ],
    pregunta: '¿Qué necesitabas de esa relación? ¿Quién o qué te lo puede dar ahora, aunque sea en parte?',
  },
  {
    dia: 15, semana: 3, minutos: 4, titulo: '¿Quién soy sin esa persona?',
    texto: [
      'Tras una ruptura es normal sentir que no sabes bien quién eres. Los estudios de Erica Slotter muestran que recuperar esa claridad ayuda a sentirse mejor.',
    ],
    pregunta: 'Escribe cinco cosas que son tuyas: gustos, valores, sueños, manías. Cosas que ya estaban antes o que quieres que estén ahora.',
  },
  {
    dia: 16, semana: 3, minutos: 3, titulo: 'Algo que dejé de hacer',
    texto: ['A veces, en una relación, se van quedando cosas por el camino: aficiones, amistades, planes.'],
    pregunta: '¿Qué dejaste de hacer que te gustaría recuperar? ¿Cuál sería el primer paso, muy pequeño?',
  },
  {
    dia: 17, semana: 3, minutos: 4, titulo: 'Lo que me importa',
    texto: [
      'Los valores son la brújula: no se cumplen ni se terminan, se viven. Cuando tu día tiene algo de lo que te importa, el resto pesa menos.',
    ],
    pregunta: 'Elige tres valores que quieres que guíen esta etapa (calma, libertad, cuidado, creatividad, amistad…). ¿Qué harías esta semana por uno de ellos?',
  },
  {
    dia: 18, semana: 3, minutos: 3, titulo: 'Un plan que te apetezca',
    texto: [
      'Cuando estamos tristes esperamos a tener ganas para hacer cosas. Funciona al revés: hacer algo agradable trae las ganas (activación conductual).',
    ],
    pregunta: 'Apunta un plan agradable para esta semana, con día y hora.',
  },
  {
    dia: 19, semana: 3, minutos: 4, titulo: 'Lo que ahora sé que quiero',
    texto: [
      'Cada relación enseña algo sobre lo que necesitas. Ser específica protege: sabrás antes si algo es para ti.',
    ],
    pregunta: 'Escribe tres cosas que no negocias en una relación, tres importantes y tres que son solo preferencias.',
  },
  {
    dia: 20, semana: 3, minutos: 5, titulo: 'Una despedida',
    texto: [
      'Los rituales ayudan a cerrar. Puedes escribir una carta de despedida que nunca se enviará: a la persona, a la relación o a la persona que eras.',
    ],
    pregunta: 'Escribe tu despedida. Después, si quieres, cópiala en Cartas y quémala.',
  },
  {
    dia: 21, semana: 3, minutos: 4, titulo: 'Mira el camino',
    texto: [
      'Veintiún días. Mira tu jardín, tu calendario y lo que escribiste el día 1.',
      'No hace falta que el dolor haya desaparecido. Lo importante es que ahora tienes herramientas y sabes que puedes.',
    ],
    pregunta: '¿Qué le dirías a la persona que eras el día 1? ¿Qué te llevas de este camino?',
  },
] as const

export function ejercicioDelDia(dia: number) {
  return RUTA.find((e) => e.dia === dia) ?? null
}
