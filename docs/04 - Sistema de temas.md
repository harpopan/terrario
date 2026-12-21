# Sistema de temas

> Estado: análisis de los temas de origen (T1) y contrato de tokens de Terrario (T2) hechos.
> Recoge los temas de `tmp/themes.css` (app externa), su equivalencia con los tokens de Terrario y
> el plan por etapas para integrarlos y, más adelante, crear temas propios.

## Temas de origen (`tmp/themes.css`)

| Id (origen) | Nombre   | Modo (`color-scheme`) | Fondo principal | Texto primario | Acento    | Error     | Carácter                   |
| ----------- | -------- | --------------------- | --------------- | -------------- | --------- | --------- | -------------------------- |
| `vivero`    | Vivero   | `light`               | `#eef2ec`       | `#2f3a2f`      | `#7a9b5f` | `#b86a63` | Natural, verdes suaves     |
| `nautilus`  | Nautilus | `light`               | `#f6f1eb`       | `#3a2f2b`      | `#c45b55` | `#c94b47` | Claro cálido, sin blancos  |
| `akkoro`    | Akkoro   | `dark`                | `#1b1524`       | `#e6d9ff`      | `#b45cff` | `#d46a8c` | Oscuro cyberpunk (violeta) |
| `samjoko`   | Samjoko  | `dark`                | `#0f0f11`       | `#e5e3df`      | `#d47a2c` | `#c45b55` | Oscuro grafito cálido      |

- Cada tema define **83 variables** en 12 grupos: fondos (7), texto (3), acentos y bordes (4),
  pestañas y barra superior (6), barra lateral (4), scrollbars (2), estados (4), iconos (1), grafo
  3D (5), paleta de grafo por carpeta (8), semillero por tipo (26) y mapas (13).
- El archivo de origen usa el atributo `data-theme`; Terrario usa `data-tema`. El primer bloque
  combina `:root` con `vivero` (es el tema por defecto de la app externa); en Terrario el tema por
  defecto es `oscuro`, así que al integrar **no** se heredará a `:root`.
- Comentarios: el archivo tiene finales de línea CRLF y comillas mezcladas (`"vivero"` y
  `'nautilus'`). Al copiarlo se normaliza el formato.

### Grupos que aplican a Terrario

| Grupo de origen       | ¿Aplica a Terrario? | Motivo                                                                                           |
| --------------------- | ------------------- | ------------------------------------------------------------------------------------------------ |
| Fondos, texto, bordes | Sí                  | Son los tokens base de la interfaz                                                               |
| Pestañas y barra      | Sí                  | Terrario tiene pestañas y cabecera                                                               |
| Barra lateral         | Sí                  | Terrario tiene barra lateral                                                                     |
| Scrollbars            | Sí                  | Estilos de barra de desplazamiento                                                               |
| Estados               | Sí                  | Error, aviso, información y éxito                                                                |
| Iconos                | Sí                  | Color de iconos                                                                                  |
| Grafo                 | No                  | El grafo de relaciones está descartado (`docs/01 - Decisiones.md`)                               |
| Semillero             | No                  | Terrario no tiene tipos de nota ni semillero                                                     |
| Mapas                 | Después             | Reservado para el extra «Mapas con pines» (Fase 3); el fondo, borde y badge encajan con tarjetas |

## Equivalencia de tokens propuesta

Terrario hoy tiene 8 tokens de color. Esta es la equivalencia directa con el archivo de origen:

| Token según el uso        | Variable de origen      | Token de Terrario actual   |
| ------------------------- | ----------------------- | -------------------------- |
| Fondo base                | `--fondo-principal`     | `--color-fondo-principal`  |
| Fondo de barra y tarjetas | `--fondo-barra-lateral` | `--color-fondo-secundario` |
| Fondo elevado (hover)     | `--fondo-hover`         | `--color-fondo-elevado`    |
| Texto principal           | `--texto-primario`      | `--color-texto-principal`  |
| Texto secundario          | `--texto-secundario`    | `--color-texto-secundario` |
| Borde normal              | `--borde-interfaz`      | `--color-borde`            |
| Acento                    | `--color-acento`        | `--color-acento`           |
| Error                     | `--estado-error`        | `--color-error`            |

## Contrato de tokens (T2, hecho)

`src/estilos/variablesTema.css` es el único archivo con colores literales. Tokens disponibles:

