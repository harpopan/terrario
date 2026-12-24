/** Sección «Sobre»: presenta la aplicación, su autoría y su estudio. */
export function SeccionSobre() {
  return (
    <section id="contenidoPrincipal" className="seccionSobre" aria-label="Sobre Terrario" tabIndex={-1}>
      <div className="contenedorSobre">
        <img
          className="logoSobre"
          src="/logo-terrario.jpg"
          alt="Logotipo de Terrario: un terrario de cristal con una planta en forma de T"
          width={280}
          height={322}
        />

        <h1>Terrario</h1>
        <p className="lemaSobre">Tu bóveda de conocimiento, abierta a la vez durante la partida.</p>

        <h2>Qué es Terrario</h2>
        <p>
          Terrario es un <strong>visualizador de sesión</strong> para juegos de rol y
          videojuegos. Abre una carpeta con tus notas, imágenes, PDF, HTML y hojas de cálculo y
          muestra muchos documentos a la vez, en tarjetas y columnas. No modifica la organización
          de tu bóveda: comparte las mismas carpetas que tu app de notas.
        </p>

        <h2>Autoría</h2>
        <p>
          Desarrollado por <strong>por definir</strong>.
        </p>
        <p>
          Estudio: <strong>por definir</strong>.
        </p>

        <h2>Enlaces</h2>
        <p>Próximamente aquí encontrarás los enlaces del proyecto y del estudio.</p>
      </div>
    </section>
  )
}
