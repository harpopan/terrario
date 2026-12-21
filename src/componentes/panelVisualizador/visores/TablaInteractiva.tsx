import { useMemo, useState } from 'react'
import { ChevronDown, ChevronUp, Search } from 'lucide-react'

const COMPARADOR_CELDAS = new Intl.Collator('es', { numeric: true, sensitivity: 'base' })

interface OrdenTabla {
  columna: number
  direccion: 'ascendente' | 'descendiente'
}

interface PropiedadesTablaInteractiva {
  cabeceras: string[]
  filas: string[][]
}

/** Tabla de solo lectura con filtro de texto y orden ascendente/descendente por columna. */
export function TablaInteractiva({ cabeceras, filas }: PropiedadesTablaInteractiva) {
  const [filtro, setFiltro] = useState('')
  const [orden, setOrden] = useState<OrdenTabla | null>(null)

  const filasFiltradas = useMemo(() => {
    const consulta = filtro.trim().toLocaleLowerCase('es')
    if (!consulta) {
      return filas
    }
    return filas.filter((fila) =>
      fila.some((celda) => celda.toLocaleLowerCase('es').includes(consulta)),
    )
  }, [filas, filtro])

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
    <div className="visorTabla">
      <div className="barraVisorTabla">
        <label className="campoFiltroTabla">
          <Search size={13} aria-hidden="true" className="iconoCampoFiltroTabla" />
          <input
            type="search"
            className="entradaFiltroTabla"
            placeholder="Filtrar filas…"
            aria-label="Filtrar filas"
            value={filtro}
            onChange={(evento) => setFiltro(evento.target.value)}
          />
        </label>
        <span className="contadorTabla" role="status" aria-live="polite">
          {filasOrdenadas.length} de {filas.length} filas
        </span>
      </div>
      <div className="contenedorTablaDatos">
        <table className="tablaDatos">
          <thead>
            <tr>
              {cabeceras.map((cabecera, indice) => {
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
                      className="botonCabeceraTabla"
                      onClick={() => alternarOrden(indice)}
                      title={
                        esColumnaOrdenada && orden.direccion === 'ascendente'
                          ? 'Ordenar de mayor a menor'
                          : 'Ordenar de menor a mayor'
                      }
                    >
                      <span className="textoCabeceraTabla">{cabecera || '—'}</span>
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
          <p className="mensajeVisor">
            {filas.length === 0 ? 'No hay filas de datos.' : 'Ninguna fila coincide con el filtro.'}
          </p>
        )}
      </div>
    </div>
  )
}
