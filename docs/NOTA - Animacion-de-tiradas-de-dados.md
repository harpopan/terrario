---
version: '1.0'
fecha: 2026-12-24
estado: PROPUESTA
descripcion: 'Idea de animación para dar una representación visual a la tirada de dados.'
area: visores
audiencia: desarrollador
---

# Animación de las tiradas de dados

> Nota para una **ronda de ideación** posterior. No hay decisión tomada: solo se apunta que la
> tirada de dados podría tener una representación visual animada. La primera versión de los dados
> (`docs/SPEC - DADOS.md`) muestra el total y el desglose como texto, sin animación.

## De qué se trata

Dar una **representación visual** a la tirada dentro de la pestaña de dados de la tarjeta: que al
pulsar «Tirar» o «Repetir» se vea una animación breve antes de mostrar el resultado final.

## Preguntas para la ideación

- ¿Cuánta animación queremos? Opciones posibles, de más simple a más elaborada:
  - Realce del resultado: el total aparece con un pulso o un fundido, o el panel vibra un poco.
  - Números que cambian rápido en el resultado y se detienen en el valor final.
  - Dados 2D (polígono por tipo de dado) que ruedan o giran dentro de la tarjeta.
  - Dados en 3D con CSS o Canvas 2D (un cubo para d6, otras formas para d4, d8, d10, d12, d20 y d100).
- ¿Cuánto dura la animación? Propuesta a evaluar: entre 400 y 800 ms, para no frenar la partida.
- ¿Se animan todos los dados a la vez o solo el resultado?
- ¿La animación cambia según la cantidad de dados (1–20) o según el tipo de dado?
- ¿Se puede tirar otra vez mientras la animación está en marcha? Propuesta: sí, la tirada nueva
  reinicia la animación.
- ¿Cómo encaja con los temas? Debe usar los tokens del tema activo, sin colores literales nuevos.
- ¿Vale la pena con librerías nuevas? La línea del proyecto es no añadir dependencias; se valoraría
  CSS, SVG o Canvas 2D propios, como en la isla de contenidos
  (`docs/SPEC - ANIMACION-DE-CONTENIDOS.md`).

## Criterios a respetar aunque cambie la idea

- **Accesibilidad**: con `prefers-reduced-motion` la animación se desactiva o se acorta, y el
  resultado final se anuncia con `aria-live` una sola vez (no en cada número intermedio).
- **Rendimiento**: la animación no debe bloquear la interfaz ni disparar renders innecesarios.
- **Claridad**: el resultado final siempre queda visible en la tarjeta y es fácil de leer.
- **Encaje con la pestaña**: el panel de dados sigue siendo una pestaña y la animación vive en su
  interior; no tapa las pestañas ni el contenido de otras tarjetas.

## Próximo paso

Hacer la ronda de ideación, elegir una opción y registrar la decisión en
`docs/REF - DECISIONES.md` y en `docs/SPEC - DADOS.md`.
