# Terrario

**Visualizador de sesión** para juegos de rol y videojuegos. Abre tu _bóveda de conocimiento_ — una
carpeta con notas en Markdown, texto, imágenes, PDF, HTML, CSV y hojas de cálculo — y ten
toda la documentación visible a la vez, en un entorno con apariencia de Visual Studio Code.

> ⚠️ Proyecto en desarrollo. **Fases 0, 1 y 2 completadas; Fase 3 (extras) en curso.** Esta
> documentación de usuario se irá completando según avance la app.

## Estado del proyecto

- **Fase 0 — Fundamentos:** completada.
- **Fase 1 — Núcleo esencial:** completada (abrir bóveda, barra lateral, visualizador con 4
  distribuciones, edición de Markdown con autoguardado y restauración de sesión).
- **Fase 2 — Más formatos y pulido:** completada. Hechos el lightbox de imágenes, los visores de
  HTML, CSV, PDF y hojas de cálculo, los enlaces wiki, los callouts de Obsidian, el sistema de
  temas (4 temas activos con Samjoko por defecto; Oscuro, Claro y Marea deshabilitados de momento;
  Nuevo e Importar ocultos; el código se conserva), el sistema de secciones con la guía de uso,
  los atajos de teclado y la accesibilidad básica, y la animación de contenidos (isla low-poly).
- **Fase 3 — Extras:** en curso (tiradas de dados hechas; sección «Sobre» iniciada con logo y
  texto base; faltan mapas con pines, autoría y enlaces de «Sobre» y la línea temporal opcional).
- **Fase 4 — Empaquetado y distribución:** en curso (icono definitivo y scripts de empaquetado
  hechos, con Windows probado; instalables de Linux y macOS, firma y publicación pendientes).

Consulta `docs/PROY - ROADMAP.md` para el detalle de tareas y criterios de salida.

## Qué puedes hacer ahora

- **Abrir una bóveda**: elige una carpeta y navega por su árbol desde la barra lateral. Puedes
  ocultarla y usar el filtro por nombre.
- **Gestionar archivos**: crea notas Markdown; renombra y borra siempre con confirmación previa.
- **Ver contenido**: notas Markdown renderizadas, archivos `.txt`, imágenes
  (`jpg/jpeg`, `png`, `gif`, `webp`, `bmp`, `svg`, `avif`), páginas HTML (aisladas, sin scripts) y
  tablas CSV y libros de Excel (`.xlsx`/`.xls`) con filtro, orden por columna y pestañas por hoja, y
  PDF con cambio de página, zoom, búsqueda y miniaturas. Los enlaces wiki `[[nota]]` de las notas
  se pueden pulsar para abrir la nota destino. Las notas admiten callouts de Obsidian
  (`> [!note]`, `> [!warning]`, etc.) con título opcional.
  En una imagen, usa la barra de zoom para acercar o alejar, arrastra la imagen cuando esté
  ampliada y pulsa el botón de pantalla completa para abrirla a pantalla completa con zoom y
  arrastre.
- **Organizar el visualizador**: elige entre 3 columnas, 4 cards, 4 columnas o 6 cards con los
  iconos de la esquina superior derecha.
- **Abrir y combinar**: haz clic en un archivo o arrástralo a una tarjeta. Si sueltas un archivo
  sobre una tarjeta ocupada, se abre como pestaña. También puedes arrastrar pestañas entre tarjetas.
- **Tirar dados**: pulsa el icono de dados al final de la barra lateral para abrir la pestaña de
  dados en la tarjeta activa, o arrástralo a una tarjeta. Si lo repites en varias tarjetas, cada
  una tiene su pestaña de dados con su propia configuración. Elige entre d4, d6, d8, d10, d12, d20
  y d100, la cantidad (1–20) y el modificador (−99 a +99); pulsa «Tirar» para ver el total con el
  desglose o «Repetir» para volver a tirar. La pestaña se cierra, mueve y guarda en la sesión como
  cualquier otra.
- **Ver la isla de la bóveda**: abre la sección **Animación** para ver una isla low-poly con una
  zona por carpeta y tus archivos como árboles de colores según el tipo. Arrastra para girar, usa la
  rueda para acercar, Mayús + arrastrar (o el botón derecho) para desplazar y pasa el ratón por un
  árbol para ver su nombre. Haz clic en un árbol para abrirlo en el Visualizador. La barra inferior
  permite acercar, alejar, restablecer la vista, pausar la rotación, restablecer el encuadre y
  mostrar una lista accesible de zonas y archivos para abrir con el teclado. La isla usa los
  colores del tema activo.
- **Corregir notas**: pulsa **Editar** en una nota Markdown. El editor tiene su propia barra de
  desplazamiento. Los cambios se guardan solos (o con `Ctrl/Cmd+S`) y **Vista previa** vuelve al
  modo lectura.
