---
version: '1.6'
fecha: 2026-12-27
estado: ACTIVO
descripcion: 'Tipos del dominio, stores de Zustand, comandos de Tauri y persistencia local.'
area: arquitectura
audiencia: desarrollador
---

# Modelo de datos, estado y persistencia

> Documenta los tipos del dominio, los stores de Zustand, los comandos del backend y lo que se
> guarda en el almacenamiento local. Refleja el estado real del código (Fases 1 y 2 completadas;
> extras en curso). Mantenlo sincronizado con el código.

## Tipos del dominio (`src/tipos/`)

### Bóveda — `boveda.ts`

- `NodoDelArbol`: `nombre`, `ruta` (relativa a la raíz de la bóveda, con barras `/`), `esCarpeta` y
  `hijos`. Los archivos y las carpetas vacías tienen `hijos: []`.

### Isla de contenidos (utilidades, sin store) — `utilidades/islaDeContenidos.ts`

- `ArchivoIsla`: `ruta`, `nombre`, `tipo` (`TipoDeContenido`), `zona`, `posicion` (`Vector3`),
  `tamano` y `semilla`.
- `ZonaIsla`: `id`, `nombre`, `ruta` (o `null` en la raíz), `anguloInicial`, `anguloFinal`,
  `numeroArchivos`, `archivos` y `anclaEtiqueta`.
- `IslaContenidos`: `semilla`, `zonas`, `archivos` (los dibujados, como máximo 500),
  `totalArchivos`, `archivosOmitidos` y `radioCentral`. Se construye con
  `construirIslaDeContenidos(arbol)` de forma determinista a partir del árbol.
- `EscenaIsla` (`geometriaIsla.ts`): terreno, árboles, zonas y agua; se construye con
  `construirEscenaIsla(isla)`.

### Visualizador — `visualizador.ts`

- `IdentificadorDistribucion`: unión de `'tresColumnas'`, `'cuatroTarjetas'`,
  `'cuatroColumnas'` y `'seisTarjetas'`. La configuración (etiqueta, columnas y filas) está en
  `src/utilidades/distribuciones.ts`: 3×1, 2×2, 4×1 y 3×2.
- `ContenidoAbierto`: `ruta` relativa a la bóveda y `nombre` visible.
- `IdentificadorHerramienta`: herramienta de sesión que se puede abrir como pestaña; de momento
  solo `'dados'`.
- `TipoDado`: unión `4 | 6 | 8 | 10 | 12 | 20 | 100`.
- `ConfiguracionDados`: `tipoDado`, `cantidad` (de 1 a 20) y `modificador` (de −99 a +99).
- `ResultadoTirada`: `tipoDado`, `cantidad`, `modificador`, `dados` (valor de cada dado, en orden)
  y `total`.
- `PestanaArchivo`: extiende `ContenidoAbierto` con `tipo: 'archivo'`.
- `PestanaDados`: `tipo: 'herramienta'`, `herramienta: 'dados'`, `configuracion` y
  `ultimoResultado` (`ResultadoTirada | null`).
- `PestanaVisualizador`: unión `PestanaArchivo | PestanaDados`.
- `TarjetaVisualizador`: `id` (`tarjeta-0`, `tarjeta-1`…), `pestanas` (lista de
  `PestanaVisualizador` sin claves duplicadas) y `pestanaActiva` (clave de la pestaña o `null`). La
  clave de una pestaña la da `utilidades/pestanas.ts`: la ruta si es un archivo y
  `herramienta:<id>` si es una herramienta (`herramienta:dados`).
- `DatosArrastreArchivo`, `DatosArrastrePestana` (`idTarjeta`, `clave` y `nombre`) y
  `DatosArrastreHerramienta` (`herramienta`): datos que viajan con dnd-kit al arrastrar desde la
  barra lateral, desde una pestaña o desde el bloque de herramientas.
- `DatosDestinoTarjeta`: identifica una tarjeta como destino al soltar.

### Sesión — `sesion.ts`

