import type { IdentificadorDistribucion, TarjetaVisualizador } from './visualizador'

/** Sesión guardada en el almacenamiento local para restaurar al abrir la app. */
export interface SesionGuardada {
  /** Versión del formato guardado; permite descartar sesiones incompatibles. */
  version: number
  /** Ruta absoluta de la bóveda abierta. */
  rutaBoveda: string
  distribucion: IdentificadorDistribucion
  tarjetas: TarjetaVisualizador[]
  tarjetaActivaId: string
}
