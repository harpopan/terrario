---
version: "1.14"
fecha: 2026-11-26
estado: ACTIVO
descripcion: Taxonomía de documentos, frontmatter, estados, carpetas y convenciones de navegación para la documentación de Vivero (90-historico espejo + roadmap maestro único + backlog diferido).
---

# REF - TAXONOMIA DEVS — Taxonomía y Convenciones de Documentación

**Propósito**: Unificar criterios de documentación en Vivero para que la documentación sea navegable en Obsidian, legible por el agente y automatizable desde scripts.

## Principio de organización

> **Los prefijos describen qué es un documento; las carpetas describen cómo se navega; el frontmatter describe su estado y contexto; los wikilinks describen sus relaciones; los índices describen el routing operativo.**

La normativa única vive en `AGENTS.md`. Este documento define la taxonomía y las convenciones físicas que la desarrollan.

## Estructura física

```text
docs/
├── INDICE - DOCUMENTACION.md       ← MOC visual de entrada para Obsidian
├── _vivero.json                 ← sidecar generado por Vivero al analizar esta bóveda
├── 00-sistema/                  ← índices, taxonomía y cierre de sesión
├── 10-guias/                    ← guías operativas y de desarrollo
├── 20-referencias/              ← referencias técnicas y notas de contexto
├── 30-especificaciones/         ← contratos y comportamiento esperado
├── 40-proyectos/                ← roadmaps e informes activos
├── 50-ideas-laboratorio/       ← ideas, propuestas y exploración
└── 90-historico/                ← documentos archivados (reparto espejo)
    ├── 00-sistema/
    ├── 10-guias/
    ├── 20-referencias/
    ├── 30-especificaciones/
    ├── 40-proyectos/
    └── 50-ideas-laboratorio/
```

### Reglas de ubicación

| Carpeta | Contenido | Prefijos esperados |
|---|---|---|
| `00-sistema/` | Documentación que gobierna o enruta la propia bóveda | `INDICE`, `REF`, `PROMPT` |
| `10-guias/` | Cómo desarrollar, configurar o integrar | `GUIA` |
| `20-referencias/` | Estado técnico, APIs, decisiones y notas de consulta | `REF`, `NOTA`, `ANEXO` |
| `30-especificaciones/` | Contratos funcionales o técnicos activos | `SPEC`, `ANEXO` |
| `40-proyectos/` | Roadmap maestro e informes vivos del proyecto. El único roadmap activo es `PROY - ROADMAP-VIVERO.md`; el backlog futuro vive dentro de su sección diferida. Al completar un bloque, su detalle se conserva en `90-historico/40-proyectos/` dejando el resumen en el maestro (regla 0f) | `PROY`, `DOC`, `PLAN`, `CHK` |
| `50-ideas-laboratorio/` | Ideas, propuestas, análisis exploratorios y laboratorio | `IDEA`, `LAB` |
| `90-historico/` | Archivo espejo (replica subcarpetas de `docs/`). Cada documento se archiva en la subcarpeta que le correspondería activo | `LOG`, `PLAN`, `SPEC`, `GUIA`, etc. (repartidos en `90-historico/<subcarpeta>/`) |

La raíz de `docs/` solo admite el MOC (`INDICE`). El validador avisa cuando un documento con alguno de estos prefijos está fuera de su carpeta, también en el espejo de `90-historico/` (los `LOG` pueden ir en cualquier subcarpeta del histórico). Los prefijos que no aparecen en la tabla no tienen carpeta fija.

No se organizan las carpetas activas por área funcional: un documento puede afectar simultáneamente a arquitectura, editor, navegación y UI. Las áreas, cuando aporten valor, se expresan en frontmatter o wikilinks.

### Sidecars generados por Vivero

`_vivero.json` y `_vivero_semillero.json` no son documentos de la bóveda documental: los genera y actualiza la propia aplicación cuando una carpeta se carga como bóveda (`_vivero.json`: metadata e historial agregado de estadísticas; `_vivero_semillero.json`: persistencia de la sección Semillero). No deben editarse manualmente, indexarse en los índices ni validarse como Markdown.

