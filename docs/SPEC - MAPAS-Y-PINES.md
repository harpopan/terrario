---
version: '1.1'
fecha: 2026-12-23
estado: ACTIVO
descripcion: 'Pines sobre imágenes: archivo por imagen, colores, título y nota.'
area: visores
audiencia: desarrollador
---

# Mapas con pines

> Extra de la Fase 3 (`docs/PROY - ROADMAP.md`): **notas sobre imagen**. Un mapa es una imagen
> abierta en el visor de imágenes; encima se colocan pines de varios colores, con título y nota.
> La imagen y sus pines se guardan en la misma bóveda, sin tocar el contenido original.

## Alcance

- Pin = un punto sobre una imagen con **color**, **título** y **nota**.
- Varios pines por imagen, cada uno con su color de una paleta cerrada.
- Los pines se ven siempre que se muestre la imagen (tarjeta y lightbox).
- Se crean, mueven, editan y borran desde el visor de la tarjeta.
- Fuera de este extra (aplazado): enlaces a notas, iconos por pin, color libre, pines en PDF y
  edición de pines desde el lightbox.

## Archivo de pines

Los pines de cada imagen viven en **un archivo JSON junto a la imagen**, en la misma carpeta:

```
<nombre de la imagen sin extensión>_pines.json
```

- `mapas/ciudad.png` → `mapas/ciudad_pines.json`
- `mapas/region/mapa.webp` → `mapas/region/mapa_pines.json`
- `mapas/version.final.jpg` → `mapas/version.final_pines.json` (solo se quita la última extensión)

Como el nombre es legible, el archivo se reconoce de un vistazo en el explorador de archivos.
Si en la misma carpeta hay dos imágenes con el mismo nombre base y distinta extensión
(`mapa.png` y `mapa.jpg`), comparten el mismo archivo de pines. Ver «Límites conocidos».

### Visibilidad

- `leer_arbol_de_boveda` omite los archivos cuyo nombre termina en `_pines.json`, igual que omite
  los ocultos: no aparecen en la barra lateral ni se pueden abrir como contenido.
- Es un archivo auxiliar de Terrario. La app externa tipo Obsidian puede verlo como archivo JSON
  normal; no se modifica ni se renombra fuera de Terrario.

### Formato

JSON en UTF-8, indentado con 2 espacios y salto de línea final. Máximo 1 MB y 500 pines por imagen.

```json
{
  "version": 1,
  "imagen": "mapas/ciudad.png",
  "pines": [
    {
      "id": "pin-6f1c2a54-8f3e-4c1b-9f7a-2b1d4e5c6a70",
      "x": 0.4125,
      "y": 0.638,
      "color": "rojo",
      "titulo": "Puerta norte",
      "nota": "Custodiada por dos guardias. Se abre al anochecer."
    }
  ]
}
```

| Campo          | Tipo   | Reglas                                                                  |
| -------------- | ------ | ----------------------------------------------------------------------- |
| `version`      | número | `1`. Otra versión se trata como archivo no compatible                    |
| `imagen`       | texto  | Ruta relativa de la imagen en la bóveda. Es informativa                 |
| `pines`        | lista  | Puede estar vacía                                                       |
| `id`           | texto  | Único en la imagen. Se genera como `pin-${crypto.randomUUID()}`          |
| `x`, `y`       | número | Porcentaje de la imagen entre `0` y `1` (4 decimales). Ver «Coordenadas» |
| `color`        | texto  | Uno de los ids de la paleta. Por defecto `rojo`                          |
| `titulo`       | texto  | No vacío, máximo 80 caracteres                                           |
| `nota`         | texto  | Opcional (por defecto `""`), máximo 1000 caracteres                      |

### Lectura y errores

- Si el archivo no existe, la imagen no tiene pines (lista vacía). No se crea nada.
- Si el JSON no es válido o la forma general no encaja (`version` distinta de 1, `pines` no es
  una lista), se trata como **archivo dañado**: se muestra un aviso en el visor, los pines no se
  dibujan y **no se sobrescribe el archivo**. Las acciones de crear y mover quedan deshabilitadas
  y se ofrece el botón «Reiniciar pines de esta imagen», con confirmación, que sustituye el archivo
  por uno vacío. Así se protege la bóveda compartida.
