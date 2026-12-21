import type { NodoDelArbol } from '../tipos/boveda'

/** Devuelve el nombre visible de una bóveda a partir de su ruta absoluta. */
export function obtenerNombreBoveda(rutaBoveda: string): string {
  const partes = rutaBoveda.split(/[\\/]/).filter((parte) => parte.length > 0)
  return partes[partes.length - 1] ?? rutaBoveda
}

/** Cuenta los archivos (no carpetas) de un árbol. */
export function contarArchivos(arbol: NodoDelArbol[]): number {
  return arbol.reduce((total, nodo) => total + (nodo.esCarpeta ? contarArchivos(nodo.hijos) : 1), 0)
}

/** Cuenta las carpetas de un árbol. */
export function contarCarpetas(arbol: NodoDelArbol[]): number {
  return arbol.reduce(
    (total, nodo) => total + (nodo.esCarpeta ? 1 + contarCarpetas(nodo.hijos) : 0),
    0,
  )
}

/** Quita acentos y mayúsculas para comparar nombres de forma flexible. */
function normalizarTexto(texto: string): string {
  return texto
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
}

/**
 * Filtra el árbol por nombre (sin distinguir mayúsculas ni acentos).
 * Conserva las carpetas que contienen resultados y muestra completas
 * las carpetas cuyo propio nombre coincide con el filtro.
 */
export function filtrarArbol(arbol: NodoDelArbol[], filtro: string): NodoDelArbol[] {
  const termino = normalizarTexto(filtro.trim())
  if (!termino) {
    return arbol
  }

  const resultado: NodoDelArbol[] = []
  for (const nodo of arbol) {
    if (normalizarTexto(nodo.nombre).includes(termino)) {
      resultado.push(nodo)
      continue
    }
    if (nodo.esCarpeta) {
      const hijosFiltrados = filtrarArbol(nodo.hijos, filtro)
      if (hijosFiltrados.length > 0) {
        resultado.push({ ...nodo, hijos: hijosFiltrados })
      }
    }
  }
  return resultado
}
