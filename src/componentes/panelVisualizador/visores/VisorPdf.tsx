import {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
  type FormEvent,
  type KeyboardEvent,
} from 'react'
import { ChevronLeft, ChevronRight, List, Search, ZoomIn, ZoomOut } from 'lucide-react'
import { Document, Page, pdfjs } from 'react-pdf'
import 'react-pdf/dist/Page/AnnotationLayer.css'
import 'react-pdf/dist/Page/TextLayer.css'
import type { PDFDocumentProxy } from 'pdfjs-dist'
import type { ContenidoAbierto } from '../../../tipos/visualizador'
import { usarEstadoBoveda } from '../../../estado/estadoBoveda'
import { leerPdfDeBoveda } from '../../../utilidades/comandosDeBoveda'
import { mensajeDeError } from '../../../utilidades/mensajesDeError'

// El trabajador de PDF.js se sirve como recurso estático que Vite empaqueta.
pdfjs.GlobalWorkerOptions.workerSrc = new URL(
  'pdfjs-dist/build/pdf.worker.min.mjs',
  import.meta.url,
).toString()

const ESCALA_MINIMA = 0.5
const ESCALA_MAXIMA = 3
const PASO_ZOOM = 0.25
const ANCHO_MINIATURA = 110

interface EstadoPdf {
  bytes: Uint8Array | null
  error: string | null
  cargando: boolean
}

function limitarEscala(escala: number): number {
  const limitada = Math.min(ESCALA_MAXIMA, Math.max(ESCALA_MINIMA, escala))
  return Math.round(limitada * 100) / 100
}

function convertirDataUrlABytes(dataUrl: string): Uint8Array {
  const base64 = dataUrl.split(',')[1] ?? ''
  const binario = atob(base64)
  const bytes = new Uint8Array(binario.length)
  for (let indice = 0; indice < binario.length; indice += 1) {
    bytes[indice] = binario.charCodeAt(indice)
  }
  return bytes
}

function escaparHtml(texto: string): string {
  return texto
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
}

function escaparRegex(texto: string): string {
  return texto.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')
}

/** Envuelve las coincidencias del término en <mark>, escapando el resto del HTML. */
function resaltarOcurrencias(texto: string, termino: string): string {
  const expresion = new RegExp(escaparRegex(termino), 'gi')
  const resultado: string[] = []
  let ultimo = 0
  let coincidencia = expresion.exec(texto)
  while (coincidencia !== null) {
    resultado.push(escaparHtml(texto.slice(ultimo, coincidencia.index)))
    resultado.push(`<mark class="resaltadoPdf">${escaparHtml(coincidencia[0])}</mark>`)
    ultimo = coincidencia.index + coincidencia[0].length
    if (coincidencia[0].length === 0) {
      expresion.lastIndex += 1
    }
    coincidencia = expresion.exec(texto)
  }
  resultado.push(escaparHtml(texto.slice(ultimo)))
  return resultado.join('')
}

