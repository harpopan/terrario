import type { NodoDelArbol } from '../tipos/boveda'
import { obtenerTipoDeContenido, type TipoDeContenido } from './formatosDeArchivo'
import type { Vector3 } from './geometriaIsla'
import { RADIO_ISLA, aleatorioDesdeSemilla, alturaTerreno, hashDeterminista } from './ruidoIsla'

/** Límite de árboles dibujados en la isla; el resto se conserva en la lista accesible. */
export const MAXIMO_ARCHIVOS_EN_ISLA = 500

/** Archivo de la bóveda representado como un árbol en la isla. */
export interface ArchivoIsla {
  ruta: string
  nombre: string
  tipo: TipoDeContenido
  /** Identificador de la zona a la que pertenece. */
  zona: string
  /** Posición del pie del árbol en el mundo. */
  posicion: Vector3
  /** Altura total del árbol. */
  tamano: number
  /** Semilla determinista derivada de la ruta. */
  semilla: number
}

/** Zona de la isla: una carpeta de primer nivel o la raíz de la bóveda. */
export interface ZonaIsla {
  id: string
  nombre: string
  /** Ruta de la carpeta, o `null` para la zona central de la raíz. */
  ruta: string | null
  anguloInicial: number
  anguloFinal: number
  numeroArchivos: number
  archivos: ArchivoIsla[]
  /** Punto del mundo donde se coloca la etiqueta HTML de la zona. */
  anclaEtiqueta: Vector3
}

/** Modelo completo de la isla construido a partir del árbol de la bóveda. */
export interface IslaContenidos {
  semilla: number
  zonas: ZonaIsla[]
  /** Archivos que se dibujan en la isla (hasta el límite). */
  archivos: ArchivoIsla[]
  totalArchivos: number
  archivosOmitidos: number
  radioCentral: number
}

interface ArchivoRecogido {
  ruta: string
  nombre: string
  /** Subcarpeta dentro de la carpeta de primer nivel; cadena vacía si está en su raíz. */
  grupo: string
}

const RADIO_CENTRAL_MINIMO = 0.2
const RADIO_CENTRAL_MAXIMO = 0.42
const RADIO_CENTRAL_SIN_CARPETAS = 0.86
const MARGEN_INTERIOR_ZONAS = 0.055
const RADIO_EXTERIOR_ARCHIVOS = RADIO_ISLA * 0.9
const SEPARACION_APROXIMADA_ARCHIVOS = 0.085
const ANGULO_INICIAL = -Math.PI / 2
const ANGULO_AUREO = Math.PI * (3 - Math.sqrt(5))
const TAMANO_MINIMO = 0.13
const VARIACION_TAMANO = 0.09
const ID_ZONA_RAIZ = 'raiz'

function compararTexto(a: string, b: string): number {
  if (a < b) {
    return -1
  }
  if (a > b) {
    return 1
  }
  return 0
}

function compararArchivosRecogidos(a: ArchivoRecogido, b: ArchivoRecogido): number {
  return compararTexto(a.ruta, b.ruta)
}

function radioCentralPara(numeroArchivosRaiz: number, hayCarpetas: boolean): number {
  if (!hayCarpetas) {
    return RADIO_CENTRAL_SIN_CARPETAS
  }
  return Math.min(
    RADIO_CENTRAL_MAXIMO,
    RADIO_CENTRAL_MINIMO + 0.035 * Math.sqrt(numeroArchivosRaiz),
  )
}

/** Recoge los archivos de una carpeta de primer nivel y agrupa por subcarpeta. */
function recogerArchivosDeCarpeta(
  nodos: NodoDelArbol[],
  rutaCarpetaRaiz: string,
  salida: ArchivoRecogido[],
): void {
  const prefijo = `${rutaCarpetaRaiz}/`
  for (const nodo of nodos) {
    if (nodo.esCarpeta) {
      recogerArchivosDeCarpeta(nodo.hijos, rutaCarpetaRaiz, salida)
      continue
    }
    const resto = nodo.ruta.startsWith(prefijo) ? nodo.ruta.slice(prefijo.length) : nodo.ruta
    const separador = resto.lastIndexOf('/')
    const grupo = separador >= 0 ? resto.slice(0, separador) : ''
    salida.push({ ruta: nodo.ruta, nombre: nodo.nombre, grupo })
  }
}

