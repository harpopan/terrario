import { create } from 'zustand'
import type {
  DatosTemaPersonalizado,
  DefinicionTema,
  IdentificadorTema,
  ModoTema,
  NombreTema,
  ResultadoImportacionTema,
  TemaPersonalizado,
} from '../tipos/tema'
import {
  analizarTemaImportado,
  aplicarTokensEnLinea,
  crearIdTemaPersonalizado,
  guardarTemasPersonalizadosGuardados,
  leerTemasPersonalizadosGuardados,
  limpiarTokensEnLinea,
} from '../utilidades/temasPersonalizados'

/** Temas integrados en la aplicación. */
export const TEMAS_DISPONIBLES: DefinicionTema[] = [
  { id: 'oscuro', nombre: 'Oscuro', modo: 'oscuro' },
  { id: 'claro', nombre: 'Claro', modo: 'claro' },
  { id: 'vivero', nombre: 'Vivero', modo: 'claro' },
  { id: 'nautilus', nombre: 'Nautilus', modo: 'claro' },
  { id: 'akkoro', nombre: 'Akkoro', modo: 'oscuro' },
  { id: 'samjoko', nombre: 'Samjoko', modo: 'oscuro' },
  { id: 'marea', nombre: 'Marea', modo: 'oscuro' },
]

// Temas integrados deshabilitados de momento: no se muestran en el selector ni se pueden elegir.
// Sus definiciones y estilos se conservan para poder reactivarlos en el futuro quitándolos de aquí.
const IDS_TEMAS_DESHABILITADOS: ReadonlySet<IdentificadorTema> = new Set<IdentificadorTema>([
  'oscuro',
  'claro',
  'marea',
])

/** Temas integrados que la interfaz muestra y permite elegir. */
export const TEMAS_HABILITADOS: DefinicionTema[] = TEMAS_DISPONIBLES.filter(
  (tema) => !IDS_TEMAS_DESHABILITADOS.has(tema.id),
)

const CLAVE_TEMA_GUARDADO = 'terrario:tema'
// Tema por defecto entre los habilitados (Samjoko mantiene la apariencia oscura de antes).
const TEMA_POR_DEFECTO: NombreTema = 'samjoko'

function temasConPersonalizados(personalizados: TemaPersonalizado[]): DefinicionTema[] {
  return [
    ...TEMAS_HABILITADOS,
    ...personalizados.map((tema) => ({ id: tema.id, nombre: tema.nombre, modo: tema.modo })),
  ]
}

function esTemaDisponible(
  valor: unknown,
  personalizados: TemaPersonalizado[],
): valor is IdentificadorTema {
  return (
    TEMAS_HABILITADOS.some((tema) => tema.id === valor) ||
    personalizados.some((tema) => tema.id === valor)
  )
}

/** Devuelve el modo claro u oscuro de un tema (oscuro si no se encuentra). */
export function obtenerModoTema(
  tema: IdentificadorTema,
  temas: DefinicionTema[] = TEMAS_HABILITADOS,
): ModoTema {
  return temas.find((definicion) => definicion.id === tema)?.modo ?? 'oscuro'
}

function leerTemaGuardado(): unknown {
  try {
    return window.localStorage.getItem(CLAVE_TEMA_GUARDADO)
  } catch {
    return null
  }
}

function guardarTema(tema: IdentificadorTema): void {
  try {
    window.localStorage.setItem(CLAVE_TEMA_GUARDADO, tema)
  } catch {
    // Sin almacenamiento local el tema no se recuerda entre sesiones.
  }
}

/** Aplica el tema al documento mediante `data-tema` y, en temas propios, tokens en línea. */
export function aplicarTemaAlDocumento(
  tema: IdentificadorTema,
  personalizados: TemaPersonalizado[],
): void {
  const personalizado = personalizados.find((definicion) => definicion.id === tema)
  if (personalizado) {
    document.documentElement.dataset.tema = 'personalizado'
    aplicarTokensEnLinea(personalizado.tokens)
    return
  }
  limpiarTokensEnLinea()
  document.documentElement.dataset.tema = tema
}

