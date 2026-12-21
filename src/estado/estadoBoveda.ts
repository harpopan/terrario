import { create } from 'zustand'
import type { NodoDelArbol } from '../tipos/boveda'
import { abrirDialogoDeCarpeta, leerArbolDeBoveda } from '../utilidades/comandosDeBoveda'

interface EstadoBoveda {
  rutaBoveda: string | null
  arbol: NodoDelArbol[]
  filtro: string
  cargando: boolean
  error: string | null
  abrirBoveda: () => Promise<void>
  cerrarBoveda: () => void
  cambiarFiltro: (filtro: string) => void
}

function mensajeDeError(error: unknown): string {
  if (typeof error === 'string') {
    return error
  }
  if (error instanceof Error) {
    return error.message
  }
  return 'No se pudo abrir la bóveda'
}

export const usarEstadoBoveda = create<EstadoBoveda>((set) => ({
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
}))
