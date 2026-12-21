import { Moon, Sun } from 'lucide-react'
import { usarEstadoTemas } from '../../estado/estadoTemas'

/** Botón que alterna entre el tema oscuro y el tema claro. */
export function BotonTema() {
  const temaActivo = usarEstadoTemas((estado) => estado.temaActivo)
  const alternarTema = usarEstadoTemas((estado) => estado.alternarTema)

  const esTemaOscuro = temaActivo === 'oscuro'
  const etiqueta = esTemaOscuro ? 'Cambiar a tema claro' : 'Cambiar a tema oscuro'

  return (
    <button
      type="button"
      className="botonIconoCabecera"
      onClick={alternarTema}
      aria-label={etiqueta}
      title={etiqueta}
    >
      {esTemaOscuro ? <Sun size={18} aria-hidden="true" /> : <Moon size={18} aria-hidden="true" />}
    </button>
  )
}
