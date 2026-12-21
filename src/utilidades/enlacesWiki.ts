import type { NodoDelArbol } from '../tipos/boveda'

/** Prefijo de URL interno que marca un enlace wiki ya convertido a Markdown. */
export const PREFIJO_ENLACE_WIKI = 'terrario-wiki:'

const PATRON_ENLACE_WIKI = /\[\[([^[\]\n]+)\]\]/g

/** Quita acentos y mayúsculas para comparar nombres de forma flexible. */
function normalizarTexto(texto: string): string {
  return texto
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
}

/** Quita la extensión del nombre de un archivo si tiene. */
function sinExtension(nombre: string): string {
  const punto = nombre.lastIndexOf('.')
  return punto > 0 ? nombre.slice(0, punto) : nombre
}

/** Quita la extensión del último segmento de una ruta relativa con barras `/`. */
function sinExtensionDeRuta(ruta: string): string {
  const barra = ruta.lastIndexOf('/')
  const carpeta = barra >= 0 ? ruta.slice(0, barra + 1) : ''
  const nombre = barra >= 0 ? ruta.slice(barra + 1) : ruta
  return carpeta + sinExtension(nombre)
}

function recorrerArchivos(arbol: NodoDelArbol[], resultado: NodoDelArbol[]): void {
  for (const nodo of arbol) {
    if (nodo.esCarpeta) {
      recorrerArchivos(nodo.hijos, resultado)
    } else {
      resultado.push(nodo)
    }
  }
}

/**
 * Busca el archivo de la bóveda al que apunta un enlace wiki.
 * Acepta `nota`, `nota.md`, `carpeta/nota` y variantes con `#sección` (se ignora la sección).
 * No distingue mayúsculas ni acentos.
 */
export function resolverEnlaceWiki(destino: string, arbol: NodoDelArbol[]): NodoDelArbol | null {
  const nota = destino.trim().replace(/\\/g, '/').split('#')[0].trim()
  if (!nota) {
    return null
  }

  const objetivo = normalizarTexto(nota)
  const tieneExtension = /\.[a-z0-9]+$/i.test(nota)
  const archivos: NodoDelArbol[] = []
  recorrerArchivos(arbol, archivos)

  // Primero se prueba la ruta relativa completa (para destinos con carpeta).
  const porRuta = archivos.find((archivo) => {
    const rutaComparable = tieneExtension ? archivo.ruta : sinExtensionDeRuta(archivo.ruta)
    return normalizarTexto(rutaComparable) === objetivo
  })
  if (porRuta) {
    return porRuta
  }

  // Después se prueba solo por nombre de archivo.
  const porNombre = archivos.find((archivo) => {
    const nombreComparable = tieneExtension ? archivo.nombre : sinExtension(archivo.nombre)
    return normalizarTexto(nombreComparable) === objetivo
  })
  return porNombre ?? null
}

function escaparEtiquetaMarkdown(etiqueta: string): string {
  return etiqueta.replace(/[[\]]/g, (caracter) => `\\${caracter}`)
}

function convertirEnlacesDeTexto(texto: string): string {
  return texto.replace(PATRON_ENLACE_WIKI, (_coincidencia, contenido: string) => {
    const separadorAlias = contenido.indexOf('|')
    const destinoConSeccion = separadorAlias >= 0 ? contenido.slice(0, separadorAlias) : contenido
    const alias = separadorAlias >= 0 ? contenido.slice(separadorAlias + 1).trim() : ''

    const destino = destinoConSeccion.trim()
    const etiqueta = alias || destino
    return `[${escaparEtiquetaMarkdown(etiqueta)}](${PREFIJO_ENLACE_WIKI}${encodeURIComponent(destino)})`
  })
}

function convertirLinea(linea: string): string {
  // Los tramos entre comillas invertidas son código en línea: no se tocan.
  const partes = linea.split('`')
  return partes
    .map((parte, indice) => (indice % 2 === 0 ? convertirEnlacesDeTexto(parte) : parte))
    .join('`')
}

/**
 * Convierte los enlaces wiki `[[destino]]` y `[[destino|texto]]` de un Markdown
 * en enlaces estándar con el prefijo interno, para que ReactMarkdown los renderice.
 * Respeta los bloques y tramos de código.
 */
export function convertirEnlacesWikiAMarkdown(texto: string): string {
  let dentroDeBloqueDeCodigo = false
  return texto
    .split('\n')
    .map((linea) => {
      if (/^\s*(```|~~~)/.test(linea)) {
        dentroDeBloqueDeCodigo = !dentroDeBloqueDeCodigo
        return linea
      }
      if (dentroDeBloqueDeCodigo) {
        return linea
      }
      return convertirLinea(linea)
    })
    .join('\n')
}