function crearArchivo(
  recogido: ArchivoRecogido,
  zonaId: string,
  x: number,
  z: number,
  semillaIsla: number,
): ArchivoIsla {
  const semilla = hashDeterminista(recogido.ruta)
  const variacion = aleatorioDesdeSemilla(hashDeterminista(`${recogido.ruta}:tamano`))
  return {
    ruta: recogido.ruta,
    nombre: recogido.nombre,
    tipo: obtenerTipoDeContenido(recogido.ruta),
    zona: zonaId,
    posicion: { x, y: alturaTerreno(x, z, semillaIsla), z },
    tamano: TAMANO_MINIMO + VARIACION_TAMANO * variacion,
    semilla,
  }
}

function colocarArchivosRaiz(
  archivos: ArchivoRecogido[],
  semillaIsla: number,
  radioCentral: number,
): ArchivoIsla[] {
  const ordenados = [...archivos].sort(compararArchivosRecogidos)
  const radioMaximo = radioCentral * 0.84
  const total = Math.max(1, ordenados.length)
  return ordenados.map((archivo, indice) => {
    const semillaPosicion = hashDeterminista(`${archivo.ruta}:posicion`)
    const angulo = indice * ANGULO_AUREO + (aleatorioDesdeSemilla(semillaPosicion) - 0.5) * 0.4
    const radio = radioMaximo * Math.sqrt((indice + 0.45) / total)
    return crearArchivo(
      archivo,
      ID_ZONA_RAIZ,
      Math.cos(angulo) * radio,
      Math.sin(angulo) * radio,
      semillaIsla,
    )
  })
}

function colocarArchivosDeCarpeta(
  zona: ZonaIsla,
  archivos: ArchivoRecogido[],
  semillaIsla: number,
  radioInterior: number,
  radioExterior: number,
): ArchivoIsla[] {
  if (archivos.length === 0) {
    return []
  }

  const grupos = new Map<string, ArchivoRecogido[]>()
  for (const archivo of archivos) {
    const lista = grupos.get(archivo.grupo)
    if (lista) {
      lista.push(archivo)
    } else {
      grupos.set(archivo.grupo, [archivo])
    }
  }
  const claves = [...grupos.keys()].sort(compararTexto)
  const pesoTotal = claves.reduce(
    (total, clave) => total + Math.max(1, grupos.get(clave)?.length ?? 0),
    0,
  )

  const amplitudZona = zona.anguloFinal - zona.anguloInicial
  // Pequeño margen en los bordes para que se vean claros entre zonas.
  const margen = Math.min(0.06, amplitudZona * 0.06)
  const inicioUtil = zona.anguloInicial + margen
  const finUtil = zona.anguloFinal - margen
  let cursor = inicioUtil
  const resultado: ArchivoIsla[] = []

  for (const clave of claves) {
    const archivosGrupo = grupos.get(clave) ?? []
    const peso = Math.max(1, archivosGrupo.length)
    const amplitudGrupo = (finUtil - inicioUtil) * (peso / Math.max(1, pesoTotal))
    const inicioGrupo = cursor
    const finGrupo = cursor + amplitudGrupo
    cursor = finGrupo

    const radioMedio = (radioInterior + radioExterior) / 2
    const capacidadPorAnillo = Math.max(
      1,
      Math.floor((amplitudGrupo * radioMedio) / SEPARACION_APROXIMADA_ARCHIVOS),
    )
    const anillos = Math.max(1, Math.ceil(archivosGrupo.length / capacidadPorAnillo))
    const anchoAnillo = (radioExterior - radioInterior) / anillos

    archivosGrupo.forEach((archivo, indice) => {
      const indiceAnillo = Math.floor(indice / capacidadPorAnillo)
      const posicionEnAnillo = indice % capacidadPorAnillo
      const inicioAnillo = indiceAnillo * capacidadPorAnillo
      const totalEnAnillo = Math.min(capacidadPorAnillo, archivosGrupo.length - inicioAnillo)

      const semillaPosicion = hashDeterminista(`${archivo.ruta}:posicion`)
      const ruidoAngulo = aleatorioDesdeSemilla(semillaPosicion)
      const ruidoRadio = aleatorioDesdeSemilla((semillaPosicion ^ 0x85ebca6b) >>> 0)
      const pasoAngulo = (finGrupo - inicioGrupo) / Math.max(1, totalEnAnillo)
      const angulo =
        inicioGrupo + (posicionEnAnillo + 0.5 + (ruidoAngulo - 0.5) * 0.45) * pasoAngulo
      const radio = radioInterior + anchoAnillo * (indiceAnillo + 0.5 + (ruidoRadio - 0.5) * 0.45)

      resultado.push(
        crearArchivo(
          archivo,
          zona.id,
          Math.cos(angulo) * radio,
          Math.sin(angulo) * radio,
          semillaIsla,
        ),
      )
    })
  }

  resultado.sort((a, b) => compararTexto(a.ruta, b.ruta))
  return resultado
}

