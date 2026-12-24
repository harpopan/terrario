import { create } from 'zustand'
import type { SeccionAplicacion } from '../tipos/navegacion'
import { guardarEnAlmacenamientoLocal, leerDeAlmacenamientoLocal } from '../utilidades/persistencia'

const CLAVE_SECCION_GUARDADA = 'terrario:seccion'
const SECCION_POR_DEFECTO: SeccionAplicacion = 'visualizador'

function esSeccionAplicacion(valor: unknown): valor is SeccionAplicacion {
  return (
    valor === 'visualizador' ||
    valor === 'guiaDeUso' ||
    valor === 'animacionContenidos' ||
    valor === 'sobre'
  )
}

interface EstadoNavegacion {
  seccionActiva: SeccionAplicacion
  cambiarSeccion: (seccion: SeccionAplicacion) => void
}

/** Navegación entre las secciones de la aplicación (visualizador, guía, animación y sobre). */
export const usarEstadoNavegacion = create<EstadoNavegacion>((set) => ({
  seccionActiva: SECCION_POR_DEFECTO,
  cambiarSeccion: (seccion) => {
    guardarEnAlmacenamientoLocal(CLAVE_SECCION_GUARDADA, seccion)
    set({ seccionActiva: seccion })
  },
}))

/** Lee la sección guardada y la aplica antes de renderizar la aplicación. */
export function inicializarNavegacion(): void {
  const guardada = leerDeAlmacenamientoLocal(CLAVE_SECCION_GUARDADA)
  usarEstadoNavegacion.setState({
    seccionActiva: esSeccionAplicacion(guardada) ? guardada : SECCION_POR_DEFECTO,
  })
}
