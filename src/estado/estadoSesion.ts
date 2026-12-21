import type { NodoDelArbol } from '../tipos/boveda'
import type { SesionGuardada } from '../tipos/sesion'
import type {
  ContenidoAbierto,
  IdentificadorDistribucion,
  TarjetaVisualizador,
} from '../tipos/visualizador'
import { usarEstadoBoveda } from './estadoBoveda'
import { usarEstadoVisualizador } from './estadoVisualizador'
import { leerArbolDeBoveda } from '../utilidades/comandosDeBoveda'
import { DISTRIBUCIONES, obtenerNumeroDeTarjetas } from '../utilidades/distribuciones'
import { mensajeDeError } from '../utilidades/mensajesDeError'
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

function esContenidoValido(valor: unknown): valor is ContenidoAbierto {
  return esObjeto(valor) && typeof valor.ruta === 'string' && typeof valor.nombre === 'string'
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
    const pestanasValidas = pestanasBrutas.filter(esContenidoValido)
    if (pestanasValidas.length !== pestanasBrutas.length) {
      return null
    }
    const pestanas = pestanasValidas.filter(
      (pestana, posicion, lista) =>
        lista.findIndex((otra) => otra.ruta === pestana.ruta) === posicion,
    )
    const rutaActiva = bruta.pestanaActiva
    const pestanaActiva =
      typeof rutaActiva === 'string' && pestanas.some((pestana) => pestana.ruta === rutaActiva)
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

/** Descarta las pestañas cuyo archivo ya no existe en la bóveda. */
function filtrarTarjetasPorRutas(
  tarjetas: TarjetaVisualizador[],
  rutasValidas: Set<string>,
): TarjetaVisualizador[] {
  return tarjetas.map((tarjeta) => {
    const pestanas = tarjeta.pestanas.filter((pestana) => rutasValidas.has(pestana.ruta))
    const rutaActiva = tarjeta.pestanaActiva
    const pestanaActiva =
      rutaActiva && pestanas.some((pestana) => pestana.ruta === rutaActiva)
        ? rutaActiva
        : (pestanas[0]?.ruta ?? null)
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
