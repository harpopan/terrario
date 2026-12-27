---
version: '1.1'
fecha: 2026-12-27
estado: ACTIVO
descripcion: 'Contrato de la isla low-poly que representa la bóveda en la sección Animación de contenidos.'
area: interfaz
audiencia: desarrollador
---

# Animación de contenidos: la isla de la bóveda

> Contrato de la isla low-poly, implementado en la Fase 2. Sustituye a las alternativas
> exploratorias de `docs/IDEA - Alternativas-de-Animacion-de-Contenidos.md` (obsoleto). La
> decisión está registrada en `docs/REF - DECISIONES.md` y el estado de la tarea en
> `docs/PROY - ROADMAP.md`.

## Objetivo

Mostrar una representación artística y animada de la bóveda en la sección **Animación de
contenidos**: una sola isla circular low-poly, con una zona por carpeta y los archivos como
elementos del paisaje. Al hacer clic en un archivo se abre en el visualizador.

## Decisión de diseño

Enfoque híbrido de las dos referencias estudiadas:

- **Estética de Circular terrain Generator** (Wakana Y.K.): isla circular, agua alrededor, forma
  radial del terreno, colores por altura y cámara orbitando sola.
- **Técnica de Terrain** (tsuhre): rejilla pequeña, Canvas 2D, proyección 3D propia y dibujado por
  profundidad. Sin Three.js ni p5.js y sin dependencias nuevas.

Las referencias están guardadas en `tmp/referencias-animacion/` (carpeta temporal, sin seguimiento
en git). Ver el `README.md` de esa carpeta para autores, URLs y aviso de licencia: sirven como
inspiración, no se copia código literal.

## Cómo se representa la bóveda

### Zonas por carpeta

- **Una sola isla** centrada en el lienzo, rodeada de agua.
- Cada **carpeta de primer nivel** de la bóveda ocupa una zona de la isla, repartida en sectores
  alrededor del centro. Las zonas se separan por claros o cambios de altura, sin muros.
- Los archivos que están en la **raíz de la bóveda** se colocan en la zona central.
- Las **subcarpetas** agrupan sus archivos en un grupo dentro de la zona de su carpeta de primer
  nivel. No crean zonas nuevas para no perder legibilidad.
- El **tamaño de la zona** depende del número de archivos que contiene, con un mínimo para que una
  carpeta vacía siga viéndose.
- Cada zona muestra su nombre en una etiqueta HTML superpuesta sobre el lienzo.
- Si la bóveda está vacía, se muestra un mensaje en lugar de la isla.

### Archivos

- Cada archivo se dibuja como un **árbol low-poly** (un tronco y una copa de pocas caras) con
  variación determinista de tamaño y orientación según su ruta.
- El **color** depende del tipo de archivo y sale de los tokens del tema activo:
  - Markdown: `--color-acento`.
  - Imágenes: `--color-info`.
  - PDF: `--color-error`.
  - HTML: `--color-aviso`.
  - CSV y hojas de cálculo: `--color-exito`.
  - Texto plano y desconocidos: `--color-texto-secundario`.
- No se usan tamaños ni fechas de modificación porque el árbol actual no los tiene y no se amplía
  el backend en esta primera versión.
- La posición, altura y semilla de cada archivo se calculan de forma determinista a partir de la
  ruta, para que la misma bóveda se vea igual al volver a entrar.

### Terreno y agua

- Rejilla de unos 36 × 36 vértices (unas 2.500 caras), recortada en forma de isla circular.
- Altura del terreno con ruido determinista: centro elevado, laderas suaves y costa baja.
- Anillo de agua plano alrededor de la isla, con un tono derivado del tema.
- Caras planas (flat shading) con luz direccional sencilla, como en la referencia low-poly.
- Cámara con rotación automática lenta, inclinación limitada y zoom.

## Interacción

- **Arrastrar** con el botón izquierdo: girar la cámara alrededor de la isla.
- **Rueda del ratón**: acercar o alejar, con límites.
- **Botón derecho o Mayús + arrastrar**: desplazar la vista.
- **Pasar el ratón** por un árbol: resaltarlo y mostrar el nombre del archivo.
- **Clic en un árbol**: abrir el archivo con `abrirArchivo` y cambiar a la sección Visualizador.
- **Botones de la barra**: acercar, alejar, restablecer vista, pausar o reanudar la rotación y
  restablecer el encuadre.
- **Lista accesible**: un botón muestra u oculta una lista HTML de zonas y archivos para navegar con
  teclado y abrir archivos sin usar el lienzo.
- El lienzo tiene texto alternativo descriptivo. Los botones y la lista tienen foco visible.
- Con `prefers-reduced-motion` la rotación automática empieza pausada. La animación se pausa
  también cuando la pestaña o ventana no está visible.

## Tecnología y estructura

Sin librerías nuevas: React + TypeScript + Canvas 2D + Lucide React.

- `src/componentes/secciones/SeccionAnimacionContenidos.tsx`: monta la escena, la barra de
  controles y la lista accesible, y abre los archivos en el Visualizador.
- `src/componentes/animacion/LienzoIsla.tsx`: `<canvas>`, bucle de animación, cámara, puntero y
  dibujado.
- `src/componentes/animacion/ControlesIsla.tsx`: botones de zoom, pausa, restablecer y lista.
- `src/utilidades/islaDeContenidos.ts`: construye el modelo de la isla a partir de `NodoDelArbol[]`
  (zonas, archivos, tipos, semillas y posiciones).
- `src/utilidades/geometriaIsla.ts`: vectores 3D, cámara, proyección y orden por profundidad.
- `src/utilidades/ruidoIsla.ts`: hash determinista y ruido de altura.
- `src/utilidades/coloresTema.ts`: convierte los tokens CSS del tema activo a colores
  utilizables en Canvas, ajusta brillo y sombra y precalcula el color de cada cara.