- **Retomar la sesión**: al reabrir la app se recuperan la última bóveda, la distribución y las
  pestañas abiertas. Si un archivo ya no existe, su pestaña se descarta.
- **Elegir tema**: abre el selector (icono de paleta en la cabecera) y elige entre Samjoko (por
  defecto), Vivero, Nautilus y Akkoro; cada uno tiene su icono. Oscuro, Claro y Marea están
  deshabilitados de momento. La elección se recuerda al reabrir la app.
- **Temas propios**: el código existe, pero **Nuevo** e **Importar** están ocultos de momento. Si
  ya tienes un tema propio guardado, se puede editar, exportar o eliminar.
- **Cambiar de sección**: usa la navegación de la cabecera para moverte entre el **Visualizador**, la
  **Guía de uso** (con la referencia de atajos de teclado), la **Animación de contenidos** (isla
  low-poly de la bóveda) y **Sobre** (presentación de la app, en preparación).
- **Usar el teclado**: `Ctrl/Cmd+O` abre la bóveda, `Ctrl/Cmd+B` muestra u oculta la barra lateral,
  `Ctrl/Cmd+F` va al filtro de archivos y `Alt+1`, `Alt+2`, `Alt+3` y `Alt+4` cambian de sección. La
  referencia completa está en la **Guía de uso**.

## Sistemas soportados

- Windows
- Linux
- macOS

## Instalación

_(Se completará en la Fase 4, cuando existan instalables.)_

## Uso rápido

1. Abre Terrario y elige tu carpeta de campaña o de juego (tu _bóveda_).
2. Explora la barra lateral; usa el filtro para localizar archivos y el botón de la cabecera para
   ocultarla.
3. Haz clic en un archivo o arrástralo al panel de la derecha. Suelta archivos o pestañas en otras
   tarjetas para combinarlos. En una imagen, haz clic para abrir el visor ampliado.
4. Cambia la distribución con los iconos de la esquina superior derecha.
5. Pulsa **Editar** en una nota para corregirla; se guarda automáticamente o con `Ctrl/Cmd+S`.
6. Cierra y vuelve a abrir la app: se restaura tu última sesión.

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

| Comando                                            | Descripción                                                           |
| -------------------------------------------------- | --------------------------------------------------------------------- |
| `npm install`                                      | Instala las dependencias del frontend                                 |
| `npm run tauri dev`                                | Ejecuta la app en modo desarrollo                                     |
| `npm run tauri build`                              | Compila el instalable/ejecutable                                      |
| `npm run build`                                    | Comprueba tipos y compila el frontend                                 |
| `npm run lint`                                     | Comprueba el estilo de código (ESLint)                                |
| `npm run format`                                   | Formatea el código (Prettier)                                         |
| `npm run format:check`                             | Verifica el formato sin modificar nada                                |
| `npm run empaquetar`                               | Comprueba el código y compila los instalables del sistema actual      |
| `npm run empaquetar:rapido`                        | Compila en depuración sin generar instalables                         |
| `npm run empaquetar:windows` / `:linux` / `:macos` | Como `empaquetar`, con los paquetes propios de ese sistema            |
| `npm run version -- X.Y.Z`                         | Cambia la versión en `package.json`, `Cargo.toml` y `tauri.conf.json` |

Para el backend Rust: `cargo check` dentro de `src-tauri/`.

Los instalables finales se copian a la carpeta `empaquetado/` en la raíz del proyecto (ignorada
en git). Los archivos intermedios de la compilación se quedan en `src-tauri/target/release/bundle`.

En Windows también hay lanzadores de PowerShell en `scripts/` que arrancan los mismos scripts:

```powershell
powershell -ExecutionPolicy Bypass -File scripts\empaquetar.ps1
powershell -ExecutionPolicy Bypass -File scripts\empaquetar.ps1 -Rapido -Pausa
powershell -ExecutionPolicy Bypass -File scripts\empaquetarRapido.ps1
powershell -ExecutionPolicy Bypass -File scripts\version.ps1 0.2.0
```

Opciones de `empaquetar.ps1`: `-Rapido`, `-Paquetes msi,nsis`, `-SinComprobaciones`, `-Pausa`
(espera a pulsar Enter al terminar) y `-Ayuda`.

Si al arrancar la app aparece un error de Vite del tipo «Failed to resolve import» (por ejemplo, de
`zustand` o `lucide-react`), `node_modules` está incompleto: ejecuta `npm install` y vuelve a lanzar
`npm run tauri dev`.

Consulta `docs/INDICE - Documentación.md` para toda la documentación del proyecto y `AGENTS.md` para
las convenciones.