/** Construye el modelo de la isla: zonas por carpeta, archivos como árboles y etiquetas. */
export function construirIslaDeContenidos(arbol: NodoDelArbol[]): IslaContenidos {
  const archivosRaiz: ArchivoRecogido[] = []
  for (const nodo of arbol) {
    if (!nodo.esCarpeta) {
      archivosRaiz.push({ ruta: nodo.ruta, nombre: nodo.nombre, grupo: '' })
    }
  }
  archivosRaiz.sort(compararArchivosRecogidos)

  const carpetas = arbol.filter((nodo) => nodo.esCarpeta)
  const archivosPorCarpeta = carpetas.map((carpeta) => {
    const archivos: ArchivoRecogido[] = []
    recogerArchivosDeCarpeta(carpeta.hijos, carpeta.ruta, archivos)
    archivos.sort(compararArchivosRecogidos)
    return { carpeta, archivos }
  })

  // La semilla depende solo del contenido del árbol: la misma bóveda produce la misma isla.
  const elementosParaSemilla = [
    ...archivosRaiz.map((archivo) => archivo.ruta),
    ...archivosPorCarpeta.flatMap((grupo) => grupo.archivos.map((archivo) => archivo.ruta)),
    ...carpetas.map((carpeta) => carpeta.ruta),
  ].sort(compararTexto)
  const semilla = hashDeterminista(elementosParaSemilla.join('|'))

  const hayCarpetas = carpetas.length > 0
  const radioCentral = radioCentralPara(archivosRaiz.length, hayCarpetas)
  const radioInteriorZonas = radioCentral + MARGEN_INTERIOR_ZONAS
  const zonas: ZonaIsla[] = []

  if (archivosRaiz.length > 0) {
    const archivosColocados = colocarArchivosRaiz(archivosRaiz, semilla, radioCentral)
    zonas.push({
      id: ID_ZONA_RAIZ,
      nombre: 'Raíz',
      ruta: null,
      anguloInicial: 0,
      anguloFinal: Math.PI * 2,
      numeroArchivos: archivosColocados.length,
      archivos: archivosColocados,
      anclaEtiqueta: { x: 0, y: alturaTerreno(0, 0, semilla) + 0.25, z: 0 },
    })
  }

  const pesoTotal = archivosPorCarpeta.reduce(
    (total, grupo) => total + Math.max(1, grupo.archivos.length),
    0,
  )
  let cursor = ANGULO_INICIAL
  for (const { carpeta, archivos } of archivosPorCarpeta) {
    const peso = Math.max(1, archivos.length)
    const amplitud = (Math.PI * 2 * peso) / Math.max(1, pesoTotal)
    const anguloInicial = cursor
    const anguloFinal = cursor + amplitud
    cursor = anguloFinal

    const zonaParcial: ZonaIsla = {
      id: `carpeta:${carpeta.ruta}`,
      nombre: carpeta.nombre,
      ruta: carpeta.ruta,
      anguloInicial,
      anguloFinal,
      numeroArchivos: archivos.length,
      archivos: [],
      anclaEtiqueta: { x: 0, y: 0, z: 0 },
    }
    const archivosColocados = colocarArchivosDeCarpeta(
      zonaParcial,
      archivos,
      semilla,
      radioInteriorZonas,
      RADIO_EXTERIOR_ARCHIVOS,
    )

    const anguloMedio = (anguloInicial + anguloFinal) / 2
    const radioAncla = (radioInteriorZonas + RADIO_EXTERIOR_ARCHIVOS) / 2
    const anclaX = Math.cos(anguloMedio) * radioAncla
    const anclaZ = Math.sin(anguloMedio) * radioAncla
    zonas.push({
      ...zonaParcial,
      archivos: archivosColocados,
      anclaEtiqueta: {
        x: anclaX,
        y: alturaTerreno(anclaX, anclaZ, semilla) + 0.2,
        z: anclaZ,
      },
    })
  }

  const todosLosArchivos = zonas.flatMap((zona) => zona.archivos)
  const archivos = todosLosArchivos.slice(0, MAXIMO_ARCHIVOS_EN_ISLA)
  return {
    semilla,
    zonas,
    archivos,
    totalArchivos: todosLosArchivos.length,
    archivosOmitidos: Math.max(0, todosLosArchivos.length - archivos.length),
    radioCentral,
  }
}
