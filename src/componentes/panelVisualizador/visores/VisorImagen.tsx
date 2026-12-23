import { useEffect, useRef, useState, type PointerEvent as EventoPuntero } from 'react'
import { Maximize2, RotateCcw, ZoomIn, ZoomOut } from 'lucide-react'
import type { ContenidoAbierto } from '../../../tipos/visualizador'
import { usarEstadoBoveda } from '../../../estado/estadoBoveda'
import { leerImagenDeBoveda } from '../../../utilidades/comandosDeBoveda'
import { mensajeDeError } from '../../../utilidades/mensajesDeError'
import {
  ESCALA_MAXIMA_IMAGEN,
  ESCALA_MINIMA_IMAGEN,
  limitarEscalaImagen,
  PASO_ZOOM_IMAGEN,
} from '../../../utilidades/zoomDeImagen'
import { LightboxImagen } from './LightboxImagen'

interface EstadoImagen {
  datos: string | null
  error: string | null
  cargando: boolean
}

/** Muestra una imagen de la bóveda con zoom, arrastre y botón de pantalla completa. */
export function VisorImagen({ contenido }: { contenido: ContenidoAbierto }) {
  const rutaBoveda = usarEstadoBoveda((estado) => estado.rutaBoveda)
  const [estado, setEstado] = useState<EstadoImagen>({
    datos: null,
    error: null,
    cargando: true,
  })
  const [ampliada, setAmpliada] = useState(false)
  const [escala, setEscala] = useState(1)
  const [desplazamiento, setDesplazamiento] = useState({ x: 0, y: 0 })
  const [arrastrando, setArrastrando] = useState(false)
  const ultimoPuntoRef = useRef<{ x: number; y: number } | null>(null)

  useEffect(() => {
    if (!rutaBoveda) {
      return
    }
    let cancelado = false
    leerImagenDeBoveda(rutaBoveda, contenido.ruta)
      .then((datos) => {
        if (!cancelado) {
          setEstado({ datos, error: null, cargando: false })
        }
      })
      .catch((fallo: unknown) => {
        if (!cancelado) {
          setEstado({ datos: null, error: mensajeDeError(fallo), cargando: false })
        }
      })
    return () => {
      cancelado = true
    }
  }, [rutaBoveda, contenido.ruta])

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

  const error = rutaBoveda ? estado.error : 'No hay una bóveda abierta'

  if (error) {
    return (
      <p className="mensajeVisor mensajeError" role="alert">
        {error}
      </p>
    )
  }
  if (estado.cargando || !estado.datos) {
    return <p className="mensajeVisor">Cargando…</p>
  }

  return (
    <div className="visorImagen">
      <div className="barraImagen">
        <div className="controlesZoomImagen">
          <button
            type="button"
            className="botonControlImagen"
            onClick={alejar}
            disabled={escala <= ESCALA_MINIMA_IMAGEN}
            aria-label="Reducir zoom"
            title="Reducir zoom"
          >
            <ZoomOut size={15} aria-hidden="true" />
          </button>
          <input
            type="range"
            className="deslizadorZoom deslizadorZoomImagen"
            min={ESCALA_MINIMA_IMAGEN * 100}
            max={ESCALA_MAXIMA_IMAGEN * 100}
            step={5}
            value={Math.round(escala * 100)}
            onChange={(evento) => aplicarEscala(Number(evento.target.value) / 100)}
            aria-label="Zoom de la imagen"
            aria-valuetext={`${Math.round(escala * 100)}%`}
            title="Arrastra para cambiar el zoom"
          />
          <span className="porcentajeZoomImagen" role="status" aria-live="polite">
            {Math.round(escala * 100)}%
          </span>
          <button
            type="button"
            className="botonControlImagen"
            onClick={acercar}
            disabled={escala >= ESCALA_MAXIMA_IMAGEN}
            aria-label="Aumentar zoom"
            title="Aumentar zoom"
          >
            <ZoomIn size={15} aria-hidden="true" />
          </button>
          <button
            type="button"
            className="botonControlImagen"
            onClick={restablecer}
            aria-label="Restablecer zoom"
            title="Restablecer zoom"
          >
            <RotateCcw size={15} aria-hidden="true" />
          </button>
        </div>
        <button
          type="button"
          className="botonControlImagen botonPantallaCompletaImagen"
          onClick={() => setAmpliada(true)}
          aria-label={`Ver ${contenido.nombre} a pantalla completa`}
          title="Pantalla completa"
        >
          <Maximize2 size={15} aria-hidden="true" />
        </button>
      </div>
      <div
        className="contenedorImagenVisor"
        onPointerDown={manejarInicioArrastre}
        onPointerMove={manejarMovimientoArrastre}
        onPointerUp={manejarFinArrastre}
        onPointerCancel={manejarFinArrastre}
        style={{
          cursor: arrastrando ? 'grabbing' : escala > 1 ? 'grab' : 'zoom-in',
        }}
      >
        <img
          className="imagenContenido"
          src={estado.datos}
          alt={contenido.nombre}
          draggable={false}
          title={escala <= 1 ? 'Clic para ampliar a pantalla completa' : undefined}
          onClick={() => {
            if (escala <= 1) {
              setAmpliada(true)
            }
          }}
          style={{
            transform: `translate(${desplazamiento.x}px, ${desplazamiento.y}px) scale(${escala})`,
          }}
        />
      </div>
      {ampliada && (
        <LightboxImagen
          contenido={contenido}
          datos={estado.datos}
          onCerrar={() => setAmpliada(false)}
        />
      )}
    </div>
  )
}
