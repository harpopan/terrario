---
version: '1.1'
fecha: 2026-12-23
estado: OBSOLETO
descripcion: 'Ideas para la representación visual de la sección Animación de contenidos (sustituido por SPEC - ANIMACION-DE-CONTENIDOS).'
area: interfaz
audiencia: mixto
---

# Alternativas para «Animación de contenidos»

> **OBSOLETO:** decisión tomada. El plan vigente es la isla low-poly híbrida con una sola isla y
> zonas por carpeta, en `docs/SPEC - ANIMACION-DE-CONTENIDOS.md`. Este documento se conserva solo
> como histórico y ya no está en el índice.
>
> Propuestas en evaluación para la sección **Animación de contenidos** (Fase 2 del ROADMAP).
> No hay decisión tomada: este documento solo recoge alternativas al clásico grafo de nodos y
> enlaces. Cuando se elija una, se registra en `docs/REF - DECISIONES.md` y se cierra la tarea en
> `docs/PROY - ROADMAP.md`.

## Contexto

- La sección existe como marcador de posición (`src/componentes/secciones/SeccionAnimacionContenidos.tsx`).
- El objetivo es ofrecer una representación visual y animada de los contenidos de la bóveda.
- Datos disponibles hoy en el árbol (`NodoDelArbol`): nombre, ruta relativa, si es carpeta e hijos.
  **No** hay tamaño, fecha de modificación ni tipo de contenido; si una idea los necesita, habría
  que ampliar el comando `leer_arbol_de_boveda` en Rust y el tipo del frontend.
- La sección es de pantalla completa (no monta el `DndContext` ni el área de trabajo).
- Convención del proyecto: sin librerías nuevas si se puede resolver con React, CSS y SVG; usar
  los tokens del tema para los colores; tener en cuenta `prefers-reduced-motion`.

## Ejes para decidir

1. **Explorar o ambiente**: ¿el usuario hace clic en un elemento y se abre la nota en el
   visualizador (explorar), o la sección es solo una vista decorativa y relajada para dejar de
   fondo (ambiente)?
2. **Metáfora o dato**: ¿una metáfora visual (biblioteca, terrario) o una lectura clara de datos
   (mosaico, panel)?

## Ideas para explorar (clic en un elemento abre la nota)

| Idea                  | Cómo funciona                                                                                                                                    | Animación                                                                                              | Coste      |
| --------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------ | ------------------------------------------------------------------------------------------------------ | ---------- |
| **Estantería**        | Carpetas como baldas y archivos como libros con el lomo de color según el tipo (nota, imagen, PDF…). Metáfora clara de «bóveda de conocimiento». | Los libros se colocan al abrir la bóveda, se inclinan al pasar el ratón y abren la nota al hacer clic. | Bajo/medio |
| **Mosaico (treemap)** | Cada carpeta es un bloque y cada archivo un rectángulo dentro; color por tipo y tamaño según número de archivos.                                 | Al hacer clic en una carpeta, se expande con animación.                                                | Medio      |
| **Terrario / jardín** | Encaja con el nombre: carpetas como macetas o plantas y archivos como hojas o flores de color por tipo.                                          | Crecimiento al abrir la bóveda y balanceo suave.                                                       | Medio      |
| **Burbujas o pecera** | Burbujas flotando con el nombre, agrupadas por carpeta y con color por tipo.                                                                     | Flotación lenta; clic para abrir. Ambiente relajado para una segunda pantalla.                         | Bajo       |
| **Nube de títulos**   | Nombres de archivos y carpetas con tamaños distintos; útil si hay muchos documentos.                                                             | Flotación suave y reacción al pasar el ratón.                                                          | Bajo       |

## Ideas de resumen (más dato que metáfora)

| Idea                   | Cómo funciona                                                                                                                               | Animación                                    | Coste |
| ---------------------- | ------------------------------------------------------------------------------------------------------------------------------------------- | -------------------------------------------- | ----- |
| **Panel de la bóveda** | Contadores por tipo (notas, imágenes, PDF, hojas…), anillo por proporción de tipos y barras por carpeta. Se ve la estructura de un vistazo. | Contadores animados al entrar en la sección. | Bajo  |
| **Río temporal**       | Archivos como puntos por fecha de modificación, para ver qué contenido está activo.                                                         | Aparición y desplazamiento por el tiempo.    | Medio |

> El **río temporal** necesita la fecha de modificación en el árbol (ampliar Rust y el tipo).

## Preferencia preliminar

La combinación sugerida es **estantería** (o **terrario / jardín**, por el nombre) como vista
principal para explorar, con una fila de contadores del **panel de la bóveda** encima. Queda
pendiente confirmarlo con la persona responsable del producto.

## Boceto de concepto

Hay un boceto ilustrativo de la idea «Estantería» en `tmp/demos/estanteria.jpg` (archivo temporal,
sin seguimiento en git; no se versiona).

## Próximos pasos

1. Elegir idea y eje (explorar o ambiente).
2. Registrar la decisión en `docs/REF - DECISIONES.md`.
3. Definir el contrato técnico (datos necesarios y componentes) y cerrar la tarea en el ROADMAP.
