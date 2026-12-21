import { BotonAbrirBoveda } from './componentes/boveda/BotonAbrirBoveda'
import { PanelVisualizador } from './componentes/panelVisualizador/PanelVisualizador'
import { BotonTema } from './componentes/tema/BotonTema'

/// Componente principal de Terrario.
/// La cabecera contiene los botones de abrir bóveda y de tema; el panel
/// visualizador muestra el estado de la bóveda abierta.
function App() {
  return (
    <main className="aplicacion" aria-label="Terrario">
      <header className="cabeceraAplicacion">
        <span className="tituloAplicacion">Terrario</span>
        <div className="cabeceraAcciones">
          <BotonAbrirBoveda />
          <BotonTema />
        </div>
      </header>
      <section className="contenidoAplicacion" aria-label="Panel de trabajo">
        <PanelVisualizador />
      </section>
    </main>
  )
}

export default App
