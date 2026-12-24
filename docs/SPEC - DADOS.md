---
version: '1.5'
fecha: 2026-12-24
estado: ACTIVO
descripcion: 'Tiradas de dados: herramienta arrastrable sobre las tarjetas del visualizador.'
area: visores
audiencia: desarrollador
---

# Tiradas de dados

> Extra de la Fase 3 (`docs/PROY - ROADMAP.md`): **tiradas de dados** durante la sesión.
> Los dados son la primera **herramienta de sesión**: viven en un bloque de iconos al final de
> la barra lateral y se colocan sobre las tarjetas del visualizador.

## Concepto

- **Herramienta de sesión**: utilidad de la partida que no es un archivo de la bóveda (dados y,
  más adelante, otros iconos). No se guarda en la bóveda.
- **Bloque de herramientas**: pie de la barra lateral, debajo del árbol de archivos, con un botón
  de icono por herramienta. La primera es **Dados** (icono `Dices` de Lucide).
- **Pestaña de dados**: el panel de dados es una **pestaña más** de la tarjeta, gestionada como
  un documento. Se activa, cierra y mueve entre tarjetas con las mismas reglas que las pestañas
  de archivos. Cada tarjeta tiene como máximo una pestaña de dados, con su propia configuración.
  La pestaña muestra el icono `Dices` y el nombre «Dados».

## Colocación

El icono de la herramienta se comporta como un archivo del árbol:

- **Clic** en el icono: abre o activa la pestaña de dados en la **tarjeta activa**.
- **Arrastrar** el icono a una tarjeta: añade o activa la pestaña de dados en esa tarjeta, que
  pasa a ser la tarjeta activa.
- **Repetir el arrastre**: se puede arrastrar el mismo icono a varias tarjetas. Cada tarjeta
  tiene su propia pestaña de dados, con su configuración independiente (por ejemplo, d20 en una
  tarjeta y d100 en otra).
- Arrastrar el icono a una tarjeta que ya tiene la pestaña de dados la activa; no crea otra
  (como un archivo que ya está abierto en esa tarjeta).
- La pestaña de dados se puede **mover a otra tarjeta** arrastrándola, igual que una pestaña de
  archivo, y se **cierra** con su botón de cerrar.

## Opciones de tirada

- **Tipos de dado:** `d4`, `d6`, `d8`, `d10`, `d12`, `d20` y `d100`. El d100 da un número de 1 a 100.
  Tipo por defecto: `d20`.
- **Cantidad:** de 1 a 20 dados; por defecto 1.
- **Modificador:** de −99 a +99; por defecto 0.
- **Resultado:** al pulsar «Tirar», el total se muestra en grande y debajo el desglose (por
  ejemplo, `2d6 + 3 → 4 + 5 + 3 = 12`).
- **Repetir:** botón «Repetir» para volver a tirar con la misma configuración.
- **Historial:** no hay historial en la primera versión; solo se ve la última tirada.
- Cada pestaña de dados guarda su configuración (tipo, cantidad y modificador).

## Sesión

- Las pestañas de dados se guardan en `terrario:sesion` como las de archivos: al reabrir la app,
  cada tarjeta recupera su pestaña de dados con su configuración y el último resultado. La sesión
  sigue en versión 1: las pestañas de archivo de sesiones anteriores (sin campo `tipo`) se aceptan
  como archivos.
- Si al cambiar la distribución una pestaña de dados se mueve a la última tarjeta y esa tarjeta
  ya tiene otra pestaña de dados, se conserva una sola (la de la tarjeta de destino).

## Fuera de alcance (primera versión)

- Guardar tiradas en la bóveda o compartirlas entre tarjetas.
- Otros tipos de tirada (por ejemplo, dados de colores o tiradas con ventaja).
- La animación visual de la tirada: se anota para una ronda de ideación en
  `docs/NOTA - Animacion-de-tiradas-de-dados.md`.