- `SesionGuardada`: `version` (1), `rutaBoveda`, `distribucion`, `tarjetas` y `tarjetaActivaId`.

### Tema — `tema.ts`

- `ModoTema`: `'claro' | 'oscuro'` (modo de color para controles nativos y CodeMirror).
- `NombreTema`: `'oscuro' | 'claro' | 'vivero' | 'nautilus' | 'akkoro' | 'samjoko' | 'marea'`.
- `IdentificadorTema`: `NombreTema | 'personalizado-${string}'`.
- `DefinicionTema`: `id`, `nombre` legible y `modo`. Los temas integrados están en
  `src/estado/estadoTemas.ts`; `obtenerModoTema(nombre, temas)` devuelve el modo de un tema.
- `TemaPersonalizado`: `id` (`personalizado-…`), `nombre`, `modo` y `tokens` (valores de los 36
  tokens de interfaz). `DatosTemaPersonalizado` añade `id` opcional para editar;
  `ResultadoImportacionTema` es `{ ok: true, id }` o `{ ok: false, error }`.

## Stores de Zustand (`src/estado/`)

### `usarEstadoBoveda` (`estadoBoveda.ts`)

- Estado: `rutaBoveda` (`string | null`), `arbol` (`NodoDelArbol[]`), `filtro`, `cargando` y
  `error`.
- Acciones:
  - `abrirBoveda()`: abre el diálogo nativo, lee el árbol y, al abrir una bóveda, vacía las
    tarjetas del visualizador.
  - `cerrarBoveda()`: limpia la bóveda abierta (sin botón en la interfaz por ahora).
  - `cambiarFiltro(filtro)`: actualiza el filtro por nombre.
  - `crearNotaEnCarpeta`, `renombrarNodo` y `borrarNodo`: llaman al comando Rust correspondiente
    y vuelven a leer el árbol.

### `usarEstadoVisualizador` (`estadoVisualizador.ts`)

- Estado: `barraLateralVisible`, `distribucion`, `tarjetas` y `tarjetaActivaId`.
- Acciones: `alternarBarraLateral`, `cambiarDistribucion`, `limpiarTarjetas`, `abrirArchivo`,
  `abrirArchivoEnTarjeta`, `abrirHerramienta`, `abrirHerramientaEnTarjeta`, `activarTarjeta`,
  `activarPestana`, `cerrarPestana`, `moverPestana`, `actualizarConfiguracionDados` y
  `registrarResultadoDados`.
- Reglas:
  - `abrirArchivo` (clic en el árbol) abre en la primera tarjeta vacía o, si no hay, en la tarjeta
    activa.
  - `abrirArchivoEnTarjeta` (soltar un archivo) añade o activa la pestaña en la tarjeta de destino.
  - `abrirHerramienta` (clic en el icono de la barra lateral) abre o activa la herramienta en la
    tarjeta activa; `abrirHerramientaEnTarjeta` hace lo mismo en la tarjeta de destino (soltar el
    icono). Cada tarjeta tiene como máximo una pestaña de la misma herramienta.
  - `moverPestana` mueve una pestaña a otra tarjeta sin duplicarla.
  - `cambiarDistribucion` conserva las tarjetas por posición; si sobran tarjetas, sus pestañas pasan
    a la última tarjeta para no perderlas. Si la última ya tiene una pestaña con la misma clave (por
    ejemplo, dados), se conserva la de la última tarjeta.
  - `cerrarPestana` activa la pestaña vecina si se cierra la activa.
  - `limpiarTarjetas` crea tarjetas vacías para la distribución actual.
  - `actualizarConfiguracionDados` y `registrarResultadoDados` cambian la configuración y el último
    resultado de la pestaña de dados de una tarjeta.

### `usarEstadoTemas` (`estadoTemas.ts`)

- Constantes: `TEMAS_DISPONIBLES` (los 7 integrados), `TEMAS_HABILITADOS` (los que muestra el
  selector: filtra los deshabilitados) e `IDS_TEMAS_DESHABILITADOS` (`oscuro`, `claro` y `marea`).
  `TEMA_POR_DEFECTO` es `samjoko`.