- **Fondos**: `--color-fondo-principal`, `--color-fondo-secundario`, `--color-fondo-elevado`,
  `--color-fondo-editor`, `--color-fondo-panel`, `--color-fondo-activo`,
  `--color-fondo-destacado`, `--color-fondo-documento`, `--color-fondo-backdrop`,
  `--color-fondo-backdrop-lightbox`.
- **Texto**: `--color-texto-principal`, `--color-texto-secundario`, `--color-texto-inactivo`,
  `--color-texto-sobre-acento`, `--color-texto-sobre-error`.
- **Bordes**: `--color-borde`, `--color-borde-suave`, `--color-borde-fuerte`.
- **Acento y estados**: `--color-acento`, `--color-error`, `--color-aviso`, `--color-info`,
  `--color-exito`, `--color-resaltado-busqueda`.
- **Pestañas**: `--color-pestana-activa-fondo`, `--color-pestana-activa-borde`,
  `--color-pestana-inactiva-fondo`, `--color-pestana-inactiva-texto`.
- **Cabecera e iconos**: `--color-cabecera-fondo`, `--color-icono`, `--color-icono-activo`,
  `--color-icono-inactivo`.
- **Barra lateral y desplazamiento**: `--color-item-hover`, `--color-item-activo`,
  `--color-scrollbar`, `--color-scrollbar-hover`.
- **Sombras**: `--sombra-flotante`, `--sombra-documento`, `--sombra-miniatura`.
- **Lightbox de imágenes**: `--color-fondo-lightbox`, `--color-fondo-barra-lightbox`,
  `--color-borde-lightbox`, `--color-texto-lightbox`, `--color-texto-lightbox-secundario`,
  `--color-hover-lightbox`, `--color-borde-hover-lightbox`.
- **No de color**: `--espaciado-base`, `--tipografia-base`, `--tamano-texto-base`.

Cada `DefinicionTema` incluye ahora `modo` (`claro` u `oscuro`) para elegir el tema de CodeMirror
(`obtenerModoTema` en `estadoTemas.ts`). Los tokens aún sin uso en componentes
(`--color-fondo-editor`, `--color-fondo-panel`, `--color-fondo-activo`,
`--color-fondo-destacado`, `--color-texto-inactivo`, `--color-borde-suave`,
`--color-borde-fuerte`, `--color-item-activo`, `--color-scrollbar*`, `--color-icono*`,
`--color-aviso`, `--color-info`, `--color-exito`) quedan preparados para T3/T4.

## Puntos a revisar al integrar

- **Contraste**: los botones primarios usan texto blanco sobre `--color-acento` (por ejemplo, el
  acento de Vivero `#7a9b5f` con blanco queda bajo). En T2/T3 se decide si el texto del botón usa
  un token propio o si se oscurece el acento para botones.
- **Colores fijos**: `estilosGlobales.css` tiene valores fuera de `variablesTema.css` (botones de
  diálogo, fondo del visor HTML y del PDF, lightbox de imágenes). En T2 se pasan a tokens o se
  documenta por qué no.
- **CodeMirror**: hoy elige `vscodeDark`/`vscodeLight` según `temaActivo === 'claro'`. En T4 cada
  tema debe indicar si es claro u oscuro (campo `modo`) para elegir la variante de CodeMirror.
- **Persistencia**: `terrario:tema` guarda hoy `'oscuro'` o `'claro'`. Al añadir los temas nuevos
  se mantienen esos dos ids y se añaden `vivero`, `nautilus`, `akkoro` y `samjoko`.

## Plan por etapas

El detalle con criterios de salida está en `docs/ROADMAP.md`, sección «Bloque de Temas». Resumen:

1. **T1 — Análisis** (hecho): inventario y mapa de equivalencias (este documento).
2. **T2 — Contrato de tokens** (hecho): `variablesTema.css` ampliado, `oscuro` y `claro` migrados
   sin cambiar su aspecto y sin colores fijos en `estilosGlobales.css`.
3. **T3 — Integrar los 4 temas existentes**: Vivero, Nautilus, Akkoro y Samjoko con `data-tema`.
4. **T4 — Selector de temas**: lista con nombre y muestra, persistencia y modo claro/oscuro.
5. **T5 — Tema nuevo propio**: paleta nueva con el mismo contrato.
6. **T6 — Temas personalizados**: crear, editar, importar y exportar temas propios.
7. **T7 — Pulido y accesibilidad**: contrastes, foco y revisión en todos los visores.
