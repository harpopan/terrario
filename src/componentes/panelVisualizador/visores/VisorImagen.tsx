import { useEffect, useState } from 'react'
import type { ContenidoAbierto } from '../../../tipos/visualizador'
import { usarEstadoBoveda } from '../../../estado/estadoBoveda'
import { leerImagenDeBoveda } from '../../../utilidades/comandosDeBoveda'
import { mensajeDeError } from '../../../utilidades/mensajesDeError'
import { LightboxImagen } from './LightboxImagen'

interface EstadoImagen {
  datos: string | null
  error: string | null
  cargando: boolean
}

/** Muestra una imagen de la bóveda y permite ampliarla en un lightbox. */
export function VisorImagen({ contenido }: { contenido: ContenidoAbierto }) {
  const rutaBoveda = usarEstadoBoveda((estado) => estado.rutaBoveda)
  const [estado, setEstado] = useState<EstadoImagen>({
    datos: null,
    error: null,
    cargando: true,
  })
  const [ampliada, setAmpliada] = useState(false)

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
      <button
        type="button"
        className="botonAmpliarImagen"
        onClick={() => setAmpliada(true)}
        aria-label={`Ampliar imagen ${contenido.nombre}`}
        title="Clic para ampliar"
      >
        <img className="imagenContenido" src={estado.datos} alt={contenido.nombre} />
      </button>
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
