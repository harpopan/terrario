---
version: '1.5'
fecha: 2026-12-23
estado: ACTIVO
descripcion: 'Temas de origen, contrato de tokens, temas personalizados e importación/exportación.'
area: interfaz
audiencia: desarrollador
---

# Sistema de temas

> Estado: bloque de temas completo (T1 a T7). Recoge los temas de `tmp/themes.css` (app externa),
> su equivalencia con los tokens de Terrario, el tema propio Marea (T5), los temas personalizados
> (T6) y el plan por etapas.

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
| Grafo                 | No                  | El grafo de relaciones está descartado (`docs/REF - DECISIONES.md`)                              |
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

## Temas integrados (T3, hecho)

`variablesTema.css` define los 7 temas con `data-tema`: `oscuro`, `claro`, `vivero`, `nautilus`,
`akkoro`, `samjoko` y `marea`. Todos están registrados en `TEMAS_DISPONIBLES` (`estadoTemas.ts`) con
su `modo` (claro u oscuro).

- **Temas deshabilitados**: `oscuro`, `claro` y `marea` no se muestran en el selector ni se pueden
  elegir. Sus definiciones y estilos se conservan; para reactivarlos basta con quitarlos de
  `IDS_TEMAS_DESHABILITADOS` en `estadoTemas.ts`. El selector usa `TEMAS_HABILITADOS`.
- **Tema por defecto**: `samjoko`, para mantener la apariencia oscura cuando el tema guardado no
  está habilitado o no existe.

Mapeo aplicado desde el archivo de origen:

| Origen                                | Terrario                                                  |
| ------------------------------------- | --------------------------------------------------------- |
| `fondo-principal`                     | `--color-fondo-principal`                                 |
| `fondo-barra-lateral`                 | `--color-fondo-secundario`                                |
| `fondo-hover`                         | `--color-fondo-elevado`                                   |
| `fondo-editor/panel/activo/destacado` | `--color-fondo-editor/panel/activo/destacado`             |
| `texto-primario/secundario/inactivo`  | `--color-texto-principal/secundario/inactivo`             |
| `borde-interfaz/suave/fuerte`         | `--color-borde/suave/fuerte`                              |
| `color-acento`                        | `--color-acento`                                          |
| `estado-error/warning/info/exito`     | `--color-error/aviso/info/exito`                          |
| `tab-*`                               | `--color-pestana-*`                                       |
| `barra-superior-*`                    | `--color-cabecera-fondo`, `--color-icono-activo/inactivo` |
| `color-icono`                         | `--color-icono`                                           |
| `sidebar-item-*`                      | `--color-item-hover/activo`                               |
| `color-scrollbar*`                    | `--color-scrollbar*`                                      |
| `grafo-arista-resaltada`              | `--color-resaltado-busqueda` (al 50%)                     |

- `grafo-*` (salvo la arista) y `semillero-*` no se integran. `mapa-*` queda reservado para la
  Fase 3.
- **Contraste**: `--color-texto-sobre-acento` se ajusta por tema: oscuro y nautilus usan blanco;
  Vivero (`#1f2a1f`), Akkoro (`#1b1524`) y Samjoko (`#0f0f11`) usan texto oscuro porque sus
  acentos claros no dan contraste suficiente con blanco.
- Los tokens comunes a todos los temas (documento, backdrop y lightbox) viven en `:root`.

## Tema propio Marea (T5, hecho)

Tema propio nuevo, distinto de los 4 temas de origen. Es oscuro (`color-scheme: dark`) y usa una
paleta oceánica: fondos azul profundo, acento turquesa y texto azul claro.

