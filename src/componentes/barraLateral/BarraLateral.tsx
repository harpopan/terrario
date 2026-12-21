import { usarEstadoBoveda } from '../../estado/estadoBoveda'
import { filtrarArbol, obtenerNombreBoveda } from '../../utilidades/arbolDeArchivos'
import { ArbolDeArchivos } from './ArbolDeArchivos'
import { CampoFiltro } from './CampoFiltro'

/** Barra lateral izquierda con el árbol de archivos de la bóveda. */
export function BarraLateral() {
  const rutaBoveda = usarEstadoBoveda((estado) => estado.rutaBoveda)
  const arbol = usarEstadoBoveda((estado) => estado.arbol)
  const filtro = usarEstadoBoveda((estado) => estado.filtro)

  if (!rutaBoveda) {
    return (
      <aside className="barraLateral" aria-label="Barra lateral">
        <p className="mensajeBarraLateral">Abre una bóveda para ver sus archivos.</p>
      </aside>
    )
  }

  const hayFiltro = filtro.trim().length > 0
  const arbolFiltrado = filtrarArbol(arbol, filtro)

  return (
    <aside className="barraLateral" aria-label="Barra lateral">
      <h2 className="tituloBarraLateral" title={rutaBoveda}>
        {obtenerNombreBoveda(rutaBoveda)}
      </h2>
      <CampoFiltro />
      <div className="contenedorArbol">
        <ArbolDeArchivos nodos={arbolFiltrado} hayFiltro={hayFiltro} />
      </div>
    </aside>
  )
}
