import { useState } from 'react'
import {
  ChevronDown,
  ChevronRight,
  File,
  FileText,
  Folder,
  FolderOpen,
  Image as IconoImagen,
} from 'lucide-react'
import type { NodoDelArbol as DatosNodoDelArbol } from '../../tipos/boveda'

const EXTENSIONES_DE_TEXTO = ['md', 'markdown', 'txt']
const EXTENSIONES_DE_IMAGEN = ['jpg', 'jpeg', 'png', 'gif', 'webp', 'bmp', 'svg', 'avif']

interface PropiedadesNodoDeArbol {
  nodo: DatosNodoDelArbol
  profundidad: number
  /** Cuando hay un filtro activo, las carpetas se muestran abiertas. */
  expandidoPorFiltro: boolean
}

function obtenerExtension(nombre: string): string {
  const punto = nombre.lastIndexOf('.')
  return punto > 0 ? nombre.slice(punto + 1).toLowerCase() : ''
}

function IconoDeArchivo({ nombre }: { nombre: string }) {
  const extension = obtenerExtension(nombre)
  if (EXTENSIONES_DE_TEXTO.includes(extension)) {
    return <FileText size={15} aria-hidden="true" />
  }
  if (EXTENSIONES_DE_IMAGEN.includes(extension)) {
    return <IconoImagen size={15} aria-hidden="true" />
  }
  return <File size={15} aria-hidden="true" />
}

/** Fila del árbol: una carpeta desplegable o un archivo. */
export function NodoDeArbol({ nodo, profundidad, expandidoPorFiltro }: PropiedadesNodoDeArbol) {
  const [expandidoManualmente, setExpandidoManualmente] = useState(false)
  const expandido = expandidoPorFiltro || expandidoManualmente
  const estiloSangria = { paddingLeft: `${profundidad * 14 + 8}px` }

  if (!nodo.esCarpeta) {
    return (
      <li className="nodoArbol">
        <span className="filaNodoArbol filaArchivo" style={estiloSangria} title={nodo.ruta}>
          <span className="huecoDesplegable" aria-hidden="true" />
          <IconoDeArchivo nombre={nodo.nombre} />
          <span className="nombreNodoArbol">{nodo.nombre}</span>
        </span>
      </li>
    )
  }

  return (
    <li className="nodoArbol">
      <button
        type="button"
        className="filaNodoArbol filaCarpeta"
        style={estiloSangria}
        onClick={() => setExpandidoManualmente((valor) => !valor)}
        aria-expanded={expandido}
        title={nodo.ruta}
      >
        {expandido ? (
          <ChevronDown size={14} aria-hidden="true" />
        ) : (
          <ChevronRight size={14} aria-hidden="true" />
        )}
        {expandido ? (
          <FolderOpen size={15} aria-hidden="true" />
        ) : (
          <Folder size={15} aria-hidden="true" />
        )}
        <span className="nombreNodoArbol">{nodo.nombre}</span>
      </button>
      {expandido && nodo.hijos.length > 0 && (
        <ul className="arbolDeArchivos">
          {nodo.hijos.map((hijo) => (
            <NodoDeArbol
              key={hijo.ruta}
              nodo={hijo}
              profundidad={profundidad + 1}
              expandidoPorFiltro={expandidoPorFiltro}
            />
          ))}
        </ul>
      )}
    </li>
  )
}