| Token                  | Valor     |
| ---------------------- | --------- |
| Fondo principal        | `#0d1720` |
| Fondo secundario       | `#12202c` |
| Fondo elevado          | `#1a2c3b` |
| Fondo activo           | `#21374a` |
| Fondo destacado        | `#1d3b4a` |
| Texto principal        | `#dbe9f2` |
| Texto secundario       | `#9fb8c8` |
| Texto inactivo         | `#7f99ab` |
| Texto sobre acento     | `#0d1720` |
| Borde                  | `#263d4f` |
| Borde suave            | `#1c2f3e` |
| Borde fuerte           | `#36536a` |
| Acento                 | `#3aa899` |
| Error                  | `#cf5f5f` |
| Aviso                  | `#d8b45a` |
| Información            | `#6aa7d8` |
| Éxito                  | `#4fbf9f` |
| Pestaña activa (borde) | `#3aa899` |
| Cabecera               | `#162838` |
| Icono                  | `#cfe0ea` |
| Elemento activo        | `#21374a` |
| Scrollbar              | `#2e4a5f` |

- Sigue el mismo contrato de 36 tokens que el resto de temas (`TOKENS_TEMA`).
- Contraste revisado a ojo: el texto oscuro sobre el acento turquesa da buena lectura (el acento
  claro no contrasta bien con blanco); el texto principal sobre los fondos supera de largo el
  contraste mínimo; el error `#cf5f5f` se lee con blanco (`--color-texto-sobre-error`).
- El tema está disponible en el selector como «Marea» y se guarda en `terrario:tema` con el id
  `marea`.

## Selector de temas (T4, hecho)

- `BotonTema` (cabecera) ya no alterna oscuro/claro: abre un menú desplegable con la lista de
  temas. Cada tema integrado muestra un icono de línea (`IconoTema`) y una marca de verificación
  en el tema activo. Los temas personalizados conservan la muestra circular de colores.
- **Iconos de tema** (`componentes/tema/IconoTema.tsx`): iconos de línea de IconOven (MIT), con
  rejilla de 24 px y trazo de 1,5 como Heroicons (Heroicons no incluye estos motivos). Vivero =
  planta, Nautilus = concha, Akkoro = pulpo, Samjoko = cuervo; Oscuro = luna, Claro = sol y
  Marea = ola (temas deshabilitados, listos por si se reactivan). El icono toma el color del texto
  (acento en el tema activo).
- Los iconos usan `stroke="currentColor"`, así que se adaptan al tema sin tokens nuevos. Las
  muestras personalizadas siguen usando `data-tema` en el propio elemento; por eso los selectores
  de tema de `variablesTema.css` son `[data-tema='...']` (sin `:root`) y los tokens se resuelven
  también dentro de la muestra.
- El menú se cierra al elegir un tema, al pulsar fuera o con `Esc`. Usa `role="listbox"` y
  `aria-expanded`/`aria-selected`; la navegación con flechas queda para T7.
- Se mantienen `terrario:tema` y los ids `oscuro` y `claro`; al reiniciar se conserva la elección.
  CodeMirror elige su variante con `obtenerModoTema` (campo `modo` del tema).

## Temas personalizados (T6, hecho)

- **Nuevo** (crear) e **Importar** están deshabilitadas de momento en el menú de temas: no se
  muestran ni sus diálogos. El código se conserva íntegro y se reactiva poniendo
  `PERMITIR_CREAR_E_IMPORTAR_TEMAS = true` en `BotonTema.tsx`. Los temas personalizados que ya
  existan (y los creados por otra vía válida) siguen mostrando sus tres acciones: editar (lápiz),
  exportar (descarga) y eliminar (papelera, pide confirmación).
- **Editor** (`DialogoTemaPersonalizado`): nombre, modo claro/oscuro y los 36 tokens del contrato
  agrupados (fondos, texto, bordes, acento y estados, pestañas, cabecera e iconos, barra lateral y
  desplazamiento, sombras). Los tokens de color tienen selector de color y campo de texto; las
  sombras son texto. Al crear uno nuevo, los tokens se precargan copiando el aspecto del tema
  activo.
- **Validación** (`src/utilidades/temasPersonalizados.ts`): nombre de 1 a 60 caracteres, modo
  `claro` u `oscuro`, todos los tokens obligatorios; los colores deben ser `#hex`, `rgb()`, `rgba()`,
  `hsl()` o `hsla()`; se rechazan valores con `;`, `{`, `}`, `<`, `>` o `url(`. Al leer de
  `localStorage`, los temas inválidos se descartan sin romper la app.
