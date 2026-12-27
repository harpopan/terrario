---
version: '1.12'
fecha: 2026-12-27
estado: ACTIVO
descripcion: 'Arquitectura, estructura real de carpetas, flujos clave y convenciones técnicas.'
area: arquitectura
audiencia: desarrollador
---

# Arquitectura y convenciones técnicas

> Arquitectura real de Terrario (Fases 1 y 2 completadas; Fase 3 en curso). Las decisiones están en
> `docs/REF - DECISIONES.md`, el detalle de tipos, estado y comandos en
> `docs/REF - MODELO-DE-DATOS.md` y el de visores en `docs/SPEC - FORMATOS-Y-VISORES.md`. Mantén este
> documento sincronizado con el código.

## Visión general

Terrario es un **visualizador de sesión** construido con **Tauri 2**:

- **Frontend** (TypeScript + React): toda la interfaz — cabecera con icono de la app y navegación de secciones, barra
  lateral, panel visualizador con tarjetas y pestañas, visores de contenido, editor puntual, temas,
  y las secciones Guía de uso, Animación de contenidos y Sobre.
- **Backend** (Rust mínimo): operaciones de sistema de archivos (leer árbol, crear, renombrar,
  borrar, leer y escribir notas, leer imágenes) y diálogos de carpeta.

El frontend se comunica con el backend mediante los **comandos y plugins de Tauri** (no HTTP local).
Terrario **comparte carpetas** con una app externa tipo Obsidian, por lo que las operaciones de
escritura son puntuales y las destructivas siempre piden confirmación. No se usa el plugin `fs`:
solo el plugin `dialog` y comandos Rust propios.

## Estructura de carpetas

```
Terrario/
├── AGENTS.md
├── README.md
├── assets/                        # Recursos originales (logo oficial)
├── docs/
│   ├── INDICE - Documentación.md
│   ├── PROY - ROADMAP.md
│   ├── REF - DECISIONES.md
│   ├── REF - ARQUITECTURA.md
│   ├── REF - MODELO-DE-DATOS.md
│   ├── SPEC - SISTEMA-DE-TEMAS.md
│   ├── SPEC - ENLACES-WIKI.md
│   ├── SPEC - FORMATOS-Y-VISORES.md
│   ├── SPEC - ANIMACION-DE-CONTENIDOS.md
│   ├── SPEC - MAPAS-Y-PINES.md
│   ├── SPEC - DADOS.md
│   └── NOTA - Animacion-de-tiradas-de-dados.md
├── src/
│   ├── main.tsx                   # Inicio: tema, restauración de sesión y render
│   ├── App.tsx                    # Cabecera con navegación de secciones, barra lateral y DndContext
│   ├── componentes/
│   │   ├── animacion/
│   │   │   ├── LienzoIsla.tsx
│   │   │   └── ControlesIsla.tsx
│   │   ├── boveda/
│   │   │   └── BotonAbrirBoveda.tsx
│   │   ├── barraLateral/
│   │   │   ├── BarraLateral.tsx
│   │   │   ├── BotonBarraLateral.tsx
│   │   │   ├── CampoFiltro.tsx
│   │   │   ├── ArbolDeArchivos.tsx
│   │   │   ├── NodoDeArbol.tsx
│   │   │   ├── DialogoGestionArchivo.tsx
│   │   │   └── BloqueDeHerramientas.tsx
│   │   ├── panelVisualizador/
│   │   │   ├── PanelVisualizador.tsx
│   │   │   ├── BarraDeDistribucion.tsx
│   │   │   ├── TarjetaDeContenido.tsx
│   │   │   ├── PestañasDeContenido.tsx
│   │   │   └── visores/
│   │   │       ├── VisorContenido.tsx
│   │   │       ├── VisorMarkdown.tsx
│   │   │       ├── VisorTexto.tsx
│   │   │       ├── VisorImagen.tsx
│   │   │       ├── LightboxImagen.tsx
│   │   │       ├── VisorHtml.tsx
│   │   │       ├── VisorCsv.tsx
│   │   │       ├── VisorHojaCalculo.tsx
│   │   │       ├── TablaInteractiva.tsx
│   │   │       ├── VisorPdf.tsx
│   │   │       └── VisorDados.tsx
│   │   ├── tema/
│   │   │   ├── BotonTema.tsx      # Selector de temas, acciones y menú
│   │   │   ├── IconoTema.tsx      # Iconos SVG de los temas integrados
│   │   │   ├── DialogoTemaPersonalizado.tsx
│   │   │   ├── DialogoImportarTema.tsx
│   │   │   └── DialogoExportarTema.tsx
│   │   ├── navegacion/
│   │   │   └── BarraDeSecciones.tsx
│   │   ├── atajos/
│   │   │   └── GestorDeAtajos.tsx
│   │   └── secciones/
│   │       ├── SeccionGuiaDeUso.tsx
│   │       ├── SeccionAnimacionContenidos.tsx
│   │       └── SeccionSobre.tsx
│   ├── estado/
│   │   ├── estadoBoveda.ts
│   │   ├── estadoVisualizador.ts
│   │   ├── estadoNavegacion.ts
│   │   ├── estadoTemas.ts
│   │   └── estadoSesion.ts
│   ├── estilos/
│   │   ├── variablesTema.css
│   │   └── estilosGlobales.css
│   ├── tipos/
│   │   ├── boveda.ts
│   │   ├── navegacion.ts
│   │   ├── sesion.ts
│   │   ├── tema.ts
│   │   └── visualizador.ts
│   └── utilidades/
│       ├── arbolDeArchivos.ts
│       ├── arrastreDeArchivos.ts
│       ├── callouts.ts
│       ├── coloresTema.ts
│       ├── comandosDeBoveda.ts
│       ├── csv.ts
│       ├── dados.ts
│       ├── datosBase64.ts
│       ├── distribuciones.ts
│       ├── enlacesWiki.ts
│       ├── formatosDeArchivo.ts
│       ├── geometriaIsla.ts
│       ├── islaDeContenidos.ts
│       ├── mensajesDeError.ts
│       ├── persistencia.ts
│       ├── pestanas.ts
│       ├── ruidoIsla.ts
│       ├── temasPersonalizados.ts
│       └── zoomDeImagen.ts
└── src-tauri/
    ├── src/
    │   ├── main.rs
    │   ├── lib.rs                 # Plugins y registro de comandos
    │   └── comandos/
    │       ├── mod.rs
    │       └── boveda.rs          # Comandos de archivos y validaciones
    ├── capabilities/default.json  # Permisos: core:default y dialog:default
    ├── Cargo.toml                 # Rust 1.94+, base64, tauri-plugin-dialog
    ├── tauri.conf.json
    └── icons/
```

