import type { Blockquote, Paragraph, PhrasingContent, Root, Text } from 'mdast'

interface DefinicionCallout {
  /** Tipo que se usa en la clase `callout-<tipo>` y en `data-callout`. */
  tipo: string
  /** Título que se muestra cuando la nota no indica uno. */
  tituloPorDefecto: string
}

/** Tipos de callout admitidos (clave normalizada sin acentos) y su equivalencia visual. */
const TIPOS_DE_CALLOUT: Record<string, DefinicionCallout> = {
  note: { tipo: 'nota', tituloPorDefecto: 'Nota' },
  nota: { tipo: 'nota', tituloPorDefecto: 'Nota' },
  info: { tipo: 'informacion', tituloPorDefecto: 'Información' },
  informacion: { tipo: 'informacion', tituloPorDefecto: 'Información' },
  abstract: { tipo: 'resumen', tituloPorDefecto: 'Resumen' },
  summary: { tipo: 'resumen', tituloPorDefecto: 'Resumen' },
  tldr: { tipo: 'resumen', tituloPorDefecto: 'Resumen' },
  resumen: { tipo: 'resumen', tituloPorDefecto: 'Resumen' },
  tip: { tipo: 'consejo', tituloPorDefecto: 'Consejo' },
  hint: { tipo: 'consejo', tituloPorDefecto: 'Consejo' },
  important: { tipo: 'consejo', tituloPorDefecto: 'Importante' },
  consejo: { tipo: 'consejo', tituloPorDefecto: 'Consejo' },
  importante: { tipo: 'consejo', tituloPorDefecto: 'Importante' },
  success: { tipo: 'exito', tituloPorDefecto: 'Éxito' },
  check: { tipo: 'exito', tituloPorDefecto: 'Hecho' },
  done: { tipo: 'exito', tituloPorDefecto: 'Hecho' },
  exito: { tipo: 'exito', tituloPorDefecto: 'Éxito' },
  question: { tipo: 'pregunta', tituloPorDefecto: 'Pregunta' },
  help: { tipo: 'pregunta', tituloPorDefecto: 'Ayuda' },
  faq: { tipo: 'pregunta', tituloPorDefecto: 'Pregunta frecuente' },
  pregunta: { tipo: 'pregunta', tituloPorDefecto: 'Pregunta' },
  warning: { tipo: 'aviso', tituloPorDefecto: 'Aviso' },
  caution: { tipo: 'aviso', tituloPorDefecto: 'Precaución' },
  attention: { tipo: 'aviso', tituloPorDefecto: 'Atención' },
  aviso: { tipo: 'aviso', tituloPorDefecto: 'Aviso' },
  danger: { tipo: 'peligro', tituloPorDefecto: 'Peligro' },
  error: { tipo: 'peligro', tituloPorDefecto: 'Error' },
  bug: { tipo: 'peligro', tituloPorDefecto: 'Error' },
  failure: { tipo: 'peligro', tituloPorDefecto: 'Fallo' },
  fail: { tipo: 'peligro', tituloPorDefecto: 'Fallo' },
  missing: { tipo: 'peligro', tituloPorDefecto: 'Falta' },
  peligro: { tipo: 'peligro', tituloPorDefecto: 'Peligro' },
  example: { tipo: 'ejemplo', tituloPorDefecto: 'Ejemplo' },
  ejemplo: { tipo: 'ejemplo', tituloPorDefecto: 'Ejemplo' },
  todo: { tipo: 'tarea', tituloPorDefecto: 'Tarea' },
  tarea: { tipo: 'tarea', tituloPorDefecto: 'Tarea' },
  quote: { tipo: 'cita', tituloPorDefecto: 'Cita' },
  cite: { tipo: 'cita', tituloPorDefecto: 'Cita' },
  cita: { tipo: 'cita', tituloPorDefecto: 'Cita' },
}

const PATRON_MARCADOR = /^\[!([^\]]+)\][+-]?/

function normalizarClave(clave: string): string {
  return clave
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .trim()
    .toLowerCase()
}

