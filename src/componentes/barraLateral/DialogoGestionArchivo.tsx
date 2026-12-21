import { useEffect, useId, useRef, useState, type FormEvent } from 'react'
import type { NodoDelArbol } from '../../tipos/boveda'
import { usarEstadoBoveda } from '../../estado/estadoBoveda'

/** Acción de gestión de archivos pendiente de confirmar en un diálogo. */
export type AccionGestionArchivo =
  | { tipo: 'crearNota'; rutaCarpeta: string | null }
  | { tipo: 'renombrar'; nodo: NodoDelArbol }
  | { tipo: 'borrar'; nodo: NodoDelArbol }

interface PropiedadesDialogoGestionArchivo {
  accion: AccionGestionArchivo
  onCerrar: () => void
}

function mensajeDeError(error: unknown): string {
  if (typeof error === 'string') {
    return error
  }
  if (error instanceof Error) {
    return error.message
  }
  return 'No se pudo completar la operación'
}

/** Diálogo para crear una nota, renombrar un elemento o confirmar su borrado. */
export function DialogoGestionArchivo({ accion, onCerrar }: PropiedadesDialogoGestionArchivo) {
  const dialogoRef = useRef<HTMLDialogElement>(null)
  const idTitulo = useId()
  const crearNotaEnCarpeta = usarEstadoBoveda((estado) => estado.crearNotaEnCarpeta)
  const renombrarNodo = usarEstadoBoveda((estado) => estado.renombrarNodo)
  const borrarNodo = usarEstadoBoveda((estado) => estado.borrarNodo)

  const [nombre, setNombre] = useState(accion.tipo === 'renombrar' ? accion.nodo.nombre : '')
  const [error, setError] = useState<string | null>(null)
  const [enviando, setEnviando] = useState(false)

  useEffect(() => {
    const dialogo = dialogoRef.current
    if (dialogo && !dialogo.open) {
      dialogo.showModal()
    }
  }, [])

  const esBorrado = accion.tipo === 'borrar'
  const titulo =
    accion.tipo === 'crearNota'
      ? 'Nueva nota'
      : accion.tipo === 'renombrar'
        ? 'Renombrar'
        : `Borrar «${accion.nodo.nombre}»`
  const etiquetaConfirmar =
    accion.tipo === 'crearNota' ? 'Crear' : accion.tipo === 'renombrar' ? 'Renombrar' : 'Borrar'

  const manejarEnvio = async (evento: FormEvent) => {
    evento.preventDefault()
    setError(null)
    setEnviando(true)
    try {
      if (accion.tipo === 'crearNota') {
        await crearNotaEnCarpeta(accion.rutaCarpeta, nombre)
      } else if (accion.tipo === 'renombrar') {
        await renombrarNodo(accion.nodo.ruta, nombre)
      } else {
        await borrarNodo(accion.nodo.ruta)
      }
      onCerrar()
    } catch (fallo) {
      setError(mensajeDeError(fallo))
    } finally {
      setEnviando(false)
    }
  }

  return (
    <dialog
      ref={dialogoRef}
      className="dialogoGestion"
      aria-labelledby={idTitulo}
      onCancel={(evento) => {
        evento.preventDefault()
        onCerrar()
      }}
    >
      <form className="formularioDialogo" onSubmit={(evento) => void manejarEnvio(evento)}>
        <h2 id={idTitulo} className="tituloDialogo">
          {titulo}
        </h2>

        {esBorrado && accion.tipo === 'borrar' ? (
          <div className="cuerpoDialogo">
            <p className="textoDialogo">¿Seguro que quieres borrar «{accion.nodo.nombre}»?</p>
            {accion.nodo.esCarpeta && (
              <p className="textoDialogo">
                Se borrarán también todos los archivos y carpetas que contiene.
              </p>
            )}
            <p className="textoDialogo textoAviso">Esta acción no se puede deshacer.</p>
          </div>
        ) : (
          <div className="cuerpoDialogo">
            <label className="etiquetaDialogo" htmlFor={`${idTitulo}-nombre`}>
              Nombre
            </label>
            <input
              id={`${idTitulo}-nombre`}
              type="text"
              className="entradaDialogo"
              value={nombre}
              onChange={(evento) => setNombre(evento.target.value)}
              autoFocus
              disabled={enviando}
            />
            {accion.tipo === 'crearNota' && (
              <p className="ayudaDialogo">Se añadirá la extensión .md si no la escribes.</p>
            )}
          </div>
        )}

        {error && (
          <p className="mensajeErrorDialogo" role="alert">
            {error}
          </p>
        )}

        <div className="accionesDialogo">
          <button type="button" className="botonDialogo" onClick={onCerrar} disabled={enviando}>
            Cancelar
          </button>
          <button
            type="submit"
            className={
              esBorrado ? 'botonDialogo botonDialogoPeligro' : 'botonDialogo botonDialogoPrincipal'
            }
            disabled={enviando || (!esBorrado && nombre.trim().length === 0)}
          >
            {etiquetaConfirmar}
          </button>
        </div>
      </form>
    </dialog>
  )
}