- Un pin con datos inválidos (sin `id`, coordenadas no numéricas o fuera de rango, color
  desconocido) se **descarta uno a uno** sin invalidar el resto: se limita el rango de `x`/`y`,
  se repone el color por `rojo`, el título vacío pasa a «Sin título» y la nota ausente a `""`.
  Los ids repetidos se conservan solo en la primera aparición.

### Escritura y borrado

- Cada acción (crear, mover, editar, borrar un pin) guarda el archivo completo de forma inmediata.
  Si la escritura falla se muestra el error y los cambios siguen en memoria hasta el siguiente
  intento.
- Si se borra el último pin de la imagen, el archivo de pines se elimina de la bóveda.
- **Renombrar la imagen** (`renombrar_elemento`): si existe su archivo de pines, se renombra con
  ella.
- **Borrar la imagen** (`borrar_elemento`): si existe su archivo de pines, se borra también. Al
  borrar o renombrar una carpeta, el archivo se mueve o se borra con ella de forma recursiva.
- Si la imagen se renombra o borra fuera de Terrario (por ejemplo en Obsidian o en el explorador),
  su archivo de pines queda huérfano. No se limpia solo; ver «Límites conocidos».

## Coordenadas

- `x` y `y` son **relativos al tamaño original de la imagen**: `(0, 0)` es la esquina superior
  izquierda y `(1, 1)` la inferior derecha. Así la posición no cambia al redimensionar la tarjeta,
  al hacer zoom ni al abrir el lightbox.
- La punta del pin queda exactamente en `(x, y)`; el icono se dibuja por encima de ese punto.
- Al crear o mover un pin se redondea a 4 decimales y se limita al rango `0`–`1`.
- La posición sobre el tamaño mostrado se calcula con porcentajes del contenedor de la imagen
  (`left: x * 100%`, `top: y * 100%`), y ese contenedor usa la misma transformación de zoom y
  desplazamiento que la imagen.
- El icono del pin **no escala** con el zoom: se contra-escala con `1 / escala` para conservar
  el mismo tamaño en pantalla.

## Colores

Paleta cerrada de 6 colores, definida en `src/utilidades/pines.ts` (`COLORES_DE_PIN`). Color por
defecto: `rojo`.

| id        | Color   | Hex       |
| --------- | ------- | --------- |
| `rojo`    | Rojo    | `#e5484d` |
| `naranja` | Naranja | `#f28c28` |
| `amarillo`| Amarillo| `#e8c02a` |
| `verde`   | Verde   | `#3fa65c` |
| `azul`    | Azul    | `#3b82f6` |
| `morado`  | Morado  | `#9b5de5` |

- La paleta es **fija y no depende del tema**: los pines se dibujan sobre fotos y mapas, no sobre
  la interfaz. Para que se lean sobre cualquier imagen, el icono lleva borde blanco de 1,5 px y
  sombra. Es la única excepción a la regla de que los colores literales viven solo en
  `variablesTema.css`.
- La ficha, el diálogo y los controles sí usan los tokens del tema activo.
- Al crear un pin se recuerda el último color usado en la sesión (`ultimoColor` en el estado).

## Backend (Rust)

Comandos nuevos en `src-tauri/src/comandos/boveda.rs`, registrados en `lib.rs`. Todos rechazan
rutas absolutas, con `..` o fuera de la bóveda, como los actuales. La ruta del archivo de pines se
**deriva siempre de la ruta de la imagen**; el frontend no puede indicar un archivo de destino.

| Comando                 | Parámetros                                | Devuelve         | Qué hace                                                                                              |
| ----------------------- | ----------------------------------------- | ---------------- | ----------------------------------------------------------------------------------------------------- |
| `leer_pines_de_imagen`  | `rutaBoveda`, `rutaImagen`               | `string \| null` | Comprueba que la imagen existe y su extensión es de imagen admitida. Devuelve el contenido del archivo de pines o `null` si no existe (máximo 1 MB) |
| `escribir_pines_de_imagen` | `rutaBoveda`, `rutaImagen`, `contenido` | —                | Crea o sobrescribe el archivo de pines de esa imagen existente. Rechaza más de 1 MB                    |
| `borrar_pines_de_imagen`| `rutaBoveda`, `rutaImagen`               | —                | Borra el archivo de pines de esa imagen si existe (sin error si no existe)                            |

