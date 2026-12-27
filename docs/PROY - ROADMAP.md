---
version: '1.17'
fecha: 2026-12-27
estado: ACTIVO
descripcion: 'Hoja de ruta por fases de Terrario: tareas, prioridades y criterios de salida.'
area: proyecto
audiencia: agente
---

# ROADMAP — Terrario

Hoja de ruta por fases. Cada fase tiene tareas, prioridad y un **criterio de salida** que debe
cumplirse para darla por terminada. Se avanza de forma incremental: no se empieza la fase N+1
hasta cerrar la N.

> **Enfoque:** Terrario es un **visualizador de sesión**. Muestra muchos documentos a la vez
> (rol o videojuego); la gestión del conocimiento se hace en una app externa tipo Obsidian.
> Ver `docs/REF - DECISIONES.md` para el detalle del alcance.

---

## Fase 0 — Fundamentos (preparación del proyecto)

**Estado:** completada.

Objetivo: dejar el proyecto montado y listo para desarrollar.

- [x] Inicializar repositorio Git (`.gitignore` para Node y Rust).
- [x] Instalar toolchain: Node 20+, Rust (stable) y CLI de Tauri 2.
- [x] Crear el proyecto Tauri 2 con **React + TypeScript + Vite**.
- [x] Configurar identificador de paquete (`com.terrario.app`, revisable).
- [x] Generar **icono placeholder** con `tauri icon` (sustituido por el icono definitivo).
- [x] Configurar ESLint + Prettier con reglas acordes a las convenciones.
- [x] Crear la estructura de carpetas en castellano (`src/componentes`, `src/estado`, etc.).
- [x] Dejar `AGENTS.md` y `docs/` (este repo) como base de gestión.

**Criterio de salida:** `npm run tauri dev` abre una ventana vacía con el icono y el título "Terrario".

---

## Fase 1 — Núcleo esencial (visualizador)

**Estado:** completada.

Objetivo: un flujo completo y usable para abrir una bóveda y consultar documentos a la vez.

- [x] **Sistema de temas base**: tokens/variables CSS en castellano, tema oscuro y claro,
      infraestructura para ampliar a sistema de temas completo (Fase 2).
- [x] **Abrir bóveda**: diálogo de selección de carpeta (plugin `dialog` + comandos Rust propios).
- [x] **Barra lateral**:
  - [x] Árbol de carpetas expandible (respeta subcarpetas).
  - [x] Campo de **filtro por nombre** (filtra el árbol en vivo).
  - [x] Botón para **mostrar/ocultar** la barra lateral.
  - [x] **Gestión de archivos**: crear nota; renombrar y borrar **siempre con confirmación**
        (comparte bóvedas, así que nada destructivo sin avisar).
- [x] **Panel visualizador**:
  - [x] Distribución en rejilla (grid) con los **4 layouts**: 3 columnas, 4 cards, 4 columnas, 6 cards.
  - [x] Iconos de distribución en la **esquina superior derecha** del visualizador
        (control segmentado con tooltip y estado activo).
  - [x] Abrir contenido en una card/columna: Markdown renderizado, `.txt` plano e imágenes.
  - [x] **Arrastrar** un archivo a una card ocupada → aparecen **pestañas** para intercambiar contenidos.
- [x] **Edición puntual de Markdown**: editor simple para corregir sobre la marcha;
      **autoguardado** y atajo `Ctrl/Cmd+S`.
- [x] **Restaurar última sesión** al abrir (bóveda, distribución y pestañas).

**Criterio de salida:** un usuario puede abrir su bóveda, navegar, tener varias notas e imágenes
abiertas a la vez en el visualizador, corregirlas puntualmente y retomar su trabajo al reabrir la app.

---

## Fase 2 — Más formatos y pulido

**Estado:** completada (lightbox de imágenes, visores de HTML, CSV, PDF y hojas de cálculo y enlaces wiki hechos; bloque de temas completo (T1–T7), con Oscuro, Claro, Marea y Nuevo/Importar deshabilitados de momento; sistema de secciones y guía de uso hechos; atajos de teclado y accesibilidad básica hechos; callouts de Markdown hechos; animación de contenidos (isla low-poly) hecha).

Objetivo: ampliar los tipos de contenido y pulir la experiencia.

