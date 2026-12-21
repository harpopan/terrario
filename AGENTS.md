# AGENTS — Guía de gestión del proyecto Terrario

> Punto de entrada para cualquier agente (IA o humano) que trabaje en este proyecto.
> **Léelo completo antes de tocar nada.**

## Qué es Terrario

Aplicación de escritorio (Windows, Linux y macOS) que actúa como **visualizador de sesión**: permite
abrir una **bóveda de conocimiento** (carpeta con archivos Markdown, `.txt`, imágenes `jpg/png/webp…`,
PDF, HTML y hojas de cálculo) y tener todo el contenido abierto a la vez en un panel distribuido en
**cards o columnas**, con apariencia tipo Visual Studio Code.

> **Posicionamiento:** Terrario es un _visualizador_, no un gestor de conocimiento. Sirve para consultar
> muchos documentos a la vez mientras se juega o se dirige una partida (rol o videojuego). La
> organización y el enlazado del conocimiento se hacen en una app externa tipo Obsidian; Terrario
> **comparte las mismas carpetas** que esa app y, por tanto, prioriza no estropearlas.

## Cómo empezar (orden obligatorio)

1. **Primero consulta `docs/INDICE - Documentación.md`.** Ahí está listada toda la documentación
   del proyecto. Es el mapa del conocimiento del repositorio: si buscas algo, empieza siempre ahí.
2. Para decisiones de producto o diseño ya tomadas, mira `docs/01 - Decisiones.md`.
3. Para saber en qué fase estamos y qué toca ahora, mira `docs/ROADMAP.md`.
4. Para entender la arquitectura y las convenciones técnicas, mira `docs/02 - Arquitectura.md`.
5. Para tipos, stores, comandos de Tauri y persistencia, mira `docs/03 - Modelo de datos.md`.
6. Para el detalle de formatos y visores, mira `docs/06 - Formatos y visores.md`.

## Tecnología

- **Tauri 2** (backend mínimo en Rust) + frontend en **TypeScript**.
- Framework de UI: **React + TypeScript + Vite**.
- Estado: **Zustand**. Editor Markdown: **CodeMirror 6** (`@uiw/react-codemirror`). Renderizado
  Markdown: **react-markdown + remark-gfm**. Arrastre: **dnd-kit**. Iconos: **Lucide React**.
- Visores implementados: Markdown, texto plano e imágenes (con lightbox, zoom y arrastre).
  Pendientes (Fase 2): PDF (`react-pdf`), HTML y hojas de cálculo (por decidir).
- Ver detalle de dependencias, estructura y flujos en `docs/02 - Arquitectura.md` y
  `docs/03 - Modelo de datos.md`.

## Convenciones de código (OBLIGATORIAS)

- **Todo en castellano**: nombres de funciones, clases, variables, constantes, componentes,
  tipos, estilos, archivos y carpetas.
- Nombres **descriptivos** y cercanos al dominio (un junior debe entender qué hace leyendo el nombre).
  Evita abreviaturas crípticas.
- Casing:
  - Variables y funciones: `camelCase` → `abrirBoveda`, `filtrarPorNombre`.
  - Componentes React: `PascalCase` → `PanelVisualizador`, `BarraLateral`, `TarjetaDeNota`.
  - Constantes: `UPPER_SNAKE_CASE` → `TIPOS_DE_ARCHIVO_ADMITIDOS`.
  - Tipos/interfaces: `PascalCase` con sufijo descriptivo → `ContenidoAbierto`, `EstadoBoveda`.
  - Archivos de componentes: `PascalCase.tsx`; archivos de utilidades: `camelCase.ts`.
  - Carpetas: `camelCase` descriptivo → `componentes`, `utilidades`, `estado`.
- Estilos: variables CSS en castellano (`--color-fondo-principal`, `--espaciado-base`) y clases
  descriptivas.
- Comentarios en castellano cuando aporten contexto que el código no explica por sí solo.

## Estructura del repositorio

```
Terrario/
├── AGENTS.md                     # Este archivo
├── README.md                     # Orientado a usuarios finales
├── assets/                       # Recursos originales (logo oficial de la app)
├── docs/                         # Documentación del proyecto
│   ├── INDICE - Documentación.md # Índice de toda la documentación (buscar aquí primero)
│   ├── ROADMAP.md                # Hoja de ruta por fases
│   ├── 01 - Decisiones.md        # Decisiones de producto y técnicas
│   ├── 02 - Arquitectura.md          # Arquitectura y convenciones técnicas
│   ├── 03 - Modelo de datos.md       # Tipos, estado, comandos y persistencia
│   └── 06 - Formatos y visores.md    # Detalle de los visores de contenido
├── src/                          # Frontend (TypeScript + React)
├── src-tauri/                    # Backend Tauri (Rust mínimo) + iconos
└── package.json
```

## Comandos

| Comando                | Descripción                            |
| ---------------------- | -------------------------------------- |
| `npm install`          | Instala las dependencias del frontend  |
| `npm run tauri dev`    | Ejecuta la app en modo desarrollo      |
| `npm run tauri build`  | Compila el instalable/ejecutable       |
| `npm run build`        | Comprueba tipos y compila el frontend  |
| `npm run lint`         | Comprueba el estilo de código          |
| `npm run format`       | Formatea el código                     |
| `npm run format:check` | Verifica el formato sin modificar nada |

Backend Rust: `cargo check` dentro de `src-tauri/`.

## Flujo de trabajo

1. Antes de implementar, consulta el ROADMAP y la documentación relevante.
2. Registra cada decisión nueva en `docs/01 - Decisiones.md`.
3. Si creas documentación nueva, **añádela al índice** `docs/INDICE - Documentación.md`.
4. Mantén el código en castellano y descriptivo.
5. Cierra cada tarea dejando el README actualizado si afecta al usuario final.
6. No hagas commits: al final de cada bloque de trabajo, propón el mensaje de commit para que lo
   ejecute la persona usuaria.

## Reglas de calidad

- Código legible y mantenible por un programador junior.
- No mezcles cambios de lógica con cambios de estilo sin justificarlo.
- Respeta las convenciones de nombres; si algo no existe aún, créalo siguiéndolas.
