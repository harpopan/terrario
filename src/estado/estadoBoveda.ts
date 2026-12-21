import { create } from 'zustand'
import type { NodoDeArbol } from '../tipos/boveda'
import { abrirDialogoDeCarpeta, leerArbolDeBoveda } from '../utilidades/comandosDeBoveda'

interface EstadoBoveda {
  rutaBoveda: string | null
  arbol: NodoDeArbol[]
  cargando: boolean
  error: string | null
  abrirBoveda: () => Promise<void>
  cerrarBoveda: () => void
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
      set({ rutaBoveda: rutaElegida, arbol, cargando: false })
    } catch (error) {
      set({ cargando: false, error: mensajeDeError(error) })
    }
  },
  cerrarBoveda: () => {
    set({ rutaBoveda: null, arbol: [], error: null })
  },
}))
