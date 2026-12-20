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
│           ├── VisorMarkdown.tsx
│           ├── VisorTexto.tsx
│           ├── VisorImagen.tsx
│           ├── VisorPdf.tsx
│           ├── VisorHtml.tsx
│           └── VisorHojaDeCalculo.tsx
├── estado/                 # Stores de Zustand
│   ├── estadoBoveda.ts
│   ├── estadoVisualizador.ts
│   ├── estadoTemas.ts
│   └── estadoSesion.ts
├── utilidades/             # Funciones auxiliares (camelCase.ts)
│   ├── formatosDeArchivo.ts
│   ├── resolucionDeEnlaces.ts
│   └── persistencia.ts
├── estilos/                # CSS y variables de tema
│   ├── variablesTema.css
│   └── ...
├── tipos/                  # Tipos e interfaces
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
- `estadoVisualizador`: distribución actual, lista de cards/columnas y sus contenidos, pestañas.
- `estadoTemas`: tema activo y temas disponibles.
- `estadoSesion`: persistencia de bóveda + visualizador para restaurar al abrir.

## Flujos clave

- **Abrir bóveda**: frontend → comando Rust `abrirDialogoDeCarpeta` → leer árbol de archivos → estado.
- **Filtro por nombre**: filtrado en el frontend sobre el árbol en memoria (rápido para bóvedas medias).
- **Abrir contenido**: según la extensión se renderiza con su visor (Markdown, texto, imagen, PDF,
  HTML u hoja de cálculo).
- **Enlaces wiki**: se renderizan y permiten navegar, pero no se editan (solo lectura).
- **Arrastrar a card ocupada**: el destino crea/abre una **pestaña** sin perder el contenido previo.
- **Guardar Markdown**: autoguardado (debounce) + `Ctrl/Cmd+S` → comando Rust de escritura.
- **Renombrar/borrar**: siempre con confirmación explícita antes de ejecutar.
- **Restaurar sesión**: al arrancar, leer persistencia y reconstruir bóveda + visualizador.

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
