---
version: '1.10'
fecha: 2026-12-27
estado: ACTIVO
descripcion: 'Visores de contenido: texto, Markdown con enlaces wiki, imágenes, HTML, CSV, PDF y Excel.'
area: visores
audiencia: desarrollador
---

# Formatos y visores

> Detalle de los visores de contenido de Terrario. Refleja el estado real del código de la
> Fase 2 completa (visores de Markdown con enlaces wiki y callouts, texto, imágenes con lightbox,
> HTML, CSV, PDF y hojas de cálculo). Mantenlo sincronizado con el código.

## Selección del visor

`VisorContenido` (`src/componentes/panelVisualizador/visores/VisorContenido.tsx`) decide qué visor
usar según la extensión del archivo (`src/utilidades/formatosDeArchivo.ts`):

| Tipo (`TipoDeContenido`) | Extensiones                                               | Visor              | Estado |
| ------------------------ | --------------------------------------------------------- | ------------------ | ------ |
| `markdown`               | `md`, `markdown`                                          | `VisorMarkdown`    | Hecho  |
| `texto`                  | `txt`                                                     | `VisorTexto`       | Hecho  |
| `imagen`                 | `jpg`, `jpeg`, `png`, `gif`, `webp`, `bmp`, `svg`, `avif` | `VisorImagen`      | Hecho  |
| `html`                   | `html`, `htm`                                             | `VisorHtml`        | Hecho  |
| `csv`                    | `csv`                                                     | `VisorCsv`         | Hecho  |
| `pdf`                    | `pdf`                                                     | `VisorPdf`         | Hecho  |
| `hojaDeCalculo`          | `xlsx`, `xls`                                             | `VisorHojaCalculo` | Hecho  |
| `desconocido`            | cualquier otra                                            | Mensaje de aviso   | —      |

Los archivos desconocidos muestran un aviso de que el formato todavía no se puede mostrar.

## Imágenes

- El backend lee la imagen con el comando `leer_imagen_de_boveda` y la devuelve como data URL
  base64 (máximo 25 MB). El frontend no necesita permisos de sistema de archivos.
- `VisorImagen` muestra la imagen ajustada al ancho de la tarjeta con una barra de controles
  encima:
  - Deslizador de zoom (50%–500%), botones de reducir y aumentar (pasos del 25%), porcentaje
    actual y botón para restablecer al 100%.
  - Con zoom mayor que 100% se puede arrastrar la imagen con el ratón o el puntero táctil para
    desplazarse; al volver al 100% se centra y se borra el desplazamiento.
  - Botón de pantalla completa (`Maximize2`) que abre `LightboxImagen`. Un clic en la imagen al
    100% también lo abre.
  - `utilidades/zoomDeImagen.ts` centraliza los límites (50%–500%), el paso y el redondeo de la
    escala.
- `LightboxImagen` es un `<dialog>` modal a pantalla completa:
  - Zoom del 50% al 500% con el deslizador, los botones, la rueda del ratón, doble clic (alterna
    100% y 200%) y las teclas `+`/`=` (acercar), `-` (alejar) y `0` (ajustar a la pantalla).
  - Con zoom mayor que 100% se puede arrastrar la imagen con el ratón o el puntero táctil para
    desplazarse (se usa captura de puntero).
  - Se cierra con el botón de cerrar o con `Esc`. Al volver al 100% se centra de nuevo.
  - El fondo es oscuro para que la imagen destaque; el nombre del archivo se muestra en la barra
    superior.

## Texto plano

- `VisorTexto` carga el archivo con `leer_archivo_de_texto` (máximo 5 MB) y lo muestra en un `<pre>`
  con saltos de línea respetados y desplazamiento propio. Es de solo lectura.

## Markdown

- `VisorMarkdown` carga la nota con `leer_archivo_de_texto` y la muestra renderizada por defecto con
  `react-markdown` + `remark-gfm` (tablas y checkboxes GFM).
- El botón **Editar** abre un editor CodeMirror 6 con resaltado de Markdown; el botón **Vista
  previa** vuelve al modo lectura. El editor ocupa el alto disponible de la tarjeta y tiene su
  propia barra de desplazamiento vertical cuando el texto no cabe.
- Guardado: autoguardado con retardo de 800 ms, botón **Guardar ahora**, atajo `Ctrl/Cmd+S` y
  guardado de lo pendiente al cerrar la pestaña o cambiar de contenido, mediante
  `escribir_archivo_de_texto` (solo notas `.md`/`.markdown` existentes dentro de la bóveda).
- Enlaces wiki `[[...]]`: se convierten y navegan en modo solo lectura (detalle en
  `docs/SPEC - ENLACES-WIKI.md`). Al hacer clic se abre la nota destino como nueva pestaña de la
  tarjeta activa o en la primera tarjeta vacía.
