import { useMemo } from 'react'
import { useDraggable } from '@dnd-kit/core'
import { Dices, type LucideIcon } from 'lucide-react'
import type { DatosArrastreHerramienta, IdentificadorHerramienta } from '../../tipos/visualizador'
import { usarEstadoVisualizador } from '../../estado/estadoVisualizador'
import { consumirArrastreDeArchivo } from '../../utilidades/arrastreDeArchivos'
import {
  NOMBRE_HERRAMIENTA_DADOS,
  claveDePestanaHerramienta,
} from '../../utilidades/pestanas'

interface DefinicionHerramienta {
  id: IdentificadorHerramienta
  nombre: string
  Icono: LucideIcon
}

/** Herramientas de sesión disponibles en el pie de la barra lateral. */
const HERRAMIENTAS: DefinicionHerramienta[] = [
  { id: 'dados', nombre: NOMBRE_HERRAMIENTA_DADOS, Icono: Dices },
]

function BotonDeHerramienta({ herramienta }: { herramienta: DefinicionHerramienta }) {
  const abrirHerramienta = usarEstadoVisualizador((estado) => estado.abrirHerramienta)
  const { id, nombre, Icono } = herramienta
  const datosArrastre = useMemo<DatosArrastreHerramienta>(
    () => ({ tipo: 'herramienta', herramienta: id }),
    [id],
  )
  const { attributes, listeners, setNodeRef, isDragging } = useDraggable({
    id: `herramienta:${id}`,
    data: datosArrastre,
  })

  const manejarClic = () => {
    // Tras arrastrar la herramienta, el navegador puede disparar un clic sobre el botón.
    if (consumirArrastreDeArchivo(claveDePestanaHerramienta(id))) {
      return
    }
    abrirHerramienta(id)
  }

  return (
    <button
      ref={setNodeRef}
      type="button"
      className={`botonHerramienta${isDragging ? ' botonHerramientaArrastrandose' : ''}`}
      {...listeners}
      {...attributes}
      aria-label={`${nombre}: abrir en la tarjeta activa`}
      title={`${nombre} (arrastra a una tarjeta)`}
      onClick={manejarClic}
    >
      <Icono size={16} aria-hidden="true" />
    </button>
  )
}

/** Bloque de iconos al final de la barra lateral con las herramientas de sesión. */
export function BloqueDeHerramientas() {
  return (
    <div className="bloqueHerramientas" role="group" aria-label="Herramientas de sesión">
      {HERRAMIENTAS.map((herramienta) => (
        <BotonDeHerramienta key={herramienta.id} herramienta={herramienta} />
      ))}
    </div>
  )
}
