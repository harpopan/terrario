import { create } from 'zustand'

interface EstadoVisualizador {
  barraLateralVisible: boolean
  alternarBarraLateral: () => void
}

export const usarEstadoVisualizador = create<EstadoVisualizador>((set) => ({
  barraLateralVisible: true,
  alternarBarraLateral: () =>
    set((estado) => ({ barraLateralVisible: !estado.barraLateralVisible })),
}))
