export const ESCALA_MINIMA_IMAGEN = 0.5
export const ESCALA_MAXIMA_IMAGEN = 5
export const PASO_ZOOM_IMAGEN = 0.25

/** Limita la escala de una imagen al rango permitido y la redondea a dos decimales. */
export function limitarEscalaImagen(escala: number): number {
  const limitada = Math.min(ESCALA_MAXIMA_IMAGEN, Math.max(ESCALA_MINIMA_IMAGEN, escala))
  return Math.round(limitada * 100) / 100
}