- **Aplicación**: los temas integrados usan `data-tema`; los personalizados ponen `data-tema` en
  `personalizado` y aplican sus 36 tokens como variables en línea en `<html>`. Los tokens comunes de
  `:root` (documento, backdrop y lightbox) no se editan.
- **Persistencia**: clave `terrario:temasPersonalizados` con `{ version: 1, temas: [...] }`. El
  tema activo se sigue guardando en `terrario:tema` con su id (`personalizado-…`).
- **Importar/exportar**: el JSON exportado es
  `{ "version": 1, "nombre": "…", "modo": "oscuro" | "claro", "tokens": { "--color-…": "…", … } }`.
  La importación crea un tema nuevo con su propio id y lo aplica; la exportación muestra el JSON
  con un botón para copiarlo al portapapeles.

## Pulido y accesibilidad (T7, hecho)

- Navegación por teclado en el menú de temas: flechas arriba/abajo, `Inicio`, `Fin`, `Esc` (cierra y
  devuelve el foco al botón) y foco inicial en la opción activa.
- Barra de desplazamiento con los tokens `--color-scrollbar` y `--color-scrollbar-hover` (Firefox y
  motores WebKit).
- Placeholders con `--color-texto-inactivo`; iconos de cabecera y barra lateral con
  `--color-icono`, `--color-icono-activo` e `--color-icono-inactivo`; distribución activa con
  `--color-item-activo`; rejillas de tabla con `--color-borde-suave`.
- Contraste de texto sobre acento revisado por tema en T3. No hay auditoría automática de
  contraste; conviene revisar a ojo al añadir temas.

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

Los tokens comunes a todos los temas (documento, backdrop y lightbox) están en `:root` y no se
repiten por tema; las sombras se definen por tema (más claras en los temas claros).

Cada `DefinicionTema` incluye `modo` (`claro` u `oscuro`) para elegir el tema de CodeMirror
(`obtenerModoTema` en `estadoTemas.ts`). Los 36 tokens del contrato están definidos en los 7 temas
integrados y en los temas personalizados; los estados (`--color-aviso`, `--color-info`,
`--color-exito`, `--color-error`) se usan, entre otros, en los callouts de Markdown.

## Decisiones de la integración (cerradas)

- **Contraste**: cada tema define `--color-texto-sobre-acento` y `--color-texto-sobre-error` para
  que los botones y avisos se lean sobre su color; se revisaron los contrastes en T3 y T5.
- **Colores fijos**: `estilosGlobales.css` usa tokens de tema; solo viven en `variablesTema.css`
  los colores literales (incluidos los tokens comunes de documento, backdrop y lightbox).
- **CodeMirror**: elige `vscodeDark` o `vscodeLight` con `obtenerModoTema` (campo `modo` del tema).
- **Persistencia**: `terrario:tema` guarda cualquier id de los 7 temas integrados o de los temas
  personalizados (`personalizado-…`); se conservan los ids `oscuro` y `claro`.

## Plan por etapas

El detalle con criterios de salida está en `docs/PROY - ROADMAP.md`, sección «Bloque de Temas». Resumen:

1. **T1 — Análisis** (hecho): inventario y mapa de equivalencias (este documento).
2. **T2 — Contrato de tokens** (hecho): `variablesTema.css` ampliado, `oscuro` y `claro` migrados
   sin cambiar su aspecto y sin colores fijos en `estilosGlobales.css`.
3. **T3 — Integrar los 4 temas existentes** (hecho): Vivero, Nautilus, Akkoro y Samjoko con
   `data-tema`.
4. **T4 — Selector de temas** (hecho): lista con nombre y muestra, persistencia y modo
   claro/oscuro.
5. **T5 — Tema nuevo propio** (hecho): tema Marea con paleta oceánica y el mismo contrato de
   tokens.
6. **T6 — Temas personalizados** (hecho): crear, editar, importar y exportar temas propios.
7. **T7 — Pulido y accesibilidad** (hecho): scrollbars, iconos, placeholders, foco y teclado.
