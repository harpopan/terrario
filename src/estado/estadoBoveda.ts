import { create } from 'zustand'
import type { NodoDelArbol } from '../tipos/boveda'
import {
  abrirDialogoDeCarpeta,
  borrarElemento,
  crearNota,
  leerArbolDeBoveda,
  renombrarElemento,
} from '../utilidades/comandosDeBoveda'
import { mensajeDeError } from '../utilidades/mensajesDeError'
import { usarEstadoVisualizador } from './estadoVisualizador'

interface EstadoBoveda {
  rutaBoveda: string | null
  arbol: NodoDelArbol[]
  filtro: string
  cargando: boolean
  error: string | null
  abrirBoveda: () => Promise<void>
  cerrarBoveda: () => void
  cambiarFiltro: (filtro: string) => void
  crearNotaEnCarpeta: (rutaCarpeta: string | null, nombre: string) => Promise<void>
  renombrarNodo: (rutaRelativa: string, nuevoNombre: string) => Promise<void>
  borrarNodo: (rutaRelativa: string) => Promise<void>
}

export const usarEstadoBoveda = create<EstadoBoveda>((set, get) => {
  /** Vuelve a leer el árbol de la bóveda abierta tras una operación de archivos. */
  async function recargarArbol(rutaBoveda: string): Promise<void> {
    const arbol = await leerArbolDeBoveda(rutaBoveda)
    set({ arbol })
  }

  return {
    rutaBoveda: null,
    arbol: [],
    filtro: '',
    cargando: false,
    error: null,
    abrirBoveda: async () => {
      set({ cargando: true, error: null })
      try {
        const rutaElegida = await abrirDialogoDeCarpeta()
        if (!rutaElegida) {
          set({ cargando: false })
          return
        }
        const arbol = await leerArbolDeBoveda(rutaElegida)
        set({ rutaBoveda: rutaElegida, arbol, filtro: '', cargando: false })
        // Al cambiar de bóveda se vacían las tarjetas: las rutas relativas
        // anteriores ya no pertenecen a la bóveda nueva.
        usarEstadoVisualizador.getState().limpiarTarjetas()
      } catch (error) {
        set({ cargando: false, error: mensajeDeError(error) })
      }
    },
    cerrarBoveda: () => {
      set({ rutaBoveda: null, arbol: [], filtro: '', error: null })
    },
    cambiarFiltro: (filtro) => {
      set({ filtro })
    },
    crearNotaEnCarpeta: async (rutaCarpeta, nombre) => {
      const { rutaBoveda } = get()
      if (!rutaBoveda) {
        return
      }
      await crearNota(rutaBoveda, rutaCarpeta, nombre)
      await recargarArbol(rutaBoveda)
    },
    renombrarNodo: async (rutaRelativa, nuevoNombre) => {
      const { rutaBoveda } = get()
      if (!rutaBoveda) {
        return
      }
      await renombrarElemento(rutaBoveda, rutaRelativa, nuevoNombre)
      await recargarArbol(rutaBoveda)
    },
    borrarNodo: async (rutaRelativa) => {
      const { rutaBoveda } = get()
      if (!rutaBoveda) {
        return
      }
      await borrarElemento(rutaBoveda, rutaRelativa)
      await recargarArbol(rutaBoveda)
    },
  }
})
