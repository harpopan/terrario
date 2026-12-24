import { useEffect } from 'react'
import { usarEstadoBoveda } from '../../estado/estadoBoveda'
import { usarEstadoNavegacion } from '../../estado/estadoNavegacion'
import { usarEstadoVisualizador } from '../../estado/estadoVisualizador'
import type { SeccionAplicacion } from '../../tipos/navegacion'

/** Sección que se abre con cada tecla numérica (Alt + número). */
const SECCION_POR_CODIGO: Record<string, SeccionAplicacion> = {
  Digit1: 'visualizador',
  Digit2: 'guiaDeUso',
  Digit3: 'animacionContenidos',
  Digit4: 'sobre',
}

function esCampoDeTexto(elemento: EventTarget | null): boolean {
  if (!(elemento instanceof HTMLElement)) {
    return false
  }
  return (
    elemento.tagName === 'INPUT' ||
    elemento.tagName === 'TEXTAREA' ||
    elemento.tagName === 'SELECT' ||
    elemento.isContentEditable
  )
}

function hayDialogoAbierto(): boolean {
  return document.querySelector('dialog[open]') !== null
}

/** Enfoca el filtro de la barra lateral; la muestra antes si estaba oculta. */
function enfocarFiltroDeArchivos(): void {
  const visualizador = usarEstadoVisualizador.getState()
  if (!visualizador.barraLateralVisible) {
    visualizador.alternarBarraLateral()
  }
  // Se espera a que React pinte la barra lateral si estaba oculta.
  window.setTimeout(() => {
    const campo = document.getElementById('filtroDeArchivos')
    if (campo instanceof HTMLInputElement) {
      campo.focus()
      campo.select()
    }
  }, 0)
}

/** Atajos de teclado globales de la aplicación. No pinta nada. */
export function GestorDeAtajos() {
  useEffect(() => {
    const manejarTecla = (evento: KeyboardEvent) => {
      // Los diálogos modales y el visor ampliado controlan su propio teclado.
      if (hayDialogoAbierto()) {
        return
      }

      const conModificador = evento.ctrlKey || evento.metaKey
      const tecla = evento.key.toLowerCase()

      if (conModificador && !evento.altKey && !evento.shiftKey) {
        if (tecla === 'o') {
          evento.preventDefault()
          const boveda = usarEstadoBoveda.getState()
          if (!boveda.cargando) {
            void boveda.abrirBoveda()
          }
          return
        }
        if (esCampoDeTexto(evento.target)) {
          return
        }
        const seccionActiva = usarEstadoNavegacion.getState().seccionActiva
        if (seccionActiva !== 'visualizador') {
          return
        }
        if (tecla === 'b') {
          evento.preventDefault()
          usarEstadoVisualizador.getState().alternarBarraLateral()
        } else if (tecla === 'f') {
          if (!usarEstadoBoveda.getState().rutaBoveda) {
            return
          }
          evento.preventDefault()
          enfocarFiltroDeArchivos()
        }
        return
      }

      if (evento.altKey && !conModificador && !evento.shiftKey && !esCampoDeTexto(evento.target)) {
        const seccion = SECCION_POR_CODIGO[evento.code]
        if (seccion) {
          evento.preventDefault()
          usarEstadoNavegacion.getState().cambiarSeccion(seccion)
        }
      }
    }

    window.addEventListener('keydown', manejarTecla)
    return () => window.removeEventListener('keydown', manejarTecla)
  }, [])

  return null
}
