import { useCallback, useEffect, useMemo, useRef, useState, type KeyboardEvent } from 'react'
import CodeMirror from '@uiw/react-codemirror'
import { markdown } from '@codemirror/lang-markdown'
import { vscodeDark, vscodeLight } from '@uiw/codemirror-theme-vscode'
import { Eye, Pencil, Save } from 'lucide-react'
import ReactMarkdown from 'react-markdown'
import remarkGfm from 'remark-gfm'
import type { ContenidoAbierto } from '../../../tipos/visualizador'
import { usarEstadoBoveda } from '../../../estado/estadoBoveda'
import { obtenerModoTema, usarEstadoTemas } from '../../../estado/estadoTemas'
import { usarEstadoVisualizador } from '../../../estado/estadoVisualizador'
import { escribirArchivoDeTexto, leerArchivoDeTexto } from '../../../utilidades/comandosDeBoveda'
import {
  convertirEnlacesWikiAMarkdown,
  PREFIJO_ENLACE_WIKI,
  resolverEnlaceWiki,
} from '../../../utilidades/enlacesWiki'
import { mensajeDeError } from '../../../utilidades/mensajesDeError'
import { pluginDeCallouts } from '../../../utilidades/callouts'

const RETARDO_AUTOGUARDADO_MS = 800
const EXTENSIONES_EDITOR = [markdown()]

/** Recupera el destino legible de un enlace wiki ya convertido. */
function decodificarDestinoWiki(href: string): string {
  const codificado = href.slice(PREFIJO_ENLACE_WIKI.length)
  try {
    return decodeURIComponent(codificado)
  } catch {
    return codificado
  }
}

type EstadoGuardado = 'guardado' | 'guardando' | 'error'
type ModoVisor = 'lectura' | 'edicion'

