import { useEffect, useMemo, useState } from 'react'
import { ChevronDown, ChevronUp, Search } from 'lucide-react'
import type { ContenidoAbierto } from '../../../tipos/visualizador'
import { usarEstadoBoveda } from '../../../estado/estadoBoveda'
import { leerArchivoDeTexto } from '../../../utilidades/comandosDeBoveda'
import { analizarCsv, type TablaCsv } from '../../../utilidades/csv'
import { mensajeDeError } from '../../../utilidades/mensajesDeError'

const COMPARADOR_CELDAS = new Intl.Collator('es', { numeric: true, sensitivity: 'base' })

interface EstadoCsv {
  tabla: TablaCsv | null
  error: string | null
  cargando: boolean
}

interface OrdenCsv {
  columna: number
  direccion: 'ascendente' | 'descendiente'
}

/** Carga un archivo CSV y lo muestra como tabla con filtro y orden por columna. */
export function VisorCsv({ contenido }: { contenido: ContenidoAbierto }) {
  const rutaBoveda = usarEstadoBoveda((estado) => estado.rutaBoveda)
  const [estado, setEstado] = useState<EstadoCsv>({
    tabla: null,
    error: null,
    cargando: true,
  })
  const [filtro, setFiltro] = useState('')
  const [orden, setOrden] = useState<OrdenCsv | null>(null)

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

  const tabla = estado.tabla
  const filasFiltradas = useMemo(() => {
    if (!tabla) {
      return []
    }
    const consulta = filtro.trim().toLocaleLowerCase('es')
    if (!consulta) {
      return tabla.filas
    }
    return tabla.filas.filter((fila) =>
      fila.some((celda) => celda.toLocaleLowerCase('es').includes(consulta)),
    )
  }, [tabla, filtro])

  const filasOrdenadas = useMemo(() => {
    if (!orden) {
      return filasFiltradas
    }
    const copia = [...filasFiltradas]
    copia.sort((a, b) => {
      const comparacion = COMPARADOR_CELDAS.compare(a[orden.columna] ?? '', b[orden.columna] ?? '')
      return orden.direccion === 'ascendente' ? comparacion : -comparacion
    })
    return copia
  }, [filasFiltradas, orden])

  const error = rutaBoveda ? estado.error : 'No hay una bóveda abierta'

  if (error) {
    return (
      <p className="mensajeVisor mensajeError" role="alert">
        {error}
      </p>
    )
  }
  if (estado.cargando || !tabla) {
    return <p className="mensajeVisor">Cargando…</p>
  }
  if (tabla.cabeceras.length === 0) {
    return <p className="mensajeVisor">Este CSV está vacío.</p>
  }

  const alternarOrden = (columna: number) => {
    setOrden((ordenActual) => {
      if (ordenActual?.columna !== columna) {
        return { columna, direccion: 'ascendente' }
      }
      return {
        columna,
        direccion: ordenActual.direccion === 'ascendente' ? 'descendiente' : 'ascendente',
      }
    })
  }

  return (
    <div className="visorCsv">
      <div className="barraVisorCsv">
        <label className="campoFiltroCsv">
          <Search size={13} aria-hidden="true" className="iconoCampoFiltroCsv" />
          <input
            type="search"
            className="entradaFiltroCsv"
            placeholder="Filtrar filas…"
            aria-label="Filtrar filas del CSV"
            value={filtro}
            onChange={(evento) => setFiltro(evento.target.value)}
          />
        </label>
        <span className="contadorCsv" role="status" aria-live="polite">
          {filasOrdenadas.length} de {tabla.filas.length} filas
        </span>
      </div>
      <div className="contenedorTablaCsv">
        <table className="tablaCsv">
          <thead>
            <tr>
              {tabla.cabeceras.map((cabecera, indice) => {
                const esColumnaOrdenada = orden?.columna === indice
                const ariaSort = esColumnaOrdenada
                  ? orden.direccion === 'ascendente'
                    ? 'ascending'
                    : 'descending'
                  : 'none'
                return (
                  <th key={indice} scope="col" aria-sort={ariaSort}>
                    <button
                      type="button"
                      className="botonCabeceraCsv"
                      onClick={() => alternarOrden(indice)}
                      title={
                        esColumnaOrdenada && orden.direccion === 'ascendente'
                          ? 'Ordenar de mayor a menor'
                          : 'Ordenar de menor a mayor'
                      }
                    >
                      <span className="textoCabeceraCsv">{cabecera || '—'}</span>
                      {esColumnaOrdenada &&
                        (orden.direccion === 'ascendente' ? (
                          <ChevronUp size={13} aria-hidden="true" />
                        ) : (
                          <ChevronDown size={13} aria-hidden="true" />
                        ))}
                    </button>
                  </th>
                )
              })}
            </tr>
          </thead>
          <tbody>
            {filasOrdenadas.map((fila, indiceFila) => (
              <tr key={indiceFila}>
                {fila.map((celda, indiceCelda) => (
                  <td key={indiceCelda}>{celda}</td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
        {filasOrdenadas.length === 0 && (
          <p className="mensajeVisor">Ninguna fila coincide con el filtro.</p>
        )}
      </div>
    </div>
  )
}
