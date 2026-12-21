import type { ContenidoAbierto } from '../../../tipos/visualizador'
import { obtenerTipoDeContenido } from '../../../utilidades/formatosDeArchivo'
import { VisorImagen } from './VisorImagen'
import { VisorMarkdown } from './VisorMarkdown'
import { VisorTexto } from './VisorTexto'

/** Elige el visor adecuado según la extensión del archivo abierto. */
export function VisorContenido({ contenido }: { contenido: ContenidoAbierto }) {
  const tipo = obtenerTipoDeContenido(contenido.ruta)

  if (tipo === 'markdown') {
    return <VisorMarkdown contenido={contenido} />
  }
  if (tipo === 'texto') {
    return <VisorTexto contenido={contenido} />
  }
  if (tipo === 'imagen') {
    return <VisorImagen contenido={contenido} />
  }

  return (
    <p className="mensajeVisor">
      Este formato todavía no se puede mostrar. De momento se admiten Markdown, texto e imágenes.
    </p>
  )
}