- [x] **Visor de PDF**: cambiar de página, zoom, búsqueda dentro del PDF y miniaturas de página.
- [x] **Visor de HTML**: mostrar páginas web guardadas.
- [x] **Visor de hojas de cálculo** (`xlsx`/`csv`): tablas interactivas (ordenar y filtrar).
- [x] **Enlaces wiki `[[...]]` en modo solo lectura**: se renderizan y navegan, sin edición
      (el enlazado se hace en la app externa).
- [x] **Callouts de Markdown** (estilo Obsidian): blockquotes con `[!tipo]` y título opcional,
      con colores de estado del tema.
- [x] **Lightbox/zoom** de imágenes (clic para ampliar, útil para mapas).
- [x] **Sistema de temas**: temas integrados, temas propios y crear/editar/importar/exportar.
      Plan por etapas en la sección «Bloque de Temas» (`docs/SPEC - SISTEMA-DE-TEMAS.md`). Bloque completo.
      De momento quedan deshabilitados Oscuro, Claro y Marea en el selector, y Nuevo e Importar en el
      menú; el código se conserva para reactivarlos (ver `docs/REF - DECISIONES.md`).
- [x] **Atajos de teclado y accesibilidad básica**: atajos globales (`Ctrl/Cmd+O`, `Ctrl/Cmd+B`,
      `Ctrl/Cmd+F` y `Alt+1/2/3`), enlace para saltar al contenido, foco visible en campos y
      pestañas navegables con flechas, Inicio y Fin. Referencia en la Guía de uso.
- [x] **Sistema de secciones**: navegación por pestañas en la cabecera central para cambiar
      entre Visualizador, Guía de uso y Animación de contenidos, recordando la sección activa
      en `localStorage` (`terrario:seccion`).
- [x] **Guía de uso**: sección con ayuda básica y referencia de atajos de teclado.
- [x] **Animación de contenidos**: isla low-poly con una sola isla y zonas por carpeta,
      archivos como árboles y clic para abrirlos en el Visualizador. Hecha: Canvas 2D sin
      dependencias, listas accesibles, controles de cámara y límite de 500 árboles dibujados.
      Plan y detalle en `docs/SPEC - ANIMACION-DE-CONTENIDOS.md`.

**Criterio de salida:** la bóveda admite PDF, HTML y hojas de cálculo, los enlaces wiki se
renderizan y navegan, la apariencia es personalizable y la sección Animación de contenidos
representa la bóveda como isla low-poly y permite abrir archivos desde ella.

### Bloque de Temas (dentro de la Fase 2)

Objetivo: integrar con calma los 4 temas de la app externa (`tmp/themes.css`), unificar los tokens
en castellano, añadir después un tema nuevo propio y, por último, el sistema completo de temas
personalizados. Análisis e inventario en `docs/SPEC - SISTEMA-DE-TEMAS.md`.

- [x] **T1 — Análisis de los temas de origen.** Inventario de `tmp/themes.css` (4 temas, 83
      variables cada uno), grupos que aplican a Terrario y mapa de equivalencias de tokens. Ver
      `docs/SPEC - SISTEMA-DE-TEMAS.md`.
- [x] **T2 — Contrato de tokens de Terrario.** Ampliar `variablesTema.css` con un conjunto cerrado
      de tokens de interfaz en castellano (fondos, texto, bordes, acento, estados, pestañas,
      cabecera, barra lateral, scrollbar e iconos) y migrar `oscuro` y `claro` a ese contrato sin
      cambiar su aspecto. Eliminar o justificar los colores fijos de `estilosGlobales.css`.
      **Criterio de salida:** todos los componentes usan tokens de tema; `oscuro` y `claro` se ven
      igual que antes.
- [x] **T3 — Integrar los 4 temas existentes.** Añadir Vivero, Nautilus, Akkoro y Samjoko con
      `data-tema` mapeando las variables de origen al contrato de T2. No se integran `grafo-*` ni
      `semillero-*`; `mapa-*` se reserva para la Fase 3. Ajustar contrastes (texto de botones sobre
      acento) y añadir el campo `modo` (claro/oscuro) a cada tema.
      **Criterio de salida:** los 6 temas se aplican y se leen bien en todos los visores.
