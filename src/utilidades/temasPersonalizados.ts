import type { DatosTemaValidados, TemaPersonalizado } from '../tipos/tema'
import { guardarEnAlmacenamientoLocal, leerDeAlmacenamientoLocal } from './persistencia'

/** Metadatos de un token editable en los temas personalizados. */
export interface MetaToken {
  token: string
  etiqueta: string
  grupo: string
  tipo: 'color' | 'sombra'
}

/** Tokens que define cada tema y que se pueden editar en un tema personalizado. */
export const TOKENS_TEMA: MetaToken[] = [
  { token: '--color-fondo-principal', etiqueta: 'Fondo principal', grupo: 'Fondos', tipo: 'color' },
  {
    token: '--color-fondo-secundario',
    etiqueta: 'Fondo secundario',
    grupo: 'Fondos',
    tipo: 'color',
  },
  { token: '--color-fondo-elevado', etiqueta: 'Fondo elevado', grupo: 'Fondos', tipo: 'color' },
  { token: '--color-fondo-editor', etiqueta: 'Fondo de editor', grupo: 'Fondos', tipo: 'color' },
  { token: '--color-fondo-panel', etiqueta: 'Fondo de panel', grupo: 'Fondos', tipo: 'color' },
  { token: '--color-fondo-activo', etiqueta: 'Fondo activo', grupo: 'Fondos', tipo: 'color' },
  {
    token: '--color-fondo-destacado',
    etiqueta: 'Fondo destacado',
    grupo: 'Fondos',
    tipo: 'color',
  },
  {
    token: '--color-texto-principal',
    etiqueta: 'Texto principal',
    grupo: 'Texto',
    tipo: 'color',
  },
  {
    token: '--color-texto-secundario',
    etiqueta: 'Texto secundario',
    grupo: 'Texto',
    tipo: 'color',
  },
  { token: '--color-texto-inactivo', etiqueta: 'Texto inactivo', grupo: 'Texto', tipo: 'color' },
  {
    token: '--color-texto-sobre-acento',
    etiqueta: 'Texto sobre acento',
    grupo: 'Texto',
    tipo: 'color',
  },
  {
    token: '--color-texto-sobre-error',
    etiqueta: 'Texto sobre error',
    grupo: 'Texto',
    tipo: 'color',
  },
  { token: '--color-borde', etiqueta: 'Borde', grupo: 'Bordes', tipo: 'color' },
  { token: '--color-borde-suave', etiqueta: 'Borde suave', grupo: 'Bordes', tipo: 'color' },
  { token: '--color-borde-fuerte', etiqueta: 'Borde fuerte', grupo: 'Bordes', tipo: 'color' },
  { token: '--color-acento', etiqueta: 'Acento', grupo: 'Acento y estados', tipo: 'color' },
  { token: '--color-error', etiqueta: 'Error', grupo: 'Acento y estados', tipo: 'color' },
  { token: '--color-aviso', etiqueta: 'Aviso', grupo: 'Acento y estados', tipo: 'color' },
  { token: '--color-info', etiqueta: 'Información', grupo: 'Acento y estados', tipo: 'color' },
  { token: '--color-exito', etiqueta: 'Éxito', grupo: 'Acento y estados', tipo: 'color' },
  {
    token: '--color-resaltado-busqueda',
    etiqueta: 'Resaltado de búsqueda',
    grupo: 'Acento y estados',
    tipo: 'color',
  },
  {
    token: '--color-pestana-activa-fondo',
    etiqueta: 'Pestaña activa (fondo)',
    grupo: 'Pestañas',
    tipo: 'color',
  },
  {
    token: '--color-pestana-activa-borde',
    etiqueta: 'Pestaña activa (borde)',
    grupo: 'Pestañas',
    tipo: 'color',
  },
  {
    token: '--color-pestana-inactiva-fondo',
    etiqueta: 'Pestaña inactiva (fondo)',
    grupo: 'Pestañas',
    tipo: 'color',
  },
  {
    token: '--color-pestana-inactiva-texto',
    etiqueta: 'Pestaña inactiva (texto)',
    grupo: 'Pestañas',
    tipo: 'color',
  },
  {
    token: '--color-cabecera-fondo',
    etiqueta: 'Fondo de cabecera',
    grupo: 'Cabecera e iconos',
    tipo: 'color',
  },
  { token: '--color-icono', etiqueta: 'Icono', grupo: 'Cabecera e iconos', tipo: 'color' },
  {
    token: '--color-icono-activo',
    etiqueta: 'Icono activo',
    grupo: 'Cabecera e iconos',
    tipo: 'color',
  },
  {
    token: '--color-icono-inactivo',
    etiqueta: 'Icono inactivo',
    grupo: 'Cabecera e iconos',
    tipo: 'color',
  },
  {
    token: '--color-item-hover',
    etiqueta: 'Elemento (hover)',
    grupo: 'Barra lateral y desplazamiento',
    tipo: 'color',
  },
  {
    token: '--color-item-activo',
    etiqueta: 'Elemento activo',
    grupo: 'Barra lateral y desplazamiento',
    tipo: 'color',
  },
  {
    token: '--color-scrollbar',
    etiqueta: 'Barra de desplazamiento',
    grupo: 'Barra lateral y desplazamiento',
    tipo: 'color',
  },
  {
    token: '--color-scrollbar-hover',
    etiqueta: 'Barra de desplazamiento (hover)',
    grupo: 'Barra lateral y desplazamiento',
    tipo: 'color',
  },
  { token: '--sombra-flotante', etiqueta: 'Sombra flotante', grupo: 'Sombras', tipo: 'sombra' },
  {
    token: '--sombra-documento',
    etiqueta: 'Sombra de documento',
    grupo: 'Sombras',
    tipo: 'sombra',
  },
  {
    token: '--sombra-miniatura',
    etiqueta: 'Sombra de miniatura',
    grupo: 'Sombras',
    tipo: 'sombra',
  },
]

