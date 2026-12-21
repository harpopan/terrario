# Arquitectura y convenciones técnicas

> Arquitectura de Terrario. El framework de UI (React + TypeScript) ya está confirmado; el resto
> de decisiones técnicas se listan en `docs/01 - Decisiones.md`. Mantén este documento sincronizado
> con la realidad del código.

## Visión general

Terrario es un **visualizador de sesión** construido con **Tauri 2**:

- **Frontend** (TypeScript + React): toda la interfaz — barra lateral, visualizador, pestañas,
  editor puntual, temas y los distintos visores de contenido.
- **Backend** (Rust mínimo): operaciones de sistema de archivos (leer/escribir/renombrar/borrar)
  y diálogos de carpeta.

El frontend se comunica con el backend mediante los **comandos y plugins de Tauri** (no HTTP local).
Terrario **comparte carpetas** con una app externa tipo Obsidian, por lo que las operaciones de
escritura son puntuales y las destructivas siempre piden confirmación.

## Estructura de carpetas prevista

```
src/
├── componentes/            # Componentes React (PascalCase.tsx)
│   ├── barraLateral/
│   │   ├── BarraLateral.tsx
│   │   ├── CampoFiltro.tsx
│   │   ├── ArbolDeArchivos.tsx
│   │   └── NodoDeArbol.tsx
│   └── panelVisualizador/
│       ├── PanelVisualizador.tsx
│       ├── BarraDeDistribucion.tsx
│       ├── TarjetaDeContenido.tsx
│       ├── PestañasDeContenido.tsx
│       └── visores/
│           ├── VisorContenido.tsx
│           ├── VisorMarkdown.tsx
│           ├── VisorTexto.tsx
│           ├── VisorImagen.tsx
│           ├── VisorPdf.tsx            # Fase 2
│           ├── VisorHtml.tsx           # Fase 2
│           └── VisorHojaDeCalculo.tsx  # Fase 2
├── estado/                 # Stores de Zustand
│   ├── estadoBoveda.ts
│   ├── estadoVisualizador.ts
│   ├── estadoTemas.ts
│   └── estadoSesion.ts
├── utilidades/             # Funciones auxiliares (camelCase.ts)
│   ├── arbolDeArchivos.ts
│   ├── arrastreDeArchivos.ts
│   ├── comandosDeBoveda.ts
│   ├── distribuciones.ts
│   ├── formatosDeArchivo.ts
│   ├── mensajesDeError.ts
│   ├── resolucionDeEnlaces.ts
│   └── persistencia.ts
├── estilos/                # CSS y variables de tema
│   ├── variablesTema.css
│   └── ...
├── tipos/                  # Tipos e interfaces
│   ├── boveda.ts
│   ├── sesion.ts
│   ├── tema.ts
│   └── visualizador.ts
└── App.tsx
src-tauri/
├── src/                    # Código Rust (mínimo)
│   ├── main.rs
│   ├── lib.rs
│   └── comandos/           # comandos expuestos al frontend
├── icons/                  # Iconos de la app
└── tauri.conf.json
```

## Modelo de estado (nivel alto)

- `estadoBoveda`: ruta de la bóveda abierta, árbol de archivos, filtro activo.
- `estadoVisualizador`: barra lateral visible, distribución actual, tarjetas con sus pestañas y tarjeta activa.
- `estadoTemas`: tema activo y temas disponibles.
- `estadoSesion`: lee, valida y guarda la sesión (bóveda, distribución, tarjetas y pestaña activa) en `localStorage` para restaurarla al abrir.

## Flujos clave

- **Abrir bóveda**: frontend → comando Rust `abrir_dialogo_de_carpeta` → leer árbol de archivos → estado. Al abrir una bóveda nueva se vacían las tarjetas.
- **Leer contenido**: comandos Rust `leer_archivo_de_texto` (Markdown y `.txt`) y `leer_imagen_de_boveda` (data URL en base64). El frontend elige el visor según la extensión.
- **Editar Markdown**: `VisorMarkdown` carga la nota, muestra la vista renderizada y permite pasar a un editor CodeMirror 6. Los cambios se guardan con retardo de 800 ms, con `Ctrl/Cmd+S`, con el botón «Guardar ahora» y al desmontar la vista, mediante `escribir_archivo_de_texto`.
- **Filtro por nombre**: filtrado en el frontend sobre el árbol en memoria (rápido para bóvedas medias).
- **Abrir contenido**: según la extensión se renderiza con su visor (Markdown, texto, imagen, PDF,
  HTML u hoja de cálculo).
- **Enlaces wiki**: se renderizan y permiten navegar, pero no se editan (solo lectura).
- **Arrastrar a card ocupada**: el destino crea/abre una **pestaña** sin perder el contenido previo.
- **Guardar Markdown**: autoguardado (800 ms de retardo) + `Ctrl/Cmd+S` → comando Rust `escribir_archivo_de_texto`.
- **Renombrar/borrar**: siempre con confirmación explícita antes de ejecutar.
- **Restaurar sesión**: al arrancar, `main.tsx` llama a `restaurarUltimaSesion()`: lee `terrario:sesion` de `localStorage`, valida el formato, vuelve a leer el árbol de la bóveda, descarta pestañas de archivos inexistentes y reconstruye bóveda + visualizador. Después, `iniciarPersistenciaDeSesion()` escucha ambos stores y guarda cada cambio. Si la bóveda falla, se muestra el error y la sesión guardada se conserva.

## Visores de contenido (dependencias)

| Contenido        | Librería                        | Notas                                        |
| ---------------- | ------------------------------- | -------------------------------------------- |
| Markdown         | `react-markdown` + `remark-gfm` | Tablas, checkboxes, callouts (plugin propio) |
| Texto plano      | nativo                          | —                                            |
| Imágenes         | nativo + lightbox               | Zoom en Fase 2                               |
| PDF              | `react-pdf` (PDF.js)            | Páginas, zoom, búsqueda, miniaturas          |
| HTML             | iframe/sandbox                  | —                                            |
| Hojas de cálculo | por decidir                     | Ordenar y filtrar tablas                     |

## Convenciones (resumen)

Ver `AGENTS.md` para las reglas completas. En código:

- Nombres en castellano y descriptivos: `abrirBoveda`, `PanelVisualizador`, `TIPOS_DE_ARCHIVO`.
- Estilos con variables CSS descriptivas: `--color-fondo-principal`, `--espaciado-base`.
- Un componente = una responsabilidad clara.
