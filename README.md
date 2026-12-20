# Terrario

**Visualizador de sesión** para juegos de rol y videojuegos. Abre tu *bóveda de conocimiento* — una
carpeta con notas en Markdown, texto, imágenes, PDF, HTML y hojas de cálculo — y ten toda la
documentación visible a la vez, en un entorno con apariencia de Visual Studio Code.

> ⚠️ Proyecto en desarrollo. Esta documentación de usuario se irá completando según avance la app.

## Qué hace

- **Abre una bóveda**: selecciona una carpeta y navega por ella desde la barra lateral.
- **Organiza a tu gusto**: distribuye tus documentos en cards o columnas (3 columnas, 4 cards,
  4 columnas o 6 cards) y arrastra contenidos para intercambiarlos con pestañas.
- **Consulta de todo**: guías en PDF, páginas HTML, hojas de cálculo, mapas e imágenes, notas en
  Markdown y texto.
- **Corrige sobre la marcha**: ediciones puntuales de tus notas, con autoguardado.
- **Conecta tu mundo**: los enlaces entre notas (`[[nombre-de-nota]]`) se muestran y navegan.

## Sistemas soportados

- Windows
- Linux
- macOS

## Instalación

*(Se completará en la Fase 4, cuando existan instalables.)*

## Uso rápido

1. Abre Terrario y elige tu carpeta de campaña o de juego (tu *bóveda*).
2. Usa la barra lateral para explorar archivos y el filtro para localizarlos.
3. Arrastra archivos al panel de la derecha para abrirlos en cards o columnas.
4. Cambia la distribución con los iconos de la esquina superior derecha.
5. Corrige notas y se guardarán automáticamente.

## Desarrollo

Requiere Node 20+, Rust (stable) y la CLI de Tauri 2 (se instala con las dependencias npm).

| Comando | Descripción |
| --- | --- |
| `npm install` | Instala las dependencias del frontend |
| `npm run tauri dev` | Ejecuta la app en modo desarrollo |
| `npm run tauri build` | Compila el instalable/ejecutable |
| `npm run lint` | Comprueba el estilo de código (ESLint) |
| `npm run format` | Formatea el código (Prettier) |

Consulta `docs/` para la documentación del proyecto y `AGENTS.md` para las convenciones.