- Extensiones de imagen admitidas: las mismas de `leer_imagen_de_boveda` (`jpg`, `jpeg`, `png`,
  `gif`, `webp`, `bmp`, `svg`, `avif`).
- La validación del JSON se hace en el frontend (`utilidades/pines.ts`), igual que la sesión.
- `leer_carpeta` añade la omisión de `*_pines.json`.
- `renombrar_elemento`: si el elemento es un archivo de imagen y su archivo de pines existe, lo
  renombra con el nuevo nombre.
- `borrar_elemento`: si el elemento es un archivo de imagen y su archivo de pines existe, lo borra
  con ella.

## Frontend

### Tipos — `src/tipos/pines.ts`

```ts
export type ColorDePin = 'rojo' | 'naranja' | 'amarillo' | 'verde' | 'azul' | 'morado'

export interface PinDeMapa {
  id: string
  x: number
  y: number
  color: ColorDePin
  titulo: string
  nota: string
}

export interface ArchivoDePines {
  version: 1
  imagen: string
  pines: PinDeMapa[]
}

export interface EstadoPinesDeImagen {
  cargando: boolean
  error: string | null
  archivoDanado: boolean
  pines: PinDeMapa[]
}
```

### Utilidades — `src/utilidades/pines.ts`

- Constantes: `COLORES_DE_PIN` (id, nombre y hex), `COLOR_PIN_POR_DEFECTO`, `MAXIMO_PINES_POR_IMAGEN`,
  `LARGO_MAXIMO_TITULO`, `LARGO_MAXIMO_NOTA`.
- `rutaDeArchivoDePines(rutaImagen)`: misma carpeta + nombre de la imagen sin la última extensión
  + `_pines.json`.
- `analizarArchivoDePines(texto, rutaImagen)`: valida y normaliza; devuelve
  `{ ok: true, pines }` o `{ ok: false, error }` si el archivo está dañado.
- `serializarArchivoDePines(rutaImagen, pines)`: JSON con la forma del formato.
- `limitarCoordenadaDePin(valor)`: redondea a 4 decimales y limita a `0`–`1`.

### Estado — `src/estado/estadoPines.ts` (Zustand)

- Estado: `pinesPorImagen` (`Record<string, EstadoPinesDeImagen>`, con la ruta de la imagen como
  clave) y `ultimoColor` (`ColorDePin`).
- Acciones:
  - `cargarPines(rutaImagen)`: lee el archivo con `leer_pines_de_imagen` y lo valida. Si ya está
    cargado, no repite la lectura.
  - `crearPin(rutaImagen, { x, y, color })`, `moverPin(rutaImagen, id, x, y)`,
    `editarPin(rutaImagen, id, cambios)` y `borrarPin(rutaImagen, id)`: actualizan el estado y
    guardan (`escribir_pines_de_imagen`, o `borrar_pines_de_imagen` si ya no quedan pines).
  - `reiniciarPines(rutaImagen)`: sustituye un archivo dañado por uno vacío (solo tras confirmar).
  - `limpiarPines()`: vacía el estado al cerrar la bóveda o abrir otra.
- Dos tarjetas que muestran la misma imagen comparten el estado y los pines.

### Componentes — `src/componentes/panelVisualizador/visores/`

- `CapaDePines.tsx`: overlay absoluto sobre la imagen, dentro de la `VisorImagen` y de
  `LightboxImagen`. Recibe la lista de pines, la escala y los manejadores. Cada pin es un
  `<button>` con `aria-label` «Pin: {titulo}» que muestra el icono `MapPin` de Lucide relleno con
  el color del pin. Solo los botones reciben el puntero: el resto de la capa no bloquea el
  arrastre de la imagen.
- `FichaDePin.tsx`: panel flotante junto al pin seleccionado. Muestra una muestra de color, el
  título, la nota (con saltos de línea) y, en la tarjeta, los botones **Editar** y **Borrar** (con
  confirmación). Se cierra con la ×, con `Esc` o al pulsar fuera. En el lightbox es de solo lectura.
