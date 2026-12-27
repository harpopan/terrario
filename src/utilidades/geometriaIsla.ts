import type { ArchivoIsla, IslaContenidos } from './islaDeContenidos'
import {
  ALTURA_AGUA_ISLA,
  ALTURA_MAXIMA_ISLA,
  RADIO_ISLA,
  aleatorioDesdeSemilla,
  alturaTerreno,
} from './ruidoIsla'

export interface Vector3 {
  x: number
  y: number
  z: number
}

export interface CamaraIsla {
  /** Giro de la cámara alrededor de la isla, en radianes. */
  angulo: number
  /** Inclinación de la cámara sobre la horizontal, en radianes. */
  inclinacion: number
  /** Escala de acercamiento. */
  zoom: number
  /** Desplazamiento de la vista en píxeles. */
  desplazamientoX: number
  desplazamientoY: number
}

export interface ProyeccionCamara {
  ancho: number
  alto: number
  focal: number
  zoom: number
  desplazamientoX: number
  desplazamientoY: number
  cosAngulo: number
  sinAngulo: number
  cosInclinacion: number
  sinInclinacion: number
  distancia: number
}

export interface PuntoProyectado {
  x: number
  y: number
  profundidad: number
}

export const LADO_REJILLA_ISLA = 36
export const RADIO_AGUA_ISLA = 2.8
export const RADIO_AGUA_ORILLA_ISLA = 1.32
export const VELOCIDAD_ROTACION_ISLA = 0.14
export const DISTANCIA_CAMARA_ISLA = 4.4
export const CAMPO_VISION_ISLA = (42 * Math.PI) / 180
export const LIMITES_CAMARA_ISLA = {
  zoomMin: 0.55,
  zoomMax: 3.2,
  inclinacionMin: 0.26,
  inclinacionMax: 1.2,
}

/** Cámara inicial de la isla: vista ligeramente inclinada y centrada. */
export function crearCamaraInicial(): CamaraIsla {
  return {
    angulo: 0.6,
    inclinacion: 0.62,
    zoom: 1,
    desplazamientoX: 0,
    desplazamientoY: 0,
  }
}

export function limitar(valor: number, minimo: number, maximo: number): number {
  return Math.max(minimo, Math.min(maximo, valor))
}

function restar(a: Vector3, b: Vector3): Vector3 {
  return { x: a.x - b.x, y: a.y - b.y, z: a.z - b.z }
}

function productoEscalar(a: Vector3, b: Vector3): number {
  return a.x * b.x + a.y * b.y + a.z * b.z
}

function productoCruzado(a: Vector3, b: Vector3): Vector3 {
  return {
    x: a.y * b.z - a.z * b.y,
    y: a.z * b.x - a.x * b.z,
    z: a.x * b.y - a.y * b.x,
  }
}

function normalizarVector(vector: Vector3): Vector3 {
  const longitud = Math.hypot(vector.x, vector.y, vector.z)
  if (longitud === 0) {
    return { x: 0, y: 1, z: 0 }
  }
  return { x: vector.x / longitud, y: vector.y / longitud, z: vector.z / longitud }
}

const LUZ_ISLA = normalizarVector({ x: -0.5, y: 1, z: 0.35 })
const REFERENCIA_VERTICAL: Vector3 = { x: 0, y: 1, z: 0 }

/** Brillo de una cara plana según su normal y la luz direccional. */
function calcularSombra(normal: Vector3): number {
  return limitar(0.62 + 0.5 * Math.max(0, productoEscalar(normal, LUZ_ISLA)), 0, 1.3)
}

/** Normal de una cara orientada hacia la referencia indicada. */
function normalConReferencia(a: Vector3, b: Vector3, c: Vector3, referencia: Vector3): Vector3 {
  const normal = normalizarVector(productoCruzado(restar(b, a), restar(c, a)))
  if (productoEscalar(normal, referencia) < 0) {
    return { x: -normal.x, y: -normal.y, z: -normal.z }
  }
  return normal
}

/** Crea la proyección en perspectiva para el tamaño del lienzo y la cámara actual. */
export function crearProyeccion(ancho: number, alto: number, camara: CamaraIsla): ProyeccionCamara {
  const focal = Math.min(ancho, alto) / 2 / Math.tan(CAMPO_VISION_ISLA / 2)
  return {
    ancho,
    alto,
    focal,
    zoom: camara.zoom,
    desplazamientoX: camara.desplazamientoX,
    desplazamientoY: camara.desplazamientoY,
    cosAngulo: Math.cos(camara.angulo),
    sinAngulo: Math.sin(camara.angulo),
    cosInclinacion: Math.cos(camara.inclinacion),
    sinInclinacion: Math.sin(camara.inclinacion),
    distancia: DISTANCIA_CAMARA_ISLA,
  }
}

