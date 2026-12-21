import type { NodoDeArbol } from '../tipos/boveda'

/** Devuelve el nombre visible de una bóveda a partir de su ruta absoluta. */
export function obtenerNombreBoveda(rutaBoveda: string): string {
  const partes = rutaBoveda.split(/[\\/]/).filter((parte) => parte.length > 0)
  return partes[partes.length - 1] ?? rutaBoveda
}

/** Cuenta los archivos (no carpetas) de un árbol. */
export function contarArchivos(arbol: NodoDeArbol[]): number {
  return arbol.reduce((total, nodo) => total + (nodo.esCarpeta ? contarArchivos(nodo.hijos) : 1), 0)
}

/** Cuenta las carpetas de un árbol. */
export function contarCarpetas(arbol: NodoDeArbol[]): number {
  return arbol.reduce(
    (total, nodo) => total + (nodo.esCarpeta ? 1 + contarCarpetas(nodo.hijos) : 0),
    0,
  )
}