- [x] **T4 — Selector de temas.** Sustituir el botón que alterna oscuro/claro por un selector con
      lista de temas (nombre e icono; muestra de color para los personalizados). Mantener
      `terrario:tema` y los ids `oscuro` y `claro`; usar el `modo` de cada tema para el tema de
      CodeMirror.
      **Criterio de salida:** elegir tema en la cabecera, reiniciar la app y conservar la elección.
- [x] **T5 — Tema nuevo propio.** Tema **Marea** (oscuro oceánico: azul profundo y turquesa),
      con el mismo contrato de 36 tokens y contraste revisado.
      **Criterio de salida:** el tema está disponible en el selector y documentado en
      `docs/SPEC - SISTEMA-DE-TEMAS.md`.
- [x] **T6 — Temas personalizados.** Editor para crear y editar temas propios, e importar/exportar
      en JSON validado; se guardan en `localStorage` y conviven con los temas incluidos.
      **Criterio de salida:** crear un tema, exportarlo e importarlo en otra sesión.
- [x] **T7 — Pulido y accesibilidad.** Revisar contrastes, foco, scrollbars y estados; probar todos
      los temas en todos los visores.
      **Criterio de salida:** ningún texto ilegible ni control sin foco visible en ningún tema.

> Bloque de Temas completo (T1–T7). Después se deshabilitaron Oscuro, Claro, Marea y las acciones
> Nuevo e Importar del menú; las definiciones y el código se conservan. Detalle en
> `docs/REF - DECISIONES.md` y `docs/SPEC - SISTEMA-DE-TEMAS.md`.

---

## Fase 3 — Extras

**Estado:** en curso (tiradas de dados hechas; «Sobre» en curso y mapas con pines pendientes).

Objetivo: funcionalidades opcionales, en orden de prioridad acordado.

1. [x] **Tiradas de dados** (primer extra; rápido y de uso constante). Hecho: bloque de iconos al
       final de la barra lateral y pestaña de dados por tarjeta (d4–d100, cantidad, modificador,
       resultado con desglose, «Repetir» y guardado en la sesión). Plan en `docs/SPEC - DADOS.md`.
2. [ ] **Mapas con pines** (notas sobre imagen). Plan en `docs/SPEC - MAPAS-Y-PINES.md`.
3. [ ] **Sección «Sobre» (About)**: nueva sección en la cabecera para presentar la app, al
       desarrollador, el estudio y sus enlaces. **En curso**: hay una base con el logo y un texto de
       presentación; faltan los datos de autoría, estudio y enlaces. Ver `docs/REF - DECISIONES.md`.
4. _(opcional)_ **Línea temporal** de eventos de la campaña/juego.

**Criterio de salida:** los extras se integran sin romper el núcleo y cada uno es usable por separado.

---

## Fase 4 — Empaquetado y distribución

**Estado:** en curso (icono definitivo y scripts de empaquetado hechos; resto pendiente).

Objetivo: entregar la app a usuarios en los tres sistemas.

- [ ] Compilar instalables: Windows (`.msi`/`.exe`), Linux (`.deb`/`.AppImage`) y macOS (`.dmg`).
- [x] **Scripts de empaquetado y versión**: `scripts/empaquetar.mjs` (atajos `npm run empaquetar`,
      `empaquetar:rapido`, `empaquetar:windows`, `empaquetar:linux` y `empaquetar:macos`) y
      `scripts/version.mjs` (`npm run version -- X.Y.Z`, actualiza `package.json`, `Cargo.toml` y
      `tauri.conf.json`). Los instalables finales se copian a `empaquetado/` en la raíz (ignorada
      en git). Windows probado con `.msi` y `.exe`; Linux y macOS pendientes de probar en su sistema.
- [x] Sustituir el icono placeholder por el **icono definitivo** (original en `assets/`).
- [ ] Completar el **README** orientado a usuarios (instalación y uso).
- [ ] Firma de binarios (opcional) y publicación.

**Criterio de salida:** un usuario puede descargar, instalar y usar Terrario en su sistema.

---

## Descarte explícito (lo cubre la app externa tipo Obsidian)

- Búsqueda de texto completo (Terrario solo filtra por nombre).
- Grafo de relaciones.
- Edición de enlaces wiki (solo se renderizan).
