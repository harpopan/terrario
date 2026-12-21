import { useMemo } from 'react'
import { useDraggable } from '@dnd-kit/core'
import { X } from 'lucide-react'
import type {
  ContenidoAbierto,
  DatosArrastrePestana,
  TarjetaVisualizador,
} from '../../tipos/visualizador'
import { usarEstadoVisualizador } from '../../estado/estadoVisualizador'

/** Pestaña individual: se activa con clic, se cierra con la × y se arrastra a otra tarjeta. */
function PestanaDeContenido({
  tarjeta,
  contenido,
  activa,
}: {
  tarjeta: TarjetaVisualizador
  contenido: ContenidoAbierto
  activa: boolean
}) {
  const activarPestana = usarEstadoVisualizador((estado) => estado.activarPestana)
  const cerrarPestana = usarEstadoVisualizador((estado) => estado.cerrarPestana)
  const datosArrastre = useMemo<DatosArrastrePestana>(
    () => ({ tipo: 'pestana', idTarjeta: tarjeta.id, contenido }),
    [tarjeta.id, contenido],
  )
  const { attributes, listeners, setNodeRef, isDragging } = useDraggable({
    id: `pestana:${tarjeta.id}:${contenido.ruta}`,
    data: datosArrastre,
  })

  const clases = [
    'pestanaContenido',
    activa ? 'pestanaActiva' : '',
    isDragging ? 'pestanaArrastrandose' : '',
  ]
    .filter(Boolean)
    .join(' ')

  return (
    <div ref={setNodeRef} className={clases}>
      <button
        type="button"
        className="botonPestana"
        title={contenido.ruta}
        {...listeners}
        {...attributes}
        role="tab"
        aria-selected={activa}
        onClick={() => activarPestana(tarjeta.id, contenido.ruta)}
      >
        <span className="nombrePestana">{contenido.nombre}</span>
      </button>
      <button
        type="button"
        className="botonCerrarPestana"
        aria-label={`Cerrar ${contenido.nombre}`}
        title="Cerrar pestaña"
        onClick={() => cerrarPestana(tarjeta.id, contenido.ruta)}
      >
        <X size={12} aria-hidden="true" />
      </button>
    </div>
  )
}

/** Barra de pestañas de una tarjeta del visualizador. */
export function PestanasDeContenido({ tarjeta }: { tarjeta: TarjetaVisualizador }) {
  return (
    <div className="pestanasContenido" role="tablist" aria-label="Contenido de la tarjeta">
      {tarjeta.pestanas.map((contenido) => (
        <PestanaDeContenido
          key={contenido.ruta}
          tarjeta={tarjeta}
          contenido={contenido}
          activa={tarjeta.pestanaActiva === contenido.ruta}
        />
      ))}
    </div>
  )
}
