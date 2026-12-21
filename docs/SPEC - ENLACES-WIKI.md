---
version: '1.0'
fecha: 2026-12-21
estado: ACTIVO
descripcion: 'Render y navegación de enlaces wiki en modo solo lectura.'
area: visores
audiencia: desarrollador
---

# Enlaces wiki (`[[...]]`)

> Los enlaces wiki se **renderizan y navegan en modo solo lectura**. El enlazado y la edición se
> hacen en la app externa tipo Obsidian (ver `docs/REF - DECISIONES.md`).

## Sintaxis admitida

| Escritura                      | Resultado                                                              |
| ------------------------------ | ---------------------------------------------------------------------- |
| `[[Nota]]`                     | Enlace a la nota cuyo nombre (o ruta) coincide con «Nota»              |
| `[[Nota\|Texto visible]]`      | Igual, pero muestra «Texto visible»                                    |
| `[[Nota#Sección]]`             | Abre «Nota»; la sección se conserva en el destino, pero no hace scroll |
| `[[carpeta/Nota]]`             | Resuelve por ruta relativa dentro de la bóveda                         |
| `[[Nota.md]]` o `[[mapa.png]]` | Con extensión: se compara el nombre completo                           |

- La comparación **no distingue mayúsculas ni acentos**.
- Si el destino no existe, el visor muestra un aviso («No se encontró «…» en la bóveda»).
- Los enlaces dentro de bloques de código (```) y de código en línea (`` ` ``) no se convierten.

## Cómo funciona

- `src/utilidades/enlacesWiki.ts`:
  - `convertirEnlacesWikiAMarkdown(texto)`: sustituye `[[...]]` por enlaces Markdown estándar con el
    prefijo interno `terrario-wiki:` y el destino codificado con `encodeURIComponent`. Respeta los
    bloques y tramos de código.
  - `resolverEnlaceWiki(destino, arbol)`: busca el archivo en el árbol de la bóveda (primero por ruta
    relativa sin extensión y después por nombre de archivo). Ignora `#sección` y acepta destinos con
    extensión. Devuelve el nodo del archivo o `null`.
- `VisorMarkdown` convierte el texto antes de pasarlo a `ReactMarkdown` y usa el componente `a`
  personalizado: si el enlace empieza por `terrario-wiki:`, intercepta el clic, resuelve el archivo
  y lo abre con `usarEstadoVisualizador.abrirArchivo` (primera tarjeta vacía o tarjeta activa, como
  al hacer clic en el árbol). Los enlaces externos se mantienen como enlaces normales.
- Los enlaces wiki se muestran con la clase `.enlaceWiki` (color de acento y subrayado punteado); el
  aviso de enlace no encontrado usa `.avisoEnlaceWiki`.

## Límites conocidos

- Navegar a una sección concreta (`#Sección`) no desplaza hasta el encabezado.
- No se admite incrustar notas (`![[Nota]]`); solo enlaces.
- La edición de enlaces wiki no está soportada: solo se renderizan y navegan.
