import { create } from 'zustand'
import type { DefinicionTema, ModoTema, NombreTema } from '../tipos/tema'

/** Temas disponibles: los base de la Fase 1 y los integrados de la app externa. */
export const TEMAS_DISPONIBLES: DefinicionTema[] = [
  { id: 'oscuro', nombre: 'Oscuro', modo: 'oscuro' },
  { id: 'claro', nombre: 'Claro', modo: 'claro' },
  { id: 'vivero', nombre: 'Vivero', modo: 'claro' },
  { id: 'nautilus', nombre: 'Nautilus', modo: 'claro' },
  { id: 'akkoro', nombre: 'Akkoro', modo: 'oscuro' },
  { id: 'samjoko', nombre: 'Samjoko', modo: 'oscuro' },
]

const CLAVE_TEMA_GUARDADO = 'terrario:tema'
const TEMA_POR_DEFECTO: NombreTema = 'oscuro'

function esTemaDisponible(valor: unknown): valor is NombreTema {
  return TEMAS_DISPONIBLES.some((tema) => tema.id === valor)
}

/** Devuelve el modo claro u oscuro de un tema (oscuro si no se encuentra). */
export function obtenerModoTema(tema: NombreTema): ModoTema {
  return TEMAS_DISPONIBLES.find((definicion) => definicion.id === tema)?.modo ?? 'oscuro'
}

function leerTemaGuardado(): NombreTema {
  try {
    const valorGuardado = window.localStorage.getItem(CLAVE_TEMA_GUARDADO)
    if (esTemaDisponible(valorGuardado)) {
      return valorGuardado
    }
  } catch {
    // Si el almacenamiento local no está disponible, se usa el tema por defecto.
  }
  return TEMA_POR_DEFECTO
}

function guardarTema(tema: NombreTema): void {
  try {
    window.localStorage.setItem(CLAVE_TEMA_GUARDADO, tema)
  } catch {
    // Sin almacenamiento local el tema no se recuerda entre sesiones.
  }
}

/** Aplica el tema al documento mediante el atributo `data-tema` de `<html>`. */
export function aplicarTemaAlDocumento(tema: NombreTema): void {
  document.documentElement.dataset.tema = tema
}

interface EstadoTemas {
  temaActivo: NombreTema
  temasDisponibles: DefinicionTema[]
  cambiarTema: (tema: NombreTema) => void
  alternarTema: () => void
}

export const usarEstadoTemas = create<EstadoTemas>((set, get) => ({
  temaActivo: TEMA_POR_DEFECTO,
  temasDisponibles: TEMAS_DISPONIBLES,
  cambiarTema: (tema) => {
    if (!esTemaDisponible(tema)) {
      return
    }
    aplicarTemaAlDocumento(tema)
    guardarTema(tema)
    set({ temaActivo: tema })
  },
  alternarTema: () => {
    const temaSiguiente: NombreTema = get().temaActivo === 'oscuro' ? 'claro' : 'oscuro'
    get().cambiarTema(temaSiguiente)
  },
}))

/** Lee el tema guardado y lo aplica antes de renderizar la aplicación. */
export function inicializarTema(): void {
  const temaGuardado = leerTemaGuardado()
  aplicarTemaAlDocumento(temaGuardado)
  usarEstadoTemas.setState({ temaActivo: temaGuardado })
}
