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

/** Tarjeta del visualizador: un espacio con una o varias pestañas de contenido. */
export interface TarjetaVisualizador {
  /** Identificador único y estable de la tarjeta. */
  id: string
  /** Contenidos abiertos como pestañas. */
  pestanas: ContenidoAbierto[]
  /** Ruta de la pestaña visible, o `null` si no hay ninguna. */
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
  contenido: ContenidoAbierto
}

export type DatosArrastre = DatosArrastreArchivo | DatosArrastrePestana

/** Datos que identifican una tarjeta como destino de arrastre. */
export interface DatosDestinoTarjeta {
  tipo: 'tarjeta'
  idTarjeta: string
}
