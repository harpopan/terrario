import { useMemo, type KeyboardEvent as EventoTeclado } from 'react'
import { useDraggable } from '@dnd-kit/core'
import { Dices, X } from 'lucide-react'
import type {
  DatosArrastrePestana,
  PestanaVisualizador,
  TarjetaVisualizador,
} from '../../tipos/visualizador'
import { usarEstadoVisualizador } from '../../estado/estadoVisualizador'
import { claveDePestana, nombreDePestana } from '../../utilidades/pestanas'

/** Pestaña individual: se activa con clic, se cierra con la × y se arrastra a otra tarjeta. */
function PestanaDeContenido({
  tarjeta,
  pestana,
  activa,
}: {
  tarjeta: TarjetaVisualizador
  pestana: PestanaVisualizador
  activa: boolean
}) {
  const activarPestana = usarEstadoVisualizador((estado) => estado.activarPestana)
  const cerrarPestana = usarEstadoVisualizador((estado) => estado.cerrarPestana)
  const clave = claveDePestana(pestana)
  const nombre = nombreDePestana(pestana)
  const datosArrastre = useMemo<DatosArrastrePestana>(
    () => ({ tipo: 'pestana', idTarjeta: tarjeta.id, clave, nombre }),
    [tarjeta.id, clave, nombre],
  )
  const { attributes, listeners, setNodeRef, isDragging } = useDraggable({
    id: `pestana:${tarjeta.id}:${clave}`,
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
        title={pestana.tipo === 'archivo' ? pestana.ruta : nombre}
        {...listeners}
        {...attributes}
        role="tab"
        aria-selected={activa}
        tabIndex={activa ? 0 : -1}
        onClick={() => activarPestana(tarjeta.id, clave)}
      >
        {pestana.tipo === 'herramienta' && <Dices size={12} aria-hidden="true" />}
        <span className="nombrePestana">{nombre}</span>
      </button>
      <button
        type="button"
        className="botonCerrarPestana"
        aria-label={`Cerrar ${nombre}`}
        title="Cerrar pestaña"
        onClick={() => cerrarPestana(tarjeta.id, clave)}
      >
        <X size={12} aria-hidden="true" />
      </button>
    </div>
  )
}

/** Barra de pestañas de una tarjeta del visualizador. */
export function PestanasDeContenido({ tarjeta }: { tarjeta: TarjetaVisualizador }) {
  const activarPestana = usarEstadoVisualizador((estado) => estado.activarPestana)

  const manejarTeclado = (evento: EventoTeclado<HTMLDivElement>) => {
    if (!['ArrowRight', 'ArrowLeft', 'Home', 'End'].includes(evento.key)) {
      return
    }
    const botones = Array.from(
      evento.currentTarget.querySelectorAll<HTMLButtonElement>('[role="tab"]'),
    )
    if (botones.length === 0) {
      return
    }
    const indiceActual = botones.indexOf(document.activeElement as HTMLButtonElement)
    let siguiente: number
    if (evento.key === 'ArrowRight') {
      siguiente = indiceActual < 0 ? 0 : (indiceActual + 1) % botones.length
    } else if (evento.key === 'ArrowLeft') {
      siguiente =
        indiceActual < 0 ? botones.length - 1 : (indiceActual - 1 + botones.length) % botones.length
    } else if (evento.key === 'Home') {
      siguiente = 0
    } else {
      siguiente = botones.length - 1
    }
    evento.preventDefault()
    const pestana = tarjeta.pestanas[siguiente]
    botones[siguiente]?.focus()
    if (pestana) {
      activarPestana(tarjeta.id, claveDePestana(pestana))
    }
  }

  return (
    <div
      className="pestanasContenido"
      role="tablist"
      aria-label="Contenido de la tarjeta"
      onKeyDown={manejarTeclado}
    >
      {tarjeta.pestanas.map((pestana) => {
        const clave = claveDePestana(pestana)
        return (
          <PestanaDeContenido
            key={clave}
            tarjeta={tarjeta}
            pestana={pestana}
            activa={tarjeta.pestanaActiva === clave}
          />
        )
      })}
    </div>
  )
}
