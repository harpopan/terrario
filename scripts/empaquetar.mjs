// Empaqueta Terrario: comprueba el código, compila los instalables del sistema actual
// y los copia a la carpeta empaquetado/ de la raíz.
// Uso: node scripts/empaquetar.mjs [--rapido] [--paquetes=msi,nsis] [--sin-comprobaciones]

import { spawnSync } from 'node:child_process'
import { copyFileSync, cpSync, existsSync, mkdirSync, readdirSync, rmSync, statSync } from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

const RAIZ = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..')

/** Paquetes de instalación que genera cada sistema con Tauri. */
const PAQUETES_POR_SISTEMA = {
  win32: ['msi', 'nsis'],
  linux: ['deb', 'appimage'],
  darwin: ['dmg', 'app'],
}

/** Extensiones de los instalables que se buscan al terminar. */
const EXTENSIONES_INSTALABLES = ['.msi', '.exe', '.deb', '.AppImage', '.dmg']

/** Carpeta reservada para los instalables finales (no se versiona en git). */
const CARPETA_EMPAQUETADO = path.join(RAIZ, 'empaquetado')

function leerArgumentos(argumentos) {
  const opciones = { rapido: false, paquetes: null, sinComprobaciones: false }
  for (let indice = 0; indice < argumentos.length; indice += 1) {
    const argumento = argumentos[indice]
    if (argumento === '--rapido') {
      opciones.rapido = true
    } else if (argumento === '--sin-comprobaciones') {
      opciones.sinComprobaciones = true
    } else if (argumento.startsWith('--paquetes=')) {
      opciones.paquetes = argumento.slice('--paquetes='.length)
    } else if (argumento === '--paquetes') {
      indice += 1
      opciones.paquetes = argumentos[indice] ?? ''
    } else {
      console.error(`Opción no reconocida: ${argumento}`)
      process.exit(1)
    }
  }
  return opciones
}