/** Proyecta un punto del mundo a píxeles del lienzo, con su profundidad de cámara. */
export function proyectarPunto(punto: Vector3, proyeccion: ProyeccionCamara): PuntoProyectado {
  const xGirado = punto.x * proyeccion.cosAngulo - punto.z * proyeccion.sinAngulo
  const zGirado = punto.x * proyeccion.sinAngulo + punto.z * proyeccion.cosAngulo
  const profundidad = Math.max(
    0.1,
    proyeccion.distancia -
      punto.y * proyeccion.sinInclinacion -
      zGirado * proyeccion.cosInclinacion,
  )
  const yCamara = punto.y * proyeccion.cosInclinacion - zGirado * proyeccion.sinInclinacion
  const escala = (proyeccion.focal * proyeccion.zoom) / profundidad
  return {
    x: proyeccion.ancho / 2 + proyeccion.desplazamientoX + xGirado * escala,
    y: proyeccion.alto / 2 + proyeccion.desplazamientoY - yCamara * escala,
    profundidad,
  }
}

export interface CaraTerreno {
  a: number
  b: number
  c: number
  sombra: number
  alturaRelativa: number
}

export interface MallaTerreno {
  vertices: Vector3[]
  caras: CaraTerreno[]
}

export interface CaraArbol {
  a: number
  b: number
  c: number
  sombra: number
}

export interface ArbolEscena {
  archivo: ArchivoIsla
  vertices: Vector3[]
  carasCopa: CaraArbol[]
  carasTronco: CaraArbol[]
  centroCopa: Vector3
  radioCopa: number
}

export interface ZonaEtiquetaEscena {
  id: string
  ancla: Vector3
}

export interface EscenaIsla {
  terreno: MallaTerreno
  arboles: ArbolEscena[]
  zonas: ZonaEtiquetaEscena[]
  agua: {
    exterior: Vector3[]
    orilla: Vector3[]
  }
}

/** Rejilla low-poly recortada en círculo, con una altura por altura del terreno. */
function construirTerreno(semilla: number): MallaTerreno {
  const lado = LADO_REJILLA_ISLA
  const vertices: Vector3[] = []
  for (let fila = 0; fila < lado; fila += 1) {
    const z = ((fila / (lado - 1)) * 2 - 1) * RADIO_ISLA
    for (let columna = 0; columna < lado; columna += 1) {
      const x = ((columna / (lado - 1)) * 2 - 1) * RADIO_ISLA
      vertices.push({ x, y: alturaTerreno(x, z, semilla), z })
    }
  }

  const caras: CaraTerreno[] = []
  const agregarCara = (a: number, b: number, c: number) => {
    const puntoA = vertices[a]
    const puntoB = vertices[b]
    const puntoC = vertices[c]
    const centroX = (puntoA.x + puntoB.x + puntoC.x) / 3
    const centroZ = (puntoA.z + puntoB.z + puntoC.z) / 3
    if (Math.hypot(centroX, centroZ) > RADIO_ISLA) {
      return
    }
    const normal = normalConReferencia(puntoA, puntoB, puntoC, REFERENCIA_VERTICAL)
    const alturaMedia = (puntoA.y + puntoB.y + puntoC.y) / 3
    const alturaRelativa = limitar((alturaMedia - ALTURA_AGUA_ISLA) / ALTURA_MAXIMA_ISLA, 0, 1)
    caras.push({ a, b, c, sombra: calcularSombra(normal), alturaRelativa })
  }

  for (let fila = 0; fila < lado - 1; fila += 1) {
    for (let columna = 0; columna < lado - 1; columna += 1) {
      const a = fila * lado + columna
      const b = a + 1
      const c = a + lado
      const d = c + 1
      agregarCara(a, c, b)
      agregarCara(b, c, d)
    }
  }

  return { vertices, caras }
}

/** Crea una cara de árbol con su sombra; la orientación se decide con la referencia. */
function crearCaraArbol(
  vertices: Vector3[],
  a: number,
  b: number,
  c: number,
  obtenerReferencia: (centro: Vector3) => Vector3,
): CaraArbol {
  const puntoA = vertices[a]
  const puntoB = vertices[b]
  const puntoC = vertices[c]
  const centro: Vector3 = {
    x: (puntoA.x + puntoB.x + puntoC.x) / 3,
    y: (puntoA.y + puntoB.y + puntoC.y) / 3,
    z: (puntoA.z + puntoB.z + puntoC.z) / 3,
  }
  const normal = normalConReferencia(puntoA, puntoB, puntoC, obtenerReferencia(centro))
  return { a, b, c, sombra: calcularSombra(normal) }
}