- `DialogoDePin.tsx`: `<dialog>` modal para crear o editar. Campos: color (6 botones de muestra con
  `aria-pressed`), título (obligatorio, máximo 80) y nota (área de texto, máximo 1000). Cancelar
  no guarda nada; al crear, el pin no se añade hasta guardar.

### Interacción en `VisorImagen`

- La barra de controles añade un botón **Pines** (`MapPin`, `aria-pressed`) que activa el modo
  edición.
- **Modo inactivo:** los pines se ven y un clic en uno abre su ficha. El clic en la imagen sigue
  abriendo el lightbox al 100 %, como hoy.
- **Modo activo:** un clic en una zona libre de la imagen propone un pin en ese punto (color =
  último usado) y abre `DialogoDePin`; arrastrar un pin lo mueve y guarda al soltar; el clic en la
  imagen no abre el lightbox (el botón de pantalla completa sigue disponible). Con el modo activo
  aparece además el botón «Añadir pin en el centro» para crear un pin con teclado (luego se mueve
  arrastrando o se edita su posición no; ver límites).
- Un pin en movimiento no escribe en disco en cada píxel: guarda una sola vez al soltar el puntero.
- Mientras se arrastra un pin, la imagen no se desplaza.
- Accesibilidad: los pines son enfocables con `Tab`, se activan con `Enter` y `Espacio`, la ficha
  tiene foco visible y el diálogo usa `<dialog>` nativo con `Esc`.

### Lightbox

- Muestra los mismos pines con la misma posición relativa y contra-escala.
- Es de solo lectura: un clic en un pin abre la ficha sin botones de editar ni borrar.

### Estilos — `src/estilos/estilosGlobales.css`

Clases descriptivas nuevas: `.capaPines`, `.pinMapa`, `.pinMapaSeleccionado`, `.fichaPin`,
`.cabeceraFichaPin`, `.muestraColorPin`, `.dialogoPin`, `.selectorColorPin`. El resto (barra,
botón Pines, ficha y diálogo) usa los tokens del tema activo.

## Límites conocidos

- Solo imágenes: los PDF y el resto de visores no admiten pines.
- Dos imágenes con el mismo nombre base y distinta extensión en la misma carpeta (`mapa.png` y
  `mapa.jpg`) comparten archivo de pines. No se resuelve con sufijos: el campo `imagen` del archivo
  indica a qué imagen pertenecían y, si no coincide, el visor muestra un aviso al crear un pin.
- Un archivo de pines huérfano (imagen renombrada o borrada fuera de Terrario) no se borra solo;
  queda oculto en el árbol.
- El lightbox no permite crear ni mover pines.
- No se puede cambiar la posición de un pin con teclado; el botón «Añadir pin en el centro» cubre
  la creación mínima.
- No hay color personalizado ni enlaces a notas en esta versión.
- Si dos instancias de la app abren la misma bóveda y editan los pines de la misma imagen, gana la
  última escritura.
- Renombrar o borrar un archivo abierto no actualiza las pestañas (límite ya conocido del
  visualizador).

## Tareas de implementación

- [ ] T1 — Backend: comandos `leer_pines_de_imagen`, `escribir_pines_de_imagen` y
      `borrar_pines_de_imagen`; omitir `*_pines.json` en el árbol; renombrar/borrar el archivo de
      pines junto a su imagen.
- [ ] T2 — Tipos y utilidades: `tipos/pines.ts` y `utilidades/pines.ts` con validación y
      serialización.
- [ ] T3 — Estado: `estadoPines.ts` con carga, cambios y guardado.
- [ ] T4 — Visor: `CapaDePines`, `FichaDePin` y `DialogoDePin`; botón Pines y modo edición en
      `VisorImagen`.
- [ ] T5 — Lightbox: pines en solo lectura.
- [ ] T6 — Estilos, accesibilidad y documentación (README, ROADMAP y DECISIONES).

## Comprobaciones

`npm run build`, `npm run lint`, `npm run format:check` y `cargo check` (en `src-tauri/`). La
comprobación visual se hace con `npm run tauri dev`.