/** Envuelve en comillas un argumento si contiene espacios o caracteres especiales. */
function citarArgumento(argumento) {
  return /[\s"']/.test(argumento) ? `"${argumento.replaceAll('"', '\\"')}"` : argumento
}

function ejecutar(nombre, comando, argumentos, carpeta = RAIZ) {
  console.log(`\n▶ ${nombre}`)
  // En Windows los comandos (npm, cargo) son archivos .cmd y necesitan la shell;
  // para evitar avisos de Node se pasa una sola línea de comandos en vez de una lista.
  const orden = [comando, ...argumentos.map(citarArgumento)].join(' ')
  const resultado = spawnSync(orden, {
    cwd: carpeta,
    stdio: 'inherit',
    shell: true,
  })
  if (resultado.error) {
    console.error(`✗ No se pudo ejecutar «${comando}»: ${resultado.error.message}`)
    process.exit(1)
  }
  if (resultado.status !== 0) {
    console.error(`✗ Falló: ${nombre}`)
    process.exit(resultado.status ?? 1)
  }
}

function formatearTamano(bytes) {
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`
}

/** Recorre una carpeta y devuelve los archivos con sus rutas relativas a la raíz. */
function buscarArchivos(carpeta, encontrados = []) {
  if (!existsSync(carpeta)) {
    return encontrados
  }
  for (const entrada of readdirSync(carpeta, { withFileTypes: true })) {
    const ruta = path.join(carpeta, entrada.name)
    if (entrada.isDirectory()) {
      if (entrada.name.endsWith('.app')) {
        encontrados.push({ ruta, esCarpeta: true })
      } else {
        buscarArchivos(ruta, encontrados)
      }
    } else {
      encontrados.push({ ruta, esCarpeta: false })
    }
  }
  return encontrados
}

function buscarInstalables() {
  const carpetaPaquetes = path.join(RAIZ, 'src-tauri', 'target', 'release', 'bundle')
  return buscarArchivos(carpetaPaquetes).filter(
    ({ ruta, esCarpeta }) => esCarpeta || EXTENSIONES_INSTALABLES.includes(path.extname(ruta)),
  )
}

/** Copia los instalables a la carpeta reservada y muestra su ruta final. */
function copiarInstalables() {
  const instalables = buscarInstalables()
  if (instalables.length === 0) {
    console.log('\nNo se encontraron instalables en src-tauri/target/release/bundle')
    return
  }
  mkdirSync(CARPETA_EMPAQUETADO, { recursive: true })
  for (const { ruta, esCarpeta } of instalables) {
    const destino = path.join(CARPETA_EMPAQUETADO, path.basename(ruta))
    if (esCarpeta) {
      // Se sustituye la carpeta entera (.app en macOS) para no dejar restos de otra compilación.
      rmSync(destino, { recursive: true, force: true })
      cpSync(ruta, destino, { recursive: true })
    } else {
      copyFileSync(ruta, destino)
    }
  }
  console.log(`\nInstalables copiados a ${path.relative(RAIZ, CARPETA_EMPAQUETADO)}/:`)
  for (const { ruta } of instalables) {
    const destino = path.join(CARPETA_EMPAQUETADO, path.basename(ruta))
    const relativa = path.relative(RAIZ, destino)
    const esCarpeta = statSync(destino).isDirectory()
    if (esCarpeta) {
      console.log(`  - ${relativa}`)
    } else {
      console.log(`  - ${relativa} (${formatearTamano(statSync(destino).size)})`)
    }
  }
}

function mostrarEjecutableRapido() {
  const nombre = process.platform === 'win32' ? 'terrario.exe' : 'terrario'
  const ruta = path.join(RAIZ, 'src-tauri', 'target', 'debug', nombre)
  if (existsSync(ruta)) {
    console.log(`\nEjecutable de depuración: ${path.relative(RAIZ, ruta)}`)
  }
}

const opciones = leerArgumentos(process.argv.slice(2))
const paquetesDelSistema = PAQUETES_POR_SISTEMA[process.platform]

if (opciones.paquetes !== null) {
  if (!paquetesDelSistema) {
    console.error(`Sistema no admitido para empaquetar: ${process.platform}`)
    process.exit(1)
  }
  const pedidos = opciones.paquetes
    .split(',')
    .map((paquete) => paquete.trim().toLowerCase())
    .filter(Boolean)
  const desconocidos = pedidos.filter((paquete) => !paquetesDelSistema.includes(paquete))
  if (pedidos.length === 0 || desconocidos.length > 0) {
    console.error(
      `Paquetes no válidos para ${process.platform}: «${opciones.paquetes}». ` +
        `Se admiten: ${paquetesDelSistema.join(', ')}`,
    )
    process.exit(1)
  }
  opciones.paquetes = pedidos.join(',')
}

if (!opciones.sinComprobaciones) {
  ejecutar('Estilo de código (ESLint)', 'npm', ['run', 'lint'])
  ejecutar('Tipos de Rust (cargo check)', 'cargo', ['check'], path.join(RAIZ, 'src-tauri'))
}

if (opciones.rapido) {
  // Compilación de depuración sin instalables: sirve para comprobar que compila.
  ejecutar('Compilación rápida (depuración, sin instalables)', 'npm', [
    'run',
    'tauri',
    '--',
    'build',
    '--debug',
    '--no-bundle',
  ])
  mostrarEjecutableRapido()
} else {
  const paquetes = opciones.paquetes ?? paquetesDelSistema?.join(',')
  if (!paquetes) {
    console.error(`Sistema no admitido para empaquetar: ${process.platform}`)
    process.exit(1)
  }
  ejecutar(`Compilación de instalables (${paquetes})`, 'npm', [
    'run',
    'tauri',
    '--',
    'build',
    '--bundles',
    paquetes,
  ])
  copiarInstalables()
}