/** Construye un árbol low-poly: tronco de prisma cuadrado y copa de octaedro irregular. */
function construirArbol(archivo: ArchivoIsla): ArbolEscena {
  const alturaTotal = archivo.tamano
  const orientacion = aleatorioDesdeSemilla((archivo.semilla ^ 0x9e3779b9) >>> 0) * Math.PI * 2
  const alturaTronco = alturaTotal * 0.36
  const radioCopa = alturaTotal * 0.3
  const radioCopaVertical = alturaTotal * 0.36
  const centroCopa: Vector3 = {
    x: archivo.posicion.x,
    y: archivo.posicion.y + alturaTotal * 0.68,
    z: archivo.posicion.z,
  }

  const vertices: Vector3[] = []
  const cima: Vector3 = {
    x: centroCopa.x,
    y: centroCopa.y + radioCopaVertical,
    z: centroCopa.z,
  }
  const fondo: Vector3 = {
    x: centroCopa.x,
    y: centroCopa.y - radioCopaVertical * 0.8,
    z: centroCopa.z,
  }
  vertices.push(cima, fondo)

  // Cuatro vértices en el ecuador de la copa, con radios alternos para dar variedad.
  for (let indice = 0; indice < 4; indice += 1) {
    const angulo = orientacion + (indice * Math.PI) / 2
    const radio = radioCopa * (indice % 2 === 0 ? 1 : 0.88)
    vertices.push({
      x: centroCopa.x + Math.cos(angulo) * radio,
      y: centroCopa.y,
      z: centroCopa.z + Math.sin(angulo) * radio,
    })
  }

  const carasCopa: CaraArbol[] = []
  for (let indice = 0; indice < 4; indice += 1) {
    const actual = 2 + indice
    const siguiente = 2 + ((indice + 1) % 4)
    carasCopa.push(
      crearCaraArbol(vertices, 0, actual, siguiente, (centro) => restar(centro, centroCopa)),
    )
    carasCopa.push(
      crearCaraArbol(vertices, 1, siguiente, actual, (centro) => restar(centro, centroCopa)),
    )
  }

  // Tronco: prisma de cuatro lados desde el terreno hasta el interior de la copa.
  const anchoTronco = Math.max(0.012, alturaTotal * 0.075)
  const baseY = archivo.posicion.y - 0.01
  const topeY = archivo.posicion.y + alturaTronco + radioCopaVertical * 0.15
  const inicioTronco = vertices.length
  for (let indice = 0; indice < 4; indice += 1) {
    const angulo = orientacion + Math.PI / 4 + (indice * Math.PI) / 2
    const x = archivo.posicion.x + Math.cos(angulo) * anchoTronco
    const z = archivo.posicion.z + Math.sin(angulo) * anchoTronco
    vertices.push({ x, y: baseY, z })
  }
  const inicioTope = vertices.length
  for (let indice = 0; indice < 4; indice += 1) {
    const angulo = orientacion + Math.PI / 4 + (indice * Math.PI) / 2
    const x = archivo.posicion.x + Math.cos(angulo) * anchoTronco
    const z = archivo.posicion.z + Math.sin(angulo) * anchoTronco
    vertices.push({ x, y: topeY, z })
  }

  const referenciaTronco = (centro: Vector3): Vector3 => ({
    x: centro.x - archivo.posicion.x,
    y: 0,
    z: centro.z - archivo.posicion.z,
  })
  const carasTronco: CaraArbol[] = []
  for (let indice = 0; indice < 4; indice += 1) {
    const siguiente = (indice + 1) % 4
    const baseActual = inicioTronco + indice
    const baseSiguiente = inicioTronco + siguiente
    const topeActual = inicioTope + indice
    const topeSiguiente = inicioTope + siguiente
    carasTronco.push(
      crearCaraArbol(vertices, baseActual, baseSiguiente, topeActual, referenciaTronco),
    )
    carasTronco.push(
      crearCaraArbol(vertices, baseSiguiente, topeSiguiente, topeActual, referenciaTronco),
    )
  }

  return { archivo, vertices, carasCopa, carasTronco, centroCopa, radioCopa }
}

function crearAnilloAgua(radio: number, segmentos: number): Vector3[] {
  const puntos: Vector3[] = []
  for (let indice = 0; indice < segmentos; indice += 1) {
    const angulo = (indice / segmentos) * Math.PI * 2
    puntos.push({
      x: Math.cos(angulo) * radio,
      y: ALTURA_AGUA_ISLA,
      z: Math.sin(angulo) * radio,
    })
  }
  return puntos
}

/** Construye la geometría completa de la isla: terreno, agua, árboles y anclas de zonas. */
export function construirEscenaIsla(isla: IslaContenidos): EscenaIsla {
  return {
    terreno: construirTerreno(isla.semilla),
    arboles: isla.archivos.map(construirArbol),
    zonas: isla.zonas.map((zona) => ({ id: zona.id, ancla: zona.anclaEtiqueta })),
    agua: {
      exterior: crearAnilloAgua(RADIO_AGUA_ISLA, 56),
      orilla: crearAnilloAgua(RADIO_AGUA_ORILLA_ISLA, 48),
    },
  }
}