El gestor de atajos globales vive en `componentes/atajos/GestorDeAtajos.tsx` y escucha el teclado
a nivel de ventana.

## Modelo de estado (resumen)

- `estadoBoveda`: ruta de la bóveda abierta, árbol de archivos, filtro, carga y error.
- `estadoVisualizador`: barra lateral visible, distribución, tarjetas con sus pestañas (de
  archivo o de herramienta, como los dados) y tarjeta activa.
- `estadoNavegacion`: sección activa de la aplicación; persiste en `localStorage`.
- `estadoTemas`: tema activo y temas disponibles; persiste en `localStorage`.
- `estadoSesion`: restaura y guarda bóveda, distribución, tarjetas y pestaña activa en
  `localStorage`.

Detalle completo de tipos, acciones y persistencia en `docs/REF - MODELO-DE-DATOS.md`.

## Comandos de Tauri

- **Bóveda y archivos**: `abrir_dialogo_de_carpeta`, `leer_arbol_de_boveda`, `crear_nota`,
  `renombrar_elemento`, `borrar_elemento`.
- **Contenido**: `leer_archivo_de_texto`, `escribir_archivo_de_texto`, `leer_imagen_de_boveda`,
  `leer_pdf_de_boveda`, `leer_hoja_de_calculo_de_boveda`.

Los parámetros y validaciones de cada comando están en `docs/REF - MODELO-DE-DATOS.md`.

## Flujos clave

- **Cabecera y ventana**: la cabecera muestra el botón de barra lateral, el título «Terrario» y, a
  su derecha, el icono de la app (`public/favicon.png`). En el `setup` de `src-tauri/src/lib.rs` se
  aplica el icono por defecto de la app a la ventana con `set_icon` para la barra de título (donde
  el sistema lo permite).
- **Secciones**: la cabecera muestra `BarraDeSecciones` con cuatro secciones (Visualizador, Guía
  de uso, Animación de contenidos y Sobre). `estadoNavegacion` guarda la sección activa en
  `terrario:seccion`; el `DndContext` y el área de trabajo solo se montan en la sección
  Visualizador, y las otras son vistas de pantalla completa.
- **Abrir bóveda**: `BotonAbrirBoveda` → `estadoBoveda.abrirBoveda()` → comando
  `abrir_dialogo_de_carpeta` → `leer_arbol_de_boveda` → estado. Al abrir una bóveda se vacían las
  tarjetas del visualizador.