/** Quita los espacios sobrantes del principio y del final del título. */
function limpiarHijosDeTitulo(hijos: PhrasingContent[]): PhrasingContent[] {
  const resultado: PhrasingContent[] = []
  let inicioRecortado = false
  for (let indice = 0; indice < hijos.length; indice += 1) {
    const hijo = hijos[indice]
    if (hijo.type === 'text') {
      const valor = inicioRecortado ? hijo.value : hijo.value.trimStart()
      inicioRecortado = true
      if (valor.length > 0) {
        resultado.push({ type: 'text', value: valor })
      }
    } else {
      inicioRecortado = true
      resultado.push(hijo)
    }
  }
  const ultimo = resultado[resultado.length - 1]
  if (ultimo && ultimo.type === 'text') {
    const valor = ultimo.value.trimEnd()
    if (valor.length === 0) {
      resultado.pop()
    } else if (valor !== ultimo.value) {
      resultado[resultado.length - 1] = { type: 'text', value: valor }
    }
  }
  return resultado
}

function crearParrafoTitulo(hijos: PhrasingContent[]): Paragraph {
  return {
    type: 'paragraph',
    children: hijos,
    data: { hProperties: { className: ['calloutTitulo'] } },
  }
}

/** Convierte un blockquote que empieza por `[!tipo]` en un callout con título. */
function transformarCalloutEnBloque(bloque: Blockquote): void {
  const primerBloque = bloque.children[0]
  if (!primerBloque || primerBloque.type !== 'paragraph') {
    return
  }
  const primerTexto = primerBloque.children[0]
  if (!primerTexto || primerTexto.type !== 'text') {
    return
  }
  const coincidencia = PATRON_MARCADOR.exec(primerTexto.value)
  if (!coincidencia) {
    return
  }
  const definicion = TIPOS_DE_CALLOUT[normalizarClave(coincidencia[1])]
  if (!definicion) {
    return
  }

  // Se quita el marcador del primer texto y se busca el primer salto de línea
  // del párrafo: lo que queda a su izquierda es el título y a su derecha, el cuerpo.
  const hijos: PhrasingContent[] = [
    { type: 'text', value: primerTexto.value.slice(coincidencia[0].length) },
    ...primerBloque.children.slice(1),
  ]
  let indiceSalto = -1
  let posicionSalto = -1
  for (let indice = 0; indice < hijos.length; indice += 1) {
    const hijo = hijos[indice]
    if (hijo.type === 'text') {
      const posicion = hijo.value.indexOf('\n')
      if (posicion >= 0) {
        indiceSalto = indice
        posicionSalto = posicion
        break
      }
    }
  }

  let tituloHijos: PhrasingContent[]
  const cuerpoHijos: PhrasingContent[] = []
  if (indiceSalto >= 0) {
    const nodoSalto = hijos[indiceSalto] as Text
    const prefijo = nodoSalto.value.slice(0, posicionSalto)
    const sufijo = nodoSalto.value.slice(posicionSalto + 1)
    tituloHijos = hijos.slice(0, indiceSalto)
    if (prefijo.length > 0) {
      tituloHijos.push({ type: 'text', value: prefijo })
    }
    if (sufijo.length > 0) {
      cuerpoHijos.push({ type: 'text', value: sufijo })
    }
    cuerpoHijos.push(...hijos.slice(indiceSalto + 1))
  } else {
    tituloHijos = hijos
  }

  tituloHijos = limpiarHijosDeTitulo(tituloHijos)
  if (tituloHijos.length === 0) {
    tituloHijos = [{ type: 'text', value: definicion.tituloPorDefecto }]
  }

  const hijosNuevos: Blockquote['children'] = [crearParrafoTitulo(tituloHijos)]
  const hayCuerpo = cuerpoHijos.some((hijo) => hijo.type !== 'text' || hijo.value.trim().length > 0)
  if (hayCuerpo) {
    hijosNuevos.push({ type: 'paragraph', children: cuerpoHijos })
  }
  hijosNuevos.push(...bloque.children.slice(1))

  bloque.children = hijosNuevos
  bloque.data = {
    ...bloque.data,
    hProperties: {
      className: ['callout', `callout-${definicion.tipo}`],
      'data-callout': definicion.tipo,
    },
  }
}

function visitarHijos(hijos: unknown[]): void {
  for (const hijo of hijos) {
    if (typeof hijo !== 'object' || hijo === null) {
      continue
    }
    const nodo = hijo as { type?: unknown; children?: unknown }
    if (nodo.type === 'blockquote') {
      transformarCalloutEnBloque(nodo as unknown as Blockquote)
    }
    if (Array.isArray(nodo.children)) {
      visitarHijos(nodo.children)
    }
  }
}

/**
 * Plugin de remark que convierte los callouts estilo Obsidian
 * (`> [!note]`, `> [!warning] Título`…) en blockquotes con clase y título.
 */
export function pluginDeCallouts() {
  return (arbol: Root): void => {
    visitarHijos(arbol.children)
  }
}