- Estado: `temaActivo` (`IdentificadorTema`), `temasDisponibles` (integrados habilitados y
  personalizados) y `temasPersonalizados` (`TemaPersonalizado[]`).
- Acciones: `cambiarTema`, `alternarTema` (legado: alterna `oscuro`/`claro`, ambos deshabilitados),
  `guardarTemaPersonalizado` (crea o edita y devuelve el id), `eliminarTemaPersonalizado` (si era
  el activo, vuelve a `TEMA_POR_DEFECTO`) e `importarTemaPersonalizado(textoJson)` (valida y crea
  el tema).
- Efectos: los temas integrados aplican `data-tema` en `<html>`; los personalizados aplican
  `data-tema="personalizado"` y sus 36 tokens como variables en línea. Guarda el tema activo en
  `terrario:tema` y los personalizados en `terrario:temasPersonalizados`.
  `inicializarTema()` se ejecuta en `main.tsx` antes de renderizar: lee y valida los temas
  personalizados y el tema guardado (si no está habilitado o no es válido, usa `samjoko`).
- `utilidades/temasPersonalizados.ts`: metadatos de los 36 tokens (`TOKENS_TEMA`), validación
  (`validarTokens`, `validarDatosTema`, `analizarTemaImportado`), serialización (`serializarTema`),
  lectura/escritura en `localStorage`, creación de ids y aplicación/limpieza de tokens en línea.

### `estadoSesion.ts` (no es un store)

- `restaurarUltimaSesion()`: lee y valida la sesión guardada, vuelve a leer el árbol de la bóveda,
  descarta las pestañas de archivos que ya no existen (las de herramientas se conservan) y escribe
  `rutaBoveda` y `arbol` en `usarEstadoBoveda`, y `distribucion`, `tarjetas` y `tarjetaActivaId`
  en `usarEstadoVisualizador`. Si falla, deja un mensaje en `error` de la bóveda y conserva la
  sesión guardada.
- `iniciarPersistenciaDeSesion()`: se suscribe a ambos stores después de restaurar y guarda la
  sesión cuando cambia algún dato relevante. Si no hay bóveda abierta, borra la sesión guardada.

### `usarEstadoNavegacion` (`estadoNavegacion.ts`)

- Estado: `seccionActiva` (`SeccionAplicacion`) y `cambiarSeccion`.
- Persiste la sección activa en `terrario:seccion`; al leerla, si no es válida, vuelve a
  `visualizador`. `inicializarNavegacion()` se ejecuta en `main.tsx` antes de renderizar.

## Persistencia local (`src/utilidades/persistencia.ts`)

| Clave                          | Contenido                                                    | Quién la escribe      |
| ------------------------------ | ------------------------------------------------------------ | --------------------- |
| `terrario:tema`                | id del tema activo (`samjoko`, `vivero`, `personalizado-…`…) | `estadoTemas.ts`      |
| `terrario:temasPersonalizados` | `{ version: 1, temas: TemaPersonalizado[] }`                 | `estadoTemas.ts`      |
| `terrario:sesion`              | JSON de `SesionGuardada` (versión 1)                         | `estadoSesion.ts`     |
| `terrario:seccion`             | id de la sección activa (`visualizador`, `guiaDeUso`…)       | `estadoNavegacion.ts` |

- Las utilidades capturan los errores de `localStorage` (modo privado, cuota, JSON corrupto) y no
  rompen la app.
- Al leer la sesión se valida: versión correcta, bóveda no vacía, distribución conocida, número de
  tarjetas igual al de la distribución, pestañas bien formadas (de archivo o de dados) y sin claves
  duplicadas, y pestaña activa existente (si no, `null`).
- Las pestañas de archivo de sesiones anteriores (sin campo `tipo`) se aceptan como
  `PestanaArchivo`. Las de dados guardan su configuración y su último resultado.
- Al abrir otra bóveda se vacían las tarjetas y la sesión guardada pasa a apuntar a la nueva
  bóveda.

