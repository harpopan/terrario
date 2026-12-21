import type { ContenidoAbierto } from '../../../tipos/visualizador'
import { VisorTexto } from './VisorTexto'

/** Muestra una nota Markdown renderizada (con tablas y checkboxes de GFM). */
export function VisorMarkdown({ contenido }: { contenido: ContenidoAbierto }) {
  return <VisorTexto contenido={contenido} esMarkdown />
}