/** Visor de PDF: navegación por páginas, zoom, búsqueda de texto y miniaturas. */
export function VisorPdf({ contenido }: { contenido: ContenidoAbierto }) {
  const rutaBoveda = usarEstadoBoveda((estado) => estado.rutaBoveda)
  const [estado, setEstado] = useState<EstadoPdf>({
    bytes: null,
    error: null,
    cargando: true,
  })
  const [errorPdf, setErrorPdf] = useState<string | null>(null)
  const [numPaginas, setNumPaginas] = useState(0)
  const [paginaActual, setPaginaActual] = useState(1)
  const [entradaPagina, setEntradaPagina] = useState('1')
  const [escala, setEscala] = useState(1)
  const [ajustarAlAncho, setAjustarAlAncho] = useState(true)
  const [anchoDisponible, setAnchoDisponible] = useState(0)
  const [anchoBase, setAnchoBase] = useState(0)
  const [mostrarMiniaturas, setMostrarMiniaturas] = useState(false)
  const [terminoEntrada, setTerminoEntrada] = useState('')
  const [terminoActivo, setTerminoActivo] = useState('')
  const [paginasCoincidencia, setPaginasCoincidencia] = useState<number[]>([])
  const [indiceCoincidencia, setIndiceCoincidencia] = useState(-1)
  const [buscando, setBuscando] = useState(false)

  const documentoRef = useRef<PDFDocumentProxy | null>(null)
  const contenedorRef = useRef<HTMLDivElement>(null)
  const montadoRef = useRef(true)

  useEffect(() => {
    montadoRef.current = true
    return () => {
      montadoRef.current = false
    }
  }, [])

  useEffect(() => {
    if (!rutaBoveda) {
      return
    }
    let cancelado = false
    leerPdfDeBoveda(rutaBoveda, contenido.ruta)
      .then((dataUrl) => {
        if (!cancelado) {
          setEstado({ bytes: convertirDataUrlABytes(dataUrl), error: null, cargando: false })
        }
      })
      .catch((fallo: unknown) => {
        if (!cancelado) {
          setEstado({ bytes: null, error: mensajeDeError(fallo), cargando: false })
        }
      })
    return () => {
      cancelado = true
    }
  }, [rutaBoveda, contenido.ruta])

  // Mide el ancho del contenedor para el modo «ajustar al ancho».
  useEffect(() => {
    const contenedor = contenedorRef.current
    if (!contenedor) {
      return
    }
    const observador = new ResizeObserver((entradas) => {
      setAnchoDisponible(entradas[0]?.contentRect.width ?? 0)
    })
    observador.observe(contenedor)
    return () => observador.disconnect()
  }, [estado.bytes])

  const opcionesArchivo = useMemo(
    () => (estado.bytes ? { data: estado.bytes } : null),
    [estado.bytes],
  )

  const escalaEfectiva =
    ajustarAlAncho && anchoBase > 0 && anchoDisponible > 0
      ? limitarEscala(anchoDisponible / anchoBase)
      : escala

  const irAPagina = (pagina: number) => {
    const limitada = Math.min(Math.max(1, pagina), Math.max(1, numPaginas))
    setPaginaActual(limitada)
    setEntradaPagina(String(limitada))
  }

  const confirmarPagina = () => {
    const numero = Number.parseInt(entradaPagina, 10)
    if (Number.isNaN(numero)) {
      setEntradaPagina(String(paginaActual))
      return
    }
    irAPagina(numero)
  }

  const manejarTeclaPagina = (evento: KeyboardEvent<HTMLInputElement>) => {
    if (evento.key === 'Enter') {
      evento.preventDefault()
      confirmarPagina()
    }
  }

  const alejar = () => {
    setAjustarAlAncho(false)
    setEscala(limitarEscala(escalaEfectiva - PASO_ZOOM))
  }

  const acercar = () => {
    setAjustarAlAncho(false)
    setEscala(limitarEscala(escalaEfectiva + PASO_ZOOM))
  }

  const buscar = async (evento: FormEvent<HTMLFormElement>) => {
    evento.preventDefault()
    const termino = terminoEntrada.trim()
    setTerminoActivo(termino)
    if (!termino) {
      setPaginasCoincidencia([])
      setIndiceCoincidencia(-1)
      return
    }
    const documento = documentoRef.current
    if (!documento) {
      return
    }
    setBuscando(true)
    const terminoNormalizado = termino.toLocaleLowerCase('es')
    const paginas: number[] = []
    for (let numero = 1; numero <= documento.numPages; numero += 1) {
      const pagina = await documento.getPage(numero)
      const contenidoPagina = await pagina.getTextContent()
      const texto = contenidoPagina.items
        .map((elemento) => ('str' in elemento ? elemento.str : ''))
        .join(' ')
        .toLocaleLowerCase('es')
      let posicion = texto.indexOf(terminoNormalizado)
      while (posicion !== -1) {
        paginas.push(numero)
        posicion = texto.indexOf(terminoNormalizado, posicion + terminoNormalizado.length)
      }
      if (!montadoRef.current) {
        return
      }
    }
    if (!montadoRef.current) {
      return
    }
    setBuscando(false)
    setPaginasCoincidencia(paginas)
    if (paginas.length > 0) {
      setIndiceCoincidencia(0)
      irAPagina(paginas[0])
    } else {
      setIndiceCoincidencia(-1)
    }
  }

  const moverCoincidencia = (paso: number) => {
    if (paginasCoincidencia.length === 0) {
      return
    }
    const siguiente =
      (indiceCoincidencia + paso + paginasCoincidencia.length) % paginasCoincidencia.length
    setIndiceCoincidencia(siguiente)
    irAPagina(paginasCoincidencia[siguiente])
  }

  const resaltarTexto = useCallback(
    ({ str }: { str: string }) => (terminoActivo ? resaltarOcurrencias(str, terminoActivo) : str),
    [terminoActivo],
  )

  const error = rutaBoveda ? estado.error : 'No hay una bóveda abierta'

  if (error) {
    return (
      <p className="mensajeVisor mensajeError" role="alert">
        {error}
      </p>
    )
  }
  if (estado.cargando || !estado.bytes) {
    return <p className="mensajeVisor">Cargando…</p>
  }

  return (
    <div className="visorPdf">
      <div className="barraVisorPdf">
        <button
          type="button"
          className={`botonPdf ${mostrarMiniaturas ? 'botonPdfActivo' : ''}`}
          onClick={() => setMostrarMiniaturas((visible) => !visible)}
          aria-pressed={mostrarMiniaturas}
          aria-label="Mostrar u ocultar miniaturas"
          title="Miniaturas de páginas"
        >
          <List size={15} aria-hidden="true" />
        </button>
        <div className="navegacionPdf">
          <button
            type="button"
            className="botonPdf"
            onClick={() => irAPagina(paginaActual - 1)}
            disabled={paginaActual <= 1}
            aria-label="Página anterior"
            title="Página anterior"
          >
            <ChevronLeft size={15} aria-hidden="true" />
          </button>
          <input
            type="text"
            inputMode="numeric"
            className="entradaPaginaPdf"
            value={entradaPagina}
            onChange={(evento) => setEntradaPagina(evento.target.value)}
            onBlur={confirmarPagina}
            onKeyDown={manejarTeclaPagina}
            aria-label="Número de página"
          />
          <span className="totalPaginasPdf">de {numPaginas || '…'}</span>
          <button
            type="button"
            className="botonPdf"
            onClick={() => irAPagina(paginaActual + 1)}
            disabled={numPaginas > 0 && paginaActual >= numPaginas}
            aria-label="Página siguiente"
            title="Página siguiente"
          >
            <ChevronRight size={15} aria-hidden="true" />
          </button>
        </div>
        <form className="busquedaPdf" onSubmit={buscar}>
          <Search size={13} aria-hidden="true" className="iconoBusquedaPdf" />
          <input
            type="search"
            className="entradaBusquedaPdf"
            placeholder="Buscar en el PDF…"
            aria-label="Buscar en el PDF"
            value={terminoEntrada}
            onChange={(evento) => setTerminoEntrada(evento.target.value)}
          />
          {terminoActivo && (
            <span className="contadorBusquedaPdf" role="status" aria-live="polite">
              {buscando
                ? 'Buscando…'
                : paginasCoincidencia.length > 0
                  ? `${indiceCoincidencia + 1} de ${paginasCoincidencia.length}`
                  : 'Sin resultados'}
            </span>
          )}
          {paginasCoincidencia.length > 1 && (
            <span className="navegacionCoincidenciasPdf">
              <button
                type="button"
                className="botonPdf"
                onClick={() => moverCoincidencia(-1)}
                aria-label="Coincidencia anterior"
                title="Coincidencia anterior"
              >
                <ChevronLeft size={13} aria-hidden="true" />
              </button>
              <button
                type="button"
                className="botonPdf"
                onClick={() => moverCoincidencia(1)}
                aria-label="Coincidencia siguiente"
                title="Coincidencia siguiente"
              >
                <ChevronRight size={13} aria-hidden="true" />
              </button>
            </span>
          )}
        </form>
        <div className="zoomPdf">
          <button
            type="button"
            className="botonPdf"
            onClick={alejar}
            disabled={escalaEfectiva <= ESCALA_MINIMA}
            aria-label="Reducir zoom"
            title="Reducir zoom"
          >
            <ZoomOut size={15} aria-hidden="true" />
          </button>
          <span className="porcentajeZoomPdf" role="status" aria-live="polite">
            {Math.round(escalaEfectiva * 100)}%
          </span>
          <button
            type="button"
            className="botonPdf"
            onClick={acercar}
            disabled={escalaEfectiva >= ESCALA_MAXIMA}
            aria-label="Aumentar zoom"
            title="Aumentar zoom"
          >
            <ZoomIn size={15} aria-hidden="true" />
          </button>
          <button
            type="button"
            className={`botonPdf botonAjustePdf ${ajustarAlAncho ? 'botonPdfActivo' : ''}`}
            onClick={() => setAjustarAlAncho(true)}
            aria-pressed={ajustarAlAncho}
            aria-label="Ajustar al ancho"
            title="Ajustar al ancho"
          >
            Ajustar
          </button>
        </div>
      </div>
      <div className="cuerpoVisorPdf">
        {mostrarMiniaturas && (
          <aside className="miniaturasPdf" aria-label="Miniaturas de páginas">
            <Document file={opcionesArchivo} loading={null} error={null}>
              {Array.from({ length: numPaginas }, (_, indice) => indice + 1).map((numero) => (
                <button
                  key={numero}
                  type="button"
                  className={`miniaturaPdf ${numero === paginaActual ? 'miniaturaPdfActiva' : ''}`}
                  onClick={() => irAPagina(numero)}
                  aria-label={`Ir a la página ${numero}`}
                  aria-current={numero === paginaActual ? 'page' : undefined}
                >
                  <Page
                    pageNumber={numero}
                    width={ANCHO_MINIATURA}
                    renderTextLayer={false}
                    renderAnnotationLayer={false}
                    loading={<span className="huecoMiniaturaPdf" />}
                  />
                  <span className="numeroMiniaturaPdf">{numero}</span>
                </button>
              ))}
            </Document>
          </aside>
        )}
        <div className="contenedorPaginaPdf" ref={contenedorRef}>
          <Document
            file={opcionesArchivo}
            onLoadSuccess={(documento) => {
              documentoRef.current = documento
              setNumPaginas(documento.numPages)
              setErrorPdf(null)
            }}
            onLoadError={(fallo) => setErrorPdf(mensajeDeError(fallo))}
            loading={<p className="mensajeVisor">Cargando PDF…</p>}
            error={
              <p className="mensajeVisor mensajeError" role="alert">
                {errorPdf ?? 'No se pudo cargar el PDF.'}
              </p>
            }
          >
            <Page
              pageNumber={paginaActual}
              scale={escalaEfectiva}
              customTextRenderer={resaltarTexto}
              onLoadSuccess={(pagina) => setAnchoBase(pagina.originalWidth)}
              loading={<p className="mensajeVisor">Cargando página…</p>}
            />
          </Document>
        </div>
      </div>
    </div>
  )
}
