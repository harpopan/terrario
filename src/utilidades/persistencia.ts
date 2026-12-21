// Utilidades para guardar datos en el almacenamiento local del navegador.
// Los errores (modo privado, cuota llena, JSON corrupto) nunca rompen la app.

/** Lee un valor JSON de una clave. Devuelve `null` si no existe o no es válido. */
export function leerDeAlmacenamientoLocal(clave: string): unknown {
  try {
    const valor = window.localStorage.getItem(clave)
    return valor === null ? null : (JSON.parse(valor) as unknown)
  } catch {
    return null
  }
}

/** Guarda un valor como JSON en una clave. */
export function guardarEnAlmacenamientoLocal(clave: string, valor: unknown): void {
  try {
    window.localStorage.setItem(clave, JSON.stringify(valor))
  } catch {
    // Sin almacenamiento local los datos no se recuerdan entre sesiones.
  }
}

/** Elimina una clave del almacenamiento local. */
export function borrarDeAlmacenamientoLocal(clave: string): void {
  try {
    window.localStorage.removeItem(clave)
  } catch {
    // Sin almacenamiento local no hay nada que borrar.
  }
}
