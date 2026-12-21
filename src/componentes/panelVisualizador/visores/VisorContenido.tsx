import type { ContenidoAbierto } from '../../../tipos/visualizador'
import { obtenerTipoDeContenido } from '../../../utilidades/formatosDeArchivo'
import { VisorCsv } from './VisorCsv'
import { VisorHojaCalculo } from './VisorHojaCalculo'
import { VisorHtml } from './VisorHtml'
import { VisorImagen } from './VisorImagen'
import { VisorMarkdown } from './VisorMarkdown'
import { VisorPdf } from './VisorPdf'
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
  if (tipo === 'html') {
    return <VisorHtml key={contenido.ruta} contenido={contenido} />
  }
  if (tipo === 'csv') {
    return <VisorCsv key={contenido.ruta} contenido={contenido} />
  }
  if (tipo === 'pdf') {
    return <VisorPdf key={contenido.ruta} contenido={contenido} />
  }
  if (tipo === 'hojaDeCalculo') {
    return <VisorHojaCalculo key={contenido.ruta} contenido={contenido} />
  }

  return (
    <p className="mensajeVisor">
      Este formato todavía no se puede mostrar. De momento se admiten Markdown, texto, imágenes,
      HTML, CSV, PDF y hojas de cálculo Excel.
    </p>
  )
}