- **Barra lateral**: árbol expandible con `ArbolDeArchivos` y `NodoDeArbol`; filtro en el frontend
  sobre el árbol en memoria (`filtrarArbol`, sin distinguir mayúsculas ni acentos); botón
  `BotonBarraLateral` para mostrarla u ocultarla. Al pie está `BloqueDeHerramientas` con los iconos
  de las herramientas de sesión, que se muestran cuando hay una bóveda abierta.
- **Gestión de archivos**: `DialogoGestionArchivo` pide el nombre o confirma el borrado antes de
  ejecutar `crear_nota`, `renombrar_elemento` o `borrar_elemento`. Después se vuelve a leer el árbol.
- **Leer contenido**: `VisorContenido` elige el visor según la extensión (`formatosDeArchivo.ts`):
  `VisorMarkdown`, `VisorTexto`, `VisorImagen`, `VisorHtml`, `VisorCsv`, `VisorHojaCalculo` o
  `VisorPdf`. Todos usan los comandos Rust de lectura.
- **Visor de PDF**: `VisorPdf` lee el PDF con `leer_pdf_de_boveda` (data URL base64), lo pasa a
  `Uint8Array` y lo renderiza con `react-pdf` (`Document`/`Page`). Incluye navegación por páginas,
  zoom del 50% al 300% con «Ajustar al ancho», búsqueda de texto por páginas con resaltado y
  navegación entre coincidencias, y panel de miniaturas.
- **Visor de HTML**: `VisorHtml` lee el archivo con `leer_archivo_de_texto` y lo muestra en un
  `<iframe>` con `srcDoc` y `sandbox=""` (sin scripts ni permisos).
- **Visor de CSV**: `VisorCsv` lee el archivo con `leer_archivo_de_texto`, lo analiza con
  `analizarCsv` (`utilidades/csv.ts`, delimitador detectado entre `,`, `;` y tabulador) y lo muestra
  con `TablaInteractiva` (filtro de texto y orden ascendente/descendente por columna). La primera
  fila es la cabecera.
- **Visor de hoja de cálculo**: `VisorHojaCalculo` lee el libro con `leer_hoja_de_calculo_de_boveda`
  (data URL base64), lo pasa a `Uint8Array` y lo analiza con SheetJS (`xlsx`). Muestra pestañas si
  hay varias hojas y reutiliza `TablaInteractiva`; la primera fila de cada hoja es la cabecera.
- **Visor de imágenes**: `VisorImagen` muestra la imagen con una barra de zoom (deslizador,
  botones, porcentaje y restablecer) y un botón de pantalla completa que abre `LightboxImagen`
  (también se abre con un clic en la imagen al 100%). Con zoom mayor que 100% se arrastra la
  imagen para desplazarse. Los límites (50%–500%), el paso y el redondeo están en
  `utilidades/zoomDeImagen.ts`, compartidos con el lightbox.
- **Lightbox de imágenes**: `LightboxImagen` es un `<dialog>` modal a pantalla completa con zoom
  del 50% al 500% mediante deslizador, botones, rueda, doble clic y teclas `+`/`-`/`0`; con zoom
  mayor que 100% se puede arrastrar para desplazarse.
- **Callouts de Markdown**: `VisorMarkdown` añade `pluginDeCallouts` (`utilidades/callouts.ts`) a
  `remarkPlugins`. Los blockquotes que empiezan por `[!tipo]` se convierten en callouts con clase
  `callout-<tipo>` y título con clase `calloutTitulo`, usando los tokens de estado del tema.
  Acepta tipos de Obsidian (`note`, `info`, `tip`, `warning`, `danger`, `example`, `quote`…) y
  alias en castellano (`nota`, `consejo`, `aviso`, `peligro`…).
- **Enlaces wiki**: `VisorMarkdown` convierte `[[...]]` a enlaces internos con
  `convertirEnlacesWikiAMarkdown` (`utilidades/enlacesWiki.ts`) antes de renderizar; al hacer clic,
  `resolverEnlaceWiki` busca el archivo en el árbol y lo abre con `abrirArchivo`. Si no existe,
  muestra un aviso en la barra del visor. Detalle en `docs/SPEC - ENLACES-WIKI.md`.
