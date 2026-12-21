# Terrario

**Visualizador de sesión** para juegos de rol y videojuegos. Abre tu _bóveda de conocimiento_ — una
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
- **Retoma donde lo dejaste**: al volver a abrir la app se recuperan la última bóveda, la distribución y las pestañas abiertas.
- **Elige tu tema**: alterna entre tema oscuro y tema claro.

## Sistemas soportados

- Windows
- Linux
- macOS

## Instalación

_(Se completará en la Fase 4, cuando existan instalables.)_

## Uso rápido

1. Abre Terrario y elige tu carpeta de campaña o de juego (tu _bóveda_).
2. Usa la barra lateral para explorar archivos y el filtro para localizarlos.
3. Haz clic en un archivo o arrástralo al panel de la derecha para abrirlo en cards o columnas.
4. Cambia la distribución con los iconos de la esquina superior derecha.
5. Corrige notas y se guardarán automáticamente.

## Desarrollo

### Requisitos

- **Node 20+** y npm.
- **Rust 1.94+** (stable) mediante [rustup](https://rustup.rs). La CLI de Tauri 2 se instala con las
  dependencias npm.
- **Linux**: librerías del sistema que necesita Tauri 2 (WebKit2GTK 4.1, GTK 3, librsvg, etc.).

  En Debian/Ubuntu/Mint:

  ```bash
  sudo apt update
  sudo apt install libwebkit2gtk-4.1-dev build-essential curl wget file libxdo-dev libssl-dev libayatana-appindicator3-dev librsvg2-dev
  ```

  Si acabas de instalar Rust, abre una terminal nueva antes de ejecutar los comandos para que
  `cargo` esté en el `PATH`.

### Comandos

| Comando               | Descripción                            |
| --------------------- | -------------------------------------- |
| `npm install`         | Instala las dependencias del frontend  |
| `npm run tauri dev`   | Ejecuta la app en modo desarrollo      |
| `npm run tauri build` | Compila el instalable/ejecutable       |
| `npm run lint`        | Comprueba el estilo de código (ESLint) |
| `npm run format`      | Formatea el código (Prettier)          |

Consulta `docs/` para la documentación del proyecto y `AGENTS.md` para las convenciones.
