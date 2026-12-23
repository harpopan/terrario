// Cambia la versión de Terrario en package.json, src-tauri/Cargo.toml y src-tauri/tauri.conf.json.
// Uso: npm run version -- 0.2.0   (o: node scripts/version.mjs 0.2.0)

import { readFileSync, writeFileSync } from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

const RAIZ = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..')
const PATRON_VERSION = /^\d+\.\d+\.\d+$/

/** Sustituye el texto capturado por los grupos indicados conservando el resto de la línea. */
function reemplazar(texto, patron, version) {
  return texto.replace(patron, (_, inicio, fin) => `${inicio}${version}${fin}`)
}

function actualizarVersion(archivo, patron, version) {
  const ruta = path.join(RAIZ, archivo)
  const contenido = readFileSync(ruta, 'utf8')
  const nuevoContenido = reemplazar(contenido, patron, version)
  if (nuevoContenido === contenido && !patron.test(contenido)) {
    throw new Error(`No se encontró la versión en ${archivo}`)
  }
  return { ruta, archivo, contenido, nuevoContenido }
}

const version = process.argv[2]
if (!version || !PATRON_VERSION.test(version)) {
  console.error('Uso: npm run version -- X.Y.Z   (por ejemplo, 0.2.0)')
  process.exit(1)
}

// La versión de Cargo.toml es la del bloque [package], no la de las dependencias.
const cambios = [
  actualizarVersion('package.json', /("version"\s*:\s*")[^"]*(")/, version),
  actualizarVersion('src-tauri/tauri.conf.json', /("version"\s*:\s*")[^"]*(")/, version),
  actualizarVersion(
    'src-tauri/Cargo.toml',
    /(^\[package\][\s\S]*?^version\s*=\s*")[^"]*(")/m,
    version,
  ),
]

for (const { ruta, archivo, contenido, nuevoContenido } of cambios) {
  if (nuevoContenido !== contenido) {
    writeFileSync(ruta, nuevoContenido, 'utf8')
    console.log(`Versión actualizada en ${archivo}`)
  } else {
    console.log(`${archivo} ya tenía la versión ${version}`)
  }
}

console.log('Cargo actualizará Cargo.lock en la próxima compilación.')
