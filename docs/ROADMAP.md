# ROADMAP — Terrario

Hoja de ruta por fases. Cada fase tiene tareas, prioridad y un **criterio de salida** que debe
cumplirse para darla por terminada. Se avanza de forma incremental: no se empieza la fase N+1
hasta cerrar la N.

> **Enfoque:** Terrario es un **visualizador de sesión**. Muestra muchos documentos a la vez
> (rol o videojuego); la gestión del conocimiento se hace en una app externa tipo Obsidian.
> Ver `docs/01 - Decisiones.md` para el detalle del alcance.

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

**Estado:** en curso (lightbox de imágenes, visores de HTML, CSV y PDF y enlaces wiki hechos).

Objetivo: ampliar los tipos de contenido y pulir la experiencia.

- [x] **Visor de PDF**: cambiar de página, zoom, búsqueda dentro del PDF y miniaturas de página.
- [x] **Visor de HTML**: mostrar páginas web guardadas.
- [ ] **Visor de hojas de cálculo** (`xlsx`/`csv`): tablas interactivas (ordenar y filtrar). `csv` hecho;
      falta `xlsx`.
- [x] **Enlaces wiki `[[...]]` en modo solo lectura**: se renderizan y navegan, sin edición
      (el enlazado se hace en la app externa).
- [x] **Lightbox/zoom** de imágenes (clic para ampliar, útil para mapas).
- [ ] **Sistema de temas completo**: crear/editar/importar/exportar temas propios.
- [ ] Atajos de teclado y accesibilidad básica.

**Criterio de salida:** la bóveda admite PDF, HTML y hojas de cálculo, los enlaces wiki se
renderizan y navegan, y la apariencia es personalizable.

---

## Fase 3 — Extras

**Estado:** pendiente.

Objetivo: funcionalidades opcionales, en orden de prioridad acordado.

1. [ ] **Tiradas de dados** (primer extra; rápido y de uso constante).
2. [ ] **Mapas con pines** (notas sobre imagen).
3. _(opcional)_ **Línea temporal** de eventos de la campaña/juego.

**Criterio de salida:** los extras se integran sin romper el núcleo y cada uno es usable por separado.

---

## Fase 4 — Empaquetado y distribución

**Estado:** en curso (icono definitivo hecho; resto pendiente).

Objetivo: entregar la app a usuarios en los tres sistemas.

- [ ] Compilar instalables: Windows (`.msi`/`.exe`), Linux (`.deb`/`.AppImage`) y macOS (`.dmg`).
- [x] Sustituir el icono placeholder por el **icono definitivo** (original en `assets/`).
- [ ] Completar el **README** orientado a usuarios (instalación y uso).
- [ ] Firma de binarios (opcional) y publicación.

**Criterio de salida:** un usuario puede descargar, instalar y usar Terrario en su sistema.

---

## Descarte explícito (lo cubre la app externa tipo Obsidian)

- Búsqueda de texto completo (Terrario solo filtra por nombre).
- Grafo de relaciones.
- Edición de enlaces wiki (solo se renderizan).
