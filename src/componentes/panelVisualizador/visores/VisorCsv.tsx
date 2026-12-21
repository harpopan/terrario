import { useEffect, useState } from 'react'
import type { ContenidoAbierto } from '../../../tipos/visualizador'
import { usarEstadoBoveda } from '../../../estado/estadoBoveda'
import { leerArchivoDeTexto } from '../../../utilidades/comandosDeBoveda'
import { analizarCsv, type TablaCsv } from '../../../utilidades/csv'
import { mensajeDeError } from '../../../utilidades/mensajesDeError'
import { TablaInteractiva } from './TablaInteractiva'

interface EstadoCsv {
  tabla: TablaCsv | null
  error: string | null
  cargando: boolean
}

/** Carga un archivo CSV y lo muestra como tabla con filtro y orden por columna. */
export function VisorCsv({ contenido }: { contenido: ContenidoAbierto }) {
  const rutaBoveda = usarEstadoBoveda((estado) => estado.rutaBoveda)
  const [estado, setEstado] = useState<EstadoCsv>({
    tabla: null,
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
          setEstado({ tabla: analizarCsv(texto), error: null, cargando: false })
        }
      })
      .catch((fallo: unknown) => {
        if (!cancelado) {
          setEstado({ tabla: null, error: mensajeDeError(fallo), cargando: false })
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
  if (estado.cargando || !estado.tabla) {
    return <p className="mensajeVisor">Cargando…</p>
  }
  if (estado.tabla.cabeceras.length === 0) {
    return <p className="mensajeVisor">Este CSV está vacío.</p>
  }

  return <TablaInteractiva cabeceras={estado.tabla.cabeceras} filas={estado.tabla.filas} />
}
