import type { IdentificadorDistribucion } from '../tipos/visualizador'

/** Configuración de una distribución de la rejilla del visualizador. */
export interface ConfiguracionDistribucion {
  id: IdentificadorDistribucion
  etiqueta: string
  columnas: number
  filas: number
}

/** Distribuciones disponibles, en el orden en que se muestran sus botones. */
export const DISTRIBUCIONES: ConfiguracionDistribucion[] = [
  { id: 'tresColumnas', etiqueta: '3 columnas', columnas: 3, filas: 1 },
  { id: 'cuatroTarjetas', etiqueta: '4 cards', columnas: 2, filas: 2 },
  { id: 'cuatroColumnas', etiqueta: '4 columnas', columnas: 4, filas: 1 },
  { id: 'seisTarjetas', etiqueta: '6 cards', columnas: 3, filas: 2 },
]

/** Devuelve la configuración de una distribución. */
export function obtenerDistribucion(id: IdentificadorDistribucion): ConfiguracionDistribucion {
  return DISTRIBUCIONES.find((distribucion) => distribucion.id === id) ?? DISTRIBUCIONES[0]
}

/** Devuelve el número de tarjetas de una distribución (columnas × filas). */
export function obtenerNumeroDeTarjetas(id: IdentificadorDistribucion): number {
  const distribucion = obtenerDistribucion(id)
  return distribucion.columnas * distribucion.filas
}
