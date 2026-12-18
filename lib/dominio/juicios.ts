/**
 * Detecta frases que suenan a juicio o generalización en lugar de a hecho.
 * No bloquea nada: solo invita a escribir qué pasó exactamente.
 */
const PATRONES: { re: RegExp; sugerencia: string }[] = [
  { re: /\b(siempre|nunca|jam[aá]s|nadie|todo el mundo|todo el rato|cada vez)\b/i, sugerencia: '¿Puedes contar una vez concreta? ¿Qué día fue?' },
  {
    re: /\b(t[oó]xic[oa]s?|narcisista|psic[oó]pata|manipulador(a|es)?|ego[ií]sta|mentiros[oa]|fals[oa]|cr[ií]a|inmadur[oa])\b/i,
    sugerencia: 'Eso es una etiqueta. ¿Qué hizo exactamente para que lo sintieras así?',
  },
  {
    re: /\b(no le import(o|aba|é)|no me quer[ií]a|nunca me quiso|me odia(ba)?|no me valora(ba)?|pasa(ba)? de m[ií])\b/i,
    sugerencia: 'Eso es lo que sentiste, y cuenta. ¿Qué pasó para que lo sintieras?',
  },
]

export type Juicio = { fragmento: string; sugerencia: string }

export function detectarJuicios(texto: string): Juicio[] {
  const encontrados: Juicio[] = []
  for (const { re, sugerencia } of PATRONES) {
    const m = texto.match(re)
    if (m) encontrados.push({ fragmento: m[0], sugerencia })
  }
  return encontrados
}
