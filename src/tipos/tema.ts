/** Modo de color de un tema: decide cómo se pintan los controles nativos. */
export type ModoTema = 'claro' | 'oscuro'

/** Identificadores de los temas integrados en Terrario. */
export type NombreTema = 'oscuro' | 'claro' | 'vivero' | 'nautilus' | 'akkoro' | 'samjoko' | 'marea'

/** Identificador de cualquier tema: integrado o personalizado. */
export type IdentificadorTema = NombreTema | `personalizado-${string}`

/** Definición de un tema que la interfaz puede mostrar y aplicar. */
export interface DefinicionTema {
  id: IdentificadorTema
  /** Nombre legible que se muestra a la persona usuaria. */
  nombre: string
  /** Modo de color del tema (claro u oscuro). */
  modo: ModoTema
}

/** Tema creado por la persona usuaria: modo y valores de los tokens de interfaz. */
export interface TemaPersonalizado {
  id: `personalizado-${string}`
  nombre: string
  modo: ModoTema
  /** Valores de los tokens (nombre de variable CSS → valor). */
  tokens: Record<string, string>
}

/** Datos para crear o editar un tema personalizado (con `id` si ya existe). */
export interface DatosTemaPersonalizado {
  id?: IdentificadorTema
  nombre: string
  modo: ModoTema
  tokens: Record<string, string>
}

/** Datos de un tema personalizado ya validados (sin identificador). */
export interface DatosTemaValidados {
  nombre: string
  modo: ModoTema
  tokens: Record<string, string>
}

/** Resultado de importar un tema desde JSON. */
export interface ResultadoImportacionTema {
  ok: boolean
  id?: IdentificadorTema
  error?: string
}
