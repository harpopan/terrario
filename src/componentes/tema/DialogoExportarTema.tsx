import { useEffect, useId, useMemo, useRef, useState } from 'react'
import { Copy } from 'lucide-react'
import type { TemaPersonalizado } from '../../tipos/tema'
import { serializarTema } from '../../utilidades/temasPersonalizados'

interface PropiedadesDialogoExportarTema {
  tema: TemaPersonalizado
  onCerrar: () => void
}

/** Diálogo para exportar un tema personalizado como JSON. */
export function DialogoExportarTema({ tema, onCerrar }: PropiedadesDialogoExportarTema) {
  const dialogoRef = useRef<HTMLDialogElement>(null)
  const idTitulo = useId()
  const [estadoCopia, setEstadoCopia] = useState<'inicial' | 'copiado' | 'error'>('inicial')
  const texto = useMemo(() => serializarTema(tema), [tema])

  useEffect(() => {
    const dialogo = dialogoRef.current
    if (dialogo && !dialogo.open) {
      dialogo.showModal()
    }
  }, [])

  const copiar = async () => {
    try {
      await navigator.clipboard.writeText(texto)
      setEstadoCopia('copiado')
    } catch {
      setEstadoCopia('error')
    }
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
      <div className="formularioDialogo">
        <h2 id={idTitulo} className="tituloDialogo">
          Exportar tema «{tema.nombre}»
        </h2>
        <div className="cuerpoDialogo">
          <label className="etiquetaDialogo" htmlFor={`${idTitulo}-json`}>
            JSON del tema
          </label>
          <textarea
            id={`${idTitulo}-json`}
            className="areaTextoJson"
            value={texto}
            readOnly
            spellCheck={false}
            onFocus={(evento) => evento.currentTarget.select()}
          />
          <p className="ayudaDialogo">
            Copia el JSON para guardarlo o pegarlo en «Importar tema» de otra instalación.
          </p>
          {estadoCopia === 'copiado' && (
            <p className="ayudaDialogo" role="status">
              JSON copiado al portapapeles.
            </p>
          )}
          {estadoCopia === 'error' && (
            <p className="mensajeErrorDialogo" role="alert">
              No se pudo copiar. Selecciona el texto y cópialo a mano.
            </p>
          )}
        </div>
        <div className="accionesDialogo">
          <button type="button" className="botonDialogo" onClick={onCerrar}>
            Cerrar
          </button>
          <button
            type="button"
            className="botonDialogo botonDialogoPrincipal"
            onClick={() => void copiar()}
          >
            <Copy size={13} aria-hidden="true" />
            <span>Copiar JSON</span>
          </button>
        </div>
      </div>
    </dialog>
  )
}