- Callouts estilo Obsidian: los blockquotes que empiezan por `[!tipo]` se renderizan como callouts
  con color según el tipo (tokens de estado del tema) y un título opcional:
  `> [!note] Título`. Sin título se usa el nombre del tipo en castellano. Tipos admitidos (con
  alias en castellano): nota (`note`), información (`info`), resumen (`abstract`, `summary`,
  `tldr`), consejo (`tip`, `hint`, `important`), éxito (`success`, `check`, `done`), pregunta
  (`question`, `help`, `faq`), aviso (`warning`, `caution`, `attention`), peligro (`danger`,
  `error`, `failure`, `fail`, `missing`, `bug`), ejemplo (`example`), tarea (`todo`) y cita
  (`quote`, `cite`). Un tipo desconocido deja el blockquote normal. Los marcadores de plegado
  (`[!note]-` / `[!note]+`) se aceptan, pero el callout siempre se muestra desplegado. Se
  implementa con `pluginDeCallouts` (`src/utilidades/callouts.ts`), sin librerías nuevas.

## HTML

- `VisorHtml` lee el archivo con `leer_archivo_de_texto` y lo muestra en un `<iframe>` con `srcDoc`
  y `sandbox=""`: la página se aísla y **no se ejecutan scripts** ni se conceden permisos.
- La barra superior avisa de que la vista es aislada. Los recursos externos y relativos no se
  cargan; las imágenes y estilos incrustados sí.

## CSV

- `VisorCsv` lee el archivo con `leer_archivo_de_texto` y lo analiza con `analizarCsv`
  (`src/utilidades/csv.ts`), un analizador propio sin librería externa.
- Detecta el delimitador de la primera línea (coma, punto y coma o tabulador), respeta campos entre
  comillas, comillas dobles escapadas (`""`) y saltos de línea dentro de comillas, y quita el BOM.
- La primera fila es la cabecera; las filas vacías se descartan y las filas más cortas se completan
  con celdas vacías.
- La interfaz ofrece filtro de texto (busca en todas las celdas sin distinguir mayúsculas) y orden
  ascendente/descendente por columna al pulsar en la cabecera (orden numérico y alfabético en
  castellano). Muestra cuántas filas se ven del total.

## PDF

- El backend lee el PDF con `leer_pdf_de_boveda` (data URL base64, máximo 50 MB) y el frontend lo
  convierte a `Uint8Array` para `react-pdf` (PDF.js). El trabajador de PDF.js (`pdfjs-dist`) se
  empaqueta con Vite desde `VisorPdf.tsx`.
- **Navegación**: botones anterior/siguiente y campo para escribir el número de página (se confirma
  con Enter o al salir del campo); se muestra «de N» páginas.
- **Zoom**: del 50% al 300% con botones de acercar y alejar; modo **Ajustar al ancho** activado por
  defecto (se recalcula al cambiar el tamaño del panel).
- **Búsqueda**: al enviar el término se recorre el texto de todas las páginas (sin distinguir
  mayúsculas) y se muestran las coincidencias; los botones de anterior/siguiente saltan a la página
  de cada coincidencia y las coincidencias visibles se resaltan en la capa de texto.
- **Miniaturas**: panel lateral opcional con todas las páginas; un clic salta a esa página.

## Hojas de cálculo (`xlsx`/`xls`)

- `VisorHojaCalculo` lee el libro con `leer_hoja_de_calculo_de_boveda` (data URL base64, máximo
  25 MB) y lo analiza con SheetJS (`xlsx`).
- Si el libro tiene varias hojas, se muestran pestañas para cambiar de hoja. La primera fila de
  cada hoja es la cabecera; las filas vacías se descartan y las filas más cortas se completan con
  celdas vacías.
- La tabla es la misma que la del CSV (`TablaInteractiva`): filtro de texto y orden
  ascendente/descendente por columna. Al cambiar de hoja se reinician filtro y orden.
- Límite conocido: las fórmulas se muestran con su resultado calculado por SheetJS (no se recalcula
  en los formatos que no guardan caché).

## Estado de los visores

Todos los visores de la tabla están implementados y la Fase 2 está completada (también la isla
low-poly de Animación de contenidos, con contrato en `docs/SPEC - ANIMACION-DE-CONTENIDOS.md`).
El estado de las fases y de las tareas vive en `docs/PROY - ROADMAP.md`. El detalle de temas está
en `docs/SPEC - SISTEMA-DE-TEMAS.md`, y el de atajos y accesibilidad en
`docs/REF - ARQUITECTURA.md`.
