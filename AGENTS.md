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
2. Para decisiones de producto o diseño ya tomadas, mira `docs/REF - DECISIONES.md`.
3. Para saber en qué fase estamos y qué toca ahora, mira `docs/PROY - ROADMAP.md`.
4. Para entender la arquitectura y las convenciones técnicas, mira `docs/REF - ARQUITECTURA.md`.
5. Para tipos, stores, comandos de Tauri y persistencia, mira `docs/REF - MODELO-DE-DATOS.md`.
6. Para el detalle de formatos y visores, mira `docs/SPEC - FORMATOS-Y-VISORES.md`.

## Tecnología

- **Tauri 2** (backend mínimo en Rust) + frontend en **TypeScript**.
- Framework de UI: **React + TypeScript + Vite**.
- Estado: **Zustand**. Editor Markdown: **CodeMirror 6** (`@uiw/react-codemirror`). Renderizado
  Markdown: **react-markdown + remark-gfm**. Arrastre: **dnd-kit**. Iconos: **Lucide React**.
- Visores implementados: Markdown (con enlaces wiki y callouts), texto plano, imágenes (con lightbox, zoom y
  arrastre), HTML, CSV, PDF (`react-pdf`) y hojas de cálculo (`xlsx`).
- Sección **Animación de contenidos**: isla low-poly de la bóveda en Canvas 2D propio (sin
  dependencias nuevas), con zonas por carpeta, archivos como árboles, controles de cámara y lista
  accesible.
- Herramientas de sesión: tiradas de dados como pestaña de tarjeta (extra Fase 3). El bloque de
  iconos está al final de la barra lateral y el icono se usa como un archivo (clic o arrastre).
- Temas: sistema de temas con 7 temas integrados definidos (4 activos y Samjoko por defecto; Oscuro, Claro y Marea deshabilitados de momento), temas personalizados e importación/exportación (Nuevo e Importar ocultos; el código se conserva).
- Atajos de teclado globales y accesibilidad básica (foco visible, navegación con teclado y enlace
  para saltar al contenido).
- Ver detalle de dependencias, estructura y flujos en `docs/REF - ARQUITECTURA.md` y
  `docs/REF - MODELO-DE-DATOS.md`.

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
├── docs/                                # Documentación del proyecto (solo el índice en la raíz)
│   ├── INDICE - Documentación.md        # Índice de toda la documentación (buscar aquí primero)
│   ├── PROY - ROADMAP.md                # Hoja de ruta por fases
│   ├── REF - DECISIONES.md              # Decisiones de producto y técnicas
│   ├── REF - ARQUITECTURA.md            # Arquitectura y convenciones técnicas
│   ├── REF - MODELO-DE-DATOS.md         # Tipos, estado, comandos y persistencia
│   ├── SPEC - SISTEMA-DE-TEMAS.md       # Temas, tokens y temas personalizados
│   ├── SPEC - ENLACES-WIKI.md           # Enlaces wiki en solo lectura
│   ├── SPEC - FORMATOS-Y-VISORES.md     # Detalle de los visores de contenido
│   ├── SPEC - ANIMACION-DE-CONTENIDOS.md # Contrato de la isla de contenidos
│   ├── SPEC - MAPAS-Y-PINES.md          # Pines sobre imágenes (extra Fase 3)
│   ├── SPEC - DADOS.md                  # Tiradas de dados (extra Fase 3)
│   ├── NOTA - Animacion-de-tiradas-de-dados.md # Idea de animación de los dados (a idear)
│   └── IDEA - Alternativas-de-Animacion-de-Contenidos.md # Alternativas exploratorias (OBSOLETO, fuera del índice)
├── empaquetado/                  # Instalables finales generados por npm run empaquetar (ignorada en git)
├── scripts/                      # Scripts de empaquetado y versión (Node) y lanzadores (.ps1)
├── src/                          # Frontend (TypeScript + React)
├── src-tauri/                    # Backend Tauri (Rust mínimo) + iconos
└── package.json
```

## Documentación y taxonomía (OBLIGATORIA)

Principio: **el prefijo dice qué es un documento, el nombre lo describe, el frontmatter dice su
estado y versión, y el índice dice dónde está.** La norma vive en este archivo; `docs/` solo tiene
un nivel (no hay subcarpetas ni histórico mientras el proyecto tenga pocos documentos).

### Nombres y prefijos

Formato de los documentos nuevos de `docs/`: `PREFIJO - Nombre-Descritivo.md` (mayúsculas y guiones
en el nombre). Los nombres existentes se mantienen para no romper enlaces.

| Prefijo  | Tipo           | Uso en Terrario                                                                        |
| -------- | -------------- | -------------------------------------------------------------------------------------- |
| `INDICE` | Índice         | Mapa de toda la documentación (`docs/`)                                                |
| `PROY`   | Proyecto       | Hoja de ruta por fases y planificación                                                 |
| `REF`    | Referencia     | Documentación técnica de consulta: decisiones, arquitectura, modelo de datos           |
| `SPEC`   | Especificación | Contrato técnico o funcional activo: visores, temas, enlaces, animación, dados y mapas |
| `GUIA`   | Guía           | Procedimientos y normativas de trabajo (si hiciera falta)                              |
| `IDEA`   | Idea           | Propuestas y exploración (estado `PROPUESTA`)                                          |
| `NOTA`   | Nota           | Apunte breve o contexto                                                                |
| `LOG`    | Bitácora       | Historial de trabajo o transcripción                                                   |
| `ANEXO`  | Anexo          | Detalle complementario de otro documento                                               |

Solo se usan prefijos de esta tabla. `MAP`, `GRAF`, `PROMPT`, `CHK`, `DOC`, `PLAN` y el kit de
bóvedas de usuario no aplican a Terrario; si se necesitan, se añaden antes a esta tabla.

### Frontmatter

Todos los documentos de `docs/` empiezan con este frontmatter YAML:

```yaml
---
version: '1.0'
fecha: 2026-12-21
estado: ACTIVO
descripcion: 'Resumen breve del contenido'
area: arquitectura
---
```

- `version`: `MAYOR.MENOR` **entre comillas**. Sube la menor con cada cambio de contenido y la mayor
  cuando se reescribe o cambia el alcance.
- `fecha`: fecha del último cambio de contenido (la que acompaña a `version`).
- `estado`: `ACTIVO`, `PROPUESTA`, `COMPLETADO` u `OBSOLETO` (ver abajo).
- `descripcion`: entre comillas si contiene `: ` o ` #`.
- Opcionales: `ultima_revision` (fecha de contraste sin cambio de contenido), `area` (texto libre:
  `arquitectura`, `interfaz`, `visores`, `producto`, `proyecto`, `documentacion`…), `audiencia`
  (`agente`, `desarrollador`, `usuario` o `mixto`), `aliases`, `tags`.