- **Editar Markdown**: `VisorMarkdown` carga la nota con `leer_archivo_de_texto`, muestra la vista
  renderizada por defecto y permite pasar a un editor CodeMirror 6. El contenedor del editor
  (`.contenedorEditorMarkdown`) da altura al wrapper `.cm-theme` y el `.cm-scroller` tiene
  desplazamiento propio, para que aparezca la barra vertical cuando el texto no cabe. Los cambios
  se guardan con retardo de 800 ms, con `Ctrl/Cmd+S`, con el botón «Guardar ahora» y al desmontar
  la vista, mediante `escribir_archivo_de_texto`.
- **Distribución**: `BarraDeDistribucion` cambia entre 3 columnas (3×1), 4 cards (2×2), 4 columnas
  (4×1) y 6 cards (3×2). Al reducir la distribución, las pestañas de las tarjetas sobrantes pasan a
  la última tarjeta.
- **Abrir contenido y pestañas**: hacer clic en un archivo del árbol lo abre en la primera tarjeta
  vacía o en la tarjeta activa. Arrastrar con dnd-kit desde el árbol (`DndContext` en `App.tsx`) lo
  suelta como pestaña en la tarjeta de destino; arrastrar una pestaña la mueve a otra tarjeta. El
  bloque de herramientas funciona igual: el clic abre la herramienta (los dados) en la tarjeta
  activa y arrastrar el icono la abre en la tarjeta de destino. Cada pestaña se activa con clic y
  se cierra con la ×. Cuando hay muchas pestañas, la barra `.pestanasContenido` desplaza en
  horizontal con una barra fina y un hueco inferior para no tapar los nombres.
- **Tiradas de dados**: `VisorDados` (en `visores/VisorDados.tsx`) muestra los botones de tipo de
  dado (d4–d100), cantidad (1–20), modificador (−99 a +99), el botón «Tirar», el total con el
  desglose y «Repetir». Las tiradas y los textos salen de `utilidades/dados.ts`; la pestaña de una
  herramienta usa la clave `herramienta:dados` (`utilidades/pestanas.ts`) y guarda su configuración
  y el último resultado en `estadoVisualizador` y en `terrario:sesion`.
- **Restaurar sesión**: al arrancar, `main.tsx` llama a `restaurarUltimaSesion()`: lee
  `terrario:sesion` de `localStorage`, valida el formato (acepta pestañas de archivo sin `tipo` de
  sesiones anteriores y valida las pestañas de dados), vuelve a leer el árbol de la bóveda,
  descarta pestañas de archivos inexistentes y reconstruye bóveda y visualizador. Después,
  `iniciarPersistenciaDeSesion()` escucha ambos stores y guarda cada cambio. Si la bóveda falla, se
  muestra el error y la sesión guardada se conserva.
- **Temas**: `BotonTema` abre el selector de temas (lista con icono `IconoTema` para los integrados,
  muestra de color para los personalizados, navegación con flechas y acciones para temas
  personalizados). `estadoTemas` aplica `data-tema` en `<html>` y guarda la elección en
  `terrario:tema`; los temas personalizados se guardan en `terrario:temasPersonalizados` y se
  aplican como variables en línea. Los 7 temas integrados están definidos, pero Oscuro, Claro y
  Marea están deshabilitados en el selector (`IDS_TEMAS_DESHABILITADOS`); el tema por defecto es
  Samjoko. Detalle en `docs/SPEC - SISTEMA-DE-TEMAS.md`.
- **Temas personalizados**: **Nuevo** (`DialogoTemaPersonalizado`: nombre, modo y 36 tokens
  validados) e **Importar** (`DialogoImportarTema`: JSON validado) están ocultos de momento
  (`PERMITIR_CREAR_E_IMPORTAR_TEMAS = false` en `BotonTema.tsx`), con el código conservado. Los
  temas propios existentes mantienen editar, `DialogoExportarTema` y eliminar con confirmación.

- **Atajos de teclado y accesibilidad**: `GestorDeAtajos` (montado en `App.tsx`) escucha
  `keydown` en la ventana: `Ctrl/Cmd+O` abre la bóveda, `Ctrl/Cmd+B` muestra u oculta la barra
  lateral, `Ctrl/Cmd+F` enfoca el filtro de archivos (muestra la barra si estaba oculta) y
  `Alt+1/2/3/4` cambia entre Visualizador, Guía de uso, Animación y Sobre. Los atajos no actúan con un
  diálogo modal abierto ni dentro de campos de texto (salvo `Ctrl/Cmd+O`). `App.tsx` añade un
  enlace «Saltar al contenido»; los campos directos y los contenedores de filtro tienen foco
  visible; las pestañas de tarjeta se navegan con flechas, Inicio y Fin; y los diálogos usan el
  elemento nativo `<dialog>` modal (foco atrapado y cierre con `Esc`).

