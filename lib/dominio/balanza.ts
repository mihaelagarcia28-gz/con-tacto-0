import type { BalanceMoment } from '@/lib/supabase/types'

type Momento = Pick<BalanceMoment, 'direction' | 'effect' | 'weight' | 'written_mood' | 'written_urge' | 'has_judgement'>

export type Platos = {
  recibidoSuma: number
  recibidoResta: number
  dadoSuma: number
  dadoResta: number
  suma: number
  resta: number
}

export function platos(momentos: readonly Momento[]): Platos {
  const p = { recibidoSuma: 0, recibidoResta: 0, dadoSuma: 0, dadoResta: 0 }
  for (const m of momentos) {
    const k = `${m.direction === 'recibido' ? 'recibido' : 'dado'}${m.effect === 'suma' ? 'Suma' : 'Resta'}` as keyof typeof p
    p[k] += m.weight
  }
  return { ...p, suma: p.recibidoSuma + p.dadoSuma, resta: p.recibidoResta + p.dadoResta }
}

/** Inclinación de -1 (todo resta) a 1 (todo suma). */
export function inclinacion(p: Platos) {
  const total = p.suma + p.resta
  return total === 0 ? 0 : (p.suma - p.resta) / total
}

export type Contrapeso = { clave: string; titulo: string; texto: string }

const diaDificil = (m: Momento) => (m.written_mood !== null && m.written_mood <= 2) || (m.written_urge !== null && m.written_urge >= 7)

/**
 * Contrapesos de objetividad: avisos para que la balanza no dé siempre la razón.
 * noHayMasBuenos: la usuaria ha dicho que no encuentra más momentos buenos.
 */
export function contrapesos(momentos: readonly Momento[], opciones: { noHayMasBuenos?: boolean } = {}) {
  const avisos: Contrapeso[] = []
  const nSuma = momentos.filter((m) => m.effect === 'suma').length
  const nResta = momentos.filter((m) => m.effect === 'resta').length

  const juicios = momentos.filter((m) => m.has_judgement).length
  if (juicios > 0) {
    avisos.push({
      clave: 'juicios',
      titulo: 'Hechos, no etiquetas',
      texto: `${juicios === 1 ? '1 momento está escrito' : `${juicios} momentos están escritos`} como un juicio («siempre», «nunca», una etiqueta). Pesan igual, pero conviene revisarlos: ¿qué pasó exactamente?`,
    })
  }

  if (momentos.length >= 3 && !momentos.some((m) => m.direction === 'dado')) {
    avisos.push({
      clave: 'direcciones',
      titulo: 'Falta tu parte',
      texto: 'Todos los momentos son de lo que esa persona hizo. ¿Qué hiciste tú que sumó? ¿Y algo que restó? Mirarlo no es culparte: completa el cuadro.',
    })
  }

  const negativos = momentos.filter((m) => m.effect === 'resta' && (m.written_mood !== null || m.written_urge !== null))
  const enCaliente = negativos.filter(diaDificil).length
  if (negativos.length >= 3 && enCaliente / negativos.length >= 0.6) {
    avisos.push({
      clave: 'en_caliente',
      titulo: 'Escrito en caliente',
      texto: `${enCaliente} de ${negativos.length} momentos negativos los apuntaste en un día difícil. Lo que escribimos con dolor pesa más de la cuenta: vuelve a leerlos un día tranquilo.`,
    })
  }

  const faltanBuenos = Math.max(0, nResta - nSuma)
  const resultadoVisible = momentos.length >= 4 && (faltanBuenos === 0 || !!opciones.noHayMasBuenos)

  return { avisos, faltanBuenos, resultadoVisible, nSuma, nResta }
}

/** Lectura del resultado, sin veredicto: describe y devuelve la pregunta. */
export function lectura(p: Platos) {
  const total = p.suma + p.resta
  if (total === 0) return ''
  const pctSuma = Math.round((p.suma / total) * 100)
  if (p.resta === 0) return `Todo lo que has apuntado suma. ¿Falta algo que también pesaba?`
  const ratio = p.suma / p.resta
  if (ratio >= 3) return `Un ${pctSuma} % de lo que has apuntado suma. Hubo mucho bueno. Si aun así terminó, la pregunta es qué no estaba, no solo qué había.`
  if (ratio >= 1) return `Un ${pctSuma} % suma y un ${100 - pctSuma} % resta. Había cosas buenas y también un coste. ¿Te compensaba ese coste?`
  return `Solo un ${pctSuma} % de lo que has apuntado suma. Lo que restaba pesaba más. Esto es lo que había: ¿te compensa volver a ello?`
}
