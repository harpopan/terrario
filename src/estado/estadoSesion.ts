import type { NodoDelArbol } from '../tipos/boveda'
import type { SesionGuardada } from '../tipos/sesion'
import type {
  ConfiguracionDados,
  IdentificadorDistribucion,
  PestanaVisualizador,
  ResultadoTirada,
  TarjetaVisualizador,
} from '../tipos/visualizador'
import { usarEstadoBoveda } from './estadoBoveda'
import { usarEstadoVisualizador } from './estadoVisualizador'
import { leerArbolDeBoveda } from '../utilidades/comandosDeBoveda'
import { DISTRIBUCIONES, obtenerNumeroDeTarjetas } from '../utilidades/distribuciones'
import {
  CANTIDAD_DADOS_MAXIMA,
  CANTIDAD_DADOS_MINIMA,
  MODIFICADOR_MAXIMO,
  MODIFICADOR_MINIMO,
  esTipoDadoValido,
} from '../utilidades/dados'
import { mensajeDeError } from '../utilidades/mensajesDeError'
import { claveDePestana } from '../utilidades/pestanas'
import {
  borrarDeAlmacenamientoLocal,
  guardarEnAlmacenamientoLocal,
  leerDeAlmacenamientoLocal,
} from '../utilidades/persistencia'

const CLAVE_SESION = 'terrario:sesion'
const VERSION_SESION = 1

let suscripcionIniciada = false
let ultimaSesionGuardada: string | null = null

function esObjeto(valor: unknown): valor is Record<string, unknown> {
  return typeof valor === 'object' && valor !== null
}

function esDistribucionValida(valor: unknown): valor is IdentificadorDistribucion {
  return DISTRIBUCIONES.some((distribucion) => distribucion.id === valor)
}

function esEnteroEnRango(valor: unknown, minimo: number, maximo: number): valor is number {
  return typeof valor === 'number' && Number.isInteger(valor) && valor >= minimo && valor <= maximo
}

function normalizarConfiguracionDados(valor: unknown): ConfiguracionDados | null {
  if (!esObjeto(valor) || !esTipoDadoValido(valor.tipoDado)) {
    return null
  }
  if (
    !esEnteroEnRango(valor.cantidad, CANTIDAD_DADOS_MINIMA, CANTIDAD_DADOS_MAXIMA) ||
    !esEnteroEnRango(valor.modificador, MODIFICADOR_MINIMO, MODIFICADOR_MAXIMO)
  ) {
    return null
  }
  return {
    tipoDado: valor.tipoDado,
    cantidad: valor.cantidad,
    modificador: valor.modificador,
  }
}

function esResultadoValido(valor: unknown): valor is ResultadoTirada {
  if (!esObjeto(valor) || !esTipoDadoValido(valor.tipoDado)) {
    return false
  }
  if (
    typeof valor.cantidad !== 'number' ||
    typeof valor.modificador !== 'number' ||
    typeof valor.total !== 'number' ||
    !Array.isArray(valor.dados)
  ) {
    return false
  }
  return valor.dados.every((dado: unknown) => typeof dado === 'number')
}

/** Valida una pestaña guardada: archivo de la bóveda o herramienta de sesión. */
function normalizarPestana(valor: unknown): PestanaVisualizador | null {
  if (!esObjeto(valor)) {
    return null
  }
  if (valor.tipo === 'herramienta') {
    if (valor.herramienta !== 'dados') {
      return null
    }
    const configuracion = normalizarConfiguracionDados(valor.configuracion)
    if (!configuracion) {
      return null
    }
    const resultadoBruto = valor.ultimoResultado
    let ultimoResultado: ResultadoTirada | null = null
    if (resultadoBruto !== null) {
      if (!esResultadoValido(resultadoBruto)) {
        return null
      }
      ultimoResultado = resultadoBruto
    }
    return {
      tipo: 'herramienta',
      herramienta: 'dados',
      configuracion,
      ultimoResultado,
    }
  }
  // Las sesiones anteriores no guardan `tipo` en las pestañas de archivo.
  if (valor.tipo !== undefined && valor.tipo !== 'archivo') {
    return null
  }
  if (typeof valor.ruta !== 'string' || typeof valor.nombre !== 'string') {
    return null
  }
  return { tipo: 'archivo', ruta: valor.ruta, nombre: valor.nombre }
}

/** Comprueba y normaliza las tarjetas guardadas. Devuelve `null` si no son válidas. */
function normalizarTarjetas(
  valor: unknown,
  distribucion: IdentificadorDistribucion,
): TarjetaVisualizador[] | null {
  if (!Array.isArray(valor)) {
    return null
  }
  const cantidad = obtenerNumeroDeTarjetas(distribucion)
  if (valor.length !== cantidad) {
    return null
  }

  const tarjetas: TarjetaVisualizador[] = []
  for (let indice = 0; indice < cantidad; indice += 1) {
    const bruta: unknown = valor[indice]
    if (!esObjeto(bruta) || !Array.isArray(bruta.pestanas)) {
      return null
    }
    const pestanasBrutas: unknown[] = bruta.pestanas
    const pestanasValidas: PestanaVisualizador[] = []
    for (const pestanaBruta of pestanasBrutas) {
      const pestana = normalizarPestana(pestanaBruta)
      if (!pestana) {
        return null
      }
      pestanasValidas.push(pestana)
    }
    const pestanas = pestanasValidas.filter(
      (pestana, posicion, lista) =>
        lista.findIndex((otra) => claveDePestana(otra) === claveDePestana(pestana)) === posicion,
    )
    const rutaActiva = bruta.pestanaActiva
    const pestanaActiva =
      typeof rutaActiva === 'string' &&
      pestanas.some((pestana) => claveDePestana(pestana) === rutaActiva)
        ? rutaActiva
        : null
    tarjetas.push({ id: `tarjeta-${indice}`, pestanas, pestanaActiva })
  }
  return tarjetas
}

