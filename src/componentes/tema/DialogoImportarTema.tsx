import { useEffect, useId, useRef, useState, type FormEvent } from 'react'
import { usarEstadoTemas } from '../../estado/estadoTemas'

/** Diálogo para importar un tema personalizado desde JSON. */
export function DialogoImportarTema({ onCerrar }: { onCerrar: () => void }) {
  const dialogoRef = useRef<HTMLDialogElement>(null)
  const idTitulo = useId()
  const importarTemaPersonalizado = usarEstadoTemas((estado) => estado.importarTemaPersonalizado)
  const cambiarTema = usarEstadoTemas((estado) => estado.cambiarTema)
  const [texto, setTexto] = useState('')
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    const dialogo = dialogoRef.current
    if (dialogo && !dialogo.open) {
      dialogo.showModal()
    }
  }, [])

  const manejarEnvio = (evento: FormEvent) => {
    evento.preventDefault()
    const resultado = importarTemaPersonalizado(texto)
    if (!resultado.ok || !resultado.id) {
      setError(resultado.error ?? 'No se pudo importar el tema')
      return
    }
    cambiarTema(resultado.id)
    onCerrar()
  }

  return (
    <dialog
      ref={dialogoRef}
      className="dialogoGestion dialogoTema"
      aria-labelledby={idTitulo}
      onCancel={(evento) => {
        evento.preventDefault()
        onCerrar()
      }}
    >
      <form className="formularioDialogo" onSubmit={manejarEnvio}>
        <h2 id={idTitulo} className="tituloDialogo">
          Importar tema
        </h2>
        <div className="cuerpoDialogo">
          <label className="etiquetaDialogo" htmlFor={`${idTitulo}-json`}>
            JSON del tema
          </label>
          <textarea
            id={`${idTitulo}-json`}
            className="areaTextoJson"
            value={texto}
            onChange={(evento) => setTexto(evento.target.value)}
            placeholder='{"version": 1, "nombre": "Mi tema", "modo": "oscuro", "tokens": {…}}'
            spellCheck={false}
            autoFocus
          />
          <p className="ayudaDialogo">
            Pega el JSON exportado de un tema (versión 1). Se validará antes de añadirlo.
          </p>
        </div>
        {error && (
          <p className="mensajeErrorDialogo" role="alert">
            {error}
          </p>
        )}
        <div className="accionesDialogo">
          <button type="button" className="botonDialogo" onClick={onCerrar}>
            Cancelar
          </button>
          <button
            type="submit"
            className="botonDialogo botonDialogoPrincipal"
            disabled={texto.trim().length === 0}
          >
            Importar
          </button>
        </div>
      </form>
    </dialog>
  )
}
