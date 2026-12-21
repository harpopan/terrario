import { usarEstadoBoveda } from '../../estado/estadoBoveda'
import { usarEstadoVisualizador } from '../../estado/estadoVisualizador'
import { obtenerDistribucion } from '../../utilidades/distribuciones'
import { BarraDeDistribucion } from './BarraDeDistribucion'
import { TarjetaDeContenido } from './TarjetaDeContenido'

/** Panel principal: rejilla de tarjetas con el contenido abierto de la bóveda. */
export function PanelVisualizador() {
  const rutaBoveda = usarEstadoBoveda((estado) => estado.rutaBoveda)
  const error = usarEstadoBoveda((estado) => estado.error)
  const distribucion = usarEstadoVisualizador((estado) => estado.distribucion)
  const tarjetas = usarEstadoVisualizador((estado) => estado.tarjetas)

  if (error) {
    return (
      <section className="panelVisualizador" aria-label="Panel visualizador">
        <p className="mensajePanel mensajeError" role="alert">
          {error}
        </p>
      </section>
    )
  }

  if (!rutaBoveda) {
    return (
      <section className="panelVisualizador" aria-label="Panel visualizador">
        <p className="mensajePanel">
          Abre una bóveda para empezar. Elige la carpeta donde guardas tu campaña o tu juego.
        </p>
      </section>
    )
  }

  const configuracion = obtenerDistribucion(distribucion)

  return (
    <section
      className="panelVisualizador panelVisualizadorConRejilla"
      aria-label="Panel visualizador"
    >
      <BarraDeDistribucion />
      <div
        className="rejillaVisualizador"
        style={{
          gridTemplateColumns: `repeat(${configuracion.columnas}, minmax(0, 1fr))`,
          gridTemplateRows: `repeat(${configuracion.filas}, minmax(0, 1fr))`,
        }}
      >
        {tarjetas.map((tarjeta) => (
          <TarjetaDeContenido key={tarjeta.id} tarjeta={tarjeta} />
        ))}
      </div>
    </section>
  )
}
