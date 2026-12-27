import type { TipoDeContenido } from './formatosDeArchivo'
import type { EscenaIsla } from './geometriaIsla'

export interface ColorRgb {
  r: number
  g: number
  b: number
  a: number
}

export interface PaletaIsla {
  fondo: ColorRgb
  agua: ColorRgb
  aguaClara: ColorRgb
  costa: ColorRgb
  hierba: ColorRgb
  roca: ColorRgb
  tronco: ColorRgb
  resaltado: ColorRgb
  colorPorTipo: Record<TipoDeContenido, ColorRgb>
}

export interface ColoresArbol {
  copa: string[]
  tronco: string[]
  copaResaltada: string[]
  troncoResaltado: string[]
}

export interface ColoresEscena {
  terreno: string[]
  arboles: ColoresArbol[]
}

function limitarCanal(valor: number): number {
  return Math.max(0, Math.min(255, Math.round(valor)))
}

function limitarUnidad(valor: number): number {
  return Math.max(0, Math.min(1, valor))
}

/** Convierte un color a una cadena CSS `rgb()` o `rgba()`. */
export function rgbACss(color: ColorRgb): string {
  const r = limitarCanal(color.r)
  const g = limitarCanal(color.g)
  const b = limitarCanal(color.b)
  const a = limitarUnidad(color.a)
  return a >= 1 ? `rgb(${r}, ${g}, ${b})` : `rgba(${r}, ${g}, ${b}, ${a.toFixed(3)})`
}

function parsearHex(valor: string): ColorRgb | null {
  const coincidencia = /^#([0-9a-f]{3,4}|[0-9a-f]{6}|[0-9a-f]{8})$/i.exec(valor)
  if (!coincidencia) {
    return null
  }
  let hex = coincidencia[1]
  if (hex.length <= 4) {
    hex = hex
      .split('')
      .map((caracter) => caracter + caracter)
      .join('')
  }
  const rojo = parseInt(hex.slice(0, 2), 16)
  const verde = parseInt(hex.slice(2, 4), 16)
  const azul = parseInt(hex.slice(4, 6), 16)
  const alfa = hex.length === 8 ? parseInt(hex.slice(6, 8), 16) / 255 : 1
  return { r: rojo, g: verde, b: azul, a: alfa }
}

function parsearRgbFuncional(valor: string): ColorRgb | null {
  const coincidencia = /^rgba?\(\s*([^)]+)\)$/i.exec(valor)
  if (!coincidencia) {
    return null
  }
  const partes = coincidencia[1].split(/[\s,/]+/).filter((parte) => parte.length > 0)
  if (partes.length < 3) {
    return null
  }
  const canales = partes.slice(0, 3).map((parte) => Number.parseFloat(parte))
  if (canales.some((canal) => Number.isNaN(canal))) {
    return null
  }
  const alfa = partes.length >= 4 ? Number.parseFloat(partes[3]) : 1
  return {
    r: canales[0],
    g: canales[1],
    b: canales[2],
    a: Number.isNaN(alfa) ? 1 : alfa,
  }
}

let contextoDeColor: CanvasRenderingContext2D | null | undefined

/** Resuelve colores CSS complejos (por ejemplo, `hsl()`) dibujándolos en un lienzo mínimo. */
function resolverColorConLienzo(valor: string): ColorRgb | null {
  if (typeof document === 'undefined') {
    return null
  }
  if (contextoDeColor === undefined) {
    const lienzo = document.createElement('canvas')
    lienzo.width = 1
    lienzo.height = 1
    contextoDeColor = lienzo.getContext('2d', { willReadFrequently: true })
  }
  if (!contextoDeColor) {
    return null
  }
  try {
    contextoDeColor.clearRect(0, 0, 1, 1)
    contextoDeColor.fillStyle = '#000000'
    contextoDeColor.fillStyle = valor
    contextoDeColor.fillRect(0, 0, 1, 1)
    const datos = contextoDeColor.getImageData(0, 0, 1, 1).data
    return { r: datos[0], g: datos[1], b: datos[2], a: datos[3] / 255 }
  } catch {
    return null
  }
}

function parsearColor(valor: string): ColorRgb {
  const limpio = valor.trim()
  return (
    parsearHex(limpio) ??
    parsearRgbFuncional(limpio) ??
    resolverColorConLienzo(limpio) ?? { r: 128, g: 128, b: 128, a: 1 }
  )
}

