/** Nodo del árbol de archivos de una bóveda (carpeta o archivo). */
export interface NodoDelArbol {
  /** Nombre visible del nodo (sin ruta). */
  nombre: string
  /** Ruta relativa a la raíz de la bóveda, con barras `/`. */
  ruta: string
  /** Indica si el nodo es una carpeta. */
  esCarpeta: boolean
  /** Nodos hijos. Vacío en archivos y en carpetas vacías. */
  hijos: NodoDelArbol[]
}
