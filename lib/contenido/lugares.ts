/**
 * Países y ciudades aproximadas. La usuaria elige de esta lista: nunca guardamos GPS ni IP.
 * Las coordenadas (x, y en %) sirven para el mapa de «Cartas que viajan» (fase 3).
 */
export type Ciudad = { nombre: string; x: number; y: number }
export type Pais = { codigo: string; nombre: string; ciudades: Ciudad[] }

export const PAISES: readonly Pais[] = [
  {
    codigo: 'ES',
    nombre: 'España',
    ciudades: [
      { nombre: 'Madrid', x: 47.9, y: 28.2 },
      { nombre: 'Barcelona', x: 50.6, y: 27.4 },
      { nombre: 'Valencia', x: 49.9, y: 28.9 },
      { nombre: 'Sevilla', x: 46.7, y: 30.2 },
      { nombre: 'Bilbao', x: 48.3, y: 26.2 },
      { nombre: 'Málaga', x: 47.0, y: 30.7 },
      { nombre: 'Zaragoza', x: 49.6, y: 27.3 },
      { nombre: 'A Coruña', x: 45.5, y: 26.0 },
      { nombre: 'Palma', x: 50.7, y: 28.6 },
      { nombre: 'Las Palmas', x: 41.5, y: 34.7 },
    ],
  },
  {
    codigo: 'MX',
    nombre: 'México',
    ciudades: [
      { nombre: 'Ciudad de México', x: 22.7, y: 39.4 },
      { nombre: 'Guadalajara', x: 21.7, y: 38.5 },
      { nombre: 'Monterrey', x: 22.4, y: 35.9 },
    ],
  },
  {
    codigo: 'AR',
    nombre: 'Argentina',
    ciudades: [
      { nombre: 'Buenos Aires', x: 33.9, y: 69.5 },
      { nombre: 'Córdoba', x: 31.9, y: 67.8 },
      { nombre: 'Rosario', x: 33.2, y: 68.6 },
    ],
  },
  {
    codigo: 'CO',
    nombre: 'Colombia',
    ciudades: [
      { nombre: 'Bogotá', x: 29.7, y: 47.4 },
      { nombre: 'Medellín', x: 29.0, y: 46.6 },
      { nombre: 'Cali', x: 28.8, y: 48.0 },
    ],
  },
  {
    codigo: 'CL',
    nombre: 'Chile',
    ciudades: [{ nombre: 'Santiago', x: 30.8, y: 68.9 }],
  },
  {
    codigo: 'PE',
    nombre: 'Perú',
    ciudades: [{ nombre: 'Lima', x: 28.6, y: 56.7 }],
  },
  {
    codigo: 'UY',
    nombre: 'Uruguay',
    ciudades: [{ nombre: 'Montevideo', x: 34.8, y: 69.9 }],
  },
  {
    codigo: 'VE',
    nombre: 'Venezuela',
    ciudades: [{ nombre: 'Caracas', x: 31.4, y: 44.2 }],
  },
  {
    codigo: 'EC',
    nombre: 'Ecuador',
    ciudades: [{ nombre: 'Quito', x: 28.6, y: 50.1 }],
  },
  {
    codigo: 'US',
    nombre: 'Estados Unidos',
    ciudades: [
      { nombre: 'Miami', x: 27.8, y: 35.6 },
      { nombre: 'Nueva York', x: 29.4, y: 27.4 },
      { nombre: 'Los Ángeles', x: 17.1, y: 31.4 },
    ],
  },
  {
    codigo: 'PT',
    nombre: 'Portugal',
    ciudades: [{ nombre: 'Lisboa', x: 47.4, y: 28.9 }],
  },
  {
    codigo: 'FR',
    nombre: 'Francia',
    ciudades: [{ nombre: 'París', x: 50.6, y: 23.0 }],
  },
  {
    codigo: 'IT',
    nombre: 'Italia',
    ciudades: [{ nombre: 'Roma', x: 53.5, y: 26.4 }],
  },
  {
    codigo: 'DE',
    nombre: 'Alemania',
    ciudades: [{ nombre: 'Berlín', x: 53.7, y: 21.3 }],
  },
  {
    codigo: 'GB',
    nombre: 'Reino Unido',
    ciudades: [{ nombre: 'Londres', x: 50.0, y: 21.4 }],
  },
] as const

export function buscarPais(codigo: string | null | undefined) {
  return PAISES.find((p) => p.codigo === codigo) ?? null
}

export function esCiudadValida(codigo: string, ciudad: string) {
  return buscarPais(codigo)?.ciudades.some((c) => c.nombre === ciudad) ?? false
}
