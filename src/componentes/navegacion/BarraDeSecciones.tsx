import { BookOpen, Info, LayoutGrid, Sparkles, type LucideIcon } from 'lucide-react'
import type { SeccionAplicacion } from '../../tipos/navegacion'
import { usarEstadoNavegacion } from '../../estado/estadoNavegacion'

interface DefinicionSeccion {
  id: SeccionAplicacion
  nombre: string
  icono: LucideIcon
}

/** Secciones de la aplicación, en el orden en que se muestran en la cabecera. */
const SECCIONES: DefinicionSeccion[] = [
  { id: 'visualizador', nombre: 'Visualizador', icono: LayoutGrid },
  { id: 'guiaDeUso', nombre: 'Guía de uso', icono: BookOpen },
  { id: 'animacionContenidos', nombre: 'Animación', icono: Sparkles },
  { id: 'sobre', nombre: 'Sobre', icono: Info },
]

/** Navegación principal en la cabecera: cambia entre las secciones de la aplicación. */
export function BarraDeSecciones() {
  const seccionActiva = usarEstadoNavegacion((estado) => estado.seccionActiva)
  const cambiarSeccion = usarEstadoNavegacion((estado) => estado.cambiarSeccion)

  return (
    <nav className="barraSecciones" aria-label="Secciones de la aplicación">
      {SECCIONES.map(({ id, nombre, icono: Icono }) => {
        const activa = id === seccionActiva
        return (
          <button
            key={id}
            type="button"
            className={`botonSeccion${activa ? ' botonSeccionActiva' : ''}`}
            aria-current={activa ? 'page' : undefined}
            onClick={() => cambiarSeccion(id)}
          >
            <Icono size={15} aria-hidden="true" />
            <span>{nombre}</span>
          </button>
        )
      })}
    </nav>
  )
}
