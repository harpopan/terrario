/** Modo de color de un tema: decide cómo se pintan los controles nativos. */
export type ModoTema = 'claro' | 'oscuro'

/** Identificadores de los temas disponibles en Terrario. */
export type NombreTema = 'oscuro' | 'claro' | 'vivero' | 'nautilus' | 'akkoro' | 'samjoko'

/** Definición de un tema que la interfaz puede mostrar y aplicar. */
export interface DefinicionTema {
  id: NombreTema
  /** Nombre legible que se muestra a la persona usuaria. */
  nombre: string
  /** Modo de color del tema (claro u oscuro). */
  modo: ModoTema
}
