/** Tabla resultante de analizar un archivo CSV: la primera fila se toma como cabecera. */
export interface TablaCsv {
  cabeceras: string[]
  filas: string[][]
}

const DELIMITADORES_CANDIDATOS = [',', ';', '\t']

/** Analiza un texto CSV (separado por coma, punto y coma o tabulador) en cabeceras y filas. */
export function analizarCsv(texto: string): TablaCsv {
  const sinBom = texto.charCodeAt(0) === 0xfeff ? texto.slice(1) : texto
  const delimitador = detectarDelimitador(sinBom)
  const registros = separarRegistros(sinBom, delimitador)

  // Se descartan las filas totalmente vacías (habituales al final del archivo).
  const registrosValidos = registros.filter((fila) => fila.some((celda) => celda.trim() !== ''))
  if (registrosValidos.length === 0) {
    return { cabeceras: [], filas: [] }
  }

  const cabeceras = registrosValidos[0]
  const filas = registrosValidos.slice(1).map((registro) => {
    const fila = registro.slice(0, cabeceras.length)
    while (fila.length < cabeceras.length) {
      fila.push('')
    }
    return fila
  })
  return { cabeceras, filas }
}

/** Elige el delimitador más frecuente en la primera línea, fuera de comillas. */
function detectarDelimitador(texto: string): string {
  const conteos = new Map<string, number>(DELIMITADORES_CANDIDATOS.map((d) => [d, 0]))
  let dentroDeComillas = false

  for (const caracter of texto) {
    if (caracter === '"') {
      dentroDeComillas = !dentroDeComillas
    } else if (!dentroDeComillas && (caracter === '\n' || caracter === '\r')) {
      break
    } else if (!dentroDeComillas && conteos.has(caracter)) {
      conteos.set(caracter, (conteos.get(caracter) ?? 0) + 1)
    }
  }

  let mejorDelimitador = ','
  let mejorConteo = 0
  for (const delimitador of DELIMITADORES_CANDIDATOS) {
    const conteo = conteos.get(delimitador) ?? 0
    if (conteo > mejorConteo) {
      mejorConteo = conteo
      mejorDelimitador = delimitador
    }
  }
  return mejorDelimitador
}

/** Separa el texto en registros y celdas respetando comillas, comillas dobles escapadas y saltos de línea. */
function separarRegistros(texto: string, delimitador: string): string[][] {
  const registros: string[][] = []
  let registro: string[] = []
  let celda = ''
  let dentroDeComillas = false

  for (let indice = 0; indice < texto.length; indice += 1) {
    const caracter = texto[indice]

    if (dentroDeComillas) {
      if (caracter === '"') {
        if (texto[indice + 1] === '"') {
          celda += '"'
          indice += 1
        } else {
          dentroDeComillas = false
        }
      } else {
        celda += caracter
      }
      continue
    }

    if (caracter === '"') {
      dentroDeComillas = true
    } else if (caracter === delimitador) {
      registro.push(celda)
      celda = ''
    } else if (caracter === '\n' || caracter === '\r') {
      if (caracter === '\r' && texto[indice + 1] === '\n') {
        indice += 1
      }
      registro.push(celda)
      celda = ''
      registros.push(registro)
      registro = []
    } else {
      celda += caracter
    }
  }

  if (celda.length > 0 || registro.length > 0) {
    registro.push(celda)
    registros.push(registro)
  }
  return registros
}