Aparecen en `docs/` porque la documentación del proyecto se abre con la propia aplicación; por eso están **ignorados en git** (`/docs/_vivero*.json` en `.gitignore`) y cada desarrollador los regenera en local. El comportamiento está en `resources/js/servicio-estadisticas.js` y `resources/componentes/secciones/semillero/semillero.js`; los nombres canónicos, en `resources/js/constantes.js`. `scripts/validar-docs.cjs` solo analiza `.md`, así que los sidecars quedan fuera por construcción.

### Artefactos generados de Graphify (`graphify-out/`)

`graphify-out/GRAF - REPORTE.md` y `graphify-out/GRAF - ORDEN-VALIDACION.md` llevan frontmatter, pero **no son documentación editable**: los regenera `npm run grafo` a partir del código, llevan en el frontmatter la versión del formato de los artefactos (no la del proyecto) y su frescura la decide `npm run grafo:check` solo por el hash de las fuentes (paso 1 del Ritual de Cierre). Por eso viven fuera de `docs/`, se versionan en git y no se editan a mano.

No se indexan como documentos en los índices operativos ni los recorre `validar:docs`. `INDICE - REFERENCIA` los cita en su sección «Artefactos generados» como **catálogo derivado**: sirven para consultar dependencias y orden de carga, pero la fuente de verdad sigue siendo el código y, para el estado del trabajo, el roadmap maestro. Lo mismo vale para el visor `graphify-out/visugrafo.html` y para `grafo.json`.

### Validación automática

`npm run validar:docs` (`scripts/validar-docs.cjs`) comprueba esta taxonomía y forma parte del Ritual de Cierre cuando se toca documentación.

| Severidad | Regla |
|---|---|
| Error | Frontmatter ausente o YAML inválido (un valor con `: ` o ` #` debe ir entre comillas); campos obligatorios; `estado` y prefijo válidos; prefijo `GRAF` dentro de `docs/`; fechas ISO; `version` sin comillas que pierde el cero final; `audiencia` fuera de vocabulario; pie o cabecera de versión (`**Versión**:`, `**Última actualización**:`) |
| Error | Enlaces Markdown y wikilinks rotos; documento que ningún INDICE enlaza; más de un roadmap activo fuera del histórico |
| Error | Rutas citadas entre backticks que no existen y citas `fichero:línea` fuera del tamaño real del fichero. Solo en documentos `ACTIVO` fuera del histórico que no sean SPEC/IDEA/LAB/LOG/PLAN/ANEXO/CHK: una `PROPUESTA` puede citar rutas que aún no existen |
| Aviso | Nombre que no sigue `PREFIJO - Nombre.md`; estado incoherente con la ubicación; prefijo fuera de su carpeta; documentos sin enlaces entrantes; resumen de citas `fichero:línea` (frágiles: preferir citar por símbolo) |

Las rutas que un documento vigente cita sin que existan en el repositorio (artefactos futuros de una guía, ficheros locales o generados) se declaran en `RUTAS_PERMITIDAS` dentro del script, con el motivo.

## Convención de nombres

El formato canónico es:

```text
PREFIJO - Nombre descriptivo.md
```

Ejemplos:

```text
REF - STATE-MANAGEMENT.md
SPEC - SECCION-MAPAS.md
PROY - ROADMAP-VIVERO.md
```

En los documentos nuevos, el nombre descriptivo va en MAYÚSCULAS y separa las palabras con guiones (`CONFIGURAR-PROYECTO-NUEVO`, no `CONFIGURAR PROYECTO NUEVO`); es la forma mayoritaria. Los nombres existentes con espacios se mantienen.

Los nombres existentes no se renombrarán solo por cambiar de carpeta: así se minimizan enlaces rotos y ruido histórico.

## Frontmatter YAML

Campos obligatorios:

```yaml
---
version: "1.0"
fecha: YYYY-MM-DD
estado: ACTIVO
descripcion: Breve descripción del contenido
---
```

