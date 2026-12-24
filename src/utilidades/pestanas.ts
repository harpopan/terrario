import type {
  IdentificadorHerramienta,
  PestanaDados,
  PestanaVisualizador,
} from '../tipos/visualizador'
import { CONFIGURACION_DADOS_POR_DEFECTO } from './dados'

export const NOMBRE_HERRAMIENTA_DADOS = 'Dados'

/** Clave estable de una herramienta dentro de una tarjeta. */
export function claveDePestanaHerramienta(herramienta: IdentificadorHerramienta): string {
  return `herramienta:${herramienta}`
}

/** Clave de una pestaña: la ruta si es un archivo o la clave de la herramienta. */
export function claveDePestana(pestana: PestanaVisualizador): string {
  return pestana.tipo === 'archivo' ? pestana.ruta : claveDePestanaHerramienta(pestana.herramienta)
}

/** Nombre visible de una pestaña. */
export function nombreDePestana(pestana: PestanaVisualizador): string {
  return pestana.tipo === 'archivo' ? pestana.nombre : NOMBRE_HERRAMIENTA_DADOS
}

/** Crea una pestaña de dados con su configuración por defecto. */
function crearPestanaDados(): PestanaDados {
  return {
    tipo: 'herramienta',
    herramienta: 'dados',
    configuracion: { ...CONFIGURACION_DADOS_POR_DEFECTO },
    ultimoResultado: null,
  }
}

const CREADORES_DE_PESTANA: Record<IdentificadorHerramienta, () => PestanaDados> = {
  dados: crearPestanaDados,
}

/** Crea la pestaña de la herramienta indicada con su configuración por defecto. */
export function crearPestanaHerramienta(herramienta: IdentificadorHerramienta): PestanaDados {
  return CREADORES_DE_PESTANA[herramienta]()
}
