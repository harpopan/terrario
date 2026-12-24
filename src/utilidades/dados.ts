import type { ConfiguracionDados, ResultadoTirada, TipoDado } from '../tipos/visualizador'

/** Tipos de dado disponibles en la interfaz, de menor a mayor. */
export const TIPOS_DADO: TipoDado[] = [4, 6, 8, 10, 12, 20, 100]

export const CANTIDAD_DADOS_MINIMA = 1
export const CANTIDAD_DADOS_MAXIMA = 20
export const MODIFICADOR_MINIMO = -99
export const MODIFICADOR_MAXIMO = 99
export const TIPO_DADO_POR_DEFECTO: TipoDado = 20

export const CONFIGURACION_DADOS_POR_DEFECTO: ConfiguracionDados = {
  tipoDado: TIPO_DADO_POR_DEFECTO,
  cantidad: 1,
  modificador: 0,
}

/** Comprueba si un valor es un tipo de dado permitido. */
export function esTipoDadoValido(valor: unknown): valor is TipoDado {
  return TIPOS_DADO.includes(valor as TipoDado)
}

/** Redondea y deja un número entero dentro de los límites indicados. */
export function limitarEntero(valor: number, minimo: number, maximo: number): number {
  if (!Number.isFinite(valor)) {
    return minimo
  }
  return Math.min(maximo, Math.max(minimo, Math.round(valor)))
}

/** Lanza un dado de `caras` caras y devuelve un número de 1 a `caras`. */
function lanzarDado(caras: number): number {
  if (typeof crypto !== 'undefined' && typeof crypto.getRandomValues === 'function') {
    // Se descartan los valores que sobran para que todos los resultados tengan la misma probabilidad.
    const limite = Math.floor(2 ** 32 / caras) * caras
    const buffer = new Uint32Array(1)
    let valor: number
    do {
      crypto.getRandomValues(buffer)
      valor = buffer[0]
    } while (valor >= limite)
    return (valor % caras) + 1
  }
  return Math.floor(Math.random() * caras) + 1
}

/** Tira los dados con la configuración indicada y devuelve el desglose. */
export function tirarDados(configuracion: ConfiguracionDados): ResultadoTirada {
  const tipoDado = esTipoDadoValido(configuracion.tipoDado)
    ? configuracion.tipoDado
    : TIPO_DADO_POR_DEFECTO
  const cantidad = limitarEntero(
    configuracion.cantidad,
    CANTIDAD_DADOS_MINIMA,
    CANTIDAD_DADOS_MAXIMA,
  )
  const modificador = limitarEntero(
    configuracion.modificador,
    MODIFICADOR_MINIMO,
    MODIFICADOR_MAXIMO,
  )
  const dados = Array.from({ length: cantidad }, () => lanzarDado(tipoDado))
  const total = dados.reduce((suma, dado) => suma + dado, 0) + modificador
  return { tipoDado, cantidad, modificador, dados, total }
}

/** Texto del modificador con signo (por ejemplo, `+ 3` o `− 2`), o vacío si es cero. */
function textoModificador(modificador: number): string {
  if (modificador === 0) {
    return ''
  }
  return modificador > 0 ? `+ ${modificador}` : `− ${Math.abs(modificador)}`
}

/** Fórmula de la tirada (por ejemplo, `2d6 + 3`). */
export function formulaTirada(resultado: ResultadoTirada): string {
  const modificador = textoModificador(resultado.modificador)
  return `${resultado.cantidad}d${resultado.tipoDado}${modificador ? ` ${modificador}` : ''}`
}

/** Desglose de la tirada (por ejemplo, `4 + 5 + 3 = 12`). */
export function desgloseTirada(resultado: ResultadoTirada): string {
  const modificador = textoModificador(resultado.modificador)
  return `${resultado.dados.join(' + ')}${modificador ? ` ${modificador}` : ''} = ${resultado.total}`
}
