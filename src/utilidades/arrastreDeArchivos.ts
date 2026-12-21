// Estado del último archivo soltado tras un arrastre. Sirve para ignorar el clic
// que algunos navegadores disparan sobre la fila justo después de arrastrarla.
let rutaRecienArrastrada: string | null = null

/** Marca que un archivo se acaba de arrastrar y soltar. */
export function marcarArrastreDeArchivo(ruta: string): void {
  rutaRecienArrastrada = ruta
  // Si el navegador no dispara el clic, la marca caduca sola.
  window.setTimeout(() => {
    if (rutaRecienArrastrada === ruta) {
      rutaRecienArrastrada = null
    }
  }, 100)
}

/** Indica si el clic corresponde al arrastre recién terminado, y consume la marca. */
export function consumirArrastreDeArchivo(ruta: string): boolean {
  if (rutaRecienArrastrada !== ruta) {
    return false
  }
  rutaRecienArrastrada = null
  return true
}
