import type { NodoDelArbol } from '../../tipos/boveda'
import { NodoDeArbol } from './NodoDeArbol'

interface PropiedadesArbolDeArchivos {
  nodos: NodoDelArbol[]
  hayFiltro: boolean
}

/** Lista recursiva de carpetas y archivos de la bóveda. */
export function ArbolDeArchivos({ nodos, hayFiltro }: PropiedadesArbolDeArchivos) {
  if (nodos.length === 0) {
    return (
      <p className="mensajeBarraLateral">
        {hayFiltro ? 'No hay archivos que coincidan con el filtro.' : 'La bóveda está vacía.'}
      </p>
    )
  }

  return (
    <ul className="arbolDeArchivos">
      {nodos.map((nodo) => (
        <NodoDeArbol key={nodo.ruta} nodo={nodo} profundidad={0} expandidoPorFiltro={hayFiltro} />
      ))}
    </ul>
  )
}
