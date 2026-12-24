import { useState } from 'react'
import { FilePlus } from 'lucide-react'
import type { NodoDelArbol } from '../../tipos/boveda'
import { usarEstadoBoveda } from '../../estado/estadoBoveda'
import { filtrarArbol, obtenerNombreBoveda } from '../../utilidades/arbolDeArchivos'
import { ArbolDeArchivos } from './ArbolDeArchivos'
import { CampoFiltro } from './CampoFiltro'
import { DialogoGestionArchivo, type AccionGestionArchivo } from './DialogoGestionArchivo'
import { BloqueDeHerramientas } from './BloqueDeHerramientas'

/** Barra lateral izquierda con el árbol de archivos de la bóveda. */
export function BarraLateral() {
  const rutaBoveda = usarEstadoBoveda((estado) => estado.rutaBoveda)
  const arbol = usarEstadoBoveda((estado) => estado.arbol)
  const filtro = usarEstadoBoveda((estado) => estado.filtro)
  const [accionPendiente, setAccionPendiente] = useState<AccionGestionArchivo | null>(null)

  if (!rutaBoveda) {
    return (
      <aside className="barraLateral" aria-label="Barra lateral">
        <p className="mensajeBarraLateral">Abre una bóveda para ver sus archivos.</p>
      </aside>
    )
  }

  const hayFiltro = filtro.trim().length > 0
  const arbolFiltrado = filtrarArbol(arbol, filtro)
  const claveDialogo =
    accionPendiente === null
      ? ''
      : accionPendiente.tipo === 'crearNota'
        ? `crearNota:${accionPendiente.rutaCarpeta ?? ''}`
        : `${accionPendiente.tipo}:${accionPendiente.nodo.ruta}`

  return (
    <aside className="barraLateral" aria-label="Barra lateral">
      <div className="cabeceraBarraLateral">
        <h2 className="tituloBarraLateral" title={rutaBoveda}>
          {obtenerNombreBoveda(rutaBoveda)}
        </h2>
        <button
          type="button"
          className="botonIconoBarraLateral"
          onClick={() => setAccionPendiente({ tipo: 'crearNota', rutaCarpeta: null })}
          aria-label="Crear nota en la raíz de la bóveda"
          title="Nueva nota"
        >
          <FilePlus size={15} aria-hidden="true" />
        </button>
      </div>
      <CampoFiltro />
      <div className="contenedorArbol">
        <ArbolDeArchivos
          nodos={arbolFiltrado}
          hayFiltro={hayFiltro}
          onCrearNota={(rutaCarpeta) => setAccionPendiente({ tipo: 'crearNota', rutaCarpeta })}
          onRenombrar={(nodo: NodoDelArbol) => setAccionPendiente({ tipo: 'renombrar', nodo })}
          onBorrar={(nodo: NodoDelArbol) => setAccionPendiente({ tipo: 'borrar', nodo })}
        />
      </div>
      <BloqueDeHerramientas />
      {accionPendiente && (
        <DialogoGestionArchivo
          key={claveDialogo}
          accion={accionPendiente}
          onCerrar={() => setAccionPendiente(null)}
        />
      )}
    </aside>
  )
}
