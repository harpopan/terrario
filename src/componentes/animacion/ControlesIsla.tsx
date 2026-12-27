import type { RefObject } from 'react'
import { List, Pause, Play, RotateCcw, Scan, ZoomIn, ZoomOut } from 'lucide-react'
import type { AccionesIsla } from './LienzoIsla'

interface PropiedadesControlesIsla {
  accionesRef: RefObject<AccionesIsla | null>
  pausada: boolean
  onAlternarPausa: () => void
  listaVisible: boolean
  onAlternarLista: () => void
}

/** Barra de controles de la isla: zoom, vista, rotación, encuadre y lista accesible. */
export function ControlesIsla({
  accionesRef,
  pausada,
  onAlternarPausa,
  listaVisible,
  onAlternarLista,
}: PropiedadesControlesIsla) {
  const ejecutar = (accion: keyof AccionesIsla) => {
    accionesRef.current?.[accion]()
  }

  return (
    <div className="barraControlesIsla" role="toolbar" aria-label="Controles de la isla">
      <button
        type="button"
        className="botonControlIsla"
        onClick={() => ejecutar('acercar')}
        aria-label="Acercar la vista"
        title="Acercar"
      >
        <ZoomIn size={16} aria-hidden="true" />
      </button>
      <button
        type="button"
        className="botonControlIsla"
        onClick={() => ejecutar('alejar')}
        aria-label="Alejar la vista"
        title="Alejar"
      >
        <ZoomOut size={16} aria-hidden="true" />
      </button>
      <span className="separadorControlesIsla" aria-hidden="true" />
      <button
        type="button"
        className="botonControlIsla"
        onClick={() => ejecutar('restablecerVista')}
        aria-label="Restablecer la vista inicial"
        title="Restablecer vista"
      >
        <RotateCcw size={16} aria-hidden="true" />
      </button>
      <button
        type="button"
        className="botonControlIsla"
        onClick={onAlternarPausa}
        aria-label={pausada ? 'Reanudar la rotación automática' : 'Pausar la rotación automática'}
        title={pausada ? 'Reanudar rotación' : 'Pausar rotación'}
      >
        {pausada ? <Play size={16} aria-hidden="true" /> : <Pause size={16} aria-hidden="true" />}
      </button>
      <button
        type="button"
        className="botonControlIsla"
        onClick={() => ejecutar('restablecerEncuadre')}
        aria-label="Centrar y restablecer el encuadre"
        title="Restablecer encuadre"
      >
        <Scan size={16} aria-hidden="true" />
      </button>
      <span className="separadorControlesIsla" aria-hidden="true" />
      <button
        type="button"
        className="botonControlIsla"
        onClick={onAlternarLista}
        aria-expanded={listaVisible}
        aria-controls="listaAccesibleIsla"
        aria-label={
          listaVisible
            ? 'Ocultar la lista de zonas y archivos'
            : 'Mostrar la lista de zonas y archivos'
        }
        title={listaVisible ? 'Ocultar lista de archivos' : 'Mostrar lista de archivos'}
      >
        <List size={16} aria-hidden="true" />
      </button>
    </div>
  )
}
