/** Convierte un error desconocido en un mensaje legible en castellano. */
export function mensajeDeError(error: unknown): string {
  if (typeof error === 'string') {
    return error
  }
  if (error instanceof Error) {
    return error.message
  }
  return 'No se pudo completar la operación'
}
