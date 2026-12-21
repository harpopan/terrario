/** Identificadores de los temas disponibles en Terrario. */
export type NombreTema = 'oscuro' | 'claro'

/** Definición de un tema que la interfaz puede mostrar y aplicar. */
export interface DefinicionTema {
  id: NombreTema
  /** Nombre legible que se muestra a la persona usuaria. */
  nombre: string
}
