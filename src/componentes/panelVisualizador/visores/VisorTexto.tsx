import { useEffect, useState } from 'react'
import type { ContenidoAbierto } from '../../../tipos/visualizador'
import { usarEstadoBoveda } from '../../../estado/estadoBoveda'
import { leerArchivoDeTexto } from '../../../utilidades/comandosDeBoveda'
import { mensajeDeError } from '../../../utilidades/mensajesDeError'

interface EstadoTexto {
  texto: string | null
  error: string | null
  cargando: boolean
}

/** Carga un archivo de texto plano de la bóveda y lo muestra. */
export function VisorTexto({ contenido }: { contenido: ContenidoAbierto }) {
  const rutaBoveda = usarEstadoBoveda((estado) => estado.rutaBoveda)
  const [estado, setEstado] = useState<EstadoTexto>({
    texto: null,
    error: null,
    cargando: true,
  })

  useEffect(() => {
    if (!rutaBoveda) {
      return
    }
    let cancelado = false
    leerArchivoDeTexto(rutaBoveda, contenido.ruta)
      .then((texto) => {
        if (!cancelado) {
          setEstado({ texto, error: null, cargando: false })
        }
      })
      .catch((fallo: unknown) => {
        if (!cancelado) {
          setEstado({ texto: null, error: mensajeDeError(fallo), cargando: false })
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
  if (estado.cargando || estado.texto === null) {
    return <p className="mensajeVisor">Cargando…</p>
  }

  return <pre className="contenidoTexto">{estado.texto}</pre>
}
