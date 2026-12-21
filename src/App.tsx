import { BotonTema } from './componentes/tema/BotonTema'

/// Componente principal de Terrario.
/// En la Fase 1 la cabecera contiene el conmutador de tema; la barra lateral
/// y el panel visualizador se añadirán en tareas posteriores.
function App() {
  return (
    <main className="aplicacion" aria-label="Terrario">
      <header className="cabeceraAplicacion">
        <span className="tituloAplicacion">Terrario</span>
        <BotonTema />
      </header>
      <section className="contenidoAplicacion" aria-label="Panel de trabajo" />
    </main>
  )
}

export default App