- **`version`**: `MAYOR.MENOR` entre comillas. Sin comillas, YAML lo lee como número (`1.10` pasa a valer `1.1` en Obsidian o en cualquier parser estándar); el validador da error si se pierde un cero final. Se sube la **menor** con cada cambio de contenido y la **mayor** cuando el documento se reescribe o cambia su alcance.
- **`fecha`**: fecha del último cambio de contenido (la que acompaña a la subida de `version`), no la de creación.
- **`ultima_revision`** (opcional): fecha en que se contrastó el documento con el código o la realidad sin cambiar su contenido (no sube la versión).
- **Sin `tipo`**: la clase del documento la da el prefijo del nombre, que es la fuente de verdad. El campo se retiró de `docs/` (F5.9, 2026-11-26) porque duplicaba el prefijo con valores incoherentes y chocaba con el vocabulario que la app usa en las bóvedas de usuario (`fuente`, `sintesis`, `entidad`, `concepto`, `moc`; `TIPOS_VALIDOS` de `servicio-frontmatter.js`). El validador avisa si reaparece. Los matices que el prefijo no recoja van en `descripcion` o `area`.

Campos opcionales:

| Campo | Uso |
|---|---|
| `autor` | Autoría cuando sea relevante |
| `ultima_revision` | Fecha de revisión sin cambio de contenido (ver arriba) |
| `area` | Área principal, texto libre (p. ej. arquitectura, ui, editor, grafo, navegación) |
| `audiencia` | Vocabulario cerrado, comprobado por el validador: `agente`, `desarrollador`, `usuario` o `mixto` |
| `aliases` | Nombres alternativos útiles para Obsidian |
| `tags` | Etiquetas de navegación, solo cuando aporten valor real |

No duplicar en frontmatter información que ya sea la fuente de verdad de un roadmap o mapa.

**El frontmatter es la única fuente de versión y fecha.** Los documentos no llevan pie ni cabecera con `**Versión**:`, `**Fecha**:` o `**Última actualización**:`; el historial de cambios lo da git. El validador lo trata como error para evitar que la información se duplique y se desincronice.

### Kit de viveros (`docs-meta-viveros/`)

La carpeta `docs-meta-viveros/` de la raíz es el **kit que se copia a cada vivero (bóveda de usuario)**: `AGENTS.md` para asistentes de IA, `META - Guideline oficial` (taxonomía de prefijos de las bóvedas y lo que la app lee de cada documento), `META - Conducta` y las plantillas `PLANT`. Es documentación de producto, no del desarrollo de Vivero, y sigue las convenciones de las bóvedas (`estado` en minúscula, bloque `[!summary]`, sin `descripcion`), no las de esta taxonomía; por eso vive fuera de `docs/` y `validar:docs` no la recorre.

La tabla de prefijos de su Guideline es la fuente de verdad de la taxonomía de las bóvedas: `PREFIJOS_VALIDOS` y la tabla de la sección Guía de la app deben coincidir con ella, y cada prefijo necesita su color en los 4 temas. Lo comprueba `__tests__/kit-viveros-sincronia.test.js`. Cuándo actualizar el kit lo fija la regla 0i de `AGENTS.md`.

### Excepciones de raíz

Fuera de `docs/`, el validador también lee `AGENTS.md`, `README.md`, `DISCLAIMER.md`, `CHANGELOG.md` y las skills (`.opencode/skills/*/SKILL.md`). Siguen su propio formato, no el de la taxonomía: no llevan `estado`, no se archivan y no se les exigen los campos obligatorios. Solo se comprueba que su frontmatter, si lo tienen, sea YAML válido, que sus enlaces y las rutas que citan existan; `AGENTS.md` tampoco puede llevar pie de versión. `LICENSE` no es Markdown y queda fuera.

## Estados de documentos

| Estado | Significado |
|---|---|
| **ACTIVO** | Vigente y actualizado |
| **PROPUESTA** | En evaluación o pendiente de aprobación |
| **COMPLETADO** | Plan o tarea finalizada; normalmente se archiva |
| **OBSOLETO** | Sustituido o sin vigencia; se archiva |

Los documentos `LOG` y los de estado `COMPLETADO`/`OBSOLETO` se archivan en `90-historico/`. La raíz y las carpetas activas contienen documentos `ACTIVO` o `PROPUESTA`, salvo el MOC raíz y metadatos de compatibilidad.