function leerSesionGuardada(): SesionGuardada | null {
  const valor = leerDeAlmacenamientoLocal(CLAVE_SESION)
  if (!esObjeto(valor) || valor.version !== VERSION_SESION) {
    return null
  }
  if (typeof valor.rutaBoveda !== 'string' || valor.rutaBoveda.length === 0) {
    return null
  }
  if (!esDistribucionValida(valor.distribucion)) {
    return null
  }
  const tarjetas = normalizarTarjetas(valor.tarjetas, valor.distribucion)
  if (!tarjetas) {
    return null
  }
  const idGuardado = valor.tarjetaActivaId
  const tarjetaActivaId =
    typeof idGuardado === 'string' && tarjetas.some((tarjeta) => tarjeta.id === idGuardado)
      ? idGuardado
      : tarjetas[0].id

  return {
    version: VERSION_SESION,
    rutaBoveda: valor.rutaBoveda,
    distribucion: valor.distribucion,
    tarjetas,
    tarjetaActivaId,
  }
}

function recolectarRutasDeArchivos(arbol: NodoDelArbol[], rutas = new Set<string>()): Set<string> {
  for (const nodo of arbol) {
    if (nodo.esCarpeta) {
      recolectarRutasDeArchivos(nodo.hijos, rutas)
    } else {
      rutas.add(nodo.ruta)
    }
  }
  return rutas
}

/** Descarta las pestañas de archivos que ya no existen en la bóveda; las herramientas se conservan. */
function filtrarTarjetasPorRutas(
  tarjetas: TarjetaVisualizador[],
  rutasValidas: Set<string>,
): TarjetaVisualizador[] {
  return tarjetas.map((tarjeta) => {
    const pestanas = tarjeta.pestanas.filter(
      (pestana) => pestana.tipo === 'herramienta' || rutasValidas.has(pestana.ruta),
    )
    const rutaActiva = tarjeta.pestanaActiva
    const pestanaActiva =
      rutaActiva && pestanas.some((pestana) => claveDePestana(pestana) === rutaActiva)
        ? rutaActiva
        : pestanas[0]
          ? claveDePestana(pestanas[0])
          : null
    return { ...tarjeta, pestanas, pestanaActiva }
  })
}

/**
 * Lee la última sesión guardada y la restaura: bóveda, distribución y pestañas.
 * Si la bóveda ya no está disponible, avisa sin borrar la sesión guardada.
 */
export async function restaurarUltimaSesion(): Promise<void> {
  const sesion = leerSesionGuardada()
  if (!sesion) {
    return
  }
  try {
    const arbol = await leerArbolDeBoveda(sesion.rutaBoveda)
    const tarjetas = filtrarTarjetasPorRutas(sesion.tarjetas, recolectarRutasDeArchivos(arbol))
    const tarjetaActivaId = tarjetas.some((tarjeta) => tarjeta.id === sesion.tarjetaActivaId)
      ? sesion.tarjetaActivaId
      : tarjetas[0].id

    usarEstadoBoveda.setState({
      rutaBoveda: sesion.rutaBoveda,
      arbol,
      filtro: '',
      cargando: false,
      error: null,
    })
    usarEstadoVisualizador.setState({
      distribucion: sesion.distribucion,
      tarjetas,
      tarjetaActivaId,
    })
  } catch (error) {
    usarEstadoBoveda.setState({
      error: `No se pudo restaurar la última sesión: ${mensajeDeError(error)}`,
    })
  }
}

/** Guarda la sesión actual si la bóveda o el visualizador han cambiado. */
function guardarSesionActual(): void {
  const boveda = usarEstadoBoveda.getState()
  if (!boveda.rutaBoveda) {
    if (ultimaSesionGuardada !== null) {
      ultimaSesionGuardada = null
      borrarDeAlmacenamientoLocal(CLAVE_SESION)
    }
    return
  }

  const visualizador = usarEstadoVisualizador.getState()
  const sesion: SesionGuardada = {
    version: VERSION_SESION,
    rutaBoveda: boveda.rutaBoveda,
    distribucion: visualizador.distribucion,
    tarjetas: visualizador.tarjetas,
    tarjetaActivaId: visualizador.tarjetaActivaId,
  }
  const serializada = JSON.stringify(sesion)
  if (serializada === ultimaSesionGuardada) {
    return
  }
  ultimaSesionGuardada = serializada
  guardarEnAlmacenamientoLocal(CLAVE_SESION, sesion)
}

/** Empieza a guardar la sesión cada vez que cambian la bóveda o el visualizador. */
export function iniciarPersistenciaDeSesion(): void {
  if (suscripcionIniciada) {
    return
  }
  suscripcionIniciada = true
  usarEstadoBoveda.subscribe(guardarSesionActual)
  usarEstadoVisualizador.subscribe(guardarSesionActual)
  guardarSesionActual()
}
