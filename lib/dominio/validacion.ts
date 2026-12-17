import { z } from 'zod'
import { PAISES, esCiudadValida } from '@/lib/contenido/lugares'

const textoOpcional = (max: number) =>
  z
    .string()
    .trim()
    .max(max, `Máximo ${max} caracteres`)
    .transform((v) => (v === '' ? null : v))
    .nullable()
    .optional()
    .transform((v) => v ?? null)

export const esquemaPerfil = z
  .object({
    alias: z
      .string()
      .trim()
      .min(2, 'Tu alias necesita al menos 2 letras')
      .max(24, 'Tu alias puede tener como mucho 24 caracteres')
      .regex(/^[\p{L}\p{N} _.-]+$/u, 'Usa solo letras, números, espacios, puntos o guiones'),
    country_code: z.enum(PAISES.map((p) => p.codigo) as [string, ...string[]], {
      message: 'Elige un país',
    }),
    city: textoOpcional(60),
  })
  .refine((d) => !d.city || esCiudadValida(d.country_code, d.city), {
    message: 'Elige una ciudad de la lista',
    path: ['city'],
  })

export const esquemaInicioRacha = z.iso
  .datetime({ offset: true })
  .refine((v) => new Date(v).getTime() <= Date.now() + 60_000, 'La fecha no puede ser futura')
  .refine((v) => new Date(v).getTime() >= Date.now() - 5 * 365 * 86_400_000, 'Revisa la fecha')

export const esquemaDiario = z.object({
  urge: z.coerce.number().int().min(0).max(10),
  emotion: textoOpcional(100),
  trigger: textoOpcional(500),
  note: textoOpcional(5000),
})

export const esquemaRecaida = z.object({
  what_happened: textoOpcional(2000),
  trigger: textoOpcional(500),
  feeling: textoOpcional(100),
})

export const esquemaCarta = z.object({
  body: z.string().trim().min(1, 'La carta está vacía').max(10000, 'La carta es demasiado larga (máximo 10.000 caracteres)'),
})

export const esquemaRazon = z.object({
  body: z.string().trim().min(1, 'Escribe tu razón').max(500, 'Máximo 500 caracteres'),
})

export const esquemaSos = z.object({
  emotion: textoOpcional(100),
  alternative_action: textoOpcional(200),
  still_wants_to_write: z.enum(['si', 'no', 'no_se']),
})

/** Primer mensaje de error legible de un resultado de zod. */
export function primerError(e: z.ZodError) {
  return e.issues[0]?.message ?? 'Revisa los datos'
}
