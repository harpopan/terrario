/** Distribuciones disponibles para la rejilla del visualizador. */
export type IdentificadorDistribucion =
  'tresColumnas' | 'cuatroTarjetas' | 'cuatroColumnas' | 'seisTarjetas'

/** Archivo abierto en una tarjeta del visualizador. */
export interface ContenidoAbierto {
  /** Ruta relativa a la raíz de la bóveda, con barras `/`. */
  ruta: string
  /** Nombre visible del archivo. */
  nombre: string
}

/** Herramientas de sesión que se pueden abrir como pestaña. */
export type IdentificadorHerramienta = 'dados'

/** Tipos de dado disponibles. */
export type TipoDado = 4 | 6 | 8 | 10 | 12 | 20 | 100

/** Configuración de una tirada de dados. */
export interface ConfiguracionDados {
  tipoDado: TipoDado
  /** Número de dados, de 1 a 20. */
  cantidad: number
  /** Suma fija a la tirada, de −99 a +99. */
  modificador: number
}

/** Resultado de una tirada con su desglose. */
export interface ResultadoTirada {
  tipoDado: TipoDado
  cantidad: number
  modificador: number
  /** Valor de cada dado, en orden. */
  dados: number[]
  total: number
}

/** Pestaña con un archivo de la bóveda. */
export interface PestanaArchivo extends ContenidoAbierto {
  tipo: 'archivo'
}

/** Pestaña de herramienta de sesión. De momento solo hay dados. */
export interface PestanaDados {
  tipo: 'herramienta'
  herramienta: 'dados'
  configuracion: ConfiguracionDados
  ultimoResultado: ResultadoTirada | null
}

/** Pestaña de una tarjeta: un archivo de la bóveda o una herramienta de sesión. */
export type PestanaVisualizador = PestanaArchivo | PestanaDados

/** Tarjeta del visualizador: un espacio con una o varias pestañas. */
export interface TarjetaVisualizador {
  /** Identificador único y estable de la tarjeta. */
  id: string
  /** Pestañas abiertas (archivos y herramientas). */
  pestanas: PestanaVisualizador[]
  /** Clave de la pestaña visible (ruta de archivo o clave de herramienta), o `null`. */
  pestanaActiva: string | null
}

/** Datos que viajan al arrastrar un archivo desde la barra lateral. */
export interface DatosArrastreArchivo {
  tipo: 'archivo'
  contenido: ContenidoAbierto
}

/** Datos que viajan al arrastrar una pestaña entre tarjetas. */
export interface DatosArrastrePestana {
  tipo: 'pestana'
  idTarjeta: string
  /** Clave de la pestaña que se mueve. */
  clave: string
  /** Nombre visible para la vista de arrastre. */
  nombre: string
}

/** Datos que viajan al arrastrar una herramienta desde la barra lateral. */
export interface DatosArrastreHerramienta {
  tipo: 'herramienta'
  herramienta: IdentificadorHerramienta
}

export type DatosArrastre = DatosArrastreArchivo | DatosArrastrePestana | DatosArrastreHerramienta

/** Datos que identifican una tarjeta como destino de arrastre. */
export interface DatosDestinoTarjeta {
  tipo: 'tarjeta'
  idTarjeta: string
}
