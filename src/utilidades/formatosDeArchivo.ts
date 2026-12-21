/** Tipo de visor que se usa para un archivo según su extensión. */
export type TipoDeContenido =
  'markdown' | 'texto' | 'imagen' | 'html' | 'csv' | 'pdf' | 'hojaDeCalculo' | 'desconocido'

export const EXTENSIONES_DE_MARKDOWN = ['md', 'markdown']
export const EXTENSIONES_DE_TEXTO = ['txt']
export const EXTENSIONES_DE_IMAGEN = ['jpg', 'jpeg', 'png', 'gif', 'webp', 'bmp', 'svg', 'avif']
export const EXTENSIONES_DE_HTML = ['html', 'htm']
export const EXTENSIONES_DE_CSV = ['csv']
export const EXTENSIONES_DE_PDF = ['pdf']
export const EXTENSIONES_DE_HOJA_DE_CALCULO = ['xlsx', 'xls']

/** Devuelve la extensión en minúsculas (sin el punto), o cadena vacía si no hay. */
export function obtenerExtension(ruta: string): string {
  const nombre = ruta.split(/[\\/]/).pop() ?? ruta
  const punto = nombre.lastIndexOf('.')
  return punto > 0 ? nombre.slice(punto + 1).toLowerCase() : ''
}

/** Indica qué visor corresponde a un archivo según su extensión. */
export function obtenerTipoDeContenido(ruta: string): TipoDeContenido {
  const extension = obtenerExtension(ruta)
  if (EXTENSIONES_DE_MARKDOWN.includes(extension)) {
    return 'markdown'
  }
  if (EXTENSIONES_DE_TEXTO.includes(extension)) {
    return 'texto'
  }
  if (EXTENSIONES_DE_IMAGEN.includes(extension)) {
    return 'imagen'
  }
  if (EXTENSIONES_DE_HTML.includes(extension)) {
    return 'html'
  }
  if (EXTENSIONES_DE_CSV.includes(extension)) {
    return 'csv'
  }
  if (EXTENSIONES_DE_PDF.includes(extension)) {
    return 'pdf'
  }
  if (EXTENSIONES_DE_HOJA_DE_CALCULO.includes(extension)) {
    return 'hojaDeCalculo'
  }
  return 'desconocido'
}