## Prefijos de archivos

Solo se admiten en `docs/` los prefijos de esta tabla. La app reconoce estos (salvo `GRAF`, reservado a artefactos generados) y además otros para las bóvedas de usuario (`PREFIJOS_VALIDOS` en `servicio-boveda-analisis.js`, fuente única de la que se deriva la regex de validación: `SAM`, `PEND`, `TAREA`, `TIP`, `META`, `PLANT`, `FRAG`, `LEGAL`, `ART`, `CONOC`, `CITA`…), definidos en el kit de viveros (`docs-meta-viveros/META - Guideline oficial.md`); aquí no se usan. Los pendientes, en concreto, van al roadmap maestro (regla 1a), no a documentos `PEND` o `TAREA`.

| Prefijo | Tipo | Uso |
|---|---|---|
| `GUIA` | Guía | Normativas de trabajo y procedimientos |
| `REF` | Referencia | Documentación técnica de consulta |
| `SPEC` | Especificación | Contrato técnico o funcional |
| `PROY` | Proyecto | Roadmap, plan o documento troncal |
| `IDEA` | Idea | Banco de ideas o propuesta |
| `LAB` | Laboratorio | Exploración, pruebas o WIP |
| `NOTA` | Nota | Apunte o contexto breve |
| `LOG` | Bitácora | Historial de trabajo o transcripción |
| `PLAN` | Plan | Plan de ejecución detallado |
| `PROMPT` | Prompt | Prompt para IA |
| `ANEXO` | Anexo | Detalle complementario |
| `DOC` | Documento | Informe general cuando no aplica otro prefijo |
| `CHK` | Checklist | Lista de verificación |
| `INDICE` | Índice | Índice o mapa del sistema documental (`docs/`) |
| `MAP` | Mapa | Mapa de la sección Mapas de la app (bóvedas de usuario); no se usa para los índices de `docs/` |
| `GRAF` | Grafo | Artefacto autogenerado de análisis (solo en `graphify-out/`; ver «Artefactos generados de Graphify») |

### `INDICE` frente a `MAP`

La app trata como mapa todo documento cuyo nombre empieza por `MAP - ` (sección Mapas, `bovedaAnalisis.validarTipado()`). Para que los índices del sistema documental no aparezcan como mapas al abrir `docs/` con Vivero, usan `INDICE`. La app reconoce `INDICE` como tipo válido (color propio, tabla de la sección Guía) pero la sección Mapas solo toma como raíces los `MAP`: un índice es navegación de un conjunto de documentos, no un mapa de conocimiento curado. `MAP` queda para los mapas de las bóvedas de usuario.

## Enlaces Markdown y Obsidian

- Para relaciones dentro de la bóveda, preferir wikilinks: `[[20-referencias/REF - GRAFO2D]]`.
- Para enlaces que deban funcionar fuera de Obsidian, usar rutas Markdown relativas y codificar espacios cuando sea necesario.
- Desde documentos dentro de una subcarpeta, no asumir que otro documento está en la misma carpeta: usar siempre la ruta relativa correcta.
- El MOC `docs/INDICE - DOCUMENTACION.md` es la entrada visual; `00-sistema/INDICE - SESION.md`, `INDICE - REFERENCIA.md` y `INDICE - HISTORICO.md` son índices operativos.

## Glosario de iconos

Significado por defecto. Un documento puede declarar su propia leyenda y entonces manda la suya: `INDICE - SESION` usa 🔵/🟡 como cadencia de lectura y la tabla de índices de `AGENTS.md` usa 🟢 para referencia puntual y ⚪ para histórico.

| Icono | Significado |
|---|---|
| ✅ | Completado |
| 🔄 | En progreso |
| ⏳ | Pendiente |
| ⚠️ | Advertencia o limitación |
| 🔴 | Prioridad crítica |
| 🟡 | Prioridad alta |
| 🟢 | Prioridad media |
| 🔵 | Prioridad baja |
| ⚪ | Archivado o histórico |
