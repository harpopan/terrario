import { useEffect, useRef, useState } from 'react'
import { Check, Palette } from 'lucide-react'
import { usarEstadoTemas } from '../../estado/estadoTemas'

/** Selector de tema: muestra la lista de temas con su color y aplica el elegido. */
export function BotonTema() {
  const temaActivo = usarEstadoTemas((estado) => estado.temaActivo)
  const temasDisponibles = usarEstadoTemas((estado) => estado.temasDisponibles)
  const cambiarTema = usarEstadoTemas((estado) => estado.cambiarTema)
  const [abierto, setAbierto] = useState(false)
  const contenedorRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    if (!abierto) {
      return
    }
    const manejarClicExterno = (evento: MouseEvent) => {
      if (contenedorRef.current && !contenedorRef.current.contains(evento.target as Node)) {
        setAbierto(false)
      }
    }
    const manejarTecla = (evento: KeyboardEvent) => {
      if (evento.key === 'Escape') {
        setAbierto(false)
      }
    }
    document.addEventListener('mousedown', manejarClicExterno)
    document.addEventListener('keydown', manejarTecla)
    return () => {
      document.removeEventListener('mousedown', manejarClicExterno)
      document.removeEventListener('keydown', manejarTecla)
    }
  }, [abierto])

  const temaActual = temasDisponibles.find((tema) => tema.id === temaActivo)

  return (
    <div className="selectorTema" ref={contenedorRef}>
      <button
        type="button"
        className="botonIconoCabecera"
        onClick={() => setAbierto((visible) => !visible)}
        aria-haspopup="listbox"
        aria-expanded={abierto}
        aria-label={`Elegir tema (actual: ${temaActual?.nombre ?? temaActivo})`}
        title="Elegir tema"
      >
        <Palette size={18} aria-hidden="true" />
      </button>
      {abierto && (
        <ul className="menuTemas" role="listbox" aria-label="Temas">
          {temasDisponibles.map((tema) => {
            const activo = tema.id === temaActivo
            return (
              <li key={tema.id} role="none">
                <button
                  type="button"
                  role="option"
                  aria-selected={activo}
                  className={`opcionTema ${activo ? 'opcionTemaActiva' : ''}`}
                  onClick={() => {
                    cambiarTema(tema.id)
                    setAbierto(false)
                  }}
                >
                  <span className="muestraTema" data-tema={tema.id} aria-hidden="true" />
                  <span className="nombreOpcionTema">{tema.nombre}</span>
                  {activo && <Check size={14} aria-hidden="true" />}
                </button>
              </li>
            )
          })}
        </ul>
      )}
    </div>
  )
}
