---
version: '1.6'
fecha: 2026-12-24
estado: ACTIVO
descripcion: 'Índice de toda la documentación de Terrario y punto de entrada para buscar.'
area: documentacion
audiencia: mixto
---

# ÍNDICE — Documentación de Terrario

> **Este es el primer lugar donde buscar.** Aquí está listada toda la documentación del proyecto.
> Si necesitas algo, localízalo en esta tabla antes de buscar en cualquier otro sitio.
> Cuando añadas un documento nuevo, regístralo aquí.

Los documentos de `docs/` llevan frontmatter con su versión, fecha, estado y descripción. La norma
de nombres, prefijos, estados y frontmatter está en `AGENTS.md`, sección «Documentación y
taxonomía». El estado de cada documento se consulta en su frontmatter, no se repite en esta tabla.

## Documentación de gestión y planificación

| Archivo (ruta)               | Qué contiene                                                            | Cuándo consultarlo                          |
| ---------------------------- | ----------------------------------------------------------------------- | ------------------------------------------- |
| `AGENTS.md` (raíz)           | Guía de gestión, convenciones de código y taxonomía de la documentación | Al empezar a trabajar en el repositorio     |
| `docs/PROY - ROADMAP.md`     | Hoja de ruta por fases con tareas, estado y criterios de salida         | Para saber qué toca hacer ahora y qué sigue |
| `docs/REF - DECISIONES.md`   | Decisiones de producto y técnicas tomadas, formatos soportados y extras | Para no reabrir debates ya resueltos        |
| `docs/REF - ARQUITECTURA.md` | Arquitectura, estructura real de carpetas, flujos clave y convenciones  | Al diseñar o implementar código             |

## Documentación técnica

| Archivo                                  | Qué contiene                                                                                        | Cuándo consultarlo                                |
| ---------------------------------------- | --------------------------------------------------------------------------------------------------- | ------------------------------------------------- |
| `docs/REF - MODELO-DE-DATOS.md`          | Tipos del dominio, stores de Zustand, comandos de Tauri y persistencia local                        | Al tocar tipos, estado o comandos                 |
| `docs/SPEC - SISTEMA-DE-TEMAS.md`        | Temas de origen, contrato de tokens, temas personalizados e importación/exportación                 | Al tocar temas, tokens o estilos                  |
| `docs/SPEC - ENLACES-WIKI.md`            | Render y navegación de enlaces wiki en modo solo lectura                                            | Al tocar enlaces wiki o el visor Markdown         |
| `docs/SPEC - FORMATOS-Y-VISORES.md`      | Visores de contenido: texto, Markdown con enlaces wiki y callouts, imágenes, HTML, CSV, PDF y Excel | Al tocar formatos o visores de contenido          |
| `docs/SPEC - ANIMACION-DE-CONTENIDOS.md` | Plan de la isla low-poly: zonas por carpeta, archivos como árboles e interacción                    | Al implementar la sección Animación de contenidos |
| `docs/SPEC - MAPAS-Y-PINES.md`           | Pines sobre imágenes: archivo por imagen, colores, título y nota                                    | Al implementar el extra «Mapas con pines»         |
| `docs/SPEC - DADOS.md`                   | Tiradas de dados: herramienta arrastrable sobre tarjetas, paneles y configuración                    | Al implementar el extra «Tiradas de dados»        |
| `docs/NOTA - Animacion-de-tiradas-de-dados.md` | Idea de animación visual de la tirada: opciones y criterios para la ronda de ideación          | Antes de idear la animación de los dados          |

## Documentación orientada al usuario

| Archivo            | Qué contiene                                                         | Cuándo consultarlo                          |
| ------------------ | -------------------------------------------------------------------- | ------------------------------------------- |
| `README.md` (raíz) | Presentación, funciones disponibles, uso rápido y guía de desarrollo | Al cambiar algo que afecte al usuario final |
