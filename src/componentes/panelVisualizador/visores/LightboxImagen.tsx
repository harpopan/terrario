import {
  useEffect,
  useRef,
  useState,
  type KeyboardEvent as EventoTeclado,
  type PointerEvent as EventoPuntero,
  type WheelEvent as EventoRueda,
} from 'react'
import { RotateCcw, X, ZoomIn, ZoomOut } from 'lucide-react'
import type { ContenidoAbierto } from '../../../tipos/visualizador'
import {
  ESCALA_MAXIMA_IMAGEN,
  ESCALA_MINIMA_IMAGEN,
  limitarEscalaImagen,
  PASO_ZOOM_IMAGEN,
} from '../../../utilidades/zoomDeImagen'

interface PropiedadesLightboxImagen {
  contenido: ContenidoAbierto
  /** Imagen en data URL base64. */
  datos: string
  onCerrar: () => void
}

/** Visor ampliado de una imagen: zoom, arrastre para moverse y cierre modal. */
export function LightboxImagen({ contenido, datos, onCerrar }: PropiedadesLightboxImagen) {
  const dialogoRef = useRef<HTMLDialogElement>(null)
  const ultimoPuntoRef = useRef<{ x: number; y: number } | null>(null)
  const [escala, setEscala] = useState(1)
  const [desplazamiento, setDesplazamiento] = useState({ x: 0, y: 0 })
  const [arrastrando, setArrastrando] = useState(false)

  useEffect(() => {
    const dialogo = dialogoRef.current
    if (dialogo && !dialogo.open) {
      dialogo.showModal()
    }
  }, [])

  const aplicarEscala = (nuevaEscala: number) => {
    const limitada = limitarEscalaImagen(nuevaEscala)
    setEscala(limitada)
    if (limitada <= 1) {
      setDesplazamiento({ x: 0, y: 0 })
    }
  }

  const acercar = () => aplicarEscala(escala + PASO_ZOOM_IMAGEN)
  const alejar = () => aplicarEscala(escala - PASO_ZOOM_IMAGEN)
  const restablecer = () => {
    setEscala(1)
    setDesplazamiento({ x: 0, y: 0 })
  }

  const manejarRueda = (evento: EventoRueda<HTMLDivElement>) => {
    aplicarEscala(escala + (evento.deltaY < 0 ? PASO_ZOOM_IMAGEN : -PASO_ZOOM_IMAGEN))
  }

  const manejarDobleClic = () => {
    if (escala > 1) {
      restablecer()
    } else {
      aplicarEscala(2)
    }
  }

  const manejarTeclado = (evento: EventoTeclado<HTMLDialogElement>) => {
    if (evento.key === '+' || evento.key === '=') {
      evento.preventDefault()
      acercar()
    } else if (evento.key === '-') {
      evento.preventDefault()
      alejar()
    } else if (evento.key === '0') {
      evento.preventDefault()
      restablecer()
    }
  }

  const manejarInicioArrastre = (evento: EventoPuntero<HTMLDivElement>) => {
    if (escala <= 1 || evento.button !== 0) {
      return
    }
    evento.currentTarget.setPointerCapture(evento.pointerId)
    ultimoPuntoRef.current = { x: evento.clientX, y: evento.clientY }
    setArrastrando(true)
  }

  const manejarMovimientoArrastre = (evento: EventoPuntero<HTMLDivElement>) => {
    if (!arrastrando || !ultimoPuntoRef.current) {
      return
    }
    const diferenciaX = evento.clientX - ultimoPuntoRef.current.x
    const diferenciaY = evento.clientY - ultimoPuntoRef.current.y
    ultimoPuntoRef.current = { x: evento.clientX, y: evento.clientY }
    setDesplazamiento((actual) => ({
      x: actual.x + diferenciaX,
      y: actual.y + diferenciaY,
    }))
  }

  const manejarFinArrastre = (evento: EventoPuntero<HTMLDivElement>) => {
    if (evento.currentTarget.hasPointerCapture(evento.pointerId)) {
      evento.currentTarget.releasePointerCapture(evento.pointerId)
    }
    ultimoPuntoRef.current = null
    setArrastrando(false)
  }

  return (
    <dialog
      ref={dialogoRef}
      className="lightboxImagen"
      aria-label={`Imagen ampliada: ${contenido.nombre}`}
      onCancel={(evento) => {
        evento.preventDefault()
        onCerrar()
      }}
      onKeyDown={manejarTeclado}
    >
      <div className="barraLightbox">
        <span className="nombreLightbox" title={contenido.ruta}>
          {contenido.nombre}
        </span>
        <div className="controlesLightbox">
          <button
            type="button"
            className="botonLightbox"
            onClick={alejar}
            disabled={escala <= ESCALA_MINIMA_IMAGEN}
            aria-label="Reducir zoom"
            title="Reducir zoom (-)"
          >
            <ZoomOut size={16} aria-hidden="true" />
          </button>
          <input
            type="range"
            className="deslizadorZoom deslizadorZoomLightbox"
            min={ESCALA_MINIMA_IMAGEN * 100}
            max={ESCALA_MAXIMA_IMAGEN * 100}
            step={5}
            value={Math.round(escala * 100)}
            onChange={(evento) => aplicarEscala(Number(evento.target.value) / 100)}
            aria-label="Zoom de la imagen"
            aria-valuetext={`${Math.round(escala * 100)}%`}
            title="Arrastra para cambiar el zoom"
          />
          <span className="porcentajeZoom" role="status" aria-live="polite">
            {Math.round(escala * 100)}%
          </span>
          <button
            type="button"
            className="botonLightbox"
            onClick={acercar}
            disabled={escala >= ESCALA_MAXIMA_IMAGEN}
            aria-label="Aumentar zoom"
            title="Aumentar zoom (+)"
          >
            <ZoomIn size={16} aria-hidden="true" />
          </button>
          <button
            type="button"
            className="botonLightbox"
            onClick={restablecer}
            aria-label="Ajustar a la pantalla"
            title="Ajustar a la pantalla (0)"
          >
            <RotateCcw size={16} aria-hidden="true" />
          </button>
        </div>
        <button
          type="button"
          className="botonLightbox botonCerrarLightbox"
          onClick={onCerrar}
          aria-label="Cerrar imagen ampliada"
          title="Cerrar (Esc)"
        >
          <X size={18} aria-hidden="true" />
        </button>
      </div>
      <div
        className="contenedorLightbox"
        tabIndex={-1}
        onWheel={manejarRueda}
        onDoubleClick={manejarDobleClic}
        onPointerDown={manejarInicioArrastre}
        onPointerMove={manejarMovimientoArrastre}
        onPointerUp={manejarFinArrastre}
        onPointerCancel={manejarFinArrastre}
        style={{ cursor: arrastrando ? 'grabbing' : escala > 1 ? 'grab' : 'default' }}
      >
        <img
          className="imagenLightbox"
          src={datos}
          alt={contenido.nombre}
          draggable={false}
          style={{
            transform: `translate(${desplazamiento.x}px, ${desplazamiento.y}px) scale(${escala})`,
          }}
        />
      </div>
    </dialog>
  )
}