export const NOMBRES_DE_TOKENS = TOKENS_TEMA.map((meta) => meta.token)

const CLAVE_TEMAS_PERSONALIZADOS = 'terrario:temasPersonalizados'
const VERSION_TEMAS_PERSONALIZADOS = 1
const PREFIJO_TEMA_PERSONALIZADO = 'personalizado-'
const LONGITUD_MAXIMA_NOMBRE = 60
const LONGITUD_MAXIMA_VALOR = 160

interface ResultadoTokens {
  ok: boolean
  tokens?: Record<string, string>
  error?: string
}

export interface ResultadoValidacionTema {
  ok: boolean
  datos?: DatosTemaValidados
  error?: string
}

/** Indica si un identificador pertenece a un tema personalizado. */
export function esIdTemaPersonalizado(id: string): id is `personalizado-${string}` {
  return id.startsWith(PREFIJO_TEMA_PERSONALIZADO) && id.length > PREFIJO_TEMA_PERSONALIZADO.length
}

function esColorValido(valor: string): boolean {
  return (
    /^#([0-9a-f]{3}|[0-9a-f]{4}|[0-9a-f]{6}|[0-9a-f]{8})$/i.test(valor) ||
    /^(rgb|rgba|hsl|hsla)\(\s*[0-9.,%\s/]+\)$/i.test(valor)
  )
}