- **Animación de contenidos**: `SeccionAnimacionContenidos` construye la isla con
  `construirIslaDeContenidos` a partir del árbol (zonas por carpeta de primer nivel, archivos como
  `ArchivoIsla` con posición, tamaño y semilla deterministas) y monta `LienzoIsla`,
  `ControlesIsla` y la lista accesible. `LienzoIsla` dibuja en Canvas 2D con
  `construirEscenaIsla` (rejilla 36×36, agua y árboles low-poly), `crearProyeccion` y
  `proyectarPunto` de `geometriaIsla.ts`, y la paleta derivada del tema activo de `coloresTema.ts`
  (`leerPaletaIsla`, `construirColoresEscena`). Ordena las caras por profundidad, aplica luz
  direccional, gira con el botón izquierdo, hace zoom con la rueda, desplaza con el botón derecho
  o Mayús + arrastre, resalta árboles bajo el puntero y abre el archivo con `abrirArchivo` y
  `cambiarSeccion('visualizador')`. La rotación automática se pausa con `prefers-reduced-motion`,
  con el botón de pausa y cuando la ventana no es visible. La lista accesible y el límite de 500
  árboles dibujados se detallan en `docs/SPEC - ANIMACION-DE-CONTENIDOS.md`.

El detalle de los visores está en `docs/SPEC - FORMATOS-Y-VISORES.md`.

## Visores de contenido

| Contenido        | Librería                                       | Estado       | Notas                                                                                                                                      |
| ---------------- | ---------------------------------------------- | ------------ | ------------------------------------------------------------------------------------------------------------------------------------------ |
| Markdown         | `react-markdown` + `remark-gfm` + CodeMirror 6 | Implementado | Render con tablas, checkboxes GFM, enlaces wiki en solo lectura y callouts de Obsidian con plugin propio; edición puntual con autoguardado |
| Texto plano      | nativo                                         | Implementado | Se muestra en un `<pre>` con scroll                                                                                                        |
| Imágenes         | nativo (data URL desde Rust)                   | Implementado | `jpg/jpeg`, `png`, `gif`, `webp`, `bmp`, `svg`, `avif`; zoom, arrastre y botón de pantalla completa (lightbox)                             |
| PDF              | `react-pdf` (PDF.js) + `pdfjs-dist`            | Implementado | Páginas, zoom, búsqueda y miniaturas                                                                                                       |
| HTML             | nativo (`<iframe sandbox="">` con `srcDoc`)    | Implementado | Páginas guardadas, aisladas y sin scripts                                                                                                  |
| CSV              | analizador propio (`utilidades/csv.ts`)        | Implementado | Tabla con filtro y orden por columna                                                                                                       |
| Hojas de cálculo | SheetJS (`xlsx`) para `xlsx`/`xls`             | Implementado | Pestañas por hoja; tabla con filtro y orden por columna                                                                                    |

## Estilos y temas

- `variablesTema.css`: **único archivo con colores literales**. Tokens en castellano
  (`--color-fondo-principal`, `--color-acento`, `--color-pestana-activa-fondo`,
  `--color-texto-sobre-acento`, `--sombra-flotante`…, `--espaciado-base`) para los 7 temas
  integrados, aplicados con `data-tema`. El CSS usa `oscuro` como respaldo en `:root`; la app
  aplica `samjoko` por defecto desde `estadoTemas.ts`. Contrato completo en
  `docs/SPEC - SISTEMA-DE-TEMAS.md`.
- `estilosGlobales.css`: estilos de componentes y visores con clases descriptivas en castellano.
  No se usan CSS Modules ni librerías de estilos.

## Comprobaciones

No hay pruebas automatizadas. Antes de cerrar un bloque de código se ejecuta:

| Comprobación        | Comando                         |
| ------------------- | ------------------------------- |
| Tipos y compilación | `npm run build`                 |
| Estilo de código    | `npm run lint`                  |
| Formato             | `npm run format:check`          |
| Backend Rust        | `cargo check` (en `src-tauri/`) |

La comprobación visual se hace ejecutando `npm run tauri dev`.

## Convenciones (resumen)

Ver `AGENTS.md` para las reglas completas. En código:

- Nombres en castellano y descriptivos: `abrirBoveda`, `PanelVisualizador`, `TIPOS_DE_ARCHIVO`.
- Estilos con variables CSS descriptivas: `--color-fondo-principal`, `--espaciado-base`.
- Un componente = una responsabilidad clara.