interface EstadoTemas {
  temaActivo: IdentificadorTema
  /** Temas integrados y personalizados, en el orden en que se muestran. */
  temasDisponibles: DefinicionTema[]
  temasPersonalizados: TemaPersonalizado[]
  cambiarTema: (tema: IdentificadorTema) => void
  alternarTema: () => void
  /** Crea o actualiza un tema personalizado y devuelve su identificador. */
  guardarTemaPersonalizado: (datos: DatosTemaPersonalizado) => IdentificadorTema
  eliminarTemaPersonalizado: (id: IdentificadorTema) => void
  importarTemaPersonalizado: (textoJson: string) => ResultadoImportacionTema
}

export const usarEstadoTemas = create<EstadoTemas>((set, get) => ({
  temaActivo: TEMA_POR_DEFECTO,
  temasDisponibles: TEMAS_HABILITADOS,
  temasPersonalizados: [],
  cambiarTema: (tema) => {
    if (!esTemaDisponible(tema, get().temasPersonalizados)) {
      return
    }
    aplicarTemaAlDocumento(tema, get().temasPersonalizados)
    guardarTema(tema)
    set({ temaActivo: tema })
  },
  alternarTema: () => {
    const temaSiguiente: NombreTema = get().temaActivo === 'oscuro' ? 'claro' : 'oscuro'
    get().cambiarTema(temaSiguiente)
  },
  guardarTemaPersonalizado: (datos) => {
    const nombre = datos.nombre.trim()
    const personalizados = get().temasPersonalizados
    const existente = personalizados.find((tema) => tema.id === datos.id)
    let id: IdentificadorTema
    let actualizados: TemaPersonalizado[]

    if (existente) {
      id = existente.id
      actualizados = personalizados.map((tema) =>
        tema.id === id ? { ...tema, nombre, modo: datos.modo, tokens: { ...datos.tokens } } : tema,
      )
    } else {
      id = crearIdTemaPersonalizado(personalizados.map((tema) => tema.id))
      actualizados = [
        ...personalizados,
        { id, nombre, modo: datos.modo, tokens: { ...datos.tokens } },
      ]
    }

    guardarTemasPersonalizadosGuardados(actualizados)
    set({
      temasPersonalizados: actualizados,
      temasDisponibles: temasConPersonalizados(actualizados),
    })
    if (get().temaActivo === id) {
      aplicarTemaAlDocumento(id, actualizados)
    }
    return id
  },
  eliminarTemaPersonalizado: (id) => {
    const restantes = get().temasPersonalizados.filter((tema) => tema.id !== id)
    guardarTemasPersonalizadosGuardados(restantes)
    set({
      temasPersonalizados: restantes,
      temasDisponibles: temasConPersonalizados(restantes),
    })
    if (get().temaActivo === id) {
      get().cambiarTema(TEMA_POR_DEFECTO)
    }
  },
  importarTemaPersonalizado: (textoJson) => {
    const resultado = analizarTemaImportado(textoJson)
    if (!resultado.ok || !resultado.datos) {
      return { ok: false, error: resultado.error ?? 'El tema importado no es válido' }
    }
    const id = get().guardarTemaPersonalizado(resultado.datos)
    return { ok: true, id }
  },
}))

/** Lee los temas personalizados y el tema guardado, y los aplica antes de renderizar. */
export function inicializarTema(): void {
  const personalizados = leerTemasPersonalizadosGuardados()
  const guardado = leerTemaGuardado()
  const temaGuardado: IdentificadorTema = esTemaDisponible(guardado, personalizados)
    ? guardado
    : TEMA_POR_DEFECTO
  usarEstadoTemas.setState({
    temaActivo: temaGuardado,
    temasPersonalizados: personalizados,
    temasDisponibles: temasConPersonalizados(personalizados),
  })
  aplicarTemaAlDocumento(temaGuardado, personalizados)
}