- **Sin `tipo`**: la clase del documento la da el prefijo del nombre.
- El frontmatter es la **única fuente de versión y fecha**. No añadas pies ni cabeceras con
  `**Versión**`, `**Fecha**` o `**Última actualización**`; el historial lo da git.
- `AGENTS.md`, `README.md` y este tipo de archivos de raíz no llevan frontmatter de taxonomía.

### Estados de documento

| Estado       | Significado                                                 |
| ------------ | ----------------------------------------------------------- |
| `ACTIVO`     | Vigente y actualizado                                       |
| `PROPUESTA`  | En evaluación o pendiente de aprobación                     |
| `COMPLETADO` | Plan o tarea finalizada (normalmente queda como referencia) |
| `OBSOLETO`   | Sustituido o sin vigencia; se elimina o se marca como tal   |

En `docs/` solo debe haber documentos `ACTIVO` o `PROPUESTA`. Si un documento deja de valer, se
marca `OBSOLETO` y se retira del índice en el mismo cambio.

### Reglas de convivencia

- **Un solo dueño por dato**: el ROADMAP es dueño de las fases y estados de tareas; las decisiones
  en `REF - DECISIONES.md`; los contratos técnicos en su `SPEC` o `REF`; la presentación para el
  usuario final en `README.md`. El resto de documentos **enlazan** a la fuente en vez de repetirla.
- Los `INDICE` son navegación: no repiten el estado ni la versión de cada documento.
- Enlaces entre documentos: rutas relativas dentro de `docs/` y ruta desde la raíz (`docs/…`) en
  `AGENTS.md` y `README.md`; si se renombra un documento, se actualizan todos los enlaces en el
  mismo cambio.
- **Glosario de iconos** en documentos de gestión: ✅ completado, 🔄 en progreso, ⏳ pendiente,
  ⚠️ advertencia o limitación, 🔴 prioridad crítica, 🟡 prioridad alta, 🟢 prioridad media,
  🔵 prioridad baja, ⚪ archivado o histórico. Un documento puede declarar su propia leyenda y
  entonces manda la suya.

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
2. Registra cada decisión nueva en `docs/REF - DECISIONES.md`.
3. Al cambiar un documento de `docs/`, sube su `version` menor y actualiza `fecha` en el frontmatter.
4. Si creas documentación nueva, usa `PREFIJO - Nombre-Descritivo.md`, añade el frontmatter y
   **regístrala en el índice** `docs/INDICE - Documentación.md`.
5. Mantén el código en castellano y descriptivo.
6. Cierra cada tarea dejando el README actualizado si afecta al usuario final.
7. No hagas commits: al final de cada bloque de trabajo, propón el mensaje de commit para que lo
   ejecute la persona usuaria.

## Reglas de calidad

- Código legible y mantenible por un programador junior.
- No mezcles cambios de lógica con cambios de estilo sin justificarlo.
- Respeta las convenciones de nombres; si algo no existe aún, créalo siguiéndolas.
