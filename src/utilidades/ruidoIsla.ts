/** Constantes y funciones de ruido determinista para la isla low-poly. */

/** Radio del terreno de la isla en unidades del mundo. */
export const RADIO_ISLA = 1

/** Altura máxima aproximada del centro de la isla. */
export const ALTURA_MAXIMA_ISLA = 0.62

/** Altura del plano de agua. */
export const ALTURA_AGUA_ISLA = 0

/** Convierte un texto en un entero sin signo de 32 bits (hash FNV-1a). */
export function hashDeterminista(texto: string): number {
  let hash = 2166136261
  for (let indice = 0; indice < texto.length; indice += 1) {
    hash ^= texto.charCodeAt(indice)
    hash = Math.imul(hash, 16777619)
  }
  return hash >>> 0
}

/** Mezcla un entero para obtener un número pseudoaleatorio en [0, 1). */
export function aleatorioDesdeSemilla(semilla: number): number {
  let valor = semilla >>> 0
  valor ^= valor << 13
  valor >>>= 0
  valor ^= valor >>> 17
  valor ^= valor << 5
  valor >>>= 0
  return valor / 4294967296
}

/** Número pseudoaleatorio en [0, 1) a partir de una coordenada entera y una semilla. */
function aleatorioDeCoordenada(x: number, y: number, semilla: number): number {
  let valor =
    Math.imul(x | 0, 374761393) ^ Math.imul(y | 0, 668265263) ^ Math.imul(semilla | 0, 2246822519)
  valor = Math.imul(valor ^ (valor >>> 13), 1274126177)
  valor ^= valor >>> 16
  return (valor >>> 0) / 4294967296
}

/** Ruido de valor con interpolación suave, en [0, 1). */
export function ruidoDeValor(x: number, y: number, semilla: number): number {
  const x0 = Math.floor(x)
  const y0 = Math.floor(y)
  const fraccionX = x - x0
  const fraccionY = y - y0
  const suavizadoX = fraccionX * fraccionX * (3 - 2 * fraccionX)
  const suavizadoY = fraccionY * fraccionY * (3 - 2 * fraccionY)
  const esquina00 = aleatorioDeCoordenada(x0, y0, semilla)
  const esquina10 = aleatorioDeCoordenada(x0 + 1, y0, semilla)
  const esquina01 = aleatorioDeCoordenada(x0, y0 + 1, semilla)
  const esquina11 = aleatorioDeCoordenada(x0 + 1, y0 + 1, semilla)
  const arriba = esquina00 + (esquina10 - esquina00) * suavizadoX
  const abajo = esquina01 + (esquina11 - esquina01) * suavizadoX
  return arriba + (abajo - arriba) * suavizadoY
}

/** Ruido de varias octavas, normalizado en [0, 1). */
export function ruidoConOctavas(x: number, y: number, semilla: number, octavas = 3): number {
  let total = 0
  let amplitud = 1
  let frecuencia = 1
  let sumaAmplitudes = 0
  for (let indice = 0; indice < octavas; indice += 1) {
    total += ruidoDeValor(x * frecuencia, y * frecuencia, semilla + indice * 1013) * amplitud
    sumaAmplitudes += amplitud
    amplitud *= 0.5
    frecuencia *= 2
  }
  return total / sumaAmplitudes
}

/** Altura del terreno en un punto (x, z): centro elevado, laderas suaves y costa baja. */
export function alturaTerreno(x: number, z: number, semilla: number): number {
  const distancia = Math.hypot(x, z)
  const distanciaNormalizada = Math.min(1, distancia / RADIO_ISLA)
  // Perfil radial: vale 1 en el centro y 0 en la costa.
  const perfil = Math.cos(distanciaNormalizada * (Math.PI / 2))
  const ruido = ruidoConOctavas(x * 2.4 + 8.31, z * 2.4 + 3.17, semilla, 3)
  const ondulacion = 0.72 + 0.56 * ruido
  return ALTURA_AGUA_ISLA + 0.025 + ALTURA_MAXIMA_ISLA * Math.pow(perfil, 1.45) * ondulacion
}
