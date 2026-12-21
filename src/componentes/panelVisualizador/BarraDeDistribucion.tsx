import { Columns3, Columns4, Grid2x2, Grid3x3, type LucideIcon } from 'lucide-react'
import type { IdentificadorDistribucion } from '../../tipos/visualizador'
import { usarEstadoVisualizador } from '../../estado/estadoVisualizador'
import { DISTRIBUCIONES } from '../../utilidades/distribuciones'

const ICONOS_DISTRIBUCION: Record<IdentificadorDistribucion, LucideIcon> = {
  tresColumnas: Columns3,
  cuatroTarjetas: Grid2x2,
  cuatroColumnas: Columns4,
  seisTarjetas: Grid3x3,
}

/** Control segmentado de la esquina superior derecha para cambiar la distribución. */
export function BarraDeDistribucion() {
  const distribucionActiva = usarEstadoVisualizador((estado) => estado.distribucion)
  const cambiarDistribucion = usarEstadoVisualizador((estado) => estado.cambiarDistribucion)

  return (
    <div className="barraDistribucion" role="group" aria-label="Distribución del visualizador">
      {DISTRIBUCIONES.map((distribucion) => {
        const Icono = ICONOS_DISTRIBUCION[distribucion.id]
        const activa = distribucion.id === distribucionActiva
        return (
          <button
            key={distribucion.id}
            type="button"
            className={`botonDistribucion${activa ? ' botonDistribucionActiva' : ''}`}
            onClick={() => cambiarDistribucion(distribucion.id)}
            aria-label={`Distribución: ${distribucion.etiqueta}`}
            aria-pressed={activa}
            title={distribucion.etiqueta}
          >
            <Icono size={15} aria-hidden="true" />
          </button>
        )
      })}
    </div>
  )
}
