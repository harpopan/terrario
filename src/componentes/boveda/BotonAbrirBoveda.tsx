import { FolderOpen } from 'lucide-react'
import { usarEstadoBoveda } from '../../estado/estadoBoveda'

/** Botón de la cabecera para elegir y abrir una bóveda. */
export function BotonAbrirBoveda() {
  const abrirBoveda = usarEstadoBoveda((estado) => estado.abrirBoveda)
  const cargando = usarEstadoBoveda((estado) => estado.cargando)

  return (
    <button
      type="button"
      className="botonAbrirBoveda"
      onClick={() => void abrirBoveda()}
      disabled={cargando}
      title="Elegir una carpeta como bóveda"
    >
      <FolderOpen size={16} aria-hidden="true" />
      <span>{cargando ? 'Abriendo…' : 'Abrir bóveda'}</span>
    </button>
  )
}
