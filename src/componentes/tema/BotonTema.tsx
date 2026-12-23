import {
  useEffect,
  useRef,
  useState,
  type CSSProperties,
  type KeyboardEvent as EventoTeclado,
} from 'react'
import { Check, Download, Palette, Pencil, Plus, Trash2, Upload } from 'lucide-react'
import type { DatosTemaPersonalizado, TemaPersonalizado } from '../../tipos/tema'
import { obtenerModoTema, usarEstadoTemas } from '../../estado/estadoTemas'
import { obtenerTokensActualesDelDocumento } from '../../utilidades/temasPersonalizados'
import { DialogoExportarTema } from './DialogoExportarTema'
import { DialogoImportarTema } from './DialogoImportarTema'
import { DialogoTemaPersonalizado } from './DialogoTemaPersonalizado'

// Las acciones «Nuevo» e «Importar» están deshabilitadas de momento; el código se conserva
// para poder reactivarlas en el futuro cambiando esta constante a true.
const PERMITIR_CREAR_E_IMPORTAR_TEMAS = false

type DialogoTemaAbierto =
  | { tipo: 'crear' | 'editar'; datos: DatosTemaPersonalizado }
  | { tipo: 'importar' }
  | { tipo: 'exportar'; tema: TemaPersonalizado }

/** Convierte los tokens de un tema personalizado en variables para su muestra de color. */
function estiloMuestraPersonalizada(tema: TemaPersonalizado): CSSProperties {
  return {
    '--color-fondo-principal': tema.tokens['--color-fondo-principal'] ?? '#000000',
    '--color-acento': tema.tokens['--color-acento'] ?? '#4e9a6b',
    '--color-borde': tema.tokens['--color-borde'] ?? '#3c3c3c',
  } as CSSProperties
}

