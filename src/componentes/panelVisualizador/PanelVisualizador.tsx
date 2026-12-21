import { usarEstadoBoveda } from '../../estado/estadoBoveda'
import {
  contarArchivos,
  contarCarpetas,
  obtenerNombreBoveda,
} from '../../utilidades/arbolDeArchivos'

/** Panel principal. Por ahora muestra el estado de la bóveda abierta. */
export function PanelVisualizador() {
  const rutaBoveda = usarEstadoBoveda((estado) => estado.rutaBoveda)
  const arbol = usarEstadoBoveda((estado) => estado.arbol)
  const error = usarEstadoBoveda((estado) => estado.error)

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

  const totalArchivos = contarArchivos(arbol)
  const totalCarpetas = contarCarpetas(arbol)

  return (
    <section className="panelVisualizador" aria-label="Panel visualizador">
      <div className="resumenBoveda">
        <h2 className="tituloResumenBoveda">{obtenerNombreBoveda(rutaBoveda)}</h2>
        <p className="rutaResumenBoveda">{rutaBoveda}</p>
        <p className="datosResumenBoveda">
          {totalArchivos} {totalArchivos === 1 ? 'archivo' : 'archivos'} · {totalCarpetas}{' '}
          {totalCarpetas === 1 ? 'carpeta' : 'carpetas'}
        </p>
      </div>
    </section>
  )
}
