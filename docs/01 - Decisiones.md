# Decisiones del proyecto

Registro de decisiones de producto y técnicas. Cada decisión nueva se añade aquí para no reabrir
debates ya resueltos.

## Posicionamiento (clave)

Terrario es un **visualizador de sesión**, generalista (rol y videojuegos). No es un gestor de
conocimiento: la organización y el enlazado se hacen en una app externa tipo Obsidian. Terrario
**comparte las mismas carpetas** que esa app y, por tanto, prioriza no estropearlas.

## Decisiones de producto

| Tema                           | Decisión                                                        | Notas                                                     |
| ------------------------------ | --------------------------------------------------------------- | --------------------------------------------------------- |
| Propósito                      | **Visualizador de sesión**: muchos documentos abiertos a la vez | Rol y videojuegos, sin modos separados                    |
| Apariencia                     | Tipo Visual Studio Code                                         | Barra lateral izquierda + panel visualizador derecho      |
| Tecnología                     | **Tauri 2** (Rust mínimo + TypeScript)                          | Binarios ligeros, multi-OS, icono personalizado sencillo  |
| Bóvedas                        | **Comparte carpetas** con la app tipo Obsidian                  | Prioriza no estropearlas: nada destructivo sin confirmar  |
| Modelo de bóveda               | **Una bóveda a la vez**                                         | Una carpeta por partida/juego                             |
| Edición de Markdown            | **Lectura + edición puntual**                                   | Editor simple para corregir; no es el editor principal    |
| Guardado de Markdown           | **Autoguardado + `Ctrl/Cmd+S`**                                 | Ambos mecanismos                                          |
| Enlaces wiki                   | **Solo lectura** (render + navegación)                          | La edición/enlazado se hace en la app externa             |
| Búsqueda                       | **Solo filtro por nombre**                                      | Texto completo descartado (lo cubre la app externa)       |
| Sesión                         | **Restaurar última sesión** automáticamente                     | Bóveda, distribución y pestañas                           |
| Tema                           | **Sistema de temas completo**                                   | Oscuro/claro de base en Fase 1; editor de temas en Fase 2 |
| Iconos de distribución         | **Esquina superior derecha del visualizador**                   | Control segmentado compacto, con tooltip y estado activo  |
| Idioma de la interfaz          | **Solo castellano**                                             | Código y UI en castellano                                 |
| Gestión de archivos            | Crear nota + renombrar/borrar **con confirmación**              | Comparte bóvedas: lectura mayoritariamente                |
| Estructura de la barra lateral | **Árbol de carpetas expandible**                                | Respeta subcarpetas                                       |
| Alcance de Markdown            | **Básico + tablas, checkboxes y callouts**                      | Mermaid/embeds descartados por ahora                      |
| Imágenes                       | **Clic para ampliar (lightbox/zoom)**                           | Útil para mapas y arte                                    |
| Icono de la app                | **Icono definitivo**                                            | Original en `assets/Terrario - Logo Final.png`            |

## Formatos soportados

| Formato                             | Alcance                                            | Fase            | Estado                      |
| ----------------------------------- | -------------------------------------------------- | --------------- | --------------------------- |
| Markdown (`.md`)                    | Renderizado + edición puntual                      | Fase 1          | Implementado                |
| Texto plano (`.txt`)                | Visualización                                      | Fase 1          | Implementado                |
| Imágenes (`jpg/png/webp…`)          | Visualización + lightbox/zoom                      | Fase 1 / Fase 2 | Implementado                |
| **PDF**                             | Ver + navegar (zoom, búsqueda interna, miniaturas) | Fase 2          | Implementado                |
| **HTML**                            | Visualización de páginas guardadas                 | Fase 2          | Implementado                |
| **Hojas de cálculo (`xlsx`/`csv`)** | Tablas interactivas (ordenar/filtrar)              | Fase 2          | CSV hecho; `xlsx` pendiente |

## Extras (en orden de prioridad)

1. Tiradas de dados.
2. Mapas con pines.
3. _(opcional)_ Línea temporal.

## Descartado explícitamente (lo cubre la app externa)

- Búsqueda de texto completo.
- Grafo de relaciones.
- Edición de enlaces wiki.

## Decisiones técnicas

