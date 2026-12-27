/** Sección «Guía de uso»: ayuda básica y referencia de los atajos de teclado disponibles. */
export function SeccionGuiaDeUso() {
  return (
    <section id="contenidoPrincipal" className="seccionGuia" aria-label="Guía de uso" tabIndex={-1}>
      <div className="contenedorGuia">
        <h1>Guía de uso</h1>

        <h2>Qué es Terrario</h2>
        <p>
          Terrario es un <strong>visualizador de sesión</strong>: abre tu bóveda de conocimiento
          (una carpeta con notas, imágenes, PDF, HTML y hojas de cálculo) y muéstrala toda a la vez
          mientras juegas o diriges una partida. No reorganiza el contenido: comparte las mismas
          carpetas que tu app de notas, así que cualquier borrado pide confirmación.
        </p>

        <h2>Empezar</h2>
        <p>
          Pulsa <strong>Abrir bóveda</strong> en la cabecera y elige la carpeta de tu campaña o
          juego. La barra lateral muestra el árbol de archivos y el panel de la derecha, las
          tarjetas con el contenido abierto.
        </p>

        <h2>Ver contenido</h2>
        <ul>
          <li>Haz clic en un archivo para abrirlo en la primera tarjeta libre.</li>
          <li>
            Arrastra un archivo a una tarjeta para abrirlo ahí; sobre una tarjeta ocupada se crea
            una pestaña.
          </li>
          <li>Haz clic en una imagen para ampliarla a pantalla completa (con zoom y arrastre).</li>
          <li>Los PDF permiten cambiar de página, hacer zoom, buscar texto y ver miniaturas.</li>
          <li>
            Los enlaces wiki <code>[[nota]]</code> de las notas se pueden pulsar para abrir la nota
            destino.
          </li>
          <li>
            Las notas admiten callouts de Obsidian como <code>&gt; [!note]</code> o
            <code>&gt; [!warning]</code>, con título opcional después del tipo.
          </li>
        </ul>

        <h2>Animación de contenidos</h2>
        <ul>
          <li>
            Abre la sección <strong>Animación</strong> en la cabecera para ver la bóveda como una
            isla low-poly: una zona por carpeta y cada archivo como un árbol de color según su
            tipo.
          </li>
          <li>
            Arrastra con el botón izquierdo para girar, usa la rueda para acercar o alejar y
            Mayús + arrastrar (o el botón derecho) para desplazar la vista.
          </li>
          <li>
            Pasa el ratón por un árbol para resaltarlo y ver su nombre; haz clic para abrirlo en
            el Visualizador.
          </li>
          <li>
            La barra inferior permite acercar, alejar, restablecer la vista, pausar o reanudar
            la rotación, restablecer el encuadre y abrir la lista de zonas y archivos para
            navegar con el teclado.
          </li>
          <li>
            Si la bóveda supera los 500 archivos, la isla dibuja 500 para mantener la fluidez; la
            lista incluye todos. Los colores salen del tema activo.
          </li>
        </ul>

        <h2>Organizar el visualizador</h2>
        <p>
          Cambia entre 3 columnas, 4 cards, 4 columnas y 6 cards con los iconos de la esquina
          superior derecha. Arrastra pestañas entre tarjetas para recomponer el espacio y usa el
          filtro de la barra lateral para localizar archivos.
        </p>

        <h2>Dados</h2>
        <ul>
          <li>
            Pulsa el icono de dados al final de la barra lateral para abrir la pestaña de dados en la
            tarjeta activa, o arrastra el icono a una tarjeta para abrirla ahí.
          </li>
          <li>
            Si repites el arrastre en varias tarjetas, cada una tiene su pestaña de dados con su
            propio tipo de dado.
          </li>
          <li>
            Elige el tipo de dado (d4, d6, d8, d10, d12, d20 o d100), la cantidad (1–20) y el
            modificador (−99 a +99), y pulsa «Tirar». Verás el total y el desglose.
          </li>
          <li>
            El botón «Repetir» vuelve a tirar con la misma configuración. La pestaña de dados se
            mueve y se cierra como cualquier otra pestaña.
          </li>
        </ul>

        <h2>Corregir notas</h2>
        <p>
          Pulsa <strong>Editar</strong> en una nota Markdown. Los cambios se guardan solos a los
          pocos instantes; también puedes guardar con <kbd>Ctrl</kbd>/<kbd>Cmd</kbd> + <kbd>S</kbd>.
          <strong> Vista previa</strong> vuelve al modo lectura.
        </p>

        <h2>Atajos de teclado</h2>
        <table className="tablaAtajos">
          <thead>
            <tr>
              <th>Atajo</th>
              <th>Dónde</th>
              <th>Acción</th>
            </tr>
          </thead>
          <tbody>
            <tr>
              <td>
                <kbd>Ctrl</kbd>/<kbd>Cmd</kbd> + <kbd>O</kbd>
              </td>
              <td>Aplicación</td>
              <td>Abrir bóveda</td>
            </tr>
            <tr>
              <td>
                <kbd>Ctrl</kbd>/<kbd>Cmd</kbd> + <kbd>B</kbd>
              </td>
              <td>Visualizador</td>
              <td>Mostrar u ocultar la barra lateral</td>
            </tr>
            <tr>
              <td>
                <kbd>Ctrl</kbd>/<kbd>Cmd</kbd> + <kbd>F</kbd>
              </td>
              <td>Visualizador</td>
              <td>Ir al filtro de archivos</td>
            </tr>
            <tr>
              <td>
                <kbd>Alt</kbd> + <kbd>1</kbd> / <kbd>2</kbd> / <kbd>3</kbd> / <kbd>4</kbd>
              </td>
              <td>Aplicación</td>
              <td>Visualizador / Guía de uso / Animación / Sobre</td>
            </tr>
            <tr>
              <td>
                <kbd>Ctrl</kbd>/<kbd>Cmd</kbd> + <kbd>S</kbd>
              </td>
              <td>Nota Markdown en edición</td>
              <td>Guardar ahora</td>
            </tr>
            <tr>
              <td>
                <kbd>←</kbd> / <kbd>→</kbd> / <kbd>Inicio</kbd> / <kbd>Fin</kbd>
              </td>
              <td>Pestañas de una tarjeta</td>
              <td>Cambiar de pestaña</td>
            </tr>
            <tr>
              <td>
                <kbd>Esc</kbd>
              </td>
              <td>Imagen ampliada (lightbox)</td>
              <td>Cerrar</td>
            </tr>
            <tr>
              <td>
                <kbd>+</kbd> / <kbd>=</kbd>
              </td>
              <td>Imagen ampliada (lightbox)</td>
              <td>Acercar (zoom)</td>
            </tr>
            <tr>
              <td>
                <kbd>-</kbd>
              </td>
              <td>Imagen ampliada (lightbox)</td>
              <td>Alejar (zoom)</td>
            </tr>
            <tr>
              <td>
                <kbd>0</kbd>
              </td>
              <td>Imagen ampliada (lightbox)</td>
              <td>Volver al 100% (centrado)</td>
            </tr>
            <tr>
              <td>Doble clic</td>
              <td>Imagen ampliada (lightbox)</td>
              <td>Alternar 100% / 200%</td>
            </tr>
            <tr>
              <td>
                <kbd>↑</kbd> / <kbd>↓</kbd>
              </td>
              <td>Selector de temas</td>
              <td>Mover la selección</td>
            </tr>
            <tr>
              <td>
                <kbd>Inicio</kbd> / <kbd>Fin</kbd>
              </td>
              <td>Selector de temas</td>
              <td>Primera / última opción</td>
            </tr>
            <tr>
              <td>
                <kbd>Esc</kbd>
              </td>
              <td>Selector de temas</td>
              <td>Cerrar y devolver el foco</td>
            </tr>
            <tr>
              <td>
                <kbd>Enter</kbd>
              </td>
              <td>Visor de PDF (campo de página)</td>
              <td>Ir a la página escrita</td>
            </tr>
          </tbody>
        </table>
      </div>
    </section>
  )
}