/** Selector de tema: lista los temas, aplica el elegido y gestiona los personalizados. */
export function BotonTema() {
  const temaActivo = usarEstadoTemas((estado) => estado.temaActivo)
  const temasDisponibles = usarEstadoTemas((estado) => estado.temasDisponibles)
  const temasPersonalizados = usarEstadoTemas((estado) => estado.temasPersonalizados)
  const cambiarTema = usarEstadoTemas((estado) => estado.cambiarTema)
  const eliminarTemaPersonalizado = usarEstadoTemas((estado) => estado.eliminarTemaPersonalizado)
  const [abierto, setAbierto] = useState(false)
  const [dialogo, setDialogo] = useState<DialogoTemaAbierto | null>(null)
  const contenedorRef = useRef<HTMLDivElement>(null)
  const botonRef = useRef<HTMLButtonElement>(null)
  const menuRef = useRef<HTMLUListElement>(null)

  useEffect(() => {
    if (!abierto) {
      return
    }
    // Al abrir el menú, el foco pasa a la opción activa.
    const opcionActiva = menuRef.current?.querySelector<HTMLButtonElement>(
      '[role="option"][aria-selected="true"]',
    )
    opcionActiva?.focus()

    const manejarClicExterno = (evento: MouseEvent) => {
      if (contenedorRef.current && !contenedorRef.current.contains(evento.target as Node)) {
        setAbierto(false)
      }
    }
    const manejarTecla = (evento: KeyboardEvent) => {
      if (evento.key === 'Escape') {
        setAbierto(false)
        botonRef.current?.focus()
      }
    }
    document.addEventListener('mousedown', manejarClicExterno)
    document.addEventListener('keydown', manejarTecla)
    return () => {
      document.removeEventListener('mousedown', manejarClicExterno)
      document.removeEventListener('keydown', manejarTecla)
    }
  }, [abierto])

  const manejarTecladoMenu = (evento: EventoTeclado<HTMLUListElement>) => {
    if (!['ArrowDown', 'ArrowUp', 'Home', 'End'].includes(evento.key)) {
      return
    }
    const opciones = Array.from(
      evento.currentTarget.querySelectorAll<HTMLButtonElement>('[role="option"]'),
    )
    if (opciones.length === 0) {
      return
    }
    const indiceActual = opciones.indexOf(document.activeElement as HTMLButtonElement)
    let siguiente: number
    if (evento.key === 'ArrowDown') {
      siguiente = (indiceActual + 1) % opciones.length
    } else if (evento.key === 'ArrowUp') {
      siguiente = (indiceActual - 1 + opciones.length) % opciones.length
    } else if (evento.key === 'Home') {
      siguiente = 0
    } else {
      siguiente = opciones.length - 1
    }
    evento.preventDefault()
    opciones[siguiente]?.focus()
  }

  const temaActual = temasDisponibles.find((tema) => tema.id === temaActivo)

  const abrirCrear = () => {
    setAbierto(false)
    setDialogo({
      tipo: 'crear',
      datos: {
        nombre: '',
        modo: obtenerModoTema(temaActivo, temasDisponibles),
        tokens: obtenerTokensActualesDelDocumento(),
      },
    })
  }

  const abrirEditar = (tema: TemaPersonalizado) => {
    setAbierto(false)
    setDialogo({
      tipo: 'editar',
      datos: { id: tema.id, nombre: tema.nombre, modo: tema.modo, tokens: { ...tema.tokens } },
    })
  }

  const abrirExportar = (tema: TemaPersonalizado) => {
    setAbierto(false)
    setDialogo({ tipo: 'exportar', tema })
  }

  const abrirImportar = () => {
    setAbierto(false)
    setDialogo({ tipo: 'importar' })
  }

  const confirmarEliminar = (tema: TemaPersonalizado) => {
    const confirmado = window.confirm(`¿Eliminar el tema personalizado «${tema.nombre}»?`)
    if (confirmado) {
      eliminarTemaPersonalizado(tema.id)
    }
  }

  return (
    <div className="selectorTema" ref={contenedorRef}>
      <button
        ref={botonRef}
        type="button"
        className="botonIconoCabecera"
        onClick={() => setAbierto((visible) => !visible)}
        aria-haspopup="listbox"
        aria-expanded={abierto}
        aria-label={`Elegir tema (actual: ${temaActual?.nombre ?? temaActivo})`}
        title="Elegir tema"
      >
        <Palette size={18} aria-hidden="true" />
      </button>
      {abierto && (
        <ul
          ref={menuRef}
          className="menuTemas"
          role="listbox"
          aria-label="Temas"
          onKeyDown={manejarTecladoMenu}
        >
          {temasDisponibles.map((tema) => {
            const activo = tema.id === temaActivo
            const personalizado = temasPersonalizados.find(
              (definicion) => definicion.id === tema.id,
            )
            const botonPrincipal = (
              <button
                type="button"
                role="option"
                aria-selected={activo}
                className={`opcionTema ${activo ? 'opcionTemaActiva' : ''}`}
                onClick={() => {
                  cambiarTema(tema.id)
                  setAbierto(false)
                }}
              >
                {personalizado ? (
                  <span
                    className="muestraTema"
                    style={estiloMuestraPersonalizada(personalizado)}
                    aria-hidden="true"
                  />
                ) : (
                  <span className="muestraTema" data-tema={tema.id} aria-hidden="true" />
                )}
                <span className="nombreOpcionTema">{tema.nombre}</span>
                {activo && <Check size={14} aria-hidden="true" />}
              </button>
            )
            if (!personalizado) {
              return (
                <li key={tema.id} role="none">
                  {botonPrincipal}
                </li>
              )
            }
            return (
              <li key={tema.id} role="none" className="filaOpcionTema">
                {botonPrincipal}
                <span className="accionesOpcionTema">
                  <button
                    type="button"
                    className="botonAccionTema"
                    onClick={() => abrirEditar(personalizado)}
                    aria-label={`Editar tema ${personalizado.nombre}`}
                    title="Editar tema"
                  >
                    <Pencil size={13} aria-hidden="true" />
                  </button>
                  <button
                    type="button"
                    className="botonAccionTema"
                    onClick={() => abrirExportar(personalizado)}
                    aria-label={`Exportar tema ${personalizado.nombre}`}
                    title="Exportar tema"
                  >
                    <Download size={13} aria-hidden="true" />
                  </button>
                  <button
                    type="button"
                    className="botonAccionTema botonAccionTemaPeligro"
                    onClick={() => confirmarEliminar(personalizado)}
                    aria-label={`Eliminar tema ${personalizado.nombre}`}
                    title="Eliminar tema"
                  >
                    <Trash2 size={13} aria-hidden="true" />
                  </button>
                </span>
              </li>
            )
          })}
          {PERMITIR_CREAR_E_IMPORTAR_TEMAS && (
            <>
              <li role="separator" className="separadorTemas" aria-hidden="true" />
              <li role="none" className="accionesMenuTemas">
                <button type="button" className="accionMenuTema" onClick={abrirCrear}>
                  <Plus size={13} aria-hidden="true" />
                  <span>Nuevo</span>
                </button>
                <button type="button" className="accionMenuTema" onClick={abrirImportar}>
                  <Upload size={13} aria-hidden="true" />
                  <span>Importar</span>
                </button>
              </li>
            </>
          )}
        </ul>
      )}
      {PERMITIR_CREAR_E_IMPORTAR_TEMAS && dialogo?.tipo === 'crear' && (
        <DialogoTemaPersonalizado
          datosIniciales={dialogo.datos}
          esEdicion={false}
          onCerrar={() => setDialogo(null)}
        />
      )}
      {dialogo?.tipo === 'editar' && (
        <DialogoTemaPersonalizado
          datosIniciales={dialogo.datos}
          esEdicion
          onCerrar={() => setDialogo(null)}
        />
      )}
      {PERMITIR_CREAR_E_IMPORTAR_TEMAS && dialogo?.tipo === 'importar' && (
        <DialogoImportarTema onCerrar={() => setDialogo(null)} />
      )}
      {dialogo?.tipo === 'exportar' && (
        <DialogoExportarTema tema={dialogo.tema} onCerrar={() => setDialogo(null)} />
      )}
    </div>
  )
}