| Tema                            | Decisión                                                                                                                                                       | Alternativas                                                                                                                                                                                                                                                    |
| ------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Framework de UI                 | **React + TypeScript + Vite** ✅ confirmado                                                                                                                    | Vue, Svelte                                                                                                                                                                                                                                                     |
| Gestión de estado               | **Zustand**                                                                                                                                                    | Redux, Context                                                                                                                                                                                                                                                  |
| Editor de código                | **CodeMirror 6** (`@uiw/react-codemirror` + `@codemirror/lang-markdown`)                                                                                       | Monaco. Tema `vscodeDark`/`vscodeLight` (`@uiw/codemirror-theme-vscode`) según el tema activo                                                                                                                                                                   |
| Renderizado Markdown            | **react-markdown + remark-gfm** (callouts y wikilinks propios en Fase 2)                                                                                       | markdown-it                                                                                                                                                                                                                                                     |
| Visor de PDF                    | **PDF.js** (`react-pdf` + `pdfjs-dist`) con trabajador empaquetado por Vite; comando Rust `leer_pdf_de_boveda` que devuelve data URL base64 (máximo 50 MB)     | `react-pdf` con `<Document>`/`<Page>`; navegación, zoom (50%–300% y ajustar al ancho), búsqueda de texto por páginas con resaltado y miniaturas. Detalle en `docs/06 - Formatos y visores.md`                                                                   |
| Hojas de cálculo                | **CSV con analizador propio (sin librería)**: tabla con filtro y orden por columna; `xlsx` pendiente de decidir                                                | SheetJS para `xlsx`; el CSV se parsea en `src/utilidades/csv.ts` respetando comillas, saltos de línea y detectando el delimitador (`,`, `;` o tabulador)                                                                                                        |
| Visor de HTML                   | **`<iframe>` con `srcDoc` y `sandbox` vacío (sin scripts)**                                                                                                    | Aísla la página guardada del resto de la app: no se ejecuta JavaScript ni se codean permisos. Lectura con el comando `leer_archivo_de_texto`                                                                                                                    |
| Drag & drop                     | **dnd-kit** (`@dnd-kit/core`)                                                                                                                                  | HTML5 nativo                                                                                                                                                                                                                                                    |
| Iconos de UI                    | **Lucide React**                                                                                                                                               | Font Awesome, Feather                                                                                                                                                                                                                                           |
| Identificador de paquete        | `com.terrario.app`                                                                                                                                             | —                                                                                                                                                                                                                                                               |
| Lint y formato                  | **ESLint 10 (flat config) + Prettier**                                                                                                                         | oxlint (el que propone `create-vite`), Biome                                                                                                                                                                                                                    |
| Versión de TypeScript           | **~5.9** (fijada)                                                                                                                                              | TypeScript 7 (el que propone `create-vite`), incompatible con `typescript-eslint` por ahora                                                                                                                                                                     |
| Icono                           | **Icono definitivo generado con `tauri icon`**                                                                                                                 | Original `assets/Terrario - Logo Final.png`; versión cuadrada con margen en `assets/Terrario - Icono.png`                                                                                                                                                       |
| Aplicación de temas             | **Atributo `data-tema` en `<html>` + store Zustand con `localStorage`**                                                                                        | Permite añadir temas nuevos en Fase 2 con solo unas variables CSS                                                                                                                                                                                               |
| Acceso a archivos               | **Plugin `dialog` para elegir carpeta + comandos Rust propios para el árbol, leer/escribir notas y leer imágenes**                                             | No se usa el plugin `fs`: daría permisos amplios al frontend. Los comandos Rust filtran ocultos (`.obsidian`, `.git`), no siguen enlaces simbólicos y rechazan rutas que salgan de la bóveda. Detalle en `docs/03 - Modelo de datos.md`                         |
| Distribuciones del visualizador | **3 columnas (3×1), 4 cards (2×2), 4 columnas (4×1) y 6 cards (3×2)**                                                                                          | Al cambiar a una distribución con menos tarjetas, las pestañas de las sobrantes se mueven a la última tarjeta para no perderlas                                                                                                                                 |
| Abrir contenido                 | **Arrastrar a una tarjeta** crea o activa una pestaña en esa tarjeta; **clic** en el árbol abre en la primera tarjeta vacía o, si no hay, en la tarjeta activa | Arrastrar una pestaña a otra tarjeta la mueve sin cerrar nada                                                                                                                                                                                                   |
| Lectura de texto                | **`leer_archivo_de_texto` admite `.md`, `.markdown`, `.txt`, `.html`, `.htm` y `.csv`** (máximo 5 MB)                                                          | Solo las notas `.md`/`.markdown` se pueden escribir; el resto de formatos son de solo lectura                                                                                                                                                                   |
| Lectura de imágenes             | **Comando Rust que devuelve un data URL en base64**                                                                                                            | Evita exponer el protocolo `asset` y mantiene los permisos del frontend al mínimo                                                                                                                                                                               |
| Lightbox de imágenes            | **Diálogo modal a pantalla completa con zoom (botones, rueda, doble clic y teclas `+`/`-`/`0`) y arrastre para desplazarse**                                   | Escala del 50% al 500%; se cierra con `Esc` o con el botón de cerrar. Al volver al 100% se centra de nuevo. Detalle en `docs/06 - Formatos y visores.md`                                                                                                        |
| Edición de Markdown             | **Vista renderizada por defecto con botón «Editar» que abre CodeMirror 6**                                                                                     | Autoguardado con retardo de 800 ms, guardado inmediato con `Ctrl/Cmd+S` y al cerrar la pestaña o cambiar de contenido. El botón «Guardar ahora» hace lo mismo que el atajo                                                                                      |
| Guardado de notas               | **Comando Rust `escribir_archivo_de_texto`, solo para `.md`/`.markdown` existentes dentro de la bóveda**                                                       | No crea archivos nuevos ni sobrescribe fuera de la bóveda; el resto de formatos son de solo lectura                                                                                                                                                             |
| Persistencia de sesión          | **`localStorage` con clave versionada `terrario:sesion`**                                                                                                      | Guarda bóveda, distribución, tarjetas, pestañas y tarjeta activa. Al restaurar se descartan las pestañas de archivos que ya no existen. Si la bóveda no está disponible, se avisa y no se borra la sesión guardada. Al abrir otra bóveda se vacían las tarjetas |