/** Mezcla dos colores: proporción 0 devuelve `a` y proporción 1 devuelve `b`. */
export function mezclarColores(a: ColorRgb, b: ColorRgb, proporcion: number): ColorRgb {
  const valor = limitarUnidad(proporcion)
  return {
    r: a.r + (b.r - a.r) * valor,
    g: a.g + (b.g - a.g) * valor,
    b: a.b + (b.b - a.b) * valor,
    a: a.a + (b.a - a.a) * valor,
  }
}

export function aclararColor(color: ColorRgb, cantidad: number): ColorRgb {
  return mezclarColores(color, { r: 255, g: 255, b: 255, a: color.a }, cantidad)
}

export function oscurecerColor(color: ColorRgb, cantidad: number): ColorRgb {
  return mezclarColores(color, { r: 0, g: 0, b: 0, a: color.a }, cantidad)
}

export function aplicarBrillo(color: ColorRgb, factor: number): ColorRgb {
  return {
    r: limitarCanal(color.r * factor),
    g: limitarCanal(color.g * factor),
    b: limitarCanal(color.b * factor),
    a: color.a,
  }
}

function leerToken(estilos: CSSStyleDeclaration, nombre: string): ColorRgb {
  const valor = estilos.getPropertyValue(nombre).trim()
  return valor ? parsearColor(valor) : { r: 128, g: 128, b: 128, a: 1 }
}

/** Lee los tokens del tema activo y deriva la paleta de la isla (sin colores literales de tema). */
export function leerPaletaIsla(): PaletaIsla {
  const estilos = window.getComputedStyle(document.documentElement)
  const fondo = leerToken(estilos, '--color-fondo-principal')
  const fondoElevado = leerToken(estilos, '--color-fondo-elevado')
  const textoPrincipal = leerToken(estilos, '--color-texto-principal')
  const textoSecundario = leerToken(estilos, '--color-texto-secundario')
  const acento = leerToken(estilos, '--color-acento')
  const info = leerToken(estilos, '--color-info')
  const exito = leerToken(estilos, '--color-exito')
  const aviso = leerToken(estilos, '--color-aviso')
  const error = leerToken(estilos, '--color-error')

  return {
    fondo,
    agua: mezclarColores(info, fondo, 0.55),
    aguaClara: mezclarColores(info, fondo, 0.25),
    costa: mezclarColores(aviso, fondoElevado, 0.35),
    hierba: mezclarColores(acento, exito, 0.35),
    roca: mezclarColores(textoSecundario, aviso, 0.3),
    tronco: oscurecerColor(mezclarColores(acento, textoSecundario, 0.45), 0.35),
    resaltado: aclararColor(textoPrincipal, 0.25),
    colorPorTipo: {
      markdown: acento,
      texto: textoSecundario,
      imagen: info,
      html: aviso,
      csv: exito,
      pdf: error,
      hojaDeCalculo: exito,
      desconocido: textoSecundario,
    },
  }
}

function colorTerrenoPorAltura(alturaRelativa: number, paleta: PaletaIsla): ColorRgb {
  if (alturaRelativa <= 0.28) {
    return mezclarColores(paleta.costa, paleta.hierba, alturaRelativa / 0.28)
  }
  if (alturaRelativa <= 0.72) {
    return mezclarColores(paleta.hierba, paleta.roca, (alturaRelativa - 0.28) / 0.44)
  }
  return paleta.roca
}

/** Precalcula el color final de cada cara (con su luz) para la paleta del tema activo. */
export function construirColoresEscena(escena: EscenaIsla, paleta: PaletaIsla): ColoresEscena {
  const terreno = escena.terreno.caras.map((cara) =>
    rgbACss(aplicarBrillo(colorTerrenoPorAltura(cara.alturaRelativa, paleta), cara.sombra)),
  )

  const arboles = escena.arboles.map((arbol) => {
    const colorCopa = paleta.colorPorTipo[arbol.archivo.tipo]
    const colorCopaResaltada = aclararColor(colorCopa, 0.35)
    const colorTroncoResaltado = aclararColor(paleta.tronco, 0.25)
    return {
      copa: arbol.carasCopa.map((cara) => rgbACss(aplicarBrillo(colorCopa, cara.sombra))),
      tronco: arbol.carasTronco.map((cara) => rgbACss(aplicarBrillo(paleta.tronco, cara.sombra))),
      copaResaltada: arbol.carasCopa.map((cara) =>
        rgbACss(aplicarBrillo(colorCopaResaltada, cara.sombra)),
      ),
      troncoResaltado: arbol.carasTronco.map((cara) =>
        rgbACss(aplicarBrillo(colorTroncoResaltado, cara.sombra)),
      ),
    }
  })

  return { terreno, arboles }
}
