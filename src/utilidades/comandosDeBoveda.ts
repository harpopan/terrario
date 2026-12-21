import { invoke } from '@tauri-apps/api/core'
import type { NodoDeArbol } from '../tipos/boveda'

/** Abre el diálogo de selección de carpeta. Devuelve `null` si se cancela. */
export async function abrirDialogoDeCarpeta(): Promise<string | null> {
  return invoke<string | null>('abrir_dialogo_de_carpeta')
}

/** Lee el árbol de archivos de la bóveda indicada. */
export async function leerArbolDeBoveda(rutaBoveda: string): Promise<NodoDeArbol[]> {
  return invoke<NodoDeArbol[]>('leer_arbol_de_boveda', { rutaBoveda })
}