Tipos principales:

- `ZonaIsla`: id, nombre, ruta, ángulo inicial, ángulo final, número de archivos y archivos.
- `ArchivoIsla`: ruta, nombre, tipo, zona, posición 3D, tamaño y semilla.
- `IslaContenidos`: semilla, zonas y archivos.

Reglas de render:

- Dibujar primero el agua y las caras del terreno ordenadas de lejos a cerca; después los árboles
  también ordenados por profundidad.
- Limitar el `devicePixelRatio` a 2.
- Recalcular tamaño con `ResizeObserver`, sin regenerar la isla.
- Leer los colores del tema con `getComputedStyle` y recalcularlos cuando cambie el tema activo.
- Guardar la caché de geometría y proyección solo si es necesario; priorizar claridad.

## Rendimiento y límites

- Objetivo: mover la escena a 60 fps en un equipo normal con una bóveda de hasta 300 archivos.
- Si una bóveda supera los 500 archivos, agrupar los archivos sobrantes por carpeta o mostrar un
  límite visual sin bloquear la interfaz; decidirlo con una medición real.
- No regenerar la isla en cada fotograma: el terreno y las posiciones se calculan una vez por
  bóveda.
- Pausar el bucle cuando la sección no está montada, la ventana está oculta o el usuario pausa.

## Criterios de aceptación

1. La sección Animación de contenidos muestra una isla circular con una zona por carpeta de primer
   nivel y los archivos como árboles.
2. La misma bóveda produce siempre la misma isla; cambiar de tema cambia los colores.
3. Arrastrar gira, la rueda hace zoom y el botón de restablecer vuelve a la vista inicial.
4. Pasar el ratón resalta un archivo y un clic lo abre en el Visualizador.
5. La lista accesible permite recorrer y abrir archivos con teclado.
6. Con `prefers-reduced-motion` no hay rotación automática; hay control de pausa.
7. Bóveda vacía: mensaje claro; bóveda con muchos archivos: la interfaz sigue respondiendo.
8. `npm run build` y `npm run lint` pasan; sin dependencias nuevas.

## Plan de trabajo (completado en la Fase 2)

Todas las tareas están implementadas y comprobadas con `npm run build` y `npm run lint`.

1. **T1 — Modelo de datos de la isla.** Crear `islaDeContenidos.ts` y `ruidoIsla.ts`; repartir
   carpetas en sectores, colocar archivos de forma determinista y asignar tipos y colores. Leer
   `NodoDelArbol` desde `usarEstadoBoveda`.
2. **T2 — Terreno y proyección.** Crear `geometriaIsla.ts` y `LienzoIsla.tsx`: rejilla low-poly,
   recorte circular, agua, alturas, cámara, orden por profundidad y rotación automática.
3. **T3 — Archivos como árboles.** Dibujar los árboles con color por tipo y tokens del tema activo;
   etiquetas HTML de zonas; comprobar con una bóveda de prueba con varias carpetas y tipos.
4. **T4 — Interacción.** Girar, zoom, desplazar, resaltar con el ratón, abrir archivo y cambiar a
   Visualizador; botones de zoom, pausa y restablecer.
5. **T5 — Accesibilidad y estados.** Lista accesible con teclado, texto alternativo, foco visible,
   `prefers-reduced-motion`, bóveda vacía y pausa al ocultar la ventana.
6. **T6 — Rendimiento y cierre.** Medir con bóvedas de 100, 300 y 500 archivos, ajustar el límite si
   hace falta, actualizar `docs/REF - ARQUITECTURA.md` y `README.md`, y pasar
   `npm run build` y `npm run lint`.

Decisiones tomadas al implementar:

- Límite de 500 árboles dibujados (`MAXIMO_ARCHIVOS_EN_ISLA`); el resto aparece en la lista
  accesible y se avisa en la interfaz. La medición formal de fps queda pendiente de probar en
  equipos reales con `npm run tauri dev`.
- El botón de restablecer vista vuelve a la cámara inicial; el de restablecer encuadre centra y
  vuelve al zoom 1 sin cambiar el giro ni la inclinación.
- El botón izquierdo gira la cámara; el botón derecho o Mayús + arrastre desplaza la vista.
- `geometriaIsla.ts` construye la malla del terreno, la geometría de los árboles, el agua y los
  anillos de proyección; `ruidoIsla.ts` concentra el hash y el ruido deterministas.

## Fuera de alcance

- Grafo de relaciones o enlaces entre notas.
- Búsqueda de texto completo.
- Modificar el backend Rust para añadir tamaño o fecha de modificación.
- Edición de la isla por parte del usuario (mover zonas o archivos).
- Exportar la escena a OBJ/GLTF o incluir controles de desarrollador como en la referencia 3D.

## Riesgos

- **Rendimiento en equipos modestos:** mitigado con rejilla pequeña, Canvas 2D y pausa.
- **Legibilidad con muchas carpetas:** mitigada con etiquetas solo de primer nivel y la lista
  accesible.
- **Colores de Canvas y temas personalizados:** hay que leer los tokens en cada cambio de tema y no
  escribir colores literales nuevos.
- **Licencias:** las referencias son solo inspiración; no copiar bloques de código sin comprobar
  antes sus condiciones.

## Referencias temporales

- `tmp/referencias-animacion/README.md`: resumen, URLs, autoría y aviso de licencia.
- `tmp/referencias-animacion/circular-terrain/`: HTML, CSS y JS del pen de Wakana Y.K.
- `tmp/referencias-animacion/terrain/`: HTML, CSS y JS del pen de tsuhre.