function tieneContenidoPeligroso(valor: string): boolean {
  return /[;{}<>]|\burl\s*\(/i.test(valor)
}

/** Valida que estén todos los tokens del tema y que sus valores sean seguros y válidos. */
export function validarTokens(datos: unknown): ResultadoTokens {
  if (typeof datos !== 'object' || datos === null || Array.isArray(datos)) {
    return { ok: false, error: 'Los tokens del tema deben ser un objeto' }
  }
  const origen = datos as Record<string, unknown>
  const tokens: Record<string, string> = {}
  for (const meta of TOKENS_TEMA) {
    const valor = origen[meta.token]
    if (typeof valor !== 'string') {
      return { ok: false, error: `Falta el token «${meta.token}» o no es texto` }
    }
    const limpio = valor.trim()
    if (
      limpio.length === 0 ||
      limpio.length > LONGITUD_MAXIMA_VALOR ||
      tieneContenidoPeligroso(limpio)
    ) {
      return { ok: false, error: `El valor de «${meta.etiqueta}» no es válido` }
    }
    if (meta.tipo === 'color' && !esColorValido(limpio)) {
      return { ok: false, error: `El color de «${meta.etiqueta}» no es válido` }
    }
    tokens[meta.token] = limpio
  }
  return { ok: true, tokens }
}

/** Valida nombre, modo y tokens de un tema personalizado. */
export function validarDatosTema(datos: unknown): ResultadoValidacionTema {
  if (typeof datos !== 'object' || datos === null) {
    return { ok: false, error: 'Los datos del tema no son válidos' }
  }
  const origen = datos as Record<string, unknown>
  const nombre = typeof origen.nombre === 'string' ? origen.nombre.trim() : ''
  if (nombre.length === 0) {
    return { ok: false, error: 'El tema necesita un nombre' }
  }
  if (nombre.length > LONGITUD_MAXIMA_NOMBRE) {
    return { ok: false, error: `El nombre no puede superar ${LONGITUD_MAXIMA_NOMBRE} caracteres` }
  }
  const modo = origen.modo
  if (modo !== 'claro' && modo !== 'oscuro') {
    return { ok: false, error: 'El modo del tema debe ser «claro» u «oscuro»' }
  }
  const resultadoTokens = validarTokens(origen.tokens)
  if (!resultadoTokens.ok || !resultadoTokens.tokens) {
    return { ok: false, error: resultadoTokens.error ?? 'Los tokens del tema no son válidos' }
  }
  return { ok: true, datos: { nombre, modo, tokens: resultadoTokens.tokens } }
}

/** Valida el JSON de un tema importado (versión 1 con nombre, modo y tokens). */
export function analizarTemaImportado(texto: string): ResultadoValidacionTema {
  let datos: unknown
  try {
    datos = JSON.parse(texto) as unknown
  } catch {
    return { ok: false, error: 'El texto no es un JSON válido' }
  }
  if (typeof datos !== 'object' || datos === null || Array.isArray(datos)) {
    return { ok: false, error: 'El tema importado debe ser un objeto JSON' }
  }
  const origen = datos as Record<string, unknown>
  if (origen.version !== VERSION_TEMAS_PERSONALIZADOS) {
    return { ok: false, error: 'La versión del tema importado no es compatible' }
  }
  return validarDatosTema(origen)
}

/** Convierte un tema personalizado en el JSON que se exporta. */
export function serializarTema(tema: TemaPersonalizado): string {
  const tokens: Record<string, string> = {}
  for (const meta of TOKENS_TEMA) {
    tokens[meta.token] = tema.tokens[meta.token] ?? ''
  }
  return JSON.stringify(
    { version: VERSION_TEMAS_PERSONALIZADOS, nombre: tema.nombre, modo: tema.modo, tokens },
    null,
    2,
  )
}

/** Crea un identificador único de tema personalizado. */
export function crearIdTemaPersonalizado(existentes: string[]): `personalizado-${string}` {
  const base = Date.now().toString(36)
  let id = `${PREFIJO_TEMA_PERSONALIZADO}${base}` as `personalizado-${string}`
  let contador = 1
  while (existentes.includes(id)) {
    id = `${PREFIJO_TEMA_PERSONALIZADO}${base}-${contador}`
    contador += 1
  }
  return id
}

/** Lee de `localStorage` los temas personalizados válidos (los inválidos se descartan). */
export function leerTemasPersonalizadosGuardados(): TemaPersonalizado[] {
  const guardado = leerDeAlmacenamientoLocal(CLAVE_TEMAS_PERSONALIZADOS)
  if (typeof guardado !== 'object' || guardado === null) {
    return []
  }
  const lista = (guardado as { temas?: unknown }).temas
  if (!Array.isArray(lista)) {
    return []
  }
  const temas: TemaPersonalizado[] = []
  for (const elemento of lista) {
    if (typeof elemento !== 'object' || elemento === null) {
      continue
    }
    const posible = elemento as Record<string, unknown>
    if (typeof posible.id !== 'string' || !esIdTemaPersonalizado(posible.id)) {
      continue
    }
    const validado = validarDatosTema(posible)
    if (!validado.ok || !validado.datos) {
      continue
    }
    temas.push({
      id: posible.id,
      nombre: validado.datos.nombre,
      modo: validado.datos.modo,
      tokens: validado.datos.tokens,
    })
  }
  return temas
}

/** Guarda los temas personalizados en `localStorage`. */
export function guardarTemasPersonalizadosGuardados(temas: TemaPersonalizado[]): void {
  guardarEnAlmacenamientoLocal(CLAVE_TEMAS_PERSONALIZADOS, {
    version: VERSION_TEMAS_PERSONALIZADOS,
    temas,
  })
}

/** Lee los valores actuales de los tokens del tema aplicado (para crear un tema nuevo). */
export function obtenerTokensActualesDelDocumento(): Record<string, string> {
  const estilos = window.getComputedStyle(document.documentElement)
  const tokens: Record<string, string> = {}
  for (const meta of TOKENS_TEMA) {
    const valor = estilos.getPropertyValue(meta.token).trim()
    if (valor) {
      tokens[meta.token] = valor
    }
  }
  return tokens
}

/** Aplica los tokens de un tema personalizado como variables en línea en `<html>`. */
export function aplicarTokensEnLinea(tokens: Record<string, string>): void {
  const estilo = document.documentElement.style
  for (const meta of TOKENS_TEMA) {
    const valor = tokens[meta.token]
    if (valor) {
      estilo.setProperty(meta.token, valor)
    }
  }
}

/** Quita los tokens en línea de `<html>` (al volver a un tema integrado). */
export function limpiarTokensEnLinea(): void {
  const estilo = document.documentElement.style
  for (const meta of TOKENS_TEMA) {
    estilo.removeProperty(meta.token)
  }
}
