import { useState } from 'react'
import {
  ChevronDown,
  ChevronRight,
  File,
  FilePlus,
  FileText,
  Folder,
  FolderOpen,
  Image as IconoImagen,
  Pencil,
  Trash2,
} from 'lucide-react'
import type { NodoDelArbol as DatosNodoDelArbol } from '../../tipos/boveda'

const EXTENSIONES_DE_TEXTO = ['md', 'markdown', 'txt']
const EXTENSIONES_DE_IMAGEN = ['jpg', 'jpeg', 'png', 'gif', 'webp', 'bmp', 'svg', 'avif']

interface PropiedadesNodoDeArbol {
  nodo: DatosNodoDelArbol
  profundidad: number
  /** Cuando hay un filtro activo, las carpetas se muestran abiertas. */
  expandidoPorFiltro: boolean
  onCrearNota: (rutaCarpeta: string | null) => void
  onRenombrar: (nodo: DatosNodoDelArbol) => void
  onBorrar: (nodo: DatosNodoDelArbol) => void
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

function AccionesNodo({
  nodo,
  onCrearNota,
  onRenombrar,
  onBorrar,
}: {
  nodo: DatosNodoDelArbol
  onCrearNota: (rutaCarpeta: string | null) => void
  onRenombrar: (nodo: DatosNodoDelArbol) => void
  onBorrar: (nodo: DatosNodoDelArbol) => void
}) {
  return (
    <div className="accionesNodo">
      {nodo.esCarpeta && (
        <button
          type="button"
          className="botonAccionNodo"
          onClick={() => onCrearNota(nodo.ruta)}
          aria-label={`Crear nota en ${nodo.nombre}`}
          title="Nueva nota en esta carpeta"
        >
          <FilePlus size={13} aria-hidden="true" />
        </button>
      )}
      <button
        type="button"
        className="botonAccionNodo"
        onClick={() => onRenombrar(nodo)}
        aria-label={`Renombrar ${nodo.nombre}`}
        title="Renombrar"
      >
        <Pencil size={13} aria-hidden="true" />
      </button>
      <button
        type="button"
        className="botonAccionNodo botonAccionPeligro"
        onClick={() => onBorrar(nodo)}
        aria-label={`Borrar ${nodo.nombre}`}
        title="Borrar"
      >
        <Trash2 size={13} aria-hidden="true" />
      </button>
    </div>
  )
}

/** Fila del árbol: una carpeta desplegable o un archivo. */
export function NodoDeArbol({
  nodo,
  profundidad,
  expandidoPorFiltro,
  onCrearNota,
  onRenombrar,
  onBorrar,
}: PropiedadesNodoDeArbol) {
  const [expandidoManualmente, setExpandidoManualmente] = useState(false)
  const expandido = expandidoPorFiltro || expandidoManualmente
  const estiloSangria = { paddingLeft: `${profundidad * 14 + 8}px` }

  if (!nodo.esCarpeta) {
    return (
      <li className="nodoArbol">
        <div className="filaNodoArbol filaArchivo" style={estiloSangria} title={nodo.ruta}>
          <span className="huecoDesplegable" aria-hidden="true" />
          <IconoDeArchivo nombre={nodo.nombre} />
          <span className="nombreNodoArbol">{nodo.nombre}</span>
          <AccionesNodo
            nodo={nodo}
            onCrearNota={onCrearNota}
            onRenombrar={onRenombrar}
            onBorrar={onBorrar}
          />
        </div>
      </li>
    )
  }

  return (
    <li className="nodoArbol">
      <div className="filaNodoArbol filaCarpeta" style={estiloSangria} title={nodo.ruta}>
        <button
          type="button"
          className="botonAlternarCarpeta"
          onClick={() => setExpandidoManualmente((valor) => !valor)}
          aria-expanded={expandido}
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
        <AccionesNodo
          nodo={nodo}
          onCrearNota={onCrearNota}
          onRenombrar={onRenombrar}
          onBorrar={onBorrar}
        />
      </div>
      {expandido && nodo.hijos.length > 0 && (
        <ul className="arbolDeArchivos">
          {nodo.hijos.map((hijo) => (
            <NodoDeArbol
              key={hijo.ruta}
              nodo={hijo}
              profundidad={profundidad + 1}
              expandidoPorFiltro={expandidoPorFiltro}
              onCrearNota={onCrearNota}
              onRenombrar={onRenombrar}
              onBorrar={onBorrar}
            />
          ))}
        </ul>
      )}
    </li>
  )
}