## Comandos de Tauri

Los comandos viven en `src-tauri/src/comandos/boveda.rs` y se registran en `src-tauri/src/lib.rs`.
Los wrappers de TypeScript están en `src/utilidades/comandosDeBoveda.ts` con nombres en `camelCase`.
Todos rechazan rutas absolutas, rutas con `..` o fuera de la bóveda. El árbol omite las entradas
ocultas (las que empiezan por `.`) y no sigue enlaces simbólicos.

| Comando                          | Parámetros                                  | Devuelve         | Qué hace                                                                                                        |
| -------------------------------- | ------------------------------------------- | ---------------- | --------------------------------------------------------------------------------------------------------------- |
| `abrir_dialogo_de_carpeta`       | —                                           | `string \| null` | Abre el diálogo nativo de carpeta; devuelve `null` si se cancela                                                |
| `leer_arbol_de_boveda`           | `rutaBoveda`                                | `NodoDelArbol[]` | Lee el árbol recursivo y ordena carpetas primero y luego por nombre sin distinguir mayúsculas                   |
| `crear_nota`                     | `rutaBoveda`, `rutaCarpeta`, `nombre`       | `string`         | Crea una nota `.md` vacía (añade la extensión si falta) y devuelve su ruta relativa; falla si ya existe         |
| `renombrar_elemento`             | `rutaBoveda`, `rutaRelativa`, `nuevoNombre` | `string`         | Renombra archivo o carpeta y devuelve la nueva ruta relativa; valida el nombre y evita colisiones               |
| `borrar_elemento`                | `rutaBoveda`, `rutaRelativa`                | —                | Borra un archivo o una carpeta con todo su contenido; no permite borrar la raíz                                 |
| `leer_archivo_de_texto`          | `rutaBoveda`, `rutaRelativa`                | `string`         | Solo `.md`, `.markdown`, `.txt`, `.html`, `.htm` y `.csv`; máximo 5 MB; decodifica con reemplazo si no es UTF-8 |
| `escribir_archivo_de_texto`      | `rutaBoveda`, `rutaRelativa`, `contenido`   | —                | Guarda una nota `.md` o `.markdown` existente; no crea archivos                                                 |
| `leer_imagen_de_boveda`          | `rutaBoveda`, `rutaRelativa`                | `string`         | Devuelve la imagen como data URL base64 (`jpg/jpeg`, `png`, `gif`, `webp`, `bmp`, `svg`, `avif`); máximo 25 MB  |
| `leer_pdf_de_boveda`             | `rutaBoveda`, `rutaRelativa`                | `string`         | Devuelve el PDF como data URL base64 (`application/pdf`); máximo 50 MB                                          |
| `leer_hoja_de_calculo_de_boveda` | `rutaBoveda`, `rutaRelativa`                | `string`         | Devuelve un libro `.xlsx`/`.xls` como data URL base64 (`application/octet-stream`); máximo 25 MB                |

- Los parámetros en Rust son `snake_case` y Tauri los expone al frontend como `camelCase`
  (`rutaBoveda`, `rutaRelativa`…).
- Validación de nombres al crear o renombrar: no vacío, sin punto inicial, sin caracteres prohibidos
  (`<>:"/\|?*` ni de control) y sin punto ni espacio final.
- Permisos de Tauri (`src-tauri/capabilities/default.json`): `core:default` y `dialog:default`. No
  se usa el plugin `fs`.

## Límites actuales conocidos

- Renombrar o borrar un archivo abierto no actualiza las rutas de las pestañas; al restaurar la
  sesión, las pestañas de archivos inexistentes se descartan.
- Las pestañas de herramientas no dependen de ningún archivo de la bóveda, pero se vacían al abrir
  otra bóveda junto con el resto de tarjetas.
- El visor de imágenes mantiene la imagen completa en memoria como data URL (límite de 25 MB); el
  lightbox reutiliza esa misma data URL.
- No hay pruebas automatizadas; las comprobaciones son `npm run build`, `npm run lint`,
  `npm run format:check` y `cargo check`.