/** Muestra una nota Markdown y permite editarla con autoguardado y Ctrl/Cmd+S. */
export function VisorMarkdown({ contenido }: { contenido: ContenidoAbierto }) {
  const rutaBoveda = usarEstadoBoveda((estado) => estado.rutaBoveda)
  const arbol = usarEstadoBoveda((estado) => estado.arbol)
  const temaActivo = usarEstadoTemas((estado) => estado.temaActivo)
  const temasDisponibles = usarEstadoTemas((estado) => estado.temasDisponibles)
  const abrirArchivo = usarEstadoVisualizador((estado) => estado.abrirArchivo)
  const [cargando, setCargando] = useState(true)
  const [errorCarga, setErrorCarga] = useState<string | null>(null)
  const [texto, setTexto] = useState('')
  const [modo, setModo] = useState<ModoVisor>('lectura')
  const [estadoGuardado, setEstadoGuardado] = useState<EstadoGuardado>('guardado')
  const [errorGuardado, setErrorGuardado] = useState<string | null>(null)
  const [avisoEnlace, setAvisoEnlace] = useState<string | null>(null)

  // Referencias con el contenido actual y el último guardado, para no depender
  // de cierres obsoletos en temporizadores y callbacks.
  const textoRef = useRef('')
  const textoGuardadoRef = useRef('')
  const temporizadorRef = useRef<number | null>(null)

  useEffect(() => {
    if (!rutaBoveda) {
      return
    }
    let cancelado = false
    leerArchivoDeTexto(rutaBoveda, contenido.ruta)
      .then((valor) => {
        if (cancelado) {
          return
        }
        textoRef.current = valor
        textoGuardadoRef.current = valor
        setTexto(valor)
        setCargando(false)
      })
      .catch((fallo: unknown) => {
        if (!cancelado) {
          setErrorCarga(mensajeDeError(fallo))
          setCargando(false)
        }
      })
    return () => {
      cancelado = true
    }
  }, [rutaBoveda, contenido.ruta])

  const guardar = useCallback(
    async (valor: string) => {
      if (!rutaBoveda || valor === textoGuardadoRef.current) {
        return
      }
      setEstadoGuardado('guardando')
      setErrorGuardado(null)
      try {
        await escribirArchivoDeTexto(rutaBoveda, contenido.ruta, valor)
        textoGuardadoRef.current = valor
        // Si mientras se guardaba hay cambios más nuevos, sigue pendiente.
        setEstadoGuardado(textoRef.current === valor ? 'guardado' : 'guardando')
      } catch (fallo) {
        setEstadoGuardado('error')
        setErrorGuardado(mensajeDeError(fallo))
      }
    },
    [rutaBoveda, contenido.ruta],
  )

  const guardarAhora = useCallback(() => {
    if (temporizadorRef.current !== null) {
      window.clearTimeout(temporizadorRef.current)
      temporizadorRef.current = null
    }
    void guardar(textoRef.current)
  }, [guardar])

  // Al cerrar la pestaña o cambiar de contenido se guarda lo que quede pendiente.
  useEffect(() => {
    return () => {
      if (temporizadorRef.current !== null) {
        window.clearTimeout(temporizadorRef.current)
        temporizadorRef.current = null
      }
      const valorPendiente = textoRef.current
      if (rutaBoveda && valorPendiente !== textoGuardadoRef.current) {
        void escribirArchivoDeTexto(rutaBoveda, contenido.ruta, valorPendiente).catch(() => {
          // Al desmontar la vista no hay dónde mostrar el aviso de error.
        })
      }
    }
  }, [rutaBoveda, contenido.ruta])

  const manejarAtajoGuardar = (evento: KeyboardEvent<HTMLDivElement>) => {
    if ((evento.ctrlKey || evento.metaKey) && evento.key.toLowerCase() === 's') {
      evento.preventDefault()
      guardarAhora()
    }
  }

  const manejarCambio = (valor: string) => {
    textoRef.current = valor
    setTexto(valor)
    setEstadoGuardado('guardando')
    setErrorGuardado(null)
    if (temporizadorRef.current !== null) {
      window.clearTimeout(temporizadorRef.current)
    }
    temporizadorRef.current = window.setTimeout(() => {
      temporizadorRef.current = null
      void guardar(valor)
    }, RETARDO_AUTOGUARDADO_MS)
  }

  const textoConEnlaces = useMemo(() => convertirEnlacesWikiAMarkdown(texto), [texto])

  const manejarClicEnlaceWiki = (destino: string) => {
    const archivo = resolverEnlaceWiki(destino, arbol)
    if (!archivo) {
      setAvisoEnlace(`No se encontró «${destino}» en la bóveda.`)
      return
    }
    setAvisoEnlace(null)
    abrirArchivo({ ruta: archivo.ruta, nombre: archivo.nombre })
  }

  const error = rutaBoveda ? errorCarga : 'No hay una bóveda abierta'

  if (error) {
    return (
      <p className="mensajeVisor mensajeError" role="alert">
        {error}
      </p>
    )
  }
  if (cargando) {
    return <p className="mensajeVisor">Cargando…</p>
  }

  const mensajeGuardado =
    estadoGuardado === 'guardando'
      ? 'Guardando…'
      : estadoGuardado === 'error'
        ? 'Error al guardar'
        : 'Guardado'

  return (
    <div className="visorMarkdown">
      <div className="barraVisorMarkdown">
        <span className="estadoGuardado" role="status" aria-live="polite">
          {mensajeGuardado}
        </span>
        <div className="botonesVisorMarkdown">
          {modo === 'lectura' ? (
            <button
              type="button"
              className="botonEditarMarkdown"
              onClick={() => setModo('edicion')}
              title="Editar esta nota"
            >
              <Pencil size={13} aria-hidden="true" />
              <span>Editar</span>
            </button>
          ) : (
            <>
              <button
                type="button"
                className="botonEditarMarkdown botonEditarMarkdownIcono"
                onClick={guardarAhora}
                aria-label="Guardar ahora"
                title="Guardar ahora (Ctrl/Cmd+S)"
              >
                <Save size={13} aria-hidden="true" />
              </button>
              <button
                type="button"
                className="botonEditarMarkdown"
                onClick={() => setModo('lectura')}
                title="Volver a la vista renderizada"
              >
                <Eye size={13} aria-hidden="true" />
                <span>Vista previa</span>
              </button>
            </>
          )}
        </div>
      </div>
      {modo === 'edicion' && errorGuardado && (
        <p className="avisoErrorGuardado" role="alert">
          {errorGuardado}
        </p>
      )}
      {modo === 'lectura' && avisoEnlace && (
        <p className="avisoEnlaceWiki" role="status">
          {avisoEnlace}
        </p>
      )}
      {modo === 'lectura' ? (
        texto.trim().length === 0 ? (
          <p className="mensajeVisor">Esta nota está vacía.</p>
        ) : (
          <div className="contenidoMarkdown">
            <ReactMarkdown
              remarkPlugins={[remarkGfm, pluginDeCallouts]}
              components={{
                a: ({ href, children }) => {
                  if (href?.startsWith(PREFIJO_ENLACE_WIKI)) {
                    const destino = decodificarDestinoWiki(href)
                    return (
                      <a
                        href={href}
                        className="enlaceWiki"
                        title={`Abrir «${destino}»`}
                        onClick={(evento) => {
                          evento.preventDefault()
                          manejarClicEnlaceWiki(destino)
                        }}
                      >
                        {children}
                      </a>
                    )
                  }
                  return <a href={href}>{children}</a>
                },
              }}
            >
              {textoConEnlaces}
            </ReactMarkdown>
          </div>
        )
      ) : (
        <div className="contenedorEditorMarkdown" onKeyDown={manejarAtajoGuardar}>
          <CodeMirror
            value={texto}
            height="100%"
            theme={
              obtenerModoTema(temaActivo, temasDisponibles) === 'claro' ? vscodeLight : vscodeDark
            }
            extensions={EXTENSIONES_EDITOR}
            onChange={manejarCambio}
            basicSetup={{ lineNumbers: false, foldGutter: false, highlightActiveLine: false }}
          />
        </div>
      )}
    </div>
  )
}
