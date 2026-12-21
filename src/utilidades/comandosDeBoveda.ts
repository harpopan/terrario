import { invoke } from '@tauri-apps/api/core'
import type { NodoDelArbol } from '../tipos/boveda'

/** Abre el diálogo de selección de carpeta. Devuelve `null` si se cancela. */
export async function abrirDialogoDeCarpeta(): Promise<string | null> {
  return invoke<string | null>('abrir_dialogo_de_carpeta')
}

/** Lee el árbol de archivos de la bóveda indicada. */
export async function leerArbolDeBoveda(rutaBoveda: string): Promise<NodoDelArbol[]> {
  return invoke<NodoDelArbol[]>('leer_arbol_de_boveda', { rutaBoveda })
}

/** Crea una nota Markdown vacía en la carpeta indicada (relativa a la bóveda). */
export async function crearNota(
  rutaBoveda: string,
  rutaCarpeta: string | null,
  nombre: string,
): Promise<string> {
  return invoke<string>('crear_nota', { rutaBoveda, rutaCarpeta, nombre })
}

/** Renombra un archivo o carpeta de la bóveda. */
export async function renombrarElemento(
  rutaBoveda: string,
  rutaRelativa: string,
  nuevoNombre: string,
): Promise<string> {
  return invoke<string>('renombrar_elemento', { rutaBoveda, rutaRelativa, nuevoNombre })
}

/** Borra un archivo o carpeta de la bóveda. */
export async function borrarElemento(rutaBoveda: string, rutaRelativa: string): Promise<void> {
  return invoke<void>('borrar_elemento', { rutaBoveda, rutaRelativa })
}

/** Lee el contenido de un archivo de texto o Markdown de la bóveda. */
export async function leerArchivoDeTexto(
  rutaBoveda: string,
  rutaRelativa: string,
): Promise<string> {
  return invoke<string>('leer_archivo_de_texto', { rutaBoveda, rutaRelativa })
}

/** Guarda contenido en una nota Markdown existente de la bóveda. */
export async function escribirArchivoDeTexto(
  rutaBoveda: string,
  rutaRelativa: string,
  contenido: string,
): Promise<void> {
  return invoke<void>('escribir_archivo_de_texto', { rutaBoveda, rutaRelativa, contenido })
}

/** Lee una imagen de la bóveda y la devuelve como data URL (base64). */
export async function leerImagenDeBoveda(
  rutaBoveda: string,
  rutaRelativa: string,
): Promise<string> {
  return invoke<string>('leer_imagen_de_boveda', { rutaBoveda, rutaRelativa })
}

/** Lee un PDF de la bóveda y lo devuelve como data URL (base64). */
export async function leerPdfDeBoveda(rutaBoveda: string, rutaRelativa: string): Promise<string> {
  return invoke<string>('leer_pdf_de_boveda', { rutaBoveda, rutaRelativa })
}

/** Lee una hoja de cálculo (`.xlsx`/`.xls`) de la bóveda y la devuelve como data URL (base64). */
export async function leerHojaDeCalculoDeBoveda(
  rutaBoveda: string,
  rutaRelativa: string,
): Promise<string> {
  return invoke<string>('leer_hoja_de_calculo_de_boveda', { rutaBoveda, rutaRelativa })
}
