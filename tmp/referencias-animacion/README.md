# Referencias para la sección «Animación de contenidos»

Carpeta temporal (sin seguimiento en git). Guarda el código y las notas de las dos referencias
elegidas para inspirar la isla low-poly de Terrario.

> **Aviso de licencia:** ambos CodePen tienen autoría y copyright de sus creadores. Este material es
> solo una referencia de estudio. No se debe copiar código literalmente en el proyecto sin revisar
> antes la licencia de cada pen y pedir permiso o atribuir correctamente.

## 1. Circular terrain Generator (referencia visual)

- **Autor:** Wakana Y.K. (`wakana-k`)
- **URL:** https://codepen.io/wakana-k/pen/BabRoLW
- **Fecha del pen:** 2024-01-18 (actualizado 2024-01-23)
- **Tecnología:** Three.js 0.160, `OrbitControls`, `ImprovedNoise`, exportadores OBJ/GLTF y `lil-gui`.
- **Archivos:** `circular-terrain/index.html`, `circular-terrain/styles.css`, `circular-terrain/script.js`.
- **Ideas que nos llevamos:** isla circular, forma radial con agua alrededor, degradado de color por
  altura (azul profundo → turquesa → verde → tierra → blanco), cámara orbitando sola y aspecto
  orgánico.
- **Limitaciones:** código ofuscado, WebGL pesado (501 × 501 vértices por defecto) y sin relación con
  datos reales.

## 2. Terrain (referencia técnica)

- **Autor:** tsuhre
- **URL:** https://codepen.io/tsuhre/pen/LYZBXYw
- **Fecha del pen:** 2020-11-05
- **Tecnología:** p5.js 0.10.2, Canvas 2D, proyección 3D propia y algoritmo del pintor (ordenar
  caras por profundidad).
- **Archivos:** `terrain/index.html`, `terrain/styles.css`, `terrain/script.js`.
- **Ideas que nos llevamos:** rejilla pequeña, low-poly, matemáticas sencillas y portables a
  TypeScript sin dependencias, orden de dibujado por profundidad, arrastre para rotar, rueda para
  zoom y regeneración del terreno.
- **Limitaciones:** aspecto retro, terreno cuadrado y sin selección de elementos.

## Nota sobre la descarga

CodePen bloquea las descargas directas con `curl` mediante Cloudflare. El código se guardó a partir
del contenido público visible de ambos pens para poder consultarlo sin conexión. Las URLs originales
son la fuente de verdad si hace falta revisar cambios o la licencia.
