import { PanelLeft } from 'lucide-react'
import { usarEstadoVisualizador } from '../../estado/estadoVisualizador'

/** Botón de la cabecera para mostrar u ocultar la barra lateral. */
export function BotonBarraLateral() {
  const visible = usarEstadoVisualizador((estado) => estado.barraLateralVisible)
  const alternarBarraLateral = usarEstadoVisualizador((estado) => estado.alternarBarraLateral)
  const etiqueta = visible ? 'Ocultar barra lateral' : 'Mostrar barra lateral'

  return (
    <button
      type="button"
      className="botonIconoCabecera"
      onClick={alternarBarraLateral}
      aria-label={etiqueta}
      aria-pressed={visible}
      title={etiqueta}
    >
      <PanelLeft size={18} aria-hidden="true" />
    </button>
  )
}
