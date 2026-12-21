import { useEffect, useState } from 'react'
import * as XLSX from 'xlsx'
import type { ContenidoAbierto } from '../../../tipos/visualizador'
import { usarEstadoBoveda } from '../../../estado/estadoBoveda'
import { leerHojaDeCalculoDeBoveda } from '../../../utilidades/comandosDeBoveda'
import { convertirDataUrlABytes } from '../../../utilidades/datosBase64'
import { mensajeDeError } from '../../../utilidades/mensajesDeError'
import { TablaInteractiva } from './TablaInteractiva'

interface HojaCalculada {
  nombre: string
  cabeceras: string[]
  filas: string[][]
}

interface EstadoHoja {
  hojas: HojaCalculada[] | null
  error: string | null
  cargando: boolean
}

/** Extrae cada hoja del libro como cabeceras y filas de texto. */
function extraerHojas(libro: XLSX.WorkBook): HojaCalculada[] {
  return libro.SheetNames.map((nombre) => {
    const hoja = libro.Sheets[nombre]
    if (!hoja) {
      return { nombre, cabeceras: [], filas: [] }
    }
    const brutas = XLSX.utils.sheet_to_json<unknown[]>(hoja, {
      header: 1,
      defval: '',
      blankrows: false,
    })
    const filasTexto = brutas
      .map((fila) =>
        Array.isArray(fila) ? fila.map((celda) => (celda == null ? '' : String(celda))) : [],
      )
      .filter((fila) => fila.some((celda) => celda.trim() !== ''))

    if (filasTexto.length === 0) {
      return { nombre, cabeceras: [], filas: [] }
    }

    const cabeceras = filasTexto[0]
    const filas = filasTexto.slice(1).map((fila) => {
      const ajustada = fila.slice(0, cabeceras.length)
      while (ajustada.length < cabeceras.length) {
        ajustada.push('')
      }
      return ajustada
    })
    return { nombre, cabeceras, filas }
  })
}

/** Carga un libro de Excel (`.xlsx`/`.xls`) y muestra sus hojas como tablas interactivas. */
export function VisorHojaCalculo({ contenido }: { contenido: ContenidoAbierto }) {
  const rutaBoveda = usarEstadoBoveda((estado) => estado.rutaBoveda)
  const [estado, setEstado] = useState<EstadoHoja>({
    hojas: null,
    error: null,
    cargando: true,
  })
  const [indiceHoja, setIndiceHoja] = useState(0)

  useEffect(() => {
    if (!rutaBoveda) {
      return
    }
    let cancelado = false
    leerHojaDeCalculoDeBoveda(rutaBoveda, contenido.ruta)
      .then((dataUrl) => {
        if (cancelado) {
          return
        }
        try {
          const libro = XLSX.read(convertirDataUrlABytes(dataUrl), { type: 'array' })
          setEstado({ hojas: extraerHojas(libro), error: null, cargando: false })
        } catch (fallo) {
          setEstado({ hojas: null, error: mensajeDeError(fallo), cargando: false })
        }
      })
      .catch((fallo: unknown) => {
        if (!cancelado) {
          setEstado({ hojas: null, error: mensajeDeError(fallo), cargando: false })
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
  if (estado.cargando || !estado.hojas) {
    return <p className="mensajeVisor">Cargando…</p>
  }

  const hojas = estado.hojas
  const hojaActiva = hojas[indiceHoja] ?? hojas[0]
  if (!hojaActiva) {
    return <p className="mensajeVisor">Este libro no tiene hojas.</p>
  }

  return (
    <div className="visorHojaCalculo">
      {hojas.length > 1 && (
        <div className="pestanasHojas" role="tablist" aria-label="Hojas del libro">
          {hojas.map((hoja, indice) => (
            <button
              key={hoja.nombre}
              type="button"
              role="tab"
              aria-selected={indice === indiceHoja}
              className={`pestanaHoja ${indice === indiceHoja ? 'pestanaHojaActiva' : ''}`}
              onClick={() => setIndiceHoja(indice)}
            >
              {hoja.nombre}
            </button>
          ))}
        </div>
      )}
      {hojaActiva.cabeceras.length === 0 ? (
        <p className="mensajeVisor">Esta hoja está vacía.</p>
      ) : (
        <TablaInteractiva
          key={`${contenido.ruta}:${hojaActiva.nombre}`}
          cabeceras={hojaActiva.cabeceras}
          filas={hojaActiva.filas}
        />
      )}
    </div>
  )
}
