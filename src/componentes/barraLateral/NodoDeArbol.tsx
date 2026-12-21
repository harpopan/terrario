import { useMemo, useState } from 'react'
import { useDraggable } from '@dnd-kit/core'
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
import type { DatosArrastreArchivo } from '../../tipos/visualizador'
import { usarEstadoVisualizador } from '../../estado/estadoVisualizador'
import { consumirArrastreDeArchivo } from '../../utilidades/arrastreDeArchivos'
import { obtenerTipoDeContenido, type TipoDeContenido } from '../../utilidades/formatosDeArchivo'

interface PropiedadesNodoDeArbol {
  nodo: DatosNodoDelArbol
  profundidad: number
  /** Cuando hay un filtro activo, las carpetas se muestran abiertas. */
  expandidoPorFiltro: boolean
  onCrearNota: (rutaCarpeta: string | null) => void
  onRenombrar: (nodo: DatosNodoDelArbol) => void
  onBorrar: (nodo: DatosNodoDelArbol) => void
}

function IconoDeArchivo({ tipo }: { tipo: TipoDeContenido }) {
  if (tipo === 'markdown' || tipo === 'texto') {
    return <FileText size={15} aria-hidden="true" />
  }
  if (tipo === 'imagen') {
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

/** Fila del árbol: una carpeta desplegable o un archivo que se abre y se arrastra. */
export function NodoDeArbol({
  nodo,
  profundidad,
  expandidoPorFiltro,
  onCrearNota,
  onRenombrar,
  onBorrar,
}: PropiedadesNodoDeArbol) {
  const [expandidoManualmente, setExpandidoManualmente] = useState(false)
  const abrirArchivo = usarEstadoVisualizador((estado) => estado.abrirArchivo)
  const datosArrastre = useMemo<DatosArrastreArchivo>(
    () => ({
      tipo: 'archivo',
      contenido: { ruta: nodo.ruta, nombre: nodo.nombre },
    }),
    [nodo.ruta, nodo.nombre],
  )
  const { attributes, listeners, setNodeRef, isDragging } = useDraggable({
    id: `archivo:${nodo.ruta}`,
    data: datosArrastre,
    disabled: nodo.esCarpeta,
  })

  const expandido = expandidoPorFiltro || expandidoManualmente
  const estiloSangria = { paddingLeft: `${profundidad * 14 + 8}px` }

  const manejarAbrirArchivo = () => {
    // Tras arrastrar un archivo, el navegador puede disparar un clic sobre la fila.
    if (consumirArrastreDeArchivo(nodo.ruta)) {
      return
    }
    abrirArchivo(datosArrastre.contenido)
  }

  if (!nodo.esCarpeta) {
    return (
      <li className="nodoArbol">
        <div
          ref={setNodeRef}
          className={`filaNodoArbol filaArchivo${isDragging ? ' filaArchivoArrastrandose' : ''}`}
          style={estiloSangria}
          title={nodo.ruta}
        >
          <button
            type="button"
            className="botonAbrirArchivo"
            onClick={manejarAbrirArchivo}
            {...listeners}
            {...attributes}
          >
            <IconoDeArchivo tipo={obtenerTipoDeContenido(nodo.ruta)} />
            <span className="nombreNodoArbol">{nodo.nombre}</span>
          </button>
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
