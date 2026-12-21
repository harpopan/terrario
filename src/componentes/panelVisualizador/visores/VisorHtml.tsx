import { useEffect, useState } from 'react'
import type { ContenidoAbierto } from '../../../tipos/visualizador'
import { usarEstadoBoveda } from '../../../estado/estadoBoveda'
import { leerArchivoDeTexto } from '../../../utilidades/comandosDeBoveda'
import { mensajeDeError } from '../../../utilidades/mensajesDeError'

interface EstadoHtml {
  html: string | null
  error: string | null
  cargando: boolean
}

/** Carga una página HTML guardada y la muestra aislada en un iframe sin scripts. */
export function VisorHtml({ contenido }: { contenido: ContenidoAbierto }) {
  const rutaBoveda = usarEstadoBoveda((estado) => estado.rutaBoveda)
  const [estado, setEstado] = useState<EstadoHtml>({
    html: null,
    error: null,
    cargando: true,
  })

  useEffect(() => {
    if (!rutaBoveda) {
      return
    }
    let cancelado = false
    leerArchivoDeTexto(rutaBoveda, contenido.ruta)
      .then((html) => {
        if (!cancelado) {
          setEstado({ html, error: null, cargando: false })
        }
      })
      .catch((fallo: unknown) => {
        if (!cancelado) {
          setEstado({ html: null, error: mensajeDeError(fallo), cargando: false })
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
  if (estado.cargando || estado.html === null) {
    return <p className="mensajeVisor">Cargando…</p>
  }

  return (
    <div className="visorHtml">
      <div className="barraVisorHtml">
        <span className="avisoVisorHtml">
          Vista aislada: los scripts de la página no se ejecutan.
        </span>
      </div>
      <iframe
        className="iframeHtml"
        title={contenido.nombre}
        srcDoc={estado.html}
        sandbox=""
        referrerPolicy="no-referrer"
      />
    </div>
  )
}
