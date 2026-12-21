import { useEffect, useState } from 'react'
import type { ContenidoAbierto } from '../../../tipos/visualizador'
import { usarEstadoBoveda } from '../../../estado/estadoBoveda'
import { leerImagenDeBoveda } from '../../../utilidades/comandosDeBoveda'
import { mensajeDeError } from '../../../utilidades/mensajesDeError'

interface EstadoImagen {
  datos: string | null
  error: string | null
  cargando: boolean
}

/** Muestra una imagen de la bóveda a partir de su contenido en base64. */
export function VisorImagen({ contenido }: { contenido: ContenidoAbierto }) {
  const rutaBoveda = usarEstadoBoveda((estado) => estado.rutaBoveda)
  const [estado, setEstado] = useState<EstadoImagen>({
    datos: null,
    error: null,
    cargando: true,
  })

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
      <img className="imagenContenido" src={estado.datos} alt={contenido.nombre} />
    </div>
  )
}
