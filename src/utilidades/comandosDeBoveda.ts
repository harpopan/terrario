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
